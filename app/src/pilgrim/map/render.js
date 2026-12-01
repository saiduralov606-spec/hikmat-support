// Offline xarita (SVG). Ma'lumot: tools/fetch_osm.mjs. Plitka yo'q — butun xarita telefonda chiziladi.
// Yo'llar sinf bo'yicha bitta <path> ga yig'iladi (6 ta element) — eski telefonda ham tez.
// Chiziq qalinligi ekran pikselida (vector-effect), shuning uchun yaqinlashtirganda ham bir xil.
import { makeProjection, xyDist } from '../../core/geo.js';
/**
 * Xaritalar ro'yxati. Telefonda — kerak bo'lganda yuklanadi (maps/<shahar>.json; service worker saqlaydi),
 * shuning uchun ilova tez ochiladi. Prototip, admin va testlarda — embedded.js orqali ichida.
 */
export const MAPS = {};
const loading = {};
const failedAt = {};
const RETRY_MS = 10000;
let fetchJson = (url) => globalThis.fetch(url).then((r) => { if (!r.ok) throw new Error(`map ${r.status}`); return r.json(); });

export function registerMap(city, data) { MAPS[city] = data; }
export function setMapFetcher(fn) { fetchJson = fn; }
export function loadMap(city, base = 'maps/') {
  if (MAPS[city]) return Promise.resolve(MAPS[city]);
  if (!loading[city]) {
    loading[city] = fetchJson(`${base}${city}.json`)
      .then((data) => { MAPS[city] = data; delete failedAt[city]; return data; }, (e) => { failedAt[city] = Date.now(); throw e; })
      .finally(() => { delete loading[city]; });
  }
  return loading[city];
}
/** 'ready' | 'loading' | 'failed' */
export const mapStatus = (city) => (MAPS[city] ? 'ready' : loading[city] ? 'loading' : failedAt[city] ? 'failed' : 'loading');
/** Bor bo'lsa — darhol; yo'q bo'lsa — yuklashni boshlaydi va tayyor bo'lganda onReady chaqiradi. */
export function mapFor(city, onReady) {
  if (MAPS[city]) return MAPS[city];
  if (!loading[city] && !(failedAt[city] && Date.now() - failedAt[city] < RETRY_MS)) {
    loadMap(city).then(() => onReady && onReady(), () => onReady && onReady());
  }
  return null;
}
export const ZOOMS = Object.freeze([0.5, 1, 2, 4]);

const staticCache = new WeakMap();
const projCache = new WeakMap();

export function projection(map) {
  if (!projCache.has(map)) projCache.set(map, makeProjection(map.origin));
  return projCache.get(map);
}

const pairs = (flat) => {
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push(`${flat[i]} ${flat[i + 1]}`);
  return out;
};

function staticLayer(map) {
  if (staticCache.has(map)) return staticCache.get(map);
  const groups = { T: [], M: [], R: [], F: [], S: [], P: [] };
  const n = map.nodes;
  for (const [cls, , tunnel, ids] of map.ways) {
    groups[tunnel ? 'T' : cls].push(`M${ids.map((i) => `${n[2 * i]} ${n[2 * i + 1]}`).join('L')}`);
  }
  const areas = map.areas.map((a) => `<path class="mp-${a.kind}" d="${a.rings.map((r) => `M${pairs(r).join('L')}Z`).join('')}"/>`).join('');
  const roads = Object.entries(groups).filter(([, d]) => d.length).map(([k, d]) => `<path class="mp-w mp-${k}" d="${d.join('')}"/>`).join('');
  const svg = areas + roads;
  staticCache.set(map, svg);
  return svg;
}

/** Ko'rinadigan oyna: foydalanuvchi va manzil ikkalasi sig'adigan qilib. */
export function fitView(points, zoom = 1) {
  const pts = points.filter(Boolean);
  if (!pts.length) return { cx: 0, cy: 0, span: 800 * zoom };
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const extent = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return { cx, cy, span: Math.min(4000, Math.max(300, extent * 1.4 + 120)) * zoom };
}

/**
 * @param {Object} map
 * @param {Object} v  { cx, cy, span, route?, user?: {x,y,accuracy}, target?: {x,y,kind,label}, gates: 'verified'|'all', marks?: [{x,y,kind,label}] }
 * @param {(s:string)=>string} esc
 */
export function mapSvg(map, v, esc) {
  const u = v.span / 100;
  const vb = `${(v.cx - v.span / 2).toFixed(0)} ${(v.cy - v.span / 2).toFixed(0)} ${v.span.toFixed(0)} ${v.span.toFixed(0)}`;
  const gates = map.gates.filter((g) => g.ref && (v.gates === 'all' || g.verified)).map((g) => {
    const main = g.verified;
    return `<g class="mp-gate${main ? ' main' : ''}${g.women ? ' women' : ''}"><circle cx="${g.x}" cy="${g.y}" r="${(main ? 2.4 : 1.2) * u}"/>`
      + (main ? `<text x="${g.x}" y="${g.y + 0.9 * u}" font-size="${2.6 * u}">${esc(g.ref)}</text>` : '') + '</g>';
  }).join('');
  const route = v.route && v.route.length > 1
    ? `<polyline class="mp-route" points="${v.route.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}"/>` : '';
  const marks = (v.marks || []).concat(v.target ? [v.target] : []).map((m) => `<g class="mp-mark ${m.kind}">`
    + `<circle cx="${m.x}" cy="${m.y}" r="${3.4 * u}"/><text x="${m.x}" y="${m.y + 1.2 * u}" font-size="${3.4 * u}">${esc(m.label)}</text></g>`).join('');
  const user = v.user
    ? `<circle class="mp-acc" cx="${v.user.x.toFixed(1)}" cy="${v.user.y.toFixed(1)}" r="${Math.max(v.user.accuracy || 0, u).toFixed(1)}"/>`
      + `<circle class="mp-me" cx="${v.user.x.toFixed(1)}" cy="${v.user.y.toFixed(1)}" r="${(1.8 * u).toFixed(1)}"/>` : '';
  return `<svg class="map" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`
    + `${staticLayer(map)}${gates}${route}${marks}${user}</svg>`;
}

/** Shahar xaritasidagi darvoza (avval tasdiqlangani). */
export function findGate(map, ref) {
  const all = map.gates.filter((g) => g.ref === String(ref));
  return all.find((g) => g.verified) || all[0] || null;
}

export const nearestGate = (map, p) => map.gates.filter((g) => g.verified)
  .reduce((best, g) => (!best || xyDist(g, p) < xyDist(best, p) ? g : best), null);

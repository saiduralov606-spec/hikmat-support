#!/usr/bin/env node
/**
 * Offline xarita ma'lumoti (PLAN 9.3): OpenStreetMap → ixcham JS modul (app/src/pilgrim/map/<shahar>.js).
 * Plitka (tile) yuklab olinmaydi — OSM plitka siyosati offline yuklashni taqiqlaydi. Buning o'rniga kichik hudud
 * uchun xom ma'lumot bir marta olinadi va ilovaning o'zi chizadi. Litsenziya: ODbL 1.0, «© OpenStreetMap».
 *
 *   node tools/fetch_osm.mjs makkah            → Overpass API'dan oladi va modulni yozadi
 *   node tools/fetch_osm.mjs makkah --from f   → oldin saqlangan xom JSON fayldan
 *
 * Koordinatalar mahalliy metrlarda (x — sharqqa, y — janubga), shuning uchun SVG va masofa hisobi oddiy.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const CITIES = {
  makkah: {
    bbox: [21.408, 39.812, 21.437, 39.842],
    inner: [21.416, 39.819, 21.429, 39.833],
    origin: { lat: 21.4225, lng: 39.8262 },
    mosque: /المسجد الحرام|Grand Mosque/,
    kaaba: /^الكعبة$/,
    // Rejadagi rasmiy raqam va nomga mos kelgan darvozalar (PLAN 8.1). Qolganlari — «tekshirilmagan».
    verified: ['1', '79'],
  },
  madinah: {
    bbox: [24.458, 39.598, 24.478, 39.624],
    inner: [24.463, 39.605, 24.473, 39.617],
    origin: { lat: 24.4672, lng: 39.6111 },
    mosque: /المسجد النبوي/,
    kaaba: null,
    verified: ['1', '3', '16', '17', '18', '20', '21', '22', '24', '25', '26', '28', '29', '30', '33', '34', '35', '39', '40', '41'],
  },
};

const MAJOR = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link']);
const PRIMARY = new Set(['primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link']);
const MINOR = new Set(['residential', 'unclassified', 'living_street', 'service', 'road']);
const FOOT = new Set(['footway', 'pedestrian', 'path']);

/** Yo'l sinfi: M — avtomagistral (piyoda emas), P — katta ko'cha, R — kichik ko'cha, F — piyoda yo'li, S — zinapoya. */
export function classify(tags) {
  const h = tags.highway;
  if (MAJOR.has(h)) return 'M';
  if (PRIMARY.has(h)) return 'P';
  if (MINOR.has(h)) return 'R';
  if (FOOT.has(h)) return 'F';
  if (h === 'steps') return 'S';
  return null;
}

/** Piyoda yura oladimi: avtomagistral, avtomobil tunneli, yopiq yo'llar — yo'q. */
export function walkable(cls, tags) {
  if (!cls || cls === 'M') return false;
  if (tags.access === 'no' || tags.access === 'private' || tags.foot === 'no') return false;
  if (tags.tunnel && tags.tunnel !== 'no' && cls !== 'F' && cls !== 'S') return false;
  return true;
}

const QUERY = ({ bbox, inner }) => `[out:json][timeout:120];(way["highway"](${bbox.join(',')});`
  + `way["amenity"="place_of_worship"](${inner.join(',')});relation["amenity"="place_of_worship"](${inner.join(',')});`
  + `node["entrance"](${inner.join(',')});node["name"~"Gate|باب",i](${inner.join(',')}););out body;>;out skel qt;`;

/** Ochiq yo'llarni uchlari bo'yicha ulab, yopiq halqalar yasaydi (relation konturlari uchun). */
export function assembleRings(segments) {
  const rings = [];
  const pool = segments.map((s) => s.slice());
  while (pool.length) {
    let ring = pool.shift();
    let grown = true;
    while (ring[0] !== ring[ring.length - 1] && grown) {
      grown = false;
      for (let i = 0; i < pool.length; i += 1) {
        const s = pool[i];
        const end = ring[ring.length - 1];
        if (s[0] === end) ring = ring.concat(s.slice(1));
        else if (s[s.length - 1] === end) ring = ring.concat(s.slice(0, -1).reverse());
        else continue;
        pool.splice(i, 1);
        grown = true;
        break;
      }
    }
    if (ring.length > 3 && ring[0] === ring[ring.length - 1]) rings.push(ring);
  }
  return rings;
}

export function processOsm(raw, config, city) {
  const elements = raw.elements;
  // Overpass bir nuqtani ikki marta qaytarishi mumkin (teglar bilan va «skel» — teglarsiz): teglisi saqlanadi.
  const nodes = new Map();
  for (const n of elements) {
    if (n.type === 'node' && (!nodes.has(n.id) || n.tags)) nodes.set(n.id, n);
  }
  const waysById = new Map(elements.filter((e) => e.type === 'way').map((w) => [w.id, w]));
  const { lat: lat0, lng: lng0 } = config.origin;
  const kx = Math.cos((lat0 * Math.PI) / 180) * 111320;
  const ky = 110574;
  const proj = (n) => [Math.round((n.lon - lng0) * kx), Math.round((lat0 - n.lat) * ky)];

  const index = new Map();
  const flat = [];
  const idx = (id) => {
    if (!index.has(id)) {
      const [x, y] = proj(nodes.get(id));
      index.set(id, flat.length / 2);
      flat.push(x, y);
    }
    return index.get(id);
  };

  const ways = [];
  for (const w of waysById.values()) {
    if (!w.tags || !w.tags.highway) continue;
    const cls = classify(w.tags);
    if (!cls || !w.nodes.every((id) => nodes.has(id))) continue;
    const tunnel = Boolean(w.tags.tunnel && w.tags.tunnel !== 'no');
    ways.push([cls, walkable(cls, w.tags) ? 1 : 0, tunnel ? 1 : 0, w.nodes.map(idx)]);
  }

  const ringXY = (ids) => ids.flatMap((id) => proj(nodes.get(id)));
  const areas = [];
  for (const e of elements) {
    if (!e.tags || e.tags.amenity !== 'place_of_worship') continue;
    const name = e.tags.name || '';
    const kind = config.mosque.test(name) ? 'mosque' : config.kaaba && config.kaaba.test(name) ? 'kaaba' : null;
    if (!kind) continue;
    if (e.type === 'way' && e.nodes.every((id) => nodes.has(id))) areas.push({ kind, rings: [ringXY(e.nodes)] });
    if (e.type === 'relation') {
      const outer = e.members.filter((m) => m.type === 'way' && m.role !== 'inner').map((m) => waysById.get(m.ref)).filter(Boolean).map((w) => w.nodes);
      const rings = assembleRings(outer).filter((r) => r.every((id) => nodes.has(id)));
      if (rings.length) areas.push({ kind, rings: rings.map(ringXY) });
    }
  }

  const gates = [];
  for (const n of nodes.values()) {
    const t = n.tags;
    if (!t) continue;
    const name = t.name || '';
    if (!(t.entrance || /gate|باب/i.test(name)) || /الكعبة|Kaaba/i.test(name + (t['name:en'] || ''))) continue;
    const ref = (t.ref || (name.match(/\d+/) || [])[0] || '').trim();
    if (!ref && !name) continue;
    const [x, y] = proj(n);
    gates.push({
      ref, ar: name.replace(/\s*[-–]?\s*[\d, ]+$/, '').trim(), en: (t['name:en'] || '').trim(), x, y,
      women: /النساء|women/i.test(name + (t['name:en'] || '')),
      verified: config.verified.includes(ref),
    });
  }
  gates.sort((a, b) => Number(a.ref || 9999) - Number(b.ref || 9999));

  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  for (let i = 0; i < flat.length; i += 2) {
    minX = Math.min(minX, flat[i]); maxX = Math.max(maxX, flat[i]);
    minY = Math.min(minY, flat[i + 1]); maxY = Math.max(maxY, flat[i + 1]);
  }
  return {
    city, origin: config.origin, osmBase: raw.osm3s && raw.osm3s.timestamp_osm_base,
    bounds: { minX, minY, maxX, maxY }, nodes: flat, ways, areas, gates,
  };
}

async function main() {
  const city = process.argv[2];
  const config = CITIES[city];
  if (!config) throw new Error(`shahar: ${Object.keys(CITIES).join(' | ')}`);
  const fromIdx = process.argv.indexOf('--from');
  let raw;
  if (fromIdx > 0) {
    raw = JSON.parse(await readFile(process.argv[fromIdx + 1], 'utf8'));
  } else {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'hamroh-map-build/0.1' },
      body: `data=${encodeURIComponent(QUERY(config))}`,
    });
    if (!res.ok) throw new Error(`Overpass: ${res.status}`);
    raw = await res.json();
  }
  const data = processOsm(raw, config, city);
  const out = join(ROOT, 'app/src/pilgrim/map', `${city}.js`);
  await mkdir(dirname(out), { recursive: true });
  const header = `// Avtomatik yaratilgan: node tools/fetch_osm.mjs ${city}. Qo'lda tahrirlamang.\n`
    + `// Xarita ma'lumoti © OpenStreetMap ishtirokchilari, ODbL 1.0 litsenziyasi ostida (https://www.openstreetmap.org/copyright).\n`;
  await writeFile(out, `${header}export default ${JSON.stringify(data)};\n`);
  const kb = (Buffer.byteLength(JSON.stringify(data)) / 1024).toFixed(0);
  console.log(`✅ ${out}: ${data.ways.length} yo'l, ${data.nodes.length / 2} nuqta, ${data.gates.length} darvoza, ${data.areas.length} hudud, ${kb} KB`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => { console.error('❌', error.message); process.exit(1); });
}

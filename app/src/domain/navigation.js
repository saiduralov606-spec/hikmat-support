// Piyoda navigatsiya — internetsiz (PLAN 7, 9.3). Xarita: tools/fetch_osm.mjs yasagan ma'lumot.
// Qoidalar (xavfsizlik birinchi):
//   - joylashuv aniqligi yomon (>50 m) yoki odam Haram ichida bo'lsa — yo'l ko'rsatilmaydi;
//   - hisoblangan yo'l «tekshirilmagan» deb belgilanadi: darvozalar yopilishi, politsiya to'sig'i, olomon oqimi
//     xaritada yo'q. Tasdiqlangan suratli yo'l (PLAN 8.7) har doim ustun.
import { xyDist, xyBearing, deltaDeg, insideRing } from '../core/geo.js';

export const MAX_ACCURACY_M = 50;
export const MAX_SNAP_M = 150;
export const ARRIVED_M = 30;
/** Tarmoq topilmasa, shu masofagacha to'g'ri yo'nalish ko'rsatiladi (ochiq maydon). */
export const DIRECT_MAX_M = 400;
const TURN_DEG = 35;
const MERGE_M = 20;
const END_QUIET_M = 15;
/** Yo'l turi bo'yicha «qiyinlik»: katta ko'chani kesib o'tish, zinapoya — keksaga og'ir. */
const COST = Object.freeze({ P: 1.15, R: 1, F: 1, S: 2.5 });

export function buildGraph(map) {
  const count = map.nodes.length / 2;
  const adj = Array.from({ length: count }, () => []);
  const walk = new Uint8Array(count);
  const pt = (i) => ({ x: map.nodes[2 * i], y: map.nodes[2 * i + 1] });
  for (const [cls, ok, , ids] of map.ways) {
    if (!ok) continue;
    const k = COST[cls] || 1;
    for (let i = 0; i + 1 < ids.length; i += 1) {
      const a = ids[i];
      const b = ids[i + 1];
      const w = xyDist(pt(a), pt(b)) * k;
      adj[a].push(b, w);
      adj[b].push(a, w);
      walk[a] = 1;
      walk[b] = 1;
    }
  }
  // Bog'langan qismlar: Haram atrofidagi maydon kabi «orolcha»lar ko'cha tarmog'iga ulanmagan bo'lishi mumkin.
  // Yo'l faqat eng katta (asosiy) tarmoqqa ulanadi — aks holda darvoza oldidan yo'l topilmaydi.
  const comp = new Int32Array(count).fill(-1);
  const sizes = [];
  for (let i = 0; i < count; i += 1) {
    if (!walk[i] || comp[i] >= 0) continue;
    const id = sizes.length;
    let size = 0;
    const stack = [i];
    comp[i] = id;
    while (stack.length) {
      const u = stack.pop();
      size += 1;
      for (let k = 0; k < adj[u].length; k += 2) {
        const v = adj[u][k];
        if (comp[v] < 0) { comp[v] = id; stack.push(v); }
      }
    }
    sizes.push(size);
  }
  const main = sizes.indexOf(Math.max(...sizes, 0));
  return { map, adj, walk, pt, count, comp, main };
}

export function nearestNode(graph, p, maxDist = MAX_SNAP_M, mainOnly = false) {
  let best = -1;
  let bestD = maxDist;
  for (let i = 0; i < graph.count; i += 1) {
    if (!graph.walk[i] || (mainOnly && graph.comp[i] !== graph.main)) continue;
    const d = Math.hypot(graph.map.nodes[2 * i] - p.x, graph.map.nodes[2 * i + 1] - p.y);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best < 0 ? null : { i: best, d: bestD };
}

/** Kichik ikkilik uyum (Dijkstra uchun). */
function heap() {
  const keys = [];
  const vals = [];
  return {
    get size() { return keys.length; },
    push(k, v) {
      let i = keys.length;
      keys.push(k); vals.push(v);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (keys[p] <= keys[i]) break;
        [keys[p], keys[i]] = [keys[i], keys[p]]; [vals[p], vals[i]] = [vals[i], vals[p]];
        i = p;
      }
    },
    pop() {
      const top = vals[0];
      const lastK = keys.pop(); const lastV = vals.pop();
      if (keys.length) {
        keys[0] = lastK; vals[0] = lastV;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1; const r = l + 1; let m = i;
          if (l < keys.length && keys[l] < keys[m]) m = l;
          if (r < keys.length && keys[r] < keys[m]) m = r;
          if (m === i) break;
          [keys[m], keys[i]] = [keys[i], keys[m]]; [vals[m], vals[i]] = [vals[i], vals[m]];
          i = m;
        }
      }
      return top;
    },
  };
}

/** Eng qulay piyoda yo'l. Natija: { points:[{x,y}], length } yoki null. */
export function route(graph, from, to) {
  const start = nearestNode(graph, from, MAX_SNAP_M, true);
  const end = nearestNode(graph, to, MAX_SNAP_M, true);
  if (!start || !end) return null;
  const dist = new Float64Array(graph.count).fill(Infinity);
  const prev = new Int32Array(graph.count).fill(-1);
  const q = heap();
  dist[start.i] = 0;
  q.push(0, start.i);
  while (q.size) {
    const u = q.pop();
    if (u === end.i) break;
    const edges = graph.adj[u];
    for (let k = 0; k < edges.length; k += 2) {
      const v = edges[k];
      const nd = dist[u] + edges[k + 1];
      if (nd < dist[v]) { dist[v] = nd; prev[v] = u; q.push(nd, v); }
    }
  }
  if (dist[end.i] === Infinity) return null;
  const ids = [];
  for (let u = end.i; u !== -1; u = prev[u]) ids.push(u);
  ids.reverse();
  const points = [{ x: from.x, y: from.y }, ...ids.map(graph.pt), { x: to.x, y: to.y }];
  return { points, length: pathLength(points) };
}

export function pathLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) total += xyDist(points[i - 1], points[i]);
  return total;
}

/**
 * Burilishlar: chapga / o'ngga, oxirida — yetib kelish. Bir chorrahadagi mayda zigzaglar (MERGE_M ichida)
 * bitta burilishga qo'shiladi; yig'indisi kichik bo'lsa — umuman aytilmaydi (keksaga bitta aniq ko'rsatma).
 */
export function turnSteps(points) {
  const total = pathLength(points);
  const merged = [];
  let walked = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const a = points[i - 1]; const b = points[i]; const c = points[i + 1];
    walked += xyDist(a, b);
    if (xyDist(a, b) < 0.5 || xyDist(b, c) < 0.5) continue;
    const delta = deltaDeg(xyBearing(a, b), xyBearing(b, c));
    const last = merged[merged.length - 1];
    if (last && walked - last.at < MERGE_M) last.delta += delta;
    else merged.push({ at: walked, delta });
  }
  const steps = merged
    .filter((t) => Math.abs(t.delta) >= TURN_DEG && total - t.at > END_QUIET_M)
    .map((t) => ({ turn: t.delta > 0 ? 'right' : 'left', sharp: Math.abs(t.delta) >= 120, at: t.at }));
  steps.push({ turn: 'arrive', at: total });
  return steps;
}

/** Strelka uchun: yo'l bo'ylab ~25 m oldindagi nuqta. */
export function pointAhead(points, meters = 25) {
  let left = meters;
  for (let i = 1; i < points.length; i += 1) {
    const d = xyDist(points[i - 1], points[i]);
    if (d >= left) {
      const t = left / d;
      return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * t, y: points[i - 1].y + (points[i].y - points[i - 1].y) * t };
    }
    left -= d;
  }
  return points[points.length - 1];
}

export const insideMosque = (map, p) => map.areas.some((a) => a.kind === 'mosque' && a.rings.some((r) => insideRing(p, r)));

/**
 * Navigatorning bitta qarori (har GPS yangilanishida).
 * @returns {{ state: 'no-fix'|'inaccurate'|'in-mosque'|'arrived'|'no-route'|'go', ... }}
 */
export function guide(graph, fix, target) {
  if (!fix) return { state: 'no-fix' };
  if (fix.accuracy > MAX_ACCURACY_M) return { state: 'inaccurate', accuracy: fix.accuracy };
  if (insideMosque(graph.map, fix)) return { state: 'in-mosque' };
  const straight = xyDist(fix, target);
  if (straight <= ARRIVED_M) return { state: 'arrived' };
  const r = route(graph, fix, target);
  if (!r) {
    // Ochiq maydon (masjid hovlisi): tarmoq yo'q, lekin manzil yaqin — to'g'ri yo'nalish
    if (straight <= DIRECT_MAX_M) {
      return { state: 'go', direct: true, points: [{ x: fix.x, y: fix.y }, target], length: straight, next: { turn: 'arrive', at: straight }, bearing: xyBearing(fix, target) };
    }
    return { state: 'no-route', straight };
  }
  const steps = turnSteps(r.points);
  return {
    state: 'go', points: r.points, length: r.length, next: steps[0],
    bearing: xyBearing(fix, pointAhead(r.points)),
  };
}

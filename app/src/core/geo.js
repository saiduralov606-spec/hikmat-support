// Geografik hisoblar. Sof funksiyalar.
// Xarita koordinatalari mahalliy metrlarda: x — sharqqa, y — janubga (SVG bilan bir xil yo'nalish).

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const EARTH_M = 6371000;
const KY = 110574;

/** Ikki nuqta orasidagi masofa (metr), {lat, lng}. */
export function distanceM(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** 0..360: shimol — 0, sharq — 90. */
export const normDeg = (d) => ((d % 360) + 360) % 360;
/** -180..180: musbat — soat yo'nalishida (o'ngga). */
export const deltaDeg = (from, to) => normDeg(to - from + 180) - 180;

/** Mahalliy proyeksiya: kichik hudud (bir necha km) uchun aniqligi metr atrofida. */
export function makeProjection(origin) {
  const kx = Math.cos(rad(origin.lat)) * 111320;
  return {
    toXY: (p) => ({ x: (p.lng - origin.lng) * kx, y: (origin.lat - p.lat) * KY }),
    toLatLng: (p) => ({ lat: origin.lat - p.y / KY, lng: origin.lng + p.x / kx }),
  };
}

export const xyDist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
/** XY tekislikdagi yo'nalish (kompas darajasida). */
export const xyBearing = (a, b) => normDeg(deg(Math.atan2(b.x - a.x, a.y - b.y)));

/** Nuqta ko'pburchak ichidami (tekis massiv: x0,y0,x1,y1,…). */
export function insideRing(p, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i]; const yi = ring[i + 1]; const xj = ring[j]; const yj = ring[j + 1];
    if ((yi > p.y) !== (yj > p.y) && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Keksa odam piyoda: ~50 m/daqiqa (olomon va issiqni hisobga olib). */
export const walkMinutes = (meters) => Math.max(1, Math.round(meters / 50));

// Namoz vaqtlari — internetsiz, astronomik hisob (PLAN 6.1: «Асрга 30 дақиқа қолди»).
// Usul: Umm al-Qura (Makka va Madinadagi Haram jadvali): Bomdod — quyosh ufqdan 18,5° pastda,
// Asr — soya uzunligi 1 (Haram imomi bo'yicha), Xufton — Shomdan 90 daqiqa keyin (Ramazonda 120).
// Natija taxminiy (±2 daqiqa): asosiy — Haramdagi azon. Sof funksiya.

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const fix = (a, b) => { const v = a - b * Math.floor(a / b); return v < 0 ? v + b : v; };

export const CITY_COORDS = Object.freeze({
  makkah: { lat: 21.4225, lng: 39.8262, tz: 3 },
  madinah: { lat: 24.4672, lng: 39.6111, tz: 3 },
});
export const PRAYERS = Object.freeze(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']);

function julianDay(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const ra = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - ra };
}

/**
 * @param {string} isoDate  'YYYY-MM-DD' (mahalliy sana)
 * @param {{lat:number,lng:number,tz:number}} place
 * @param {{ramadan?: boolean}} [opts]
 * @returns {{fajr:number,sunrise:number,dhuhr:number,asr:number,maghrib:number,isha:number}} kun boshidan daqiqalar
 */
export function prayerTimes(isoDate, place, opts = {}) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const jd = julianDay(y, m, d) - place.lng / (15 * 24);
  const at = (hours) => sunPosition(jd + hours / 24);
  const noon = (t) => fix(12 - at(t).eqt, 24);
  const angleTime = (angle, t, before) => {
    const { decl } = at(t);
    const cosH = (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(place.lat))) / (Math.cos(rad(decl)) * Math.cos(rad(place.lat)));
    const h = deg(Math.acos(Math.max(-1, Math.min(1, cosH)))) / 15;
    return noon(t) + (before ? -h : h);
  };
  const asrTime = (t) => {
    const { decl } = at(t);
    const angle = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(place.lat - decl))))));
    return angleTime(angle, t, false);
  };
  // Ikki marta: birinchi taxmin bilan quyosh holatini aniqlashtirish
  let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18 };
  for (let pass = 0; pass < 2; pass += 1) {
    t = {
      fajr: angleTime(18.5, t.fajr, true),
      sunrise: angleTime(0.833, t.sunrise, true),
      dhuhr: noon(t.dhuhr),
      asr: asrTime(t.asr),
      maghrib: angleTime(0.833, t.maghrib, false),
    };
  }
  const local = (h) => Math.round((h + place.tz - place.lng / 15) * 60);
  const out = {
    fajr: local(t.fajr), sunrise: local(t.sunrise), dhuhr: local(t.dhuhr) + 1, asr: local(t.asr), maghrib: local(t.maghrib) + 1,
  };
  out.isha = out.maghrib + (opts.ramadan ? 120 : 90);
  return out;
}

/** Saudiya vaqti (UTC+3, yozgi vaqt yo'q): { date: 'YYYY-MM-DD', minutes }. Telefon soati qayerda bo'lmasin. */
export function saudiClock(nowMs) {
  const d = new Date(nowMs + 3 * 3600 * 1000);
  const p2 = (n) => String(n).padStart(2, '0');
  return {
    date: `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`,
    minutes: d.getUTCHours() * 60 + d.getUTCMinutes(),
  };
}

/** 965 → '16:05' */
export const fmtMinutes = (min) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
/** '16:05' → 965 */
export const parseHM = (s) => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };

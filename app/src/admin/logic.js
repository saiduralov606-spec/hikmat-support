// Admin panel mantig'i — sof funksiyalar (testlanadi).
import { latToCyr } from '../core/uz.js';

/** Adashtiradigan belgilarsiz (0/O, 1/I/L yo'q): telefondan kiritish oson. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** 8 belgili tasodifiy kod, kriptografik tasodif bilan. */
export function makeCode(crypto = globalThis.crypto) {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  // modulo og'ishi: 256 % 31 kichik — kod uchun ahamiyatsiz, lekin baribir rad etib qayta olamiz
  let out = '';
  let i = 0;
  while (out.length < 8) {
    if (i >= bytes.length) { crypto.getRandomValues(bytes); i = 0; }
    const b = bytes[i++];
    if (b < 248) out += CODE_ALPHABET[b % CODE_ALPHABET.length];
  }
  return out;
}
export const formatCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;
export const normalizeCode = (value) => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/** sha256(kod) hex — server claim_enrollment bilan aynan bir xil. Kodning o'zi serverga yuborilmaydi. */
export async function hashCode(code, subtle = globalThis.crypto.subtle) {
  const data = new TextEncoder().encode(normalizeCode(code));
  const buf = await subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Ko'rinadigan ID: HT-2612-A-017 */
export function personCode(tripCode, letter, n) {
  return `HT-${tripCode}-${letter || 'A'}-${String(n).padStart(3, '0')}`;
}
export function nextNumber(people, tripCode, letter) {
  const prefix = `HT-${tripCode}-${letter}-`;
  return people.filter((p) => p.code.startsWith(prefix)).reduce((max, p) => Math.max(max, Number(p.code.slice(prefix.length)) || 0), 0) + 1;
}

const GENDER = { f: 'f', m: 'm', ayol: 'f', erkak: 'm', a: 'f', e: 'm', ж: 'f', э: 'm', female: 'f', male: 'm' };
const PHONE = { smart: 'smart', smartfon: 'smart', button: 'button', tugmali: 'button', none: 'none', yoq: 'none', "yo'q": 'none', 'yoʻq': 'none' };
const TIER = { green: 'green', yashil: 'green', yellow: 'yellow', sariq: 'yellow', red: 'red', qizil: 'red' };
export const CSV_COLUMNS = Object.freeze(['ism_lotin', 'ism_kirill', 'jins', 'tugilgan_yil', 'telefon_turi', 'daraja', 'xona', 'telefon']);

/**
 * Excel'dan nusxa (tab), CSV (vergul yoki nuqta-vergul). Birinchi qator — sarlavha (CSV_COLUMNS nomlari).
 * @returns {{ rows: Array<Object>, errors: Array<string> }}
 */
export function parsePeopleCsv(text) {
  // Qatorni butunlay trim qilmaymiz: Excel'dagi bo'sh birinchi katak (tab) yo'qolsa, ustunlar surilib ketadi
  const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return { rows: [], errors: ['Boʻsh'] };
  const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',';
  const head = lines[0].split(sep).map((h) => h.trim().toLowerCase());
  if (!head.includes('ism_lotin') || !head.includes('jins')) return { rows: [], errors: ['Sarlavhada «ism_lotin» va «jins» ustunlari boʻlishi shart'] };
  const rows = [];
  const errors = [];
  lines.slice(1).forEach((line, i) => {
    const cells = line.split(sep).map((c) => c.trim());
    const get = (k) => { const j = head.indexOf(k); return j >= 0 ? cells[j] || '' : ''; };
    const nameLat = get('ism_lotin');
    const gender = GENDER[get('jins').toLowerCase()];
    if (!nameLat) { errors.push(`${i + 2}-qator: ism yoʻq`); return; }
    if (!gender) { errors.push(`${i + 2}-qator: jins «ayol» yoki «erkak» boʻlsin`); return; }
    const year = Number(get('tugilgan_yil'));
    rows.push({
      name_lat: nameLat,
      name_cyr: get('ism_kirill') || latToCyr(nameLat),
      gender,
      birth_year: year > 1900 && year < 2030 ? year : null,
      phone_kind: PHONE[get('telefon_turi').toLowerCase()] || 'smart',
      // Standart xavfsiz tomonga: 60+ — sariq (navigatorsiz, kasalxona tekshiruvi ertaroq); admin o'zgartira oladi
      tier: TIER[get('daraja').toLowerCase()] || (year && new Date().getFullYear() - year >= 60 ? 'yellow' : 'green'),
      room: get('xona') || null,
      phone: get('telefon') || null,
    });
  });
  return { rows, errors };
}

/** T−72 soat tayyorlik (PLAN 4.6): admin panelda yashil/qizil ro'yxat. */
export function readiness({ company, trip, cities, points, groups, people, devices }) {
  const items = [];
  const add = (ok, text) => items.push({ ok: Boolean(ok), text });
  add(company && company.hotline_display, 'Ishonch raqami kiritilgan');
  const current = cities.find((c) => c.city === trip.current_city);
  add(current, 'Joriy shahar maʼlumoti bor');
  for (const c of cities) {
    const label = c.city === 'makkah' ? 'Makka' : 'Madina';
    add(c.hotel_name_ar && c.hotel_name_en, `${label}: mehmonxona nomi (arabcha va inglizcha)`);
    add(c.lat != null && c.lng != null, `${label}: mehmonxona joyi xaritada`);
    add(points.some((p) => p.city === c.city), `${label}: uchrashuv darvozasi`);
  }
  add(groups.length, 'Kamida bitta guruh');
  for (const g of groups) {
    const members = people.filter((p) => p.group_id === g.id);
    add(members.some((p) => p.role === 'leader'), `${g.name_lat}: boshliq tayinlangan`);
    add(members.some((p) => p.role === 'assistant'), `${g.name_lat}: ayol yordamchi tayinlangan`);
  }
  const pilgrims = people.filter((p) => p.role === 'pilgrim' || p.role === 'captain');
  add(pilgrims.length, `Ziyoratchilar kiritilgan (${pilgrims.length})`);
  const active = new Set(devices.filter((d) => !d.revoked_at).map((d) => d.person_id));
  const smart = pilgrims.filter((p) => p.phone_kind === 'smart');
  const enrolled = smart.filter((p) => active.has(p.id)).length;
  add(smart.length && enrolled === smart.length, `Telefonlar ulangan: ${enrolled}/${smart.length}`);
  add(pilgrims.every((p) => p.room), `Xona raqamlari: ${pilgrims.filter((p) => p.room).length}/${pilgrims.length}`);
  return { items, ok: items.every((i) => i.ok) };
}

/** Tasdiqlangan darvozalar uchun tayyor nomlar (admin o'zgartirishi mumkin). */
export const GATE_NAMES = Object.freeze({
  makkah: {
    1: { cyr: 'Қирол Абдулазиз дарвозаси', lat: 'Qirol Abdulaziz darvozasi', ar: 'باب الملك عبد العزيز' },
    79: { cyr: 'Қирол Фаҳд дарвозаси', lat: 'Qirol Fahd darvozasi', ar: 'باب الملك فهد' },
  },
  madinah: {
    1: { cyr: 'Бобус-салом', lat: 'Bobus-salom', ar: 'باب السلام' },
    20: { cyr: 'Қирол Фаҳд дарвозаси', lat: 'Qirol Fahd darvozasi', ar: 'باب الملك فهد' },
    33: { cyr: 'Қирол Абдулазиз дарвозаси', lat: 'Qirol Abdulaziz darvozasi', ar: 'باب الملك عبد العزيز' },
    41: { cyr: 'Бақиъ дарвозаси', lat: 'Baqiʼ darvozasi', ar: 'باب البقيع' },
  },
});

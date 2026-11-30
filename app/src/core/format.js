// Formatlash yordamchilari. Sof funksiyalar: DOM va global holatga bog'liq emas.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** HTML ga qo'yishdan oldin har qanday tashqi qiymatni xavfsiz qiladi. */
export const esc = (value) => String(value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

export const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

/** '2027-03-10' → '10-mart 2027' */
export function fmtDate(iso, withYear = true) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return '';
  return `${d}-${MONTHS[m - 1]}${withYear ? ` ${y}` : ''}`;
}

/** Bir yil ichida yilni bir marta yozadi: '10-mart – 24-mart 2027' */
export function fmtRange(from, to) {
  if (!from || !to) return '';
  return from.slice(0, 4) === to.slice(0, 4) ? `${fmtDate(from, false)} – ${fmtDate(to)}` : `${fmtDate(from)} – ${fmtDate(to)}`;
}

/** 1450 → '1 450' (tor bo'shliq bilan, qatorga bo'linmaydi) */
export const fmtPrice = (n) => Number(n).toLocaleString('ru-RU').replace(/ /g, ' ');

/** '+998936550923' → '+998 93 655 09 23' */
export function fmtPhone(e164) {
  const m = /^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(e164 || '');
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : String(e164 || '');
}

export const initials = (name) =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'HT';

/** 'Viza, aviabilet; mehmonxona' → ['Viza', 'aviabilet', 'mehmonxona'] */
export const splitList = (s) => String(s || '').split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean);

export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

/** Bugungi sana berilgan vaqt zonasida, YYYY-MM-DD ko'rinishida. */
export function todayISO(timeZone = 'Asia/Tashkent', now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

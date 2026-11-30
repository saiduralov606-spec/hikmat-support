// Paketlar bo'yicha biznes qoidalari. Server (WF-07) ham xuddi shu qoidalarni qo'llaydi.
import { daysBetween } from '../core/format.js';

/** Mijozga faqat faol va xodim tekshirgan paket ko'rinadi. */
export const isVisible = (pkg) => pkg.status === 'active' && Boolean(pkg.verified);

/** Narx faqat amal qilish muddati o'tmagan bo'lsa ko'rsatiladi. */
export const isPriceValid = (pkg, today) => Boolean(pkg.valid) && pkg.valid >= today;

export const byDeparture = (a, b) => String(a.dep).localeCompare(String(b.dep));

export const durationDays = (pkg) => (pkg.dep && pkg.ret ? daysBetween(pkg.dep, pkg.ret) + 1 : '');

export const REQUIRED_FIELDS = Object.freeze(['title', 'cat', 'country', 'from', 'dep', 'ret', 'price', 'cur', 'basis', 'valid', 'inc', 'exc']);

/** Nashr qilishdan oldingi tekshiruvlar: [kalit, bajarildimi] */
export function publishChecks(pkg, today) {
  const filled = REQUIRED_FIELDS.every((k) => pkg[k] !== '' && pkg[k] != null);
  return [
    ['required', filled],
    ['price_valid', isPriceValid(pkg, today)],
    ['verified', Boolean(pkg.verified)],
  ];
}

export const canPublish = (pkg, today) => publishChecks(pkg, today).every(([, ok]) => ok);

/** Admin ro'yxati uchun: mijoz paketni qanday ko'radi. */
export function visibilityOf(pkg, today) {
  if (!isVisible(pkg)) return 'hidden';
  return isPriceValid(pkg, today) ? 'live' : 'no_price';
}

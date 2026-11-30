// Kiritilgan ma'lumotni tekshirish. Server (WF-22) ham xuddi shu qoidalarni qayta tekshiradi.

/** Har qanday yozuvdan E.164 (+998XXXXXXXXX) yasaydi. Yaroqsiz bo'lsa null. */
export function normalizePhone(input) {
  let digits = String(input || '').replace(/\D/g, '');
  if (digits.length === 9) digits = `998${digits}`;
  return /^998\d{9}$/.test(digits) ? `+${digits}` : null;
}

/** 2–60 belgi, harf bilan boshlanadi; harf, bo'shliq, tire va apostroflar. */
export const isValidName = (value) => /^[\p{L}][\p{L}\s'ʻʼ-]{1,59}$/u.test(String(value || '').trim());

export const isValidTravelers = (n) => Number.isInteger(n) && n >= 1 && n <= 100;

/** '1 500' yoki '1500.50' → 1500.5; yaroqsiz yoki manfiy bo'lsa null. */
export function parseAmount(value) {
  const n = Number(String(value || '').replace(/[\s ]/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

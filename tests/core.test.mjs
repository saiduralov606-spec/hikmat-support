import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc, fmtDate, fmtRange, fmtPhone, initials, splitList, daysBetween, todayISO } from '../app/src/core/format.js';
import { normalizePhone, isValidName, isValidTravelers, parseAmount } from '../app/src/core/validate.js';
import { createI18n } from '../app/src/core/i18n.js';
import { createPrefs } from '../app/src/core/prefs.js';

test('esc: HTML maxsus belgilarini zararsizlantiradi', () => {
  assert.equal(esc('<img src=x onerror="a">&\''), '&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;');
});

test('sanalar: oʻzbekcha format va oraliq', () => {
  assert.equal(fmtDate('2027-03-10'), '10-mart 2027');
  assert.equal(fmtRange('2027-03-10', '2027-03-24'), '10-mart – 24-mart 2027');
  assert.equal(fmtRange('2026-12-28', '2027-01-05'), '28-dekabr 2026 – 5-yanvar 2027');
  assert.equal(fmtDate(''), '');
  assert.equal(daysBetween('2027-03-10', '2027-03-24'), 14);
});

test('todayISO: Toshkent vaqti bilan', () => {
  // 2026-11-30 21:00 UTC = 2026-12-01 02:00 Toshkent
  assert.equal(todayISO('Asia/Tashkent', new Date('2026-11-30T21:00:00Z')), '2026-12-01');
});

test('telefon: normallashtirish va koʻrinish', () => {
  assert.equal(normalizePhone('90 123 45 67'), '+998901234567');
  assert.equal(normalizePhone('+998 (90) 123-45-67'), '+998901234567');
  assert.equal(normalizePhone('12345'), null);
  assert.equal(normalizePhone(''), null);
  assert.equal(fmtPhone('+998936550923'), '+998 93 655 09 23');
});

test('ism, kishilar soni, summa', () => {
  assert.equal(isValidName('Aziz Karimov'), true);
  assert.equal(isValidName("Oʻgʻiloy Ma'murova"), true);
  assert.equal(isValidName('A'), false);
  assert.equal(isValidName('123'), false);
  assert.equal(isValidTravelers(3), true);
  assert.equal(isValidTravelers(0), false);
  assert.equal(isValidTravelers(101), false);
  assert.equal(parseAmount('1 500'), 1500);
  assert.equal(parseAmount('1500,5'), 1500.5);
  assert.equal(parseAmount('-5'), null);
  assert.equal(parseAmount('abc'), null);
});

test('yordamchilar: initials, splitList', () => {
  assert.equal(initials('Aziz Karimov'), 'AK');
  assert.equal(initials(''), 'HT');
  assert.deepEqual(splitList('Viza, aviabilet;\nmehmonxona, '), ['Viza', 'aviabilet', 'mehmonxona']);
});

test('i18n: kalit, oʻzgaruvchi escape, yoʻq kalit', () => {
  const { t, L, plain } = createI18n({ a: { hi: 'Salom, {name}!', b: '<b>{x}</b>' }, labels: { cat: { umrah: 'Umra' } } });
  assert.equal(t('a.hi', { name: '<script>' }), 'Salom, &lt;script&gt;!');
  assert.equal(L('cat', 'umrah'), 'Umra');
  assert.equal(t('a.none'), '[a.none]');
  assert.equal(plain('a.b', { x: 'ok' }), 'ok');
});

test('prefs: shrift oʻlchami saqlanadi, notoʻgʻri qiymat rad etiladi', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const prefs = createPrefs(storage);
  assert.equal(prefs.textScale, 1);
  assert.equal(prefs.setTextScale(1.25), true);
  assert.equal(createPrefs(storage).textScale, 1.25);
  assert.equal(prefs.setTextScale(3), false);
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(createPrefs(broken).textScale, 1);
  assert.equal(createPrefs(broken).setTextScale(1.125), true);
});

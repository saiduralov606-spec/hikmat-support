#!/usr/bin/env node
/**
 * HIKMAT TRAVEL — Phase 3 matnlar va interfeys tekshiruvi.
 *
 *   node tools/check_texts.js         — tekshirish (xato bo'lsa exit 1)
 *   node tools/check_texts.js --fix   — oʻ/gʻ va tutuq belgisini (ʼ) normallashtirish, keyin tekshirish
 *
 * Tekshiradi:
 *   1. texts.uz.json: JSON, placeholder sintaksisi, HTML teglari, uzunliklar, tugma matni uzunligi,
 *      qo'lda yozilgan narx/sana, apostrof normallashuvi
 *   2. docs/PHASE3_*.md dagi har bir `t:bo'lim.kalit` lug'atda borligi; ishlatilmagan kalitlar (ogohlantirish)
 *   3. callbacks.json: format va 64 bayt chegarasi
 *   4. bot_profile.json: BotFather chegaralari
 *   5. Brend ranglari: WCAG kontrast (PHASE3_MINIAPP_UX.md §1 dagi da'volar)
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FIX = process.argv.includes('--fix');
const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// ---------- 0. Apostrof normallashtirish ----------
const TEXTS_PATH = 'bot/texts.uz.json';
// Lookahead: keyingi harf iste'mol qilinmaydi, shuning uchun "noto'g'ri" kabi ketma-ket holatlar ham topiladi
const APOS_RE = /([A-Za-z])'(?=[A-Za-z])/g;
function normalizeApostrophes(s) {
  return s.replace(APOS_RE, (_, a) => ((a === 'o' || a === 'O' || a === 'g' || a === 'G') ? a + 'ʻ' : a + 'ʼ'));
}
const PROFILE_PATH = 'bot/bot_profile.json';
if (FIX) {
  for (const p of [TEXTS_PATH, PROFILE_PATH]) {
    const before = read(p);
    const fixed = normalizeApostrophes(before);
    if (fixed !== before) {
      fs.writeFileSync(path.join(ROOT, p), fixed, 'utf8');
      console.log(`🔧 --fix: ${p} — apostroflar normallashtirildi`);
    }
  }
}
const raw = read(TEXTS_PATH);

// ---------- 1. Lug'at ----------
let texts;
try { texts = JSON.parse(raw); } catch (e) { console.error('❌ texts.uz.json JSON xato: ' + e.message); process.exit(1); }

const flat = {};
(function walk(obj, prefix) {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('_')) continue;
    const key = prefix ? prefix + '.' + k : k;
    if (typeof v === 'string') flat[key] = v;
    else if (v && typeof v === 'object') walk(v, key);
    else err(`${key}: kutilmagan tur`);
  }
})(texts, '');

const ALLOWED_TAGS = new Set(['b', 'i', 'u', 's', 'code', 'a']);
const MONEY_RE = /\d[\d\s.,]*\s?(USD|UZS|\$|so[ʻ']m|сум)/i;
const DATE_RE = /\b\d{4}-\d{2}-\d{2}\b/;
const placeholders = new Set();

for (const [key, val] of Object.entries(flat)) {
  if (!val.trim()) err(`${key}: bo'sh matn`);
  if (val.length > 4096) err(`${key}: ${val.length} belgi > 4096 (Telegram chegarasi)`);

  // placeholder
  const opens = (val.match(/\{/g) || []).length, closes = (val.match(/\}/g) || []).length;
  if (opens !== closes) err(`${key}: { } juftligi buzilgan`);
  for (const m of val.matchAll(/\{([^{}]*)\}/g)) {
    if (!/^[a-z][a-z0-9_]*$/.test(m[1])) err(`${key}: noto'g'ri placeholder {${m[1]}}`);
    placeholders.add(m[1]);
  }

  // HTML
  const stack = [];
  for (const m of val.matchAll(/<\/?([a-zA-Z]+)[^>]*>/g)) {
    const tag = m[1].toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) { err(`${key}: ruxsat etilmagan HTML teg <${tag}>`); continue; }
    if (m[0].startsWith('</')) { if (stack.pop() !== tag) err(`${key}: </${tag}> juftsiz`); }
    else stack.push(tag);
  }
  if (stack.length) err(`${key}: yopilmagan teg <${stack.join('>, <')}>`);

  // qo'lda yozilgan narx / sana (misollardan tashqari)
  for (const [re, what] of [[MONEY_RE, 'narx'], [DATE_RE, 'sana']]) {
    const m = val.match(re);
    if (m) {
      const before = val.slice(Math.max(0, m.index - 30), m.index).toLowerCase();
      if (!before.includes('masalan')) err(`${key}: qo'lda yozilgan ${what} "${m[0]}" — faqat {placeholder} orqali`);
    }
  }

  // apostrof
  if (APOS_RE.test(val)) { APOS_RE.lastIndex = 0; err(`${key}: to'g'ri apostrof (') — "node tools/check_texts.js --fix" ni ishga tushiring`); }
  APOS_RE.lastIndex = 0;

  // tugma uzunligi
  const isButton = /(^|\.)btn_/.test(key) || key.startsWith('labels.lost_reason.') || key.startsWith('labels.category.');
  if (isButton) {
    const len = Array.from(val).length;
    if (len > 32) err(`${key}: tugma matni ${len} belgi > 32`);
    else if (len > 26) warn(`${key}: tugma matni ${len} belgi — 2 ustunli menyuda qisqarishi mumkin`);
  }
}

// ---------- 2. Hujjatlardagi havolalar ----------
const docs = fs.readdirSync(path.join(ROOT, 'docs')).filter(f => /^PHASE3_.*\.md$/.test(f));
const used = new Set();
for (const f of docs) {
  const content = read('docs/' + f);
  for (const m of content.matchAll(/`t:([a-z_]+\.[a-z0-9_.]+)`/g)) {
    used.add(m[1]);
    if (!(m[1] in flat)) err(`docs/${f}: t:${m[1]} lug'atda yo'q`);
  }
}
// Ilova kodi ham lug'atdan foydalanadi: t('bo'lim.kalit') / plain('bo'lim.kalit')
const APP_DIR = 'app/src';
function listJs(dir) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((d) => {
    const rel = `${dir}/${d.name}`;
    if (d.isDirectory()) return d.name === 'generated' ? [] : listJs(rel);
    return d.name.endsWith('.js') ? [rel] : [];
  });
}
for (const file of listJs(APP_DIR)) {
  const src = read(file);
  for (const m of src.matchAll(/\b(?:t|plain)\('([a-z_]+\.[a-z0-9_.]+)'[,)]/g)) {
    used.add(m[1]);
    if (!(m[1] in flat)) err(`${file}: '${m[1]}' lug'atda yo'q`);
  }
  // dinamik kalitlar: t('miniapp.tab_' + k), t('miniapp.how_' + i)
  for (const m of src.matchAll(/\b(?:t|plain)\('([a-z_]+\.[a-z0-9_]+_)'\s*\+/g)) {
    Object.keys(flat).filter((k) => k.startsWith(m[1])).forEach((k) => used.add(k));
  }
  // satr sifatida uzatilgan kalitlar: error = 'miniapp.form_phone_invalid'
  for (const m of src.matchAll(/'((?:chat|common|ai|flow|miniapp|staff|support)\.[a-z0-9_]+)'(?!\s*\+)/g)) {
    used.add(m[1]);
    if (!(m[1] in flat)) err(`${file}: '${m[1]}' lug'atda yo'q`);
  }
}
const unused = Object.keys(flat).filter(k => !k.startsWith('labels.') && !used.has(k));

// ---------- 3. callback_data ----------
const cb = JSON.parse(read('bot/callbacks.json'));
const CB_RE = new RegExp(cb._meta.regex);
const seenPatterns = new Set();
let cbMax = 0;
for (const it of cb.items) {
  if (seenPatterns.has(it.pattern)) err(`callbacks: takroriy pattern ${it.pattern}`);
  seenPatterns.add(it.pattern);
  const bytes = Buffer.byteLength(it.example, 'utf8');
  cbMax = Math.max(cbMax, bytes);
  if (bytes > 64) err(`callbacks: ${it.example} = ${bytes} bayt > 64`);
  if (!CB_RE.test(it.example)) err(`callbacks: ${it.example} formatga mos emas`);
  if (it.actor === 'staff' && !it.roles && !it.owner_check) err(`callbacks: ${it.pattern} — xodim amali uchun roles yoki owner_check yo'q`);
}

// ---------- 4. BotFather ----------
const prof = JSON.parse(read(PROFILE_PATH));
const len = (s) => Array.from(s).length;
for (const s of [prof.about_text, prof.description, ...prof.commands_default.map(c => c.description), ...prof.commands_staff.items.map(c => c.description)]) {
  if (APOS_RE.test(s)) err(`bot_profile: to'g'ri apostrof — "${s.slice(0, 30)}..." (--fix)`);
  APOS_RE.lastIndex = 0;
}
if (len(prof.about_text) > 120) err(`bot_profile.about_text: ${len(prof.about_text)} > 120`);
if (len(prof.description) > 512) err(`bot_profile.description: ${len(prof.description)} > 512`);
if (len(prof.test.name) > 64) err('bot_profile.test.name > 64');
if (!/^[A-Za-z][A-Za-z0-9_]{3,30}bot$/i.test(prof.test.username)) err('bot_profile.test.username: Telegram talabiga mos emas (5–32 belgi, "bot" bilan tugaydi)');
for (const c of [...prof.commands_default, ...prof.commands_staff.items]) {
  if (!/^[a-z0-9_]{1,32}$/.test(c.command)) err(`buyruq /${c.command}: format xato`);
  if (len(c.description) < 3 || len(c.description) > 256) err(`buyruq /${c.command}: tavsif 3–256 belgi bo'lishi kerak`);
}
const helpText = flat['chat.help'] || '';
for (const c of prof.commands_default) {
  if (c.command !== 'start' && !helpText.includes('/' + c.command)) warn(`chat.help da /${c.command} yo'q`);
}

// ---------- 5. Kontrast ----------
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
    v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// app/styles/app.css tokenlari (dizayn v3, 45+). Asosiy va ikkinchi darajali matn — AAA (7:1), qolganlari — AA (4.5:1).
const PAIRS = [
  ['yorug\' ink / bg', '#1B1F27', '#F5F7FA', 7],
  ['yorug\' muted / surface', '#4A5260', '#FFFFFF', 7],
  ['yorug\' muted / bg', '#4A5260', '#F5F7FA', 7],
  ['yorug\' on-brand / brand', '#1B1F27', '#D6A84F', 7],
  ['yorug\' brand-text / surface', '#7A5C16', '#FFFFFF', 4.5],
  ['yorug\' brand-text / brand-bg', '#7A5C16', '#F7EEDB', 4.5],
  ['yorug\' muted / surface-2', '#4A5260', '#EEF1F5', 4.5],
  ['yorug\' danger / danger-bg', '#A8231C', '#FBE9E7', 4.5],
  ['yorug\' ok / ok-bg', '#1A6E45', '#E4F3EA', 4.5],
  ['yorug\' warn / warn-bg', '#8A5200', '#FBF0DC', 4.5],
  ['tun on-night / night', '#F5EFE3', '#0E1A2B', 7],
  ['tun on-night-muted / night-2', '#C3CAD4', '#1B2F4B', 7],
  ['tun gold-2 / night-2', '#E9C77B', '#1B2F4B', 4.5],
  ['qorong\'i ink / surface', '#F0F2F5', '#171B21', 7],
  ['qorong\'i muted / surface', '#B4BCC8', '#171B21', 7],
  ['qorong\'i muted / bg', '#B4BCC8', '#0F1216', 7],
  ['qorong\'i brand-text / surface', '#E2BC6A', '#171B21', 4.5],
  ['qorong\'i muted / surface-2', '#B4BCC8', '#1F252E', 4.5],
  ['qorong\'i danger / danger-bg', '#F49690', '#2E1716', 4.5],
  ['qorong\'i ok / ok-bg', '#5BD098', '#12291E', 4.5],
  ['qorong\'i warn / warn-bg', '#F3BE6A', '#2D2414', 4.5],
];
const contrastReport = PAIRS.map(([name, fg, bg, min]) => {
  const r = contrast(fg, bg);
  if (r < min) err(`kontrast ${name}: ${r.toFixed(2)} < ${min}`);
  return `${name}: ${r.toFixed(2)}`;
});

// ---------- Natija ----------
console.log(`Matnlar: ${Object.keys(flat).length} kalit · placeholderlar: ${placeholders.size} · hujjat havolalari: ${used.size}`);
console.log(`Callback: ${cb.items.length} ta, eng uzuni ${cbMax} bayt · Buyruqlar: ${prof.commands_default.length} + ${prof.commands_staff.items.length} (xodim)`);
console.log('Kontrast: ' + contrastReport.join(' | '));
console.log(`Placeholderlar: ${[...placeholders].sort().join(', ')}`);
if (unused.length) console.log(`ℹ️  Hujjatlarda havola qilinmagan kalitlar (${unused.length}): ${unused.join(', ')}`);
warns.forEach(w => console.log('⚠️  ' + w));
if (errors.length) {
  errors.forEach(e => console.log('❌ ' + e));
  console.log(`\nNATIJA: ${errors.length} xato`);
  process.exit(1);
}
console.log('\n✅ NATIJA: xato yo\'q');

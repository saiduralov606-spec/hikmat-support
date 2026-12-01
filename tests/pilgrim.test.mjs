import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPilgrimApp, defaultScale } from '../app/src/pilgrim/app.js';
import { TEXTS, CARDS, arabicDigits } from '../app/src/pilgrim/texts.js';
import { SAMPLE_TRIP } from '../app/src/pilgrim/sample-trip.js';
import { summarize } from '../app/src/pilgrim/facilitator.js';
import { newId } from '../app/src/pilgrim/runtime.js';
import { createOutbox, createLocalStore } from '../app/src/data/outbox.js';
import { createDrillServer } from '../app/src/data/drill-server.js';

const LATIN = /[A-Za-z]/;
const CYRILLIC = /[Ѐ-ӿ]/;
const placeholders = (s) => (s.match(/\{[a-z]+\}/g) || []).sort().join(',');
const textOf = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
const microtasks = () => new Promise((resolve) => setImmediate(resolve));

function memoryStorage() {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}

/** Soxta vaqt va rejalashtiruvchi bilan to'liq ilova: mashq serveri + navbat + yadro. */
function harness({ persona, online = true, autoCall = false, storage = memoryStorage(), trip = SAMPLE_TRIP } = {}) {
  let t = 1_000_000;
  let seq = 0;
  const queue = [];
  const clock = { now: () => t };
  const schedule = (fn, ms) => queue.push({ at: t + ms, fn });
  const server = createDrillServer({ now: clock.now, schedule, latencyMs: 500 });
  server.setOnline(online);
  const calls = [];
  const device = {
    can: { autoCall }, vibrate() {}, keepAwake: async () => null, locateOnce: async () => null,
    dial: (tel) => calls.push(tel),
  };
  const styleRoot = { style: { props: {}, setProperty(k, v) { this.props[k] = v; } } };
  let app;
  const outbox = createOutbox({
    store: createLocalStore(null), transport: server.transport, now: clock.now, newId: () => `ID-${++seq}`,
    onSent: (item) => app.receive({ type: 'sent', item }),
    onFailed: (item, error) => app.receive({ type: 'failed', item, error }),
  });
  const root = { innerHTML: '' };
  app = createPilgrimApp({ root, styleRoot, trip, device, outbox, clock, newId: () => `SOS-${++seq}`, storage, drill: true });
  if (persona) app.setPersona(persona);
  app.start();

  async function runDue() {
    for (let guard = 0; guard < 50; guard += 1) {
      await microtasks();
      const due = queue.filter((q) => q.at <= t);
      if (!due.length) return;
      due.forEach((q) => queue.splice(queue.indexOf(q), 1));
      due.forEach((q) => q.fn());
    }
  }
  async function advance(ms, step = 250) {
    for (let left = ms; left > 0; left -= step) {
      t += Math.min(step, left);
      app.tick();
      await runDue();
    }
    await runDue();
  }
  return { app, root, server, outbox, styleRoot, calls, advance, html: () => root.innerHTML, text: () => textOf(root.innerHTML) };
}

const actions = (html) => [...html.matchAll(/data-act="([a-z-]+)"/g)].map((m) => m[1]);

// ---------- matnlar ----------
test('matnlar: ikkala yozuvda bir xil kalitlar va o\'zgaruvchilar; kirillda lotin, lotinda kirill harfi yo\'q', () => {
  assert.deepEqual(Object.keys(TEXTS.cyr).sort(), Object.keys(TEXTS.lat).sort());
  for (const [key, cyr] of Object.entries(TEXTS.cyr)) {
    const lat = TEXTS.lat[key];
    assert.equal(placeholders(cyr), placeholders(lat), key);
    assert.doesNotMatch(cyr.replace(/\{[a-z]+\}/g, ''), LATIN, `kirill: ${key}`);
    assert.doesNotMatch(lat, CYRILLIC, `lotin: ${key}`);
    assert.doesNotMatch(lat, /[A-Za-z]'[A-Za-z]/, `lotin: ${key} — oʻ/gʻ va ʼ belgilari kerak`);
  }
});

test('namuna ma\'lumot: har bir ism ikkala yozuvda, aralashmasdan', () => {
  const pairs = [];
  (function walk(node, path) {
    if (node && typeof node === 'object') {
      if (typeof node.cyr === 'string' && typeof node.lat === 'string') pairs.push([path, node]);
      Object.entries(node).forEach(([k, v]) => walk(v, `${path}.${k}`));
    }
  })(SAMPLE_TRIP, 'trip');
  assert.ok(pairs.length >= 15);
  for (const [path, { cyr, lat }] of pairs) {
    assert.doesNotMatch(cyr, LATIN, path);
    assert.doesNotMatch(lat, CYRILLIC, path);
  }
  assert.equal(SAMPLE_TRIP.sample, true, 'namuna ekani belgilangan');
  assert.match(SAMPLE_TRIP.hotline.display, /•/, 'namunada haqiqiy raqam yo\'q');
});

test('arabcha: erkak va ayol shakli alohida; raqamlar ikkala shaklda', () => {
  assert.match(CARDS.lost.ar.f[0], /معتمرة/);
  assert.doesNotMatch(CARDS.lost.ar.m[0], /معتمرة/);
  assert.match(CARDS.speaks.ar.f, /^تتكلم/);
  assert.match(CARDS.speaks.ar.m, /^يتكلم/);
  assert.equal(arabicDigits(79), '٧٩');
});

// ---------- bosh ekran ----------
test('bosh ekran: 5 element; ayolda ikkinchi kontakt — ayol yordamchi', () => {
  const { html, text } = harness();
  // 5 asosiy element + pastdagi kichik qator (keksada faqat ТАВОФ; ЙЎЛ — faqat yashil darajaga)
  assert.deepEqual(actions(html()).filter((a) => a !== 'drill-badge'), ['sos-press', 'call', 'call', 'go', 'go', 'go']);
  assert.doesNotMatch(html(), /data-to="nav"/, 'keksaga navigator koʻrsatilmaydi');
  assert.match(text(), /АДАШДИМ/);
  assert.match(text(), /Жасур/);
  assert.match(text(), /Дилноза опа/);
  assert.doesNotMatch(text(), /Ҳамидулла/);
  assert.match(text(), /МЕҲМОНХОНАМ/);
  assert.match(text(), /Хона 1204/);
  assert.match(text(), /Асрдан кейин учрашамиз/);
  assert.match(text(), /79-дарвоза/);
  assert.doesNotMatch(text(), LATIN, 'kirill rejimida lotin yo\'q');
});

test('erkakda ikkinchi kontakt — boshliq; 60+ uchun matn o\'lchami 1,5', () => {
  const { text, styleRoot } = harness({ persona: 'abdurahmon' });
  assert.match(text(), /Ҳамидулла ака/);
  assert.doesNotMatch(text(), /Дилноза/);
  assert.equal(styleRoot.style.props['--text-scale'], '1.5');
  assert.equal(defaultScale({ age: 45 }), 1.25);
});

test('lotin yozuvi: kirill harfi qolmaydi', () => {
  const h = harness();
  h.app.setScript('lat');
  assert.match(h.text(), /ADASHDIM/);
  assert.match(h.text(), /Dilnoza opa/);
  assert.doesNotMatch(h.text(), CYRILLIC);
  h.app.act('sos-press');
  assert.doesNotMatch(h.text(), CYRILLIC);
});

// ---------- SOS oqimi ----------
test('АДАШДИМ: 5 soniyalik sanoq, kimga borishi yoziladi; «Йўқ, адашмадим» — signal ketmaydi', async () => {
  const h = harness();
  h.app.act('sos-press');
  assert.match(h.text(), /Хабар 5 сониядан кейин кетади/);
  assert.match(h.text(), /Жасурга, Дилноза опага ва навбатчига/);
  await h.advance(1000);
  assert.match(h.text(), /Хабар 4 сониядан кейин кетади/);
  h.app.act('sos-cancel');
  await h.advance(6000);
  assert.match(h.text(), /АДАШДИМ/);
  assert.deepEqual(h.server.log().map((x) => x.kind), ['sos-cancelled']);
});

test('internet bor: 5 soniyadan keyin yuboriladi, ekranda «turing» va «qo\'ng\'iroq qilishadi»', async () => {
  const h = harness();
  h.app.act('sos-press');
  await h.advance(5000);
  assert.match(h.text(), /Хабар юборилмоқда/);
  await h.advance(750);
  assert.match(h.text(), /Хабар кетди\./);
  assert.match(h.text(), /Четга ўтиб, шу ерда туринг/);
  assert.match(h.text(), /Ҳозир сизга қўнғироқ қилишади/);
  assert.match(h.text(), /МАЗАМ ЙЎҚ/);
  assert.match(h.text(), /КЎРСАТИШ/);
  assert.match(h.text(), /Нимани кўряпсиз/);
  const sos = h.server.log().filter((x) => x.kind === 'sos');
  assert.equal(sos.length, 1);
  assert.equal(sos[0].id, h.app.state.sos.id, 'server va telefon bitta ID');
  assert.equal(sos[0].payload.gender, 'f');
});

test('internet yo\'q: darhol qo\'ng\'iroq tugmasi; internet qaytsa signal baribir yetib boradi', async () => {
  const h = harness({ online: false });
  h.app.act('sos-press');
  await h.advance(5500);
  assert.match(h.text(), /Интернет йўқ/);
  assert.match(h.text(), /ҚЎНҒИРОҚ ҚИЛИНГ/);
  assert.match(h.text(), /Хабар сақланди/);
  h.app.act('call', { who: 'hotline' });
  assert.match(h.text(), /Ишонч рақами/);
  assert.match(h.text(), /Машқ: ҳақиқий қўнғироқ қилинмайди/);
  assert.deepEqual(h.calls, [], 'mashqda haqiqiy qo\'ng\'iroq yo\'q');
  h.app.act('call-end');
  h.server.setOnline(true);
  await h.advance(16000);
  assert.match(h.text(), /Хабар етиб борди/);
  assert.equal(h.server.log().filter((x) => x.kind === 'sos').length, 1);
  assert.equal(h.outbox.pending().length, 0, 'hech bir SOS yo\'qolmadi');
});

test('internet yo\'q + Android ilova: ilova o\'zi ishonch raqamiga qo\'ng\'iroq qiladi', async () => {
  const h = harness({ online: false, autoCall: true });
  h.app.act('sos-press');
  await h.advance(5500);
  assert.match(h.text(), /Ишонч рақами/);
  assert.match(h.text(), /Қўнғироқ қилинмоқда/);
});

test('kim kelyapti: ayolga — yordamchi opa, erkakka — boshliq', async () => {
  const w = harness();
  w.app.act('sos-press');
  await w.advance(6000);
  w.app.serverEvent('owner', 'assistant');
  assert.match(w.text(), /Дилноза опа келяпти\. Шу ерда туринг\./);

  const m = harness({ persona: 'abdurahmon' });
  m.app.act('sos-press');
  await m.advance(6000);
  m.app.serverEvent('owner', 'leader');
  assert.match(m.text(), /Ҳамидулла ака сизни топади\. Шу ерда туринг\./);
});

test('МАЗАМ ЙЎҚ: arabcha «tez yordam», 911 · 937, navbatchiga yetgani ko\'rinadi; orqaga — SOS ekrani', async () => {
  const h = harness();
  h.app.act('sos-press');
  await h.advance(6000);
  h.app.act('go', { to: 'medical' });
  assert.match(h.html(), /أحتاج إلى إسعاف/);
  assert.match(h.text(), /911 · 937/);
  await h.advance(1000);
  assert.match(h.text(), /Навбатчига хабар кетди/);
  assert.equal(h.server.log().filter((x) => x.kind === 'sos-medical').length, 1);
  h.app.act('back');
  assert.equal(h.app.currentView(), 'sos');
});

test('КЎРСАТИШ: arabcha matn jinsga mos', async () => {
  const w = harness();
  w.app.act('sos-press');
  await w.advance(6000);
  w.app.act('go', { to: 'show' });
  assert.match(w.html(), /أنا معتمرة من أوزبكستان/);
  assert.match(w.html(), /تتكلم الأوزبكية فقط/);
  assert.match(w.text(), /Телефонни полиция ёки аёл ходимга кўрсатинг/);

  const m = harness({ persona: 'abdurahmon' });
  m.app.act('sos-press');
  await m.advance(6000);
  m.app.act('go', { to: 'show' });
  assert.match(m.html(), /أنا معتمر من أوزبكستان/);
  assert.match(m.html(), /يتكلم الأوزبكية فقط/);
});

test('«Нимани кўряпсиз?»: javob ketadi, savol yopiladi', async () => {
  const h = harness();
  h.app.act('sos-press');
  await h.advance(6000);
  h.app.act('seen', { answer: 'unknown' });
  await h.advance(1000);
  assert.match(h.text(), /Жавобингиз кетди/);
  assert.equal(h.server.log().find((x) => x.kind === 'sos-seen').payload.answer, 'unknown');
});

test('topildi → «Ҳаммаси жойида» → bosh ekran', async () => {
  const h = harness();
  h.app.act('sos-press');
  await h.advance(6000);
  h.app.serverEvent('found');
  assert.match(h.text(), /Ҳаммаси жойида/);
  h.app.act('found-ok');
  assert.equal(h.app.currentView(), 'home');
});

test('ilova yopilib qayta ochilsa ham ochiq SOS saqlanadi', async () => {
  const storage = memoryStorage();
  const first = harness({ storage });
  first.app.act('sos-press');
  await first.advance(6000);
  const second = harness({ storage });
  assert.equal(second.app.currentView(), 'sos');
  assert.equal(second.app.state.sos.id, first.app.state.sos.id);
});

test('mehmonxona kartasi: arabcha so\'rov, nom, eng yaqin darvoza, xona', () => {
  const h = harness();
  const events = [];
  h.app.subscribe((e) => events.push(e.type));
  h.app.act('go', { to: 'hotel' });
  assert.match(h.html(), /أرجو إيصالي إلى هذا الفندق/);
  assert.match(h.html(), /فندق النور/);
  assert.match(h.html(), /٧٩/);
  assert.match(h.text(), /Хона 1204 · 12-қават/);
  assert.match(h.text(), /НАМУНА/);
  assert.deepEqual(events, ['hotel-open']);
  h.app.act('back');
  assert.equal(h.app.currentView(), 'home');
});

test('tashqi qiymatlar escape qilinadi', () => {
  const evil = JSON.parse(JSON.stringify(SAMPLE_TRIP));
  evil.personas.muhabbat.family.name.cyr = '<img src=x onerror=alert(1)>';
  evil.cities.makkah.hotel.room = '"><script>';
  const h = harness({ trip: evil });
  assert.doesNotMatch(h.html(), /<img src=x/);
  assert.doesNotMatch(h.html(), /<script>/);
  assert.match(h.html(), /&lt;img/);
});

test('sinovchi paneli: «МАШҚ» 3 marta bosilganda ochiladi', () => {
  const h = harness();
  const events = [];
  h.app.subscribe((e) => events.push(e.type));
  h.app.act('drill-badge');
  h.app.act('drill-badge');
  assert.equal(events.includes('facilitator'), false);
  h.app.act('drill-badge');
  assert.equal(events.includes('facilitator'), true);
});

test('to\'xtash mezoni 2: natijalar xulosasi', () => {
  const results = [{ task: 'sos', seconds: 20 }, { task: 'sos', seconds: 75 }, { task: 'hotel', seconds: 9 }];
  assert.deepEqual(summarize(results, 'sos'), { total: 2, passed: 1, share: 0.5, meetsGoal: false });
  assert.equal(summarize(results, 'hotel').meetsGoal, true);
  assert.equal(summarize([], 'hotel').meetsGoal, false);
});

test('ID: v4 UUID, randomUUID bo\'lmasa ham', () => {
  const id = newId({ getRandomValues: (b) => { b.fill(7); return b; } });
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

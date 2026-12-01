import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { prayerTimes, CITY_COORDS, saudiClock, parseHM, fmtMinutes } from '../app/src/core/prayer-times.js';
import { upcoming, reduceCounter, initialCounter, sayLeg, medKey } from '../app/src/domain/reminders.js';
import { buildGraph, route, turnSteps, guide, insideMosque } from '../app/src/domain/navigation.js';
import { searchStep } from '../app/src/domain/search-protocol.js';
import { makeProjection, distanceM, deltaDeg } from '../app/src/core/geo.js';
import { qrModules, qrSvg } from '../app/src/core/qr.js';
import { processOsm, classify, walkable, assembleRings } from '../tools/fetch_osm.mjs';
import { createDrillServer } from '../app/src/data/drill-server.js';
import { createOutbox, createLocalStore } from '../app/src/data/outbox.js';
import '../app/src/pilgrim/map/embedded.js';
import { MAPS, findGate } from '../app/src/pilgrim/map/render.js';
import { SAMPLE_TRIP } from '../app/src/pilgrim/sample-trip.js';
import { createPilgrimApp } from '../app/src/pilgrim/app.js';
import { createSimLocation } from '../app/src/platform/location.js';
import { sampleGroup } from '../app/src/leader/sample-group.js';
import { createLeaderApp, announcementTexts } from '../app/src/leader/app.js';
import { createFamilyApp } from '../app/src/family/app.js';
import { FAMILY_TEXTS } from '../app/src/family/texts.js';
import { createEnrollApp, summarizeEnroll, STEPS } from '../app/src/enroll/app.js';
import { wallpaperLines } from '../app/src/enroll/wallpaper.js';
import { readId, finderHtml } from '../app/src/finder/main.js';

const near = (actual, expected, tol, label) => assert.ok(Math.abs(actual - expected) <= tol, `${label}: ${fmtMinutes(actual)} ≉ ${fmtMinutes(expected)}`);
const micro = () => new Promise((r) => setImmediate(r));
const memoryStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const textOf = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');

// ---------- namoz vaqtlari ----------
test('namoz vaqtlari: Makka, Umm al-Qura jadvaliga yaqin (±4 daq)', () => {
  const dec = prayerTimes('2026-12-01', CITY_COORDS.makkah);
  near(dec.fajr, parseHM('05:21'), 4, 'Bomdod');
  near(dec.sunrise, parseHM('06:42'), 3, 'Quyosh');
  near(dec.dhuhr, parseHM('12:12'), 3, 'Peshin');
  near(dec.asr, parseHM('15:16'), 3, 'Asr');
  near(dec.maghrib, parseHM('17:38'), 3, 'Shom');
  assert.equal(dec.isha, dec.maghrib + 90);
  assert.equal(prayerTimes('2026-12-01', CITY_COORDS.makkah, { ramadan: true }).isha, dec.maghrib + 120);
  const jun = prayerTimes('2027-06-21', CITY_COORDS.makkah);
  near(jun.fajr, parseHM('04:11'), 4, 'iyun Bomdod');
  near(jun.maghrib, parseHM('19:07'), 3, 'iyun Shom');
  for (let d = 1; d <= 28; d += 3) {
    const t = prayerTimes(`2027-02-${String(d).padStart(2, '0')}`, CITY_COORDS.madinah);
    assert.ok(t.fajr < t.sunrise && t.sunrise < t.dhuhr && t.dhuhr < t.asr && t.asr < t.maghrib && t.maghrib < t.isha, `tartib ${d}`);
  }
});

test('Saudiya soati: telefon qayerda bo\'lmasin, UTC+3', () => {
  assert.deepEqual(saudiClock(Date.UTC(2026, 11, 1, 21, 30)), { date: '2026-12-02', minutes: 30 });
  assert.equal(fmtMinutes(965), '16:05');
});

// ---------- «keyingi ish» ----------
const city = SAMPLE_TRIP.cities.makkah;
const times = prayerTimes('2026-12-01', CITY_COORDS.makkah);
const base = (over) => upcoming({
  date: '2026-12-01', now: 600, times, city, bus: SAMPLE_TRIP.bus, persona: SAMPLE_TRIP.personas.abdurahmon,
  acks: { meds: [], waterAt: null }, parse: parseHM, ...over,
});

test('keyingi ish: ustuvorlik va vaqt oynalari', () => {
  assert.equal(base({ now: parseHM('11:30') }).at(0).kind, 'meeting', 'oddiy holat — uchrashuv joyi');
  assert.equal(base({ now: parseHM('14:38') })[0].kind, 'bus');
  assert.equal(base({ now: parseHM('14:20') })[0].kind, 'meeting', '30 daqiqa oldin — hali emas');
  const soon = base({ now: times.asr - 20 })[0];
  assert.equal(soon.kind, 'prayer-soon');
  assert.equal(soon.minutesLeft, 20);
  const med = base({ now: parseHM('08:10') })[0];
  assert.equal(med.kind, 'med');
  assert.equal(base({ now: parseHM('08:10'), acks: { meds: [medKey('2026-12-01', '08:00')], waterAt: null } })[0].kind, 'meeting', 'ichildi — yo\'qoladi');
  assert.equal(base({ now: parseHM('12:00') }).some((x) => x.kind === 'water'), false, 'dekabrda suv eslatmasi yo\'q');
  const hot = base({ date: '2027-06-15', now: 720, times: prayerTimes('2027-06-15', CITY_COORDS.makkah) });
  assert.equal(hot[0].kind, 'water');
  assert.equal(base({ date: '2027-06-15', now: 720, acks: { meds: [], waterAt: 700 } }).some((x) => x.kind === 'water'), false);
  const ann = base({ announcement: { text: { cyr: 'x' } } })[0];
  assert.equal(ann.kind, 'announce');
  const own = { prayer: 'maghrib', gate: 1 };
  assert.equal(base({ meeting: own }).at(-1).meeting, own, 'oila tanlagan joy');
});

test('Ravza: jinsga qarab, Madinada', () => {
  const madinah = SAMPLE_TRIP.cities.madinah;
  const woman = upcoming({ date: '2026-12-01', now: parseHM('09:20'), times, city: madinah, persona: SAMPLE_TRIP.personas.muhabbat, acks: { meds: [], waterAt: null }, parse: parseHM });
  assert.equal(woman.find((x) => x.kind === 'ravza').at, '10:00');
  const man = upcoming({ date: '2026-12-01', now: parseHM('09:20'), times, city: madinah, persona: SAMPLE_TRIP.personas.sherzod, acks: { meds: [], waterAt: null }, parse: parseHM });
  assert.equal(man.some((x) => x.kind === 'ravza'), false);
});

test('tavof va sa\'y sanagichi', () => {
  let s = initialCounter();
  for (let i = 0; i < 9; i += 1) s = reduceCounter(s, { type: 'inc' });
  assert.equal(s.count, 7, '7 dan oshmaydi');
  s = reduceCounter(s, { type: 'dec' });
  assert.equal(s.count, 6);
  s = reduceCounter(s, { type: 'mode', mode: 'say' });
  assert.deepEqual(s, { mode: 'say', count: 0 });
  assert.equal(sayLeg(1), 'safa-marwa');
  assert.equal(sayLeg(2), 'marwa-safa');
  assert.equal(sayLeg(7), 'safa-marwa');
});

// ---------- navigatsiya ----------
const grid = {
  // 0 —— 1 —— 2
  //            |
  //            3 —— 4   (sharqqa, keyin janubga, keyin sharqqa)
  nodes: [0, 0, 100, 0, 200, 0, 200, 100, 300, 100],
  ways: [['R', 1, 0, [0, 1, 2]], ['R', 1, 0, [2, 3]], ['F', 1, 0, [3, 4]], ['M', 0, 0, [0, 4]]],
  areas: [{ kind: 'mosque', rings: [[400, 400, 500, 400, 500, 500, 400, 500, 400, 400]] }],
  gates: [],
};

test('navigator: eng qisqa piyoda yo\'l va burilishlar (avtomagistral ishlatilmaydi)', () => {
  const g = buildGraph(grid);
  const r = route(g, { x: 0, y: 0 }, { x: 300, y: 100 });
  assert.equal(Math.round(r.length), 400, 'magistral (to\'g\'ri chiziq) emas, piyoda yo\'l');
  const steps = turnSteps(r.points);
  assert.deepEqual(steps.map((s) => s.turn), ['right', 'left', 'arrive']);
  assert.equal(Math.round(steps[0].at), 200);
});

test('navigator: xavfsizlik holatlari', () => {
  const g = buildGraph(grid);
  const target = { x: 300, y: 100 };
  assert.equal(guide(g, null, target).state, 'no-fix');
  assert.equal(guide(g, { x: 0, y: 0, accuracy: 120 }, target).state, 'inaccurate');
  assert.equal(guide(g, { x: 450, y: 450, accuracy: 10 }, target).state, 'in-mosque');
  assert.equal(guide(g, { x: 290, y: 100, accuracy: 10 }, target).state, 'arrived');
  assert.equal(guide(g, { x: 5000, y: 5000, accuracy: 10 }, target).state, 'no-route');
  const go = guide(g, { x: 0, y: 0, accuracy: 10 }, target);
  assert.equal(go.state, 'go');
  assert.equal(Math.round(go.bearing), 90, 'birinchi yo\'nalish — sharq');
});

test('haqiqiy xarita: mehmonxonadan 79-darvozagacha, Ka\'ba masjid ichida', () => {
  const map = MAPS.makkah;
  const P = makeProjection(map.origin);
  const g = buildGraph(map);
  const hotel = P.toXY(city.hotel.point);
  const gate = findGate(map, 79);
  assert.ok(gate && gate.verified);
  const r = route(g, hotel, gate);
  assert.ok(r.length > 550 && r.length < 900, `uzunlik ${r.length}`);
  assert.equal(insideMosque(map, P.toXY({ lat: 21.42249, lng: 39.82621 })), true);
  assert.equal(insideMosque(map, hotel), false);
  assert.ok(Math.abs(distanceM(city.hotel.point, P.toLatLng(gate)) - 610) < 80);
  assert.equal(deltaDeg(350, 10), 20);
  const madinah = MAPS.madinah;
  assert.ok(findGate(madinah, 20) && findGate(madinah, 33), 'Madina uchrashuv darvozalari xaritada');
});

test('xarita fayllari: ODbL atributi va tasdiqlangan darvozalar', async () => {
  const src = await readFile(new URL('../app/src/pilgrim/map/makkah.js', import.meta.url), 'utf8');
  assert.match(src, /© OpenStreetMap/);
  assert.match(src, /ODbL/);
  assert.deepEqual(MAPS.makkah.gates.filter((g) => g.verified).map((g) => g.ref).sort(), ['1', '79']);
});

test('OSM ishlovchisi: teglisi saqlanadi, halqa yig\'iladi, avtomagistral va avtomobil tunneli piyodaga yopiq', () => {
  const raw = { elements: [
    { type: 'node', id: 1, lat: 21.42, lon: 39.82, tags: { entrance: 'main', ref: '79', name: 'باب الملك فهد - 79', 'name:en': 'King Fahd Gate - 79' } },
    { type: 'node', id: 1, lat: 21.42, lon: 39.82 },
    { type: 'node', id: 2, lat: 21.421, lon: 39.82 }, { type: 'node', id: 3, lat: 21.421, lon: 39.821 }, { type: 'node', id: 4, lat: 21.42, lon: 39.821 },
    { type: 'way', id: 10, nodes: [1, 2], tags: { highway: 'footway' } },
    { type: 'way', id: 11, nodes: [2, 3], tags: { highway: 'primary', tunnel: 'yes' } },
    { type: 'way', id: 12, nodes: [3, 4], tags: { highway: 'motorway' } },
    { type: 'way', id: 20, nodes: [1, 2, 3] }, { type: 'way', id: 21, nodes: [3, 4, 1] },
    { type: 'relation', id: 30, tags: { amenity: 'place_of_worship', name: 'المسجد الحرام' }, members: [{ type: 'way', ref: 20, role: 'outer' }, { type: 'way', ref: 21, role: 'outer' }] },
  ] };
  const out = processOsm(raw, { origin: { lat: 21.42, lng: 39.82 }, mosque: /المسجد الحرام/, kaaba: null, verified: ['79'] }, 'test');
  assert.deepEqual(out.ways.map((w) => [w[0], w[1], w[2]]), [['F', 1, 0], ['P', 0, 1], ['M', 0, 0]]);
  assert.equal(out.gates[0].ref, '79');
  assert.equal(out.gates[0].verified, true);
  assert.equal(out.areas[0].rings[0].length, 10, '5 nuqtali yopiq halqa');
  assert.equal(classify({ highway: 'steps' }), 'S');
  assert.equal(walkable('F', { highway: 'footway', tunnel: 'yes' }), true, 'piyoda tunneli ochiq');
  assert.deepEqual(assembleRings([[1, 2], [3, 2], [3, 1]]), [[1, 2, 3, 1]]);
});

// ---------- qidiruv tartibi ----------
test('qidiruv tartibi: vaqt, xavf darajasi, issiq kun, tibbiy', () => {
  assert.equal(searchStep({ elapsedMin: 1, tier: 'yellow', hot: false, medical: false, owned: false }).phase, 'call');
  assert.equal(searchStep({ elapsedMin: 1, tier: 'yellow', hot: false, medical: false, owned: true }).phase, 'enroute');
  assert.equal(searchStep({ elapsedMin: 15, tier: 'yellow', hot: false, medical: false }).phase, 'search');
  assert.equal(searchStep({ elapsedMin: 25, tier: 'yellow', hot: false, medical: false }).phase, 'wide');
  assert.equal(searchStep({ elapsedMin: 25, tier: 'red', hot: false, medical: false }).phase, 'hospital');
  assert.equal(searchStep({ elapsedMin: 25, tier: 'green', hot: true, medical: false }).phase, 'hospital', 'yozda hammaga 20-daqiqada');
  assert.equal(searchStep({ elapsedMin: 90, tier: 'green', hot: false, medical: false }).phase, 'official');
  assert.equal(searchStep({ elapsedMin: 0, tier: 'green', hot: false, medical: true }).phase, 'medical');
});

// ---------- mashq serveri ----------
function serverRig(storage = memoryStorage()) {
  let t = 1_000_000;
  let n = 0;
  const queue = [];
  const server = createDrillServer({ now: () => t, schedule: (fn) => queue.push(fn), storage, latencyMs: 0 });
  const outbox = createOutbox({ store: createLocalStore(null), transport: server.transport, now: () => t, newId: () => `X${++n}` });
  const flush = async () => { outbox.flush({ force: true }); for (let i = 0; i < 5; i += 1) { await micro(); queue.splice(0).forEach((fn) => fn()); } await micro(); };
  return { server, outbox, flush, storage, advance: (ms) => { t += ms; }, now: () => t };
}

test('mashq serveri: hodisa, tafsilotlar, birinchi «Кетяпман» egasi, saqlanish', async () => {
  const rig = serverRig();
  const events = [];
  rig.server.subscribe((e) => events.push(e.type));
  rig.outbox.enqueue('sos', { pilgrimId: 'HT-2612-A-017', gender: 'f', at: rig.now() }, 'S1');
  rig.outbox.enqueue('sos-medical', { sosId: 'S1' });
  rig.outbox.enqueue('sos-seen', { sosId: 'S1', answer: 'kaaba' });
  rig.outbox.enqueue('sos-location', { sosId: 'S1', lat: 21.42, lng: 39.82, accuracy: 30, at: 1 });
  await rig.flush();
  const inc = rig.server.incident('S1');
  assert.deepEqual([inc.status, inc.medical, inc.seen, inc.location.accuracy], ['open', true, 'kaaba', 30]);
  rig.server.ack('S1', { role: 'assistant', name: { lat: 'Dilnoza opa' } });
  rig.server.ack('S1', { role: 'leader', name: { lat: 'Hamidulla aka' } });
  assert.equal(rig.server.incident('S1').owner.role, 'assistant', 'birinchi bosgan — egasi');
  rig.server.found('S1');
  assert.equal(rig.server.openIncidents().length, 0);
  assert.ok(events.includes('owner') && events.includes('found'));
  const again = createDrillServer({ now: () => 0, schedule: (fn) => fn(), storage: rig.storage });
  assert.equal(again.incident('S1').status, 'found', 'rol almashsa ham saqlanadi');
});

// ---------- namuna guruh va boshliq ----------
test('namuna guruh: 50 kishi, noyob ID, personajlar ichida, 5 ta o\'nlik', () => {
  const g = sampleGroup(SAMPLE_TRIP);
  assert.equal(g.people.length, 50);
  assert.equal(new Set(g.people.map((p) => p.id)).size, 50);
  for (const p of Object.values(SAMPLE_TRIP.personas)) assert.ok(g.byId.has(p.id), p.id);
  assert.equal(g.squads.length, 5);
  for (const q of g.squads) assert.ok(q.members.includes(q.captain));
  assert.ok(g.people.every((p) => !(p.phone === 'none' && p.tier === 'red' && p.care.length === 0)), 'telefonsizlik o\'zi qizil emas');
});

test('e\'lon: SMS kirillda va 70 belgidan oshmaydi', () => {
  for (const prayer of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    for (const gate of [1, 79, 20, 33]) {
      const a = announcementTexts(prayer, gate);
      assert.ok(a.sms.length <= 70, `${prayer}/${gate}: ${a.sms.length}`);
      assert.doesNotMatch(a.text.cyr, /[A-Za-z]/);
    }
  }
});

function leaderRig() {
  const rig = serverRig();
  const root = { innerHTML: '' };
  const app = createLeaderApp({
    root, trip: SAMPLE_TRIP, server: rig.server, clock: { now: rig.now }, storage: memoryStorage(), drill: true,
    city: () => 'makkah', day: () => ({ date: '2026-12-01', minutes: 600 }), usage: () => 7,
  });
  app.start();
  return { ...rig, app, root, text: () => textOf(root.innerHTML) };
}

test('boshliq: yo\'qlama, yordam so\'ragan, «Кетяпман», e\'lon', async () => {
  const L = leaderRig();
  assert.match(L.text(), /0\/50 ✓\s+· 50 kutilmoqda/);
  for (let i = 0; i < 5; i += 1) L.app.act('confirm-squad', { squad: String(i) });
  assert.match(L.text(), /50\/50 ✓/);
  L.outbox.enqueue('sos', { pilgrimId: 'HT-2612-A-017', gender: 'f', at: L.now() }, 'S9');
  await L.flush();
  L.advance(3 * 60000);
  L.app.render();
  assert.match(L.text(), /1 YORDAM SOʻRADI/);
  assert.match(L.text(), /49\/50 ✓/);
  assert.match(L.text(), /Muhabbat opa, 64/);
  L.app.act('go', { to: 'incident', id: 'S9' });
  assert.match(L.text(), /Hozir:/);
  L.app.act('ack', { id: 'S9' });
  assert.equal(L.server.incident('S9').owner.role, 'leader');
  L.app.act('go', { to: 'seen', id: 'S9' });
  assert.match(L.text(), /faqat ayollar guruhiga/);
  L.app.act('go', { to: 'sheet', id: 'S9' });
  assert.match(L.root.innerHTML, /مفقودة/);
  assert.doesNotMatch(L.root.innerHTML, /<img/, 'rasm yo\'q (namuna)');
  L.app.act('go', { to: 'announce' });
  L.app.act('ann-prayer', { prayer: 'maghrib' });
  L.app.act('ann-gate', { gate: '1' });
  L.app.act('announce');
  assert.equal(L.server.announcement().text.cyr, 'Шомдан кейин: 1-дарвоза');
  L.app.act('go', { to: 'map' });
  assert.match(L.root.innerHTML, /<svg class="map"/);
});

// ---------- oila boshlig'i ----------
test('oila boshlig\'i: «Ойим келмади», uchrashuv joyi ziyoratchi ekraniga yetadi', async () => {
  const rig = serverRig();
  const root = { innerHTML: '' };
  let n = 0;
  const fam = createFamilyApp({
    root, trip: SAMPLE_TRIP, server: rig.server, outbox: rig.outbox, clock: { now: rig.now }, newId: () => `F${++n}`,
    storage: memoryStorage(), city: () => 'makkah', script: () => 'cyr', drill: true,
  });
  fam.start();
  assert.match(textOf(root.innerHTML), /Муҳаббат опа/);
  assert.match(textOf(root.innerHTML), /Абдураҳмон ака/);
  assert.match(textOf(root.innerHTML), /Ҳаммаси жойида/);
  fam.act('didnt-come', { key: 'muhabbat' });
  await rig.flush();
  fam.render();
  assert.equal(rig.server.openIncidents()[0].by, 'family');
  assert.match(textOf(root.innerHTML), /Сиз хабар бердингиз/);
  fam.act('go', { to: 'meet' });
  fam.act('meet-prayer', { prayer: 'isha' });
  fam.act('meet-gate', { gate: '1' });
  fam.act('meet-send');
  assert.equal(rig.server.familyMeeting().gate, 1);

  const pilgrimRoot = { innerHTML: '' };
  const pilgrim = createPilgrimApp({
    root: pilgrimRoot, trip: SAMPLE_TRIP, outbox: rig.outbox, clock: { now: rig.now }, newId: () => 'P1', storage: null, drill: true,
    device: { can: { autoCall: false }, vibrate() {}, keepAwake: async () => null, locateOnce: async () => null, dial() {} },
    feed: { announcement: rig.server.announcement, familyMeeting: rig.server.familyMeeting },
    dayClock: () => ({ date: '2026-12-01', minutes: parseHM('12:30') }),
  });
  pilgrim.start();
  assert.match(textOf(pilgrimRoot.innerHTML), /Хуфтондан кейин учрашамиз/);
  assert.match(textOf(pilgrimRoot.innerHTML), /1-дарвоза/);
});

test('oila matnlari: ikkala yozuvda bir xil kalitlar, yozuvlar aralashmagan', () => {
  assert.deepEqual(Object.keys(FAMILY_TEXTS.cyr).sort(), Object.keys(FAMILY_TEXTS.lat).sort());
  for (const [k, v] of Object.entries(FAMILY_TEXTS.cyr)) assert.doesNotMatch(v.replace(/\{[a-z]+\}/g, ''), /[A-Za-z]/, k);
  for (const [k, v] of Object.entries(FAMILY_TEXTS.lat)) assert.doesNotMatch(v, /[Ѐ-ӿ]/, k);
});

// ---------- ziyoratchi: yangi imkoniyatlar ----------
function pilgrimRig({ persona = 'muhabbat', day = { date: '2026-12-01', minutes: 600 }, feed = null } = {}) {
  const rig = serverRig();
  const root = { innerHTML: '', querySelector: null };
  const location = createSimLocation();
  const app = createPilgrimApp({
    root, trip: SAMPLE_TRIP, outbox: rig.outbox, clock: { now: rig.now }, newId: () => 'P1', storage: memoryStorage(), drill: true,
    device: { can: { autoCall: false }, vibrate() {}, keepAwake: async () => null, locateOnce: async () => null, dial() {} },
    location, dayClock: () => day, feed,
  });
  app.setPersona(persona);
  app.start();
  return { app, root, location, text: () => textOf(root.innerHTML) };
}

test('ziyoratchi: «keyingi ish» plitkasi — avtobus, dori (ichdim), uchrashuv', () => {
  const bus = pilgrimRig({ persona: 'abdurahmon', day: { date: '2026-12-01', minutes: parseHM('14:38') } });
  assert.match(bus.text(), /АВТОБУСГА/);
  assert.match(bus.text(), /14:50 · №3/);
  bus.app.act('go', { to: 'next' });
  assert.match(bus.text(), /Ўрнингиз: 15/);
  assert.match(bus.root.innerHTML, /هذه حافلتي/);

  const med = pilgrimRig({ persona: 'abdurahmon', day: { date: '2026-12-01', minutes: parseHM('08:10') } });
  assert.match(med.text(), /ДОРИ ВАҚТИ/);
  assert.match(med.text(), /Қанд дориси/);
  med.app.act('go', { to: 'next' });
  med.app.act('next-done', { key: medKey('2026-12-01', '08:00') });
  assert.doesNotMatch(med.text(), /ДОРИ ВАҚТИ/);
  assert.match(med.text(), /Асрдан кейин учрашамиз/);
});

test('ziyoratchi: tavof sanagichi ekrani', () => {
  const p = pilgrimRig();
  p.app.act('go', { to: 'tawaf' });
  for (let i = 0; i < 7; i += 1) p.app.act('tw-inc');
  assert.match(p.text(), /Тавоф тугади/);
  p.app.act('tw-reset');
  assert.match(p.text(), /Ҳа, 0 дан бошлаш/);
  p.app.act('tw-reset-sure');
  p.app.act('tw-mode', { mode: 'say' });
  assert.match(p.text(), /Сафодан Марвага/);
});

test('ziyoratchi: navigator faqat yashil darajaga; holatlar va ko\'rsatmalar kirillda', () => {
  const elder = pilgrimRig({ persona: 'muhabbat' });
  assert.doesNotMatch(elder.root.innerHTML, /data-to="nav"/);
  const p = pilgrimRig({ persona: 'sherzod' });
  assert.match(p.root.innerHTML, /data-to="nav"/);
  p.app.act('go', { to: 'nav' });
  assert.match(p.text(), /Жойингиз аниқланмоқда/);
  p.location.set({ lat: 21.4185, lng: 39.8226, accuracy: 15, at: 1 });
  assert.match(p.text(), /бурилинг|етиб келасиз/);
  assert.match(p.text(), /м · \d+ дақиқа/);
  assert.match(p.text(), /текширилмаган/);
  assert.match(p.root.innerHTML, /mp-route/);
  p.location.setHeading(45);
  assert.match(p.root.innerHTML, /nav-arrow/);
  p.location.set({ lat: 21.4228, lng: 39.8258, accuracy: 30, at: 2 });
  assert.match(p.text(), /Ҳарам ичида йўл кўрсатилмайди/);
  p.location.set({ lat: 21.4195, lng: 39.8228, accuracy: 120, at: 3 });
  assert.match(p.text(), /Жойингиз аниқ эмас \(±120 м\)/);
  p.app.act('nav-target', { target: 'meeting' });
  p.location.set({ lat: 21.4212, lng: 39.8236, accuracy: 12, at: 4 });
  assert.match(p.text(), /Етиб келдингиз|бурилинг|етиб келасиз/);
  p.app.act('sos-press');
  assert.equal(p.app.currentView(), 'countdown', 'SOS navigatordan ham ishlaydi');
});

test('ziyoratchi: boshliq e\'loni «keyingi ish» o\'rnida', () => {
  const ann = { at: 999_000, city: 'makkah', text: { cyr: 'Шомдан кейин: 1-дарвоза', lat: 'Shomdan keyin: 1-darvoza' } };
  const p = pilgrimRig({ feed: { announcement: () => ann, familyMeeting: () => null } });
  assert.match(p.text(), /Ҳамидулла акадан хабар/);
  assert.match(p.text(), /Шомдан кейин: 1-дарвоза/);
});

// ---------- ro'yxatga olish, qulf ekrani, topuvchi ----------
test('ro\'yxatga olish: chek-list, natija va 1-mezon xulosasi', () => {
  let t = 0;
  const root = { innerHTML: '' };
  const storage = memoryStorage();
  const app = createEnrollApp({ root, trip: SAMPLE_TRIP, clock: { now: () => t }, storage, city: () => 'makkah', drill: true, readyStatus: () => '✓ Тайёр' });
  app.start();
  app.act('start', { id: 'HT-2612-A-017' });
  assert.match(textOf(root.innerHTML), /Muhabbat opa, 64/);
  STEPS.forEach((s) => app.act('toggle-step', { step: s.id }));
  t = 5 * 60 * 1000;
  app.act('finish');
  const sum = summarizeEnroll(app.enrollState.results);
  assert.deepEqual([sum.total, sum.ok, sum.meetsGoal], [1, 1, true]);
  assert.equal(summarizeEnroll([{ seconds: 400, complete: true }]).ok, 0, '6 daqiqadan oshdi');
  app.act('start', { id: 'HT-2612-A-017' });
  app.act('go', { to: 'band' });
  assert.match(root.innerHTML, /class="qr"/);
  assert.match(root.innerHTML, /إذا وجدتني تائهةً/);
});

test('qulf ekrani rasmi: jinsga mos arabcha, ishonch raqami, mehmonxona', () => {
  const lines = wallpaperLines({ person: { id: 'HT-1', gender: 'f' }, hotel: city.hotel, hotline: '+966 1' }).map((l) => l.text || '');
  assert.ok(lines.some((t) => t.includes('تائهةً')));
  assert.ok(lines.includes('+966 1'));
  assert.ok(lines.some((t) => t.includes('فندق النور')));
  assert.ok(lines.some((t) => t.includes('١٢٠٤')));
});

test('topuvchi sahifasi: faqat ID va raqam — ism va rasm yo\'q; ID tekshiriladi', () => {
  assert.equal(readId('#ht-2612-a-017'), 'HT-2612-A-017');
  assert.equal(readId('#<script>'), null);
  const html = finderHtml({ id: 'HT-2612-A-017', hotline: SAMPLE_TRIP.hotline, status: null, sample: true });
  assert.match(html, /HT-2612-A-017/);
  assert.match(html, /لا يتكلم العربية/);
  assert.doesNotMatch(html, /Muhabbat|Муҳаббат|<img/);
  assert.doesNotMatch(html, /href="#"/, 'raqamsiz havola ID ni o\'chirmasin');
});

test('QR: kodlash barqaror', () => {
  const a = qrModules('HT-2612-A-017');
  assert.equal(a.length, 21);
  assert.deepEqual(a, qrModules('HT-2612-A-017'));
  assert.ok(a[0][0] && a[0][6] && a[6][0], 'burchak belgilari');
  assert.match(qrSvg('x'), /^<svg class="qr"/);
});

test('xarita kerak bo\'lganda yuklanadi; xato bo\'lsa — «yuklanmadi», keyin qayta urinadi', async () => {
  const { mapFor, mapStatus, setMapFetcher, MAPS: REG } = await import('../app/src/pilgrim/map/render.js');
  let calls = 0;
  let fail = true;
  setMapFetcher(async (url) => { calls += 1; if (fail) throw new Error('offline'); return { url, nodes: [], ways: [], areas: [], gates: [], origin: { lat: 0, lng: 0 } }; });
  let ready = 0;
  assert.equal(mapFor('testcity', () => { ready += 1; }), null);
  await new Promise((r) => setImmediate(r));
  assert.equal(mapStatus('testcity'), 'failed');
  assert.equal(mapFor('testcity'), null, '10 soniya ichida qayta urinmaydi');
  assert.equal(calls, 1);
  fail = false;
  const { loadMap } = await import('../app/src/pilgrim/map/render.js');
  await loadMap('testcity');
  assert.equal(REG.testcity.url, 'maps/testcity.json');
  assert.equal(mapStatus('testcity'), 'ready');
  assert.ok(mapFor('testcity'));
  delete REG.testcity;
});

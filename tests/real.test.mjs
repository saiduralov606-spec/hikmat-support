// Haqiqiy rejim — oxiridan oxirigacha: ikki «telefon» (ziyoratchi va boshliq) bitta haqiqiy Postgres bazaga ulanadi.
// HTTP o'rniga api.rpc → SQL funksiya (PostgREST shu ishni qiladi). Qolgan hammasi — ilovaning haqiqiy kodi.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { createTestDb, seed } from './helpers/pg.mjs';
import { bootReal, rosterFromBoard } from '../app/src/pilgrim/runtime-real.js';
import { packToTrip, packProblems } from '../app/src/data/trip-pack.js';
import { latToCyr, nameForms } from '../app/src/core/uz.js';
import { normalizeCode } from '../app/src/login/app.js';
import { createSupabaseApi } from '../app/src/data/supabase-api.js';

const textOf = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const tick = () => new Promise((r) => setImmediate(r));

function fakeElement() {
  const el = {
    innerHTML: '', attrs: {}, listeners: {},
    setAttribute(k, v) { el.attrs[k] = v; },
    addEventListener(type, fn) { (el.listeners[type] = el.listeners[type] || []).push(fn); },
    cloneNode() { return fakeElement(); },
    querySelector: () => null,
    style: { setProperty() {} },
  };
  return el;
}
/** Bitta telefon: o'z hujjati, xotirasi, soati. */
function device(api, clock) {
  let app = fakeElement();
  const map = new Map();
  const doc = {
    documentElement: { style: { setProperty() {} } },
    visibilityState: 'visible',
    getElementById: () => app,
  };
  app.parentNode = { replaceChild(next) { next.parentNode = app.parentNode; app = next; } };
  const win = {
    location: { protocol: 'file:', hostname: '', search: '', href: 'file:///x' },
    history: { pushState() {} }, navigator: {}, crypto: globalThis.crypto,
    localStorage: { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) },
    addEventListener() {}, setInterval() {}, setTimeout: () => 0, clearTimeout() {},
  };
  const timers = { setInterval() {}, setTimeout: () => 0, clearTimeout() {} };
  const hub = bootReal({ win, doc, config: {}, serviceWorker: false, deps: { api, timers, now: () => clock.t } });
  return { hub, text: () => textOf(app.innerHTML), html: () => app.innerHTML };
}
async function until(cond, label, tries = 200) {
  for (let i = 0; i < tries; i += 1) {
    if (await cond()) return;
    await new Promise((r) => setTimeout(r, 5));
  }
  throw new Error(`kutilmadi: ${label}`);
}

let env;
before(async () => {
  env = await createTestDb();
  env.ids = await seed(env.db);
});

test('o\'zbekcha: lotin → kirill va kelishik qo\'shimchalari', () => {
  assert.equal(latToCyr('Muhabbat opa'), 'Муҳаббат опа');
  assert.equal(latToCyr('Gʻayrat Shoʻxrat'), 'Ғайрат Шўхрат');
  assert.equal(latToCyr('Ergash Yoqubov'), 'Эргаш Ёқубов');
  assert.equal(latToCyr("Ma'ruf"), 'Маъруф');
  const f = nameForms({ cyr: 'Жасур', lat: 'Jasur' });
  assert.deepEqual([f.dat.cyr, f.gen.cyr, f.abl.lat], ['Жасурга', 'Жасурнинг', 'Jasurdan']);
  assert.equal(nameForms({ cyr: 'Бек', lat: 'Bek' }).dat.cyr, 'Бекка');
  assert.equal(nameForms({ cyr: 'Ортиқ', lat: 'Ortiq' }).dat.lat, 'Ortiqqa');
  assert.equal(nameForms({ cyr: 'X', lat: 'X' }, { dat: { cyr: 'Қўлда' } }).dat.cyr, 'Қўлда');
  assert.equal(normalizeCode('k7q2-m9xp '), 'K7Q2M9XP');
});

test('supabase-api: anonim sessiya, kalit sarlavhalari, eskirgan token — bir marta yangilash, internet yo\'q', async () => {
  const calls = [];
  let accessOk = false;
  const fetch = async (url, init) => {
    calls.push({ url, init });
    const body = (status, data) => ({ ok: status < 300, status, text: async () => JSON.stringify(data) });
    if (url.endsWith('/auth/v1/signup')) return body(200, { access_token: 'A1', refresh_token: 'R1', expires_in: 3600, user: { id: 'U' } });
    if (url.includes('grant_type=refresh_token')) { accessOk = true; return body(200, { access_token: 'A2', refresh_token: 'R2', expires_in: 3600 }); }
    if (url.includes('/rest/v1/rpc/my_pack')) return accessOk ? body(200, { ok: 1 }) : body(401, { message: 'JWT expired' });
    if (url.includes('/rest/v1/rpc/ack_incident')) return body(403, { code: '42501', message: 'forbidden' });
    throw new TypeError('network');
  };
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) || null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const api = createSupabaseApi({ url: 'https://x.supabase.co/', key: 'sb_publishable_test', fetch, storage, now: () => 0 });
  await api.signInAnonymously();
  assert.ok(api.hasSession());
  assert.deepEqual(await api.rpc('my_pack'), { ok: 1 });
  const rpcCall = calls.find((c) => c.url.endsWith('/rest/v1/rpc/my_pack'));
  assert.equal(rpcCall.init.headers.apikey, 'sb_publishable_test');
  assert.equal(rpcCall.init.headers.Authorization, 'Bearer A1');
  assert.equal(calls.at(-1).init.headers.Authorization, 'Bearer A2', '401 dan keyin yangi token bilan qayta');
  await assert.rejects(api.rpc('ack_incident', { p_id: 'x' }), (e) => e.status === 403 && e.message === 'forbidden');
  await assert.rejects(api.rpc('nope'), (e) => e.offline === true);
  assert.ok(JSON.parse(store.get('hamroh.session')).refresh_token, 'sessiya saqlandi — qayta kirish shart emas');
});

test('oxiridan oxirigacha: kod → signal → boshliq «Кетяпман» → ziyoratchi ko\'radi → topildi → bloklash', async () => {
  const clock = { t: Date.now() };
  const mumApi = env.fakeApi();
  const mum = device(mumApi, clock);
  assert.equal(mum.hub.view, 'login');
  assert.match(mum.text(), /Ходим берган кодни киритинг/);

  await mum.hub.login.submit('wrong-111');
  assert.match(mum.text(), /Код нотўғри/);
  await mum.hub.login.submit(env.ids.code('mum'));
  await until(() => mum.hub.view === 'pilgrim', 'ziyoratchi ekrani');
  assert.match(mum.text(), /АДАШДИМ/);
  assert.match(mum.text(), /Жасур/);
  assert.match(mum.text(), /Дилноза опа/);
  assert.match(mum.text(), /Хона 1204/);
  assert.doesNotMatch(mum.html(), /МАШҚ|НАМУНА/, 'haqiqiy rejimda sinov belgilari yo\'q');

  // Boshliq telefoni
  const leadApi = env.fakeApi();
  const lead = device(leadApi, clock);
  await lead.hub.login.submit(env.ids.code('lead'));
  await until(() => lead.hub.view === 'leader', 'boshliq ekrani');
  await lead.hub.backend.poll();
  lead.hub.app.render();
  assert.match(lead.text(), /Hamidulla aka · B guruh/);

  // SOS: bosish → 5 soniya → navbat → server
  mum.hub.app.act('sos-press');
  clock.t += 5200;
  mum.hub.app.tick();
  await until(async () => (await env.sql('select count(*)::int n from incidents')).rows[0].n === 1, 'hodisa bazada');
  await until(() => /Хабар кетди/.test(mum.text()), 'yetkazildi');

  await lead.hub.backend.poll();
  lead.hub.app.render();
  assert.match(lead.text(), /1 YORDAM SOʻRADI/);
  assert.match(lead.text(), /Muhabbat opa/);
  const incId = lead.hub.backend.openIncidents()[0].id;
  lead.hub.app.act('go', { to: 'incident', id: incId });
  lead.hub.app.act('ack', { id: incId });
  await until(async () => (await env.sql('select status from incidents where id = $1', [incId])).rows[0].status === 'owned', 'egasi bazada');

  await mum.hub.backend.poll();
  await until(() => /Ҳамидулла ака сизни топади/.test(mum.text()), 'ziyoratchi «kelyapti»ni ko\'radi');

  lead.hub.app.act('found', { id: incId });
  await until(async () => (await env.sql('select status from incidents where id = $1', [incId])).rows[0].status === 'found', 'topildi bazada');
  await mum.hub.backend.poll();
  await until(() => /Ҳаммаси жойида/.test(mum.text()), 'ziyoratchi «topildi»');

  // Internet yo'q: saqlangan to'plam bilan ochiladi
  mumApi.offline = true;
  const again = device(mumApi, clock);
  await until(() => again.hub.view === 'offline', 'internetsiz birinchi ochilish');
  assert.match(again.text(), /Биринчи марта очиш учун интернет керак/);

  // Admin bloklaydi → keyingi yangilanishda kirish ekrani
  mumApi.offline = false;
  await env.sql('update devices set revoked_at = now() where person_id = $1', [env.ids.people.mum]);
  await assert.rejects(mumApi.rpc('my_pack'), /not_enrolled/);
});

test('to\'plam → ilova shakli: kamchiliklar aniq aytiladi; boshliq ro\'yxati o\'nliklarga bo\'linadi', () => {
  const trip = packToTrip({
    me: { id: 'HT-1', uid: 'u1', role: 'pilgrim', name: { cyr: 'Али', lat: 'Ali' }, gender: 'm' },
    trip: { currentCity: 'makkah' }, cities: { makkah: { hotel: { name: { ar: 'فندق' } }, meetingPoints: [], meetingPrayer: 'asr' } },
    staff: {}, hotline: { display: '' }, companions: [],
  });
  assert.deepEqual(packProblems(trip), ['hotel-point', 'meeting', 'leader', 'hotline']);
  assert.equal(trip.personas.u1.name.lat, 'Ali');
  const roster = rosterFromBoard(Array.from({ length: 23 }, (_, i) => ({
    id: `P${i}`, uid: `u${i}`, role: i === 12 ? 'captain' : i === 0 ? 'leader' : 'pilgrim', name: { cyr: 'И', lat: `N${i}` }, gender: 'm', tier: 'green',
  })));
  assert.equal(roster.people.length, 22, 'boshliq o\'zi ro\'yxatda emas');
  assert.equal(roster.squads.length, 3);
  assert.equal(roster.squads[1].captain, 'P12');
});

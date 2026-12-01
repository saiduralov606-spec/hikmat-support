// «Ҳамроҳ» ni brauzerda yig'ish (kompozitsiya ildizi). Telefon va prototip shu funksiyadan foydalanadi.
// Phase 0: bitta qurilmada barcha rollar (ziyoratchi, oila boshlig'i, boshliq, ro'yxatga olish) va
// ularning o'rnida ishlaydigan mashq serveri — hech qayerga signal ketmaydi. Haqiqiy tizimda rol login'dan keladi.
import { createPilgrimApp } from './app.js';
import { SAMPLE_TRIP } from './sample-trip.js';
import { mountFacilitator } from './facilitator.js';
import { createDevice } from '../platform/device.js';
import { createBrowserLocation, createSimLocation, createSwitchLocation } from '../platform/location.js';
import { createRecorder, createRecordings } from '../platform/recorder.js';
import { createOutbox, createLocalStore } from '../data/outbox.js';
import { createDrillServer } from '../data/drill-server.js';
import { saudiClock } from '../core/prayer-times.js';
import { createLeaderApp } from '../leader/app.js';
import { createFamilyApp } from '../family/app.js';
import { createEnrollApp } from '../enroll/app.js';

export const ROLES = Object.freeze(['pilgrim', 'family', 'leader', 'enroll']);
const ROLE_KEY = 'hamroh.role';
const CITY_KEY = 'hamroh.city';
const USAGE_KEY = 'hamroh.usage';
/** Xodimlar ekrani — 45+ uchun, lekin ziyoratchidan kichikroq. */
const STAFF_SCALE = 1.125;

/** RFC 4122 v4 ID. Eski iPhone'larda randomUUID yo'q bo'lsa — getRandomValues bilan. */
export function newId(cryptoObj = globalThis.crypto) {
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') return cryptoObj.randomUUID();
  const b = new Uint8Array(16);
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') cryptoObj.getRandomValues(b);
  else for (let i = 0; i < 16; i += 1) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function safeStorage(win) {
  try {
    const storage = win.localStorage;
    storage.getItem('hamroh.probe');
    return storage;
  } catch {
    return null;
  }
}

/**
 * Offline to'plam: service worker barcha fayllarni saqlagach true (PLAN 9.2).
 * Qo'llab-quvvatlanmasa — null (tayyorlik ekrani ko'rsatilmaydi).
 */
export function registerServiceWorker(win) {
  const nav = win.navigator;
  const secure = win.location.protocol === 'https:' || win.location.hostname === 'localhost';
  if (!nav.serviceWorker || !secure) return null;
  return nav.serviceWorker.register('sw.js').then(() => nav.serviceWorker.ready).then(() => true, () => false);
}

/** Boshliqning ilovada o'tkazgan vaqti (PLAN 14: kuniga ≤20 daqiqa) — faqat ekran ochiq paytda. */
export function createUsage(storage, day) {
  let ms = 0;
  const read = () => { try { return JSON.parse((storage && storage.getItem(USAGE_KEY)) || '{}'); } catch { return {}; } };
  return {
    add(delta) {
      ms += delta;
      if (ms < 15000) return;
      const data = read();
      const d = day().date;
      data[d] = (data[d] || 0) + ms / 60000;
      ms = 0;
      try { if (storage) storage.setItem(USAGE_KEY, JSON.stringify(data)); } catch { /* xotirada */ }
    },
    minutes: () => Math.round((read()[day().date] || 0) + ms / 60000),
  };
}

function finderBase(win) {
  const { protocol, href } = win.location;
  return protocol === 'https:' || protocol === 'http:' ? new URL('t/', href).href : null;
}

export function bootHamroh({ win, doc, facilitatorMode, serviceWorker }) {
  const storage = safeStorage(win);
  const now = () => Date.now();
  const id = () => newId(win.crypto);
  const read = (k) => { try { return storage ? storage.getItem(k) : null; } catch { return null; } };
  const write = (k, v) => { try { if (storage) storage.setItem(k, v); } catch { /* yo'q */ } };
  const listeners = new Set();
  const emit = (event) => listeners.forEach((fn) => fn(event));

  const hub = {
    trip: SAMPLE_TRIP,
    role: ROLES.includes(read(ROLE_KEY)) ? read(ROLE_KEY) : 'pilgrim',
    city: SAMPLE_TRIP.cities[read(CITY_KEY)] ? read(CITY_KEY) : SAMPLE_TRIP.currentCity,
    dayOverride: null,
    app: null,
    readyText: '—',
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  const server = createDrillServer({ now, schedule: (fn, ms) => win.setTimeout(fn, ms), storage });
  const outbox = createOutbox({
    store: createLocalStore(storage),
    transport: server.transport,
    now,
    newId: id,
    onSent: (item, receipt) => { if (hub.role === 'pilgrim' && hub.app) hub.app.receive({ type: 'sent', item, receipt }); emit({ type: 'outbox' }); },
    onFailed: (item, error) => { if (hub.role === 'pilgrim' && hub.app) hub.app.receive({ type: 'failed', item, error }); emit({ type: 'outbox' }); },
  });
  const location = createSwitchLocation(createBrowserLocation(win), createSimLocation());
  const recorder = createRecorder(win);
  const recordings = createRecordings(storage);
  const device = createDevice(win);
  const ready = serviceWorker ? registerServiceWorker(win) : null;
  if (ready) ready.then((ok) => { hub.readyText = ok ? '✓ Тайёр' : 'xato'; }); else hub.readyText = 'bu yerda yoʻq (prototip)';
  const day = () => hub.dayOverride || saudiClock(now());
  const usage = createUsage(storage, day);

  function freshRoot() {
    const old = doc.getElementById('app');
    const el = old.cloneNode(false);
    old.parentNode.replaceChild(el, old);
    return el;
  }

  function syncPilgrim(app) {
    const sid = app.state.sos.id;
    const inc = sid && server.incident(sid);
    if (!inc) return;
    if (inc.owner) app.receive({ type: 'owner', id: sid, owner: inc.owner });
    if (inc.status === 'found') app.receive({ type: 'found', id: sid });
  }

  function mount(role) {
    hub.role = role;
    write(ROLE_KEY, role);
    const root = freshRoot();
    const common = { root, trip: SAMPLE_TRIP, server, clock: { now }, storage, drill: true, onEvent: emit, city: () => hub.city, day };
    let app;
    if (role === 'pilgrim') {
      app = createPilgrimApp({
        root, styleRoot: doc.documentElement, trip: SAMPLE_TRIP, device, outbox, clock: { now }, newId: id, storage, drill: true,
        ready, history: win.history, onRetry: () => win.location.reload(), location,
        feed: { announcement: server.announcement, familyMeeting: server.familyMeeting }, recordings,
        logo: facilitatorMode === 'panel' ? null : 'assets/logo.png',
      });
      app.setCity(hub.city);
      if (hub.dayOverride) app.setDayOverride(hub.dayOverride);
      app.subscribe(emit);
      app.start();
      syncPilgrim(app);
    } else {
      doc.documentElement.style.setProperty('--text-scale', String(STAFF_SCALE));
      root.setAttribute('lang', role === 'family' ? 'uz-Cyrl' : 'uz-Latn');
      if (role === 'leader') app = createLeaderApp({ ...common, usage: usage.minutes });
      else if (role === 'family') app = createFamilyApp({ ...common, outbox, newId: id, recorder, recordings, script: () => 'cyr', play: (u) => device.play(u) });
      else app = createEnrollApp({ ...common, doc, win, outbox, newId: id, finderBase: finderBase(win), readyStatus: () => hub.readyText, downloads: facilitatorMode !== 'panel' });
      app.start();
    }
    hub.app = app;
    emit({ type: 'role', role });
  }

  server.subscribe((ev) => {
    if (hub.role === 'pilgrim' && hub.app) {
      const sid = hub.app.state.sos.id;
      if ((ev.type === 'owner' || ev.type === 'found') && ev.id === sid) hub.app.receive(ev);
      else hub.app.render();
    } else if (hub.app && hub.app.refresh) {
      hub.app.refresh();
    }
    emit({ type: 'server', ev });
  });
  win.addEventListener('popstate', () => { if (hub.role === 'pilgrim' && hub.app) hub.app.act('back'); });

  // ---------- sinovchi (Phase 0) uchun boshqaruv ----------
  Object.assign(hub, {
    server, outbox, location,
    pilgrim: () => (hub.role === 'pilgrim' ? hub.app : null),
    usage: usage.minutes,
    setRole(role) { if (ROLES.includes(role) && role !== hub.role) mount(role); },
    setCity(cityId) {
      if (!SAMPLE_TRIP.cities[cityId]) return;
      hub.city = cityId;
      write(CITY_KEY, cityId);
      if (hub.role === 'pilgrim') hub.app.setCity(cityId); else hub.app.render();
    },
    setDay(value) {
      hub.dayOverride = value;
      if (hub.role === 'pilgrim') hub.app.setDayOverride(value); else hub.app.render();
    },
    /** Navbatchi nomidan: eng so'nggi ochiq hodisa uchun «Кетяпман» / «Топилди». */
    desk(type, role) {
      const open = server.openIncidents().sort((a, b) => b.at - a.at)[0];
      if (!open) return false;
      if (type === 'found') return server.found(open.id);
      const persona = Object.values(SAMPLE_TRIP.personas).find((p) => p.id === open.pilgrimId);
      const person = role === 'family' ? persona && persona.family : SAMPLE_TRIP.staff[role];
      if (!person) return false;
      return server.ack(open.id, { role, name: person.name, initial: person.initial });
    },
    resetAll() {
      server.reset();
      if (hub.role === 'pilgrim') hub.app.reset(); else hub.app.render();
    },
  });

  mount(hub.role);
  win.setInterval(() => {
    const app = hub.app;
    if (app && app.tick) app.tick();
    if (app && hub.role !== 'pilgrim' && app.refresh) app.refresh();
    if (hub.role === 'leader' && doc.visibilityState !== 'hidden') usage.add(250);
  }, 250);
  mountFacilitator({ hub, container: doc.getElementById('facilitator'), mode: facilitatorMode, storage, now, timers: win });
  return hub;
}

/** Eski nom (mos kelish uchun). */
export const bootPilgrim = bootHamroh;

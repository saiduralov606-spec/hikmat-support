// Ziyoratchi ilovasini brauzerda yig'ish (kompozitsiya ildizi). Telefon va prototip shu funksiyadan foydalanadi.
// Phase 0: haqiqiy server o'rnida mashq serveri — hech qayerga signal ketmaydi.
import { createPilgrimApp } from './app.js';
import { SAMPLE_TRIP } from './sample-trip.js';
import { mountFacilitator } from './facilitator.js';
import { createDevice } from '../platform/device.js';
import { createOutbox, createLocalStore } from '../data/outbox.js';
import { createDrillServer } from '../data/drill-server.js';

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

export function bootPilgrim({ win, doc, facilitatorMode, serviceWorker }) {
  const storage = safeStorage(win);
  const now = () => Date.now();
  const id = () => newId(win.crypto);
  const server = createDrillServer({ now, schedule: (fn, ms) => win.setTimeout(fn, ms) });
  let app = null;
  const outbox = createOutbox({
    store: createLocalStore(storage),
    transport: server.transport,
    now,
    newId: id,
    onSent: (item, receipt) => { if (app) app.receive({ type: 'sent', item, receipt }); },
    onFailed: (item, error) => { if (app) app.receive({ type: 'failed', item, error }); },
  });
  app = createPilgrimApp({
    root: doc.getElementById('app'),
    styleRoot: doc.documentElement,
    trip: SAMPLE_TRIP,
    device: createDevice(win),
    outbox,
    clock: { now },
    newId: id,
    storage,
    drill: true,
    ready: serviceWorker ? registerServiceWorker(win) : null,
    history: win.history,
    onPopState: (fn) => win.addEventListener('popstate', fn),
    onRetry: () => win.location.reload(),
  });
  app.start();
  win.setInterval(app.tick, 250);
  mountFacilitator({ app, server, outbox, container: doc.getElementById('facilitator'), mode: facilitatorMode, storage, now, timers: win });
  return { app, server, outbox };
}

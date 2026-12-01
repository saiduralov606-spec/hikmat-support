// «Ҳамроҳ» — haqiqiy rejim (Supabase). Kompozitsiya ildizi: kirish → sayohat to'plami → rolga qarab ilova.
// Internetsiz: oxirgi saqlangan to'plam bilan darhol ochiladi; signal navbatda (outbox) kutadi.
// Sinovchi paneli, «МАШҚ» va «НАМУНА» bu yerda yo'q.
import { createPilgrimApp } from './app.js';
import { createLeaderApp } from '../leader/app.js';
import { createFamilyApp } from '../family/app.js';
import { createLoginApp, notReadyHtml, offlineHtml } from '../login/app.js';
import { createDevice } from '../platform/device.js';
import { createBrowserLocation } from '../platform/location.js';
import { createOutbox, createLocalStore } from '../data/outbox.js';
import { createSupabaseApi } from '../data/supabase-api.js';
import { createRemoteBackend } from '../data/remote-backend.js';
import { packToTrip, packProblems, BLOCKING, createPackStore } from '../data/trip-pack.js';
import { saudiClock } from '../core/prayer-times.js';
import { newId, safeStorage, registerServiceWorker, createUsage } from './runtime.js';

const SQUAD = 10;
const STAFF_SCALE = 1.125;
const STAFF_ROLES = Object.freeze(['leader', 'assistant', 'captain']);

/** staff_board ro'yxati → boshliq ilovasi shakli (o'nliklar: har 10 kishi, o'nboshi — «captain» roli). */
export function rosterFromBoard(list) {
  const people = (list || []).filter((p) => p.role === 'pilgrim' || p.role === 'captain').map((p) => ({
    id: p.id, uid: p.uid, role: p.role, name: p.name.lat, nameCyr: p.name.cyr, gender: p.gender, age: p.age == null ? '—' : p.age,
    tier: p.tier || 'yellow', care: p.care || [], phone: p.phoneKind || 'smart', family: p.familyHead || null,
    enrolled: Boolean(p.enrolled), room: p.room || '',
  }));
  const squads = [];
  for (let i = 0; i < people.length; i += SQUAD) {
    const members = people.slice(i, i + SQUAD);
    const captain = members.find((p) => p.role === 'captain') || members[0];
    members.forEach((p) => { p.squad = squads.length; });
    squads.push({ index: squads.length, captain: captain.id, members: members.map((p) => p.id) });
  }
  return { people, squads, byId: new Map(people.map((p) => [p.id, p])) };
}

/**
 * @param {Object} o { win, doc, config: { supabaseUrl, supabaseKey }, serviceWorker }
 * @param {Object} [o.deps]  sinov uchun: { api, timers, now }
 */
export function bootReal({ win, doc, config, serviceWorker = true, deps = {} }) {
  const storage = safeStorage(win);
  const now = deps.now || (() => Date.now());
  const id = () => newId(win.crypto);
  const timers = deps.timers || win;
  const api = deps.api || createSupabaseApi({ url: config.supabaseUrl, key: config.supabaseKey, storage, now });
  const packs = createPackStore(storage);
  const device = createDevice(win);
  const location = createBrowserLocation(win);
  const ready = serviceWorker ? registerServiceWorker(win) : null;
  const day = () => saudiClock(now());
  const usage = createUsage(storage, day);

  const hub = { app: null, backend: null, view: null, pack: packs.get(), login: null };

  // Navbat (outbox) — rol almashsa ham bitta; yozuvlar to'g'ridan-to'g'ri serverga (ingest_event)
  const transport = {
    async send(item) {
      const r = await api.rpc('ingest_event', { p_id: item.id, p_kind: item.kind, p_payload: item.payload || {} });
      if (hub.backend) hub.backend.poll();
      return { receivedAt: r && r.receivedAt ? Date.parse(r.receivedAt) : now() };
    },
  };
  const outbox = createOutbox({
    store: createLocalStore(storage), transport, now, newId: id,
    onSent: (item, receipt) => { if (hub.view === 'pilgrim' && hub.app) hub.app.receive({ type: 'sent', item, receipt }); },
    onFailed: (item, error) => { if (hub.view === 'pilgrim' && hub.app) hub.app.receive({ type: 'failed', item, error }); },
  });

  function freshRoot() {
    const old = doc.getElementById('app');
    const el = old.cloneNode(false);
    old.parentNode.replaceChild(el, old);
    return el;
  }
  function stopBackend() {
    if (hub.backend) hub.backend.stop();
    hub.backend = null;
  }

  function showLogin(notice) {
    stopBackend();
    hub.view = 'login';
    const root = freshRoot();
    doc.documentElement.style.setProperty('--text-scale', '1.5');
    hub.login = createLoginApp({
      root, notice, logo: 'assets/logo.png',
      onSubmit: async (code) => {
        try {
          if (!api.hasSession()) await api.signInAnonymously();
          const claim = await api.rpc('claim_enrollment', { p_code: code });
          if (claim && claim.error) return { error: claim.error };
          const pack = await api.rpc('my_pack');
          packs.set(pack);
          hub.pack = pack;
          mountPack(pack);
          return { ok: true };
        } catch (e) {
          return { error: e && e.offline ? 'offline' : 'other' };
        }
      },
    });
    hub.login.start();
    hub.app = null;
  }

  function showNotReady(problems, view = 'not-ready') {
    stopBackend();
    hub.view = view;
    const root = freshRoot();
    root.innerHTML = view === 'offline' ? offlineHtml() : notReadyHtml(problems);
    root.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-act="retry-pack"]')) refreshPack(true); });
    hub.app = null;
  }

  function mountPack(pack, preferred) {
    const trip = packToTrip(pack);
    const problems = packProblems(trip);
    if (problems.some((p) => BLOCKING.includes(p))) { showNotReady(problems); return; }
    stopBackend();
    const role = pack.me.role;
    if (STAFF_ROLES.includes(role)) mountLeader(trip, pack);
    else if (preferred === 'family' && trip.companions.length) mountFamily(trip, pack);
    else mountPilgrim(trip, pack);
  }

  function mountPilgrim(trip, pack) {
    hub.view = 'pilgrim';
    const backend = createRemoteBackend({ api, role: 'pilgrim', timers });
    hub.backend = backend;
    const root = freshRoot();
    const app = createPilgrimApp({
      root, styleRoot: doc.documentElement, trip, device, outbox, clock: { now }, newId: id, storage, drill: false,
      ready, history: win.history, onRetry: () => win.location.reload(), location,
      feed: { announcement: backend.announcement, familyMeeting: backend.familyMeeting },
      switchLabel: trip.companions.length ? { cyr: 'ОИЛАМ', lat: 'OILAM' } : null, logo: 'assets/logo.png',
      onSwitch: () => mountPack(pack, 'family'),
    });
    backend.subscribe((ev) => {
      const sid = app.state.sos.id;
      if ((ev.type === 'owner' || ev.type === 'found') && ev.id === sid) app.receive(ev);
      else if (ev.type === 'announce' || ev.type === 'family-meeting') app.render();
    });
    app.start();
    backend.start();
    hub.app = app;
  }

  function mountFamily(trip, pack) {
    hub.view = 'family';
    const backend = createRemoteBackend({ api, role: 'family', timers });
    hub.backend = backend;
    const root = freshRoot();
    doc.documentElement.style.setProperty('--text-scale', String(STAFF_SCALE));
    const me = trip.personas[pack.me.uid || 'me'];
    const app = createFamilyApp({
      root, trip, server: backend, outbox, clock: { now }, newId: id, storage, drill: false,
      city: () => trip.currentCity, script: () => 'cyr', recorder: null, play: (u) => device.play(u),
      companions: trip.companions, head: me,
      switchLabel: { cyr: 'ЎЗИМ', lat: 'OʻZIM' }, onSwitch: () => mountPack(pack, 'pilgrim'),
    });
    backend.subscribe(() => app.refresh());
    app.start();
    backend.start();
    hub.app = app;
  }

  function mountLeader(trip, pack) {
    hub.view = 'leader';
    const backend = createRemoteBackend({ api, role: 'staff', timers });
    hub.backend = backend;
    const root = freshRoot();
    doc.documentElement.style.setProperty('--text-scale', String(STAFF_SCALE));
    root.setAttribute('lang', 'uz-Latn');
    const me = pack.me;
    const app = createLeaderApp({
      root, trip, server: backend, clock: { now }, storage, drill: false, day, usage: usage.minutes,
      city: () => trip.currentCity,
      roster: () => rosterFromBoard(backend.people()),
      me: { role: me.role === 'assistant' ? 'assistant' : 'leader', name: me.name, initial: { cyr: me.name.cyr[0], lat: me.name.lat[0] } },
    });
    backend.subscribe(() => app.refresh());
    app.start();
    backend.start();
    hub.app = app;
  }

  /** To'plamni yangilash. Qurilma bloklangan bo'lsa — kirish ekraniga. */
  async function refreshPack(remount) {
    try {
      const pack = await api.rpc('my_pack');
      packs.set(pack);
      hub.pack = pack;
      if (remount || !hub.view || hub.view === 'not-ready' || hub.view === 'offline') mountPack(pack);
    } catch (e) {
      if (e && (e.message === 'not_enrolled' || e.status === 401)) {
        packs.clear();
        await api.signOut();
        showLogin('Қурилма уланмаган ёки блокланган. Ходимдан янги код сўранг.');
      }
      // Internet yo'q — saqlangan to'plam bilan davom etiladi; to'plam umuman bo'lmasa — tushunarli ekran
      else if (!hub.pack && (!hub.view || hub.view === 'offline')) showNotReady([], 'offline');
    }
  }

  // ---------- ishga tushish ----------
  if (api.hasSession() && hub.pack) {
    mountPack(hub.pack);
    refreshPack(false);
  } else if (api.hasSession()) {
    refreshPack(true).then(() => { if (!hub.view) showLogin(); });
  } else {
    showLogin();
  }

  win.addEventListener('popstate', () => { if (hub.view === 'pilgrim' && hub.app) hub.app.act('back'); });
  timers.setInterval(() => {
    const app = hub.app;
    if (app && app.tick) app.tick();
    if (app && hub.view !== 'pilgrim' && app.refresh) app.refresh();
    if (hub.view === 'leader' && doc.visibilityState !== 'hidden') usage.add(250);
  }, 250);
  return hub;
}

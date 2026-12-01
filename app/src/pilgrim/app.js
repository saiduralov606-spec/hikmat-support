// Ziyoratchi ilovasi yadrosi (PLAN 6.1): holat, SOS oqimi, navbat, qo'ng'iroq va navigatsiya.
// Qurilma, navbat (outbox), sayohat to'plami va saqlash joyi tashqaridan beriladi (Dependency Inversion) —
// shuning uchun bir xil yadro telefonda, prototipda va testlarda ishlaydi.
import { esc } from '../core/format.js';
import { reduceSos, initialSos, isOpen, secondsLeft, STATUS } from '../domain/sos.js';
import { createTx, SCRIPTS } from './texts.js';
import { VIEWS } from './views/index.js';
import { callOverlay } from './views/parts.js';
import { upcoming, initialCounter, reduceCounter } from '../domain/reminders.js';
import { prayerTimes, CITY_COORDS, saudiClock, parseHM } from '../core/prayer-times.js';
import { buildGraph, guide } from '../domain/navigation.js';
import { MAPS, ZOOMS, projection, fitView, mapSvg, findGate, mapFor, mapStatus } from './map/render.js';

export const SCALES = Object.freeze([1.25, 1.5, 1.75]);
/** SOS ochiq bo'lsa ham ko'rsatiladigan ichki ekranlar. */
const SOS_SUBVIEWS = Object.freeze(['show', 'medical']);
const PLAIN_VIEWS = Object.freeze(['home', 'hotel', 'meeting', 'next', 'tawaf', 'nav']);
/** Kompas shuncha vaqtda javob bermasa — «o'q yo'q» deb aytiladi. */
const COMPASS_WAIT_MS = 3000;
const AWAKE_MAX_MS = 10 * 60 * 1000;
/** SOS ochiq va navbatda yozuv bo'lsa — kamida shuncha vaqtda bir qayta urinish (PLAN 9.2). */
const SOS_RETRY_MS = 15000;
const KEYS = Object.freeze({ sos: 'hamroh.sos', prefs: 'hamroh.prefs', ready: 'hamroh.ready', counter: 'hamroh.counter', acks: 'hamroh.acks' });

/** 60+ yoshdagilarga standart matn o'lchami 1,5 (PLAN 9.4). */
export const defaultScale = (persona) => (persona && persona.age >= 60 ? 1.5 : 1.25);

/**
 * @param {Object} deps
 * @param {Object} deps.root        ilova ildiz elementi
 * @param {Object} [deps.styleRoot] --text-scale qo'yiladigan element (odatda <html>)
 * @param {Object} deps.trip        sayohat to'plami (sample-trip.js shakli)
 * @param {Object} deps.device      platform/device.js kontrakti
 * @param {Object} deps.outbox      data/outbox.js
 * @param {{now():number}} deps.clock
 * @param {() => string} deps.newId
 * @param {Storage|null} [deps.storage]
 * @param {boolean} [deps.drill]    mashq rejimi: haqiqiy qo'ng'iroq yo'q, «МАШҚ» belgisi
 * @param {Promise<boolean>|null} [deps.ready]  offline to'plam tayyorligi (service worker)
 * @param {Object} [deps.history]
 * @param {() => void} [deps.onRetry]
 * @param {Object} [deps.location]  platform/location.js kontrakti (navigator uchun)
 * @param {Object} [deps.maps]      shahar xaritalari (standart: map/render.js MAPS)
 * @param {Object} [deps.feed]      guruh yangiliklari: { announcement(), familyMeeting() } (serverdan sinxron)
 * @param {Object} [deps.recordings] oila boshlig'i yozgan ovoz: { get(personaId) → dataURL|null }
 */
export function createPilgrimApp(deps) {
  const { root, trip, device, outbox, clock, newId } = deps;
  const drill = deps.drill !== false;
  const storage = deps.storage || null;
  const views = new Map(VIEWS.map((v) => [v.id, v]));
  const listeners = new Set();
  const maps = deps.maps || MAPS;
  const graphs = new WeakMap();
  const timesCache = new Map();

  const saved = readJson(KEYS.prefs) || {};
  const firstPersona = Object.keys(trip.personas)[0];
  const state = {
    view: 'home',
    personaId: trip.personas[saved.personaId] ? saved.personaId : firstPersona,
    script: SCRIPTS.includes(saved.script) ? saved.script : 'cyr',
    scale: null,
    autoCall: typeof saved.autoCall === 'boolean' ? saved.autoCall : device.can.autoCall,
    sos: restoreSos(),
    call: null,
    voice: false,
    ready: deps.ready && read(KEYS.ready) !== '1' ? 'loading' : null,
    city: trip.cities[saved.city] ? saved.city : trip.currentCity,
    counter: readJson(KEYS.counter) || initialCounter(),
    twConfirm: false,
    acks: readJson(KEYS.acks) || { date: '', meds: [], waterAt: null },
    dayOverride: null,
    nav: { target: 'hotel', watching: false, fix: null, heading: null, error: null, zoom: 1, startedAt: 0, compassMissing: false },
  };
  state.scale = SCALES.includes(saved.scale) ? saved.scale : defaultScale(persona());

  let awake = null;
  let lastKey = '';
  let lastForcedFlush = 0;
  let badgeTaps = [];
  let stopFix = null;
  let stopHeading = null;

  // ---------- saqlash ----------
  function read(key) {
    try { return storage ? storage.getItem(key) : null; } catch { return null; }
  }
  function write(key, value) {
    try { if (storage) storage.setItem(key, value); } catch { /* saqlab bo'lmasa ham ishlaydi */ }
  }
  function readJson(key) {
    try { return JSON.parse(read(key) || 'null'); } catch { return null; }
  }
  /** Ochiq SOS ilova yopilib qayta ochilsa ham saqlanadi. */
  function restoreSos() {
    const s = readJson(KEYS.sos);
    return s && (isOpen(s) || s.status === STATUS.COUNTDOWN) ? { ...initialSos(), ...s } : initialSos();
  }
  const saveSos = () => write(KEYS.sos, JSON.stringify(state.sos));
  const savePrefs = () => write(KEYS.prefs, JSON.stringify({ personaId: state.personaId, script: state.script, scale: state.scale, autoCall: state.autoCall, city: state.city }));

  // ---------- kontekst ----------
  function persona() { return trip.personas[state.personaId]; }
  const pick = (value) => (value && (value[state.script] != null ? value[state.script] : value.cyr)) || '';

  /** Ikkinchi kontakt: ayolda — ayol yordamchi, erkakda — boshliq (PLAN 6.1). */
  function contacts() {
    const p = persona();
    const list = [];
    if (p.family) list.push({ who: 'family', person: p.family });
    // Ayolda — ayol yordamchi; u bo'lmasa (haqiqiy ma'lumotda hali kiritilmagan) — boshliq
    const second = p.gender === 'f' && trip.staff.assistant ? { who: 'assistant', person: trip.staff.assistant } : { who: 'leader', person: trip.staff.leader };
    if (second.person) list.push(second);
    return list;
  }
  function personFor(who) {
    if (who === 'hotline') return { ...trip.hotline, role: 'desk' };
    if (who === 'family') return persona().family;
    return trip.staff[who] || null;
  }
  function medicalSent() {
    return outbox.all().some((it) => it.kind === 'sos-medical' && it.status === 'sent' && it.payload.sosId === state.sos.id);
  }

  // ---------- kun, namoz vaqtlari, eslatmalar ----------
  const currentCity = () => trip.cities[state.city];
  const ANNOUNCE_MS = 90 * 60 * 1000;
  /** Oila boshlig'i tanlagan uchrashuv joyi (shu shaharda) yoki guruhniki. */
  function meetingNow() {
    const fm = deps.feed && deps.feed.familyMeeting();
    return fm && fm.city === state.city ? fm : currentCity().meeting;
  }
  function activeAnnouncement() {
    const a = deps.feed && deps.feed.announcement();
    return a && clock.now() - a.at < ANNOUNCE_MS && (!a.city || a.city === state.city) ? a : null;
  }
  /** Saudiya vaqti (yoki sinovchi qo'ygan vaqt). */
  const day = () => state.dayOverride || (deps.dayClock ? deps.dayClock() : saudiClock(clock.now()));
  function timesFor(date) {
    const key = `${state.city}|${date}`;
    if (!timesCache.has(key)) timesCache.set(key, prayerTimes(date, CITY_COORDS[state.city] || CITY_COORDS.makkah));
    return timesCache.get(key);
  }
  /** Bugungi tasdiqlar; kun almashsa — yangidan. */
  function acksFor(date) {
    if (state.acks.date !== date) state.acks = { date, meds: [], waterAt: null };
    return state.acks;
  }
  function nextItem() {
    const { date, minutes } = day();
    return upcoming({
      date, now: minutes, times: timesFor(date), city: currentCity(), bus: trip.bus,
      persona: persona(), acks: acksFor(date), parse: parseHM,
      meeting: meetingNow(), announcement: activeAnnouncement(),
    })[0];
  }

  // ---------- navigator ----------
  function navContext() {
    const map = deps.maps ? maps[state.city] : mapFor(state.city, () => refresh());
    if (!map) {
      const failed = !deps.maps && mapStatus(state.city) === 'failed';
      return { target: state.nav.target, guide: { state: failed ? 'map-failed' : 'map-loading' }, heading: null, compassMissing: true, svg: '' };
    }
    if (!graphs.has(map)) graphs.set(map, buildGraph(map));
    const P = projection(map);
    const city = currentCity();
    const meeting = meetingNow();
    const gate = findGate(map, meeting.gate);
    const hotelXY = city.hotel.point ? P.toXY(city.hotel.point) : null;
    const target = state.nav.target === 'meeting' && gate ? { x: gate.x, y: gate.y } : hotelXY;
    if (!target) return { target: state.nav.target, guide: { state: 'no-route' }, heading: null, compassMissing: true, svg: '' };
    const fix = state.nav.fix;
    const user = fix ? { ...P.toXY(fix), accuracy: fix.accuracy } : null;
    let result;
    if (state.nav.error) result = { state: 'error', error: state.nav.error };
    else if (!state.nav.watching) result = { state: 'idle' };
    else result = guide(graphs.get(map), user, target);
    const view = fitView([user, target], ZOOMS[state.nav.zoom]);
    const label = state.nav.target === 'hotel' ? 'H' : String(meeting.gate);
    const svg = mapSvg(map, { ...view, route: result.points, user, target: { ...target, kind: state.nav.target, label }, gates: 'verified' }, esc);
    return { target: state.nav.target, guide: result, heading: state.nav.heading, compassMissing: state.nav.compassMissing, svg };
  }
  function startNav() {
    const loc = deps.location;
    if (!loc || state.nav.watching) return;
    state.nav = { ...state.nav, watching: true, error: null, fix: null, heading: null, compassMissing: false, startedAt: now() };
    // iPhone: kompas ruxsati faqat bosish ichida so'raladi — shu funksiya bosishdan chaqiriladi
    loc.requestHeading().then((ok) => { if (!ok) { state.nav.compassMissing = true; refresh(); } }, () => {});
    stopFix = loc.watch((fix) => { state.nav.fix = fix; refresh(); }, (error) => { state.nav.error = error; refresh(); });
    stopHeading = loc.watchHeading((heading) => {
      if (heading == null) { state.nav.heading = null; state.nav.compassMissing = true; refresh(); return; }
      const first = state.nav.heading == null;
      state.nav.heading = heading;
      state.nav.compassMissing = false;
      if (first || !applyHeading()) refresh();
    });
  }
  function stopNav() {
    if (stopFix) stopFix();
    if (stopHeading) stopHeading();
    stopFix = null;
    stopHeading = null;
    state.nav.watching = false;
  }
  /** O'qni butun ekranni qayta chizmasdan buradi (kompas sekundiga o'nlab marta yangilanadi). */
  function applyHeading() {
    if (typeof root.querySelector !== 'function') return false;
    const box = root.querySelector('.arrow-box');
    const g = box && box.querySelector('g');
    if (!g) return false;
    g.setAttribute('transform', `rotate(${Math.round(Number(box.dataset.bearing) - state.nav.heading)} 32 32)`);
    return true;
  }

  function ctx() {
    const viewId = currentViewId();
    return {
      tx: createTx(state.script), esc, pick, state, trip, drill,
      persona: persona(), contacts: contacts(), city: currentCity(), meeting: meetingNow(),
      recording: deps.recordings ? deps.recordings.get(state.personaId) : null,
      switchLabel: deps.switchLabel || null,
      logo: deps.logo || null,
      next: nextItem(),
      nav: viewId === 'nav' ? navContext() : null,
      secondsLeft: secondsLeft(state.sos, clock.now()),
      callTarget: state.call ? personFor(state.call.who) : null,
      medicalSent: medicalSent(),
    };
  }

  // ---------- render ----------
  function currentViewId() {
    if (state.ready) return 'ready';
    const s = state.sos.status;
    if (s === STATUS.COUNTDOWN) return 'countdown';
    if (s === STATUS.FOUND) return 'found';
    if (isOpen(state.sos)) return SOS_SUBVIEWS.includes(state.view) ? state.view : 'sos';
    return PLAIN_VIEWS.includes(state.view) ? state.view : 'home';
  }
  function renderKey() {
    const s = state.sos;
    const n = state.nav;
    const fix = n.fix ? `${n.fix.lat.toFixed(5)},${n.fix.lng.toFixed(5)},${n.fix.accuracy}` : '';
    const next = nextItem();
    return [currentViewId(), s.status, secondsLeft(s, clock.now()), s.medical, s.seen, s.owner && s.owner.role,
      state.call && state.call.who, state.ready, state.script, state.personaId, state.voice, state.autoCall, medicalSent(),
      state.city, next.kind, next.minutesLeft, next.key, next.announcement && next.announcement.at, meetingNow().gate, state.counter.mode, state.counter.count, state.twConfirm,
      n.target, n.watching, fix, n.error, n.zoom, n.heading == null, n.compassMissing, Boolean(MAPS[state.city])].join('|');
  }
  let lastView = null;
  function render() {
    const c = ctx();
    const viewId = currentViewId();
    let html = views.get(viewId).render(c);
    // Ekran almashganda — yumshoq kirish (har soniyalik qayta chizishda emas)
    if (viewId !== lastView) html = html.replace('class="pg-screen', 'class="pg-screen enter');
    lastView = viewId;
    root.innerHTML = html + callOverlay(c);
    if (typeof root.setAttribute === 'function') root.setAttribute('lang', state.script === 'cyr' ? 'uz-Cyrl' : 'uz-Latn');
    if (deps.styleRoot && deps.styleRoot.style) deps.styleRoot.style.setProperty('--text-scale', String(state.scale));
    lastKey = renderKey();
  }
  const refresh = () => { if (renderKey() !== lastKey) render(); };

  // ---------- hodisalar ----------
  const now = () => clock.now();
  function emit(type, extra = {}) {
    const event = { type, at: now(), ...extra };
    listeners.forEach((fn) => fn(event));
  }
  function flush(force = false) {
    outbox.flush({ force }).catch(() => {});
  }
  function enqueue(kind, payload, id) {
    outbox.enqueue(kind, { pilgrimId: persona().id, drill, ...payload }, id);
    flush(true);
  }

  function dispatchSos(event) {
    const result = reduceSos(state.sos, event);
    if (result.sos === state.sos) return;
    state.sos = result.sos;
    saveSos();
    result.effects.forEach(runEffect);
  }

  function runEffect(effect) {
    switch (effect.type) {
      case 'enqueue':
        if (effect.kind === 'sos') {
          enqueue('sos', { at: effect.at, gender: persona().gender }, effect.id);
          emit('sos-sent');
        } else {
          enqueue(effect.kind, { sosId: effect.id, at: effect.at, answer: effect.answer });
        }
        break;
      case 'log':
        enqueue(effect.kind, { sosId: effect.id, at: effect.at });
        break;
      case 'vibrate':
        device.vibrate(effect.pattern);
        break;
      case 'keep-awake':
        acquireAwake();
        break;
      case 'release-awake':
        releaseAwake();
        break;
      case 'locate':
        device.locateOnce().then((fix) => { if (fix) enqueue('sos-location', { sosId: effect.id, ...fix }); }, () => {});
        break;
      case 'call-hotline':
        if (state.autoCall) startCall('hotline', true);
        break;
      default:
        break;
    }
  }

  function acquireAwake() {
    if (awake) return;
    awake = { release: null, since: now() };
    const token = awake;
    device.keepAwake().then((release) => {
      if (awake === token) token.release = release;
      else if (release) release();
    }, () => {});
  }
  function releaseAwake() {
    if (awake && awake.release) awake.release();
    awake = null;
  }

  function startCall(who, auto) {
    const person = personFor(who);
    if (!person) return;
    emit('call', { who, auto });
    if (!drill && person.tel) { device.dial(person.tel); return; }
    state.call = { who, auto };
  }

  function go(to) {
    if (state.view === 'nav' && to !== 'nav') stopNav();
    if (to === 'nav') startNav();
    if (to === 'tawaf') state.twConfirm = false;
    if (to === 'medical') {
      dispatchSos({ type: 'medical', at: now() });
      emit('medical-open');
    } else if (to === 'show') {
      emit('show-open');
    } else if (to === 'hotel') {
      emit('hotel-open');
    } else if (to === 'meeting') {
      emit('meeting-open');
    }
    state.view = to;
    if (deps.history && to !== 'home') {
      try { deps.history.pushState({ hamroh: to }, ''); } catch { /* tarix ishlamasa ham bo'ladi */ }
    }
  }

  function countBadgeTap() {
    const at = now();
    badgeTaps = badgeTaps.filter((t) => at - t < 1500).concat(at);
    if (badgeTaps.length >= 3) {
      badgeTaps = [];
      emit('facilitator');
    }
  }

  const ACTIONS = {
    'sos-press': () => {
      emit('sos-press');
      if (state.view === 'nav') stopNav();
      dispatchSos({ type: 'press', at: now(), id: newId() });
    },
    'sos-cancel': () => {
      emit('sos-cancel');
      dispatchSos({ type: 'cancel', at: now() });
      state.view = 'home';
    },
    go: (data) => go(data.to),
    back: () => {
      if (state.view === 'nav') stopNav();
      state.view = 'home';
    },
    'next-done': (data) => {
      const { date, minutes } = day();
      const acks = acksFor(date);
      if (data.key === 'water') acks.waterAt = minutes;
      else if (data.key && !acks.meds.includes(data.key)) acks.meds.push(data.key);
      write(KEYS.acks, JSON.stringify(acks));
      emit('next-done', { key: data.key });
      state.view = 'home';
    },
    'tw-mode': (data) => counter({ type: 'mode', mode: data.mode }),
    'tw-inc': () => { counter({ type: 'inc' }); device.vibrate([40]); },
    'tw-dec': () => counter({ type: 'dec' }),
    'tw-reset': () => { state.twConfirm = true; },
    'tw-reset-sure': () => counter({ type: 'reset' }),
    'nav-start': () => startNav(),
    'nav-target': (data) => { if (data.target === 'hotel' || data.target === 'meeting') state.nav.target = data.target; },
    'nav-zoom': (data) => {
      const z = state.nav.zoom + (data.dir === 'in' ? -1 : 1);
      state.nav.zoom = Math.max(0, Math.min(ZOOMS.length - 1, z));
    },
    call: (data) => startCall(data.who, false),
    'call-end': () => { state.call = null; },
    voice: () => {
      state.voice = !state.voice;
      const rec = deps.recordings && deps.recordings.get(state.personaId);
      if (state.voice && rec && device.play) device.play(rec);
    },
    seen: (data) => dispatchSos({ type: 'seen', answer: data.answer, at: now() }),
    'found-ok': () => {
      dispatchSos({ type: 'reset', at: now() });
      state.view = 'home';
      state.voice = false;
    },
    'ready-go': () => {
      write(KEYS.ready, '1');
      state.ready = null;
    },
    'ready-retry': () => { if (deps.onRetry) deps.onRetry(); },
    'drill-badge': () => countBadgeTap(),
    switch: () => { if (deps.onSwitch) deps.onSwitch(); },
  };

  function counter(action) {
    state.counter = reduceCounter(state.counter, action);
    state.twConfirm = false;
    write(KEYS.counter, JSON.stringify(state.counter));
  }

  function act(name, data = {}) {
    const fn = ACTIONS[name];
    if (!fn) return;
    fn(data);
    render();
  }

  /** Navbat va server hodisalari: yuborildi / yuborilmadi / kimdir kelyapti / topildi. */
  function receive(event) {
    const { sos } = state;
    if (event.type === 'sent' && event.item.kind === 'sos') {
      dispatchSos({ type: 'received', id: event.item.id, at: now() });
    } else if (event.type === 'failed' && event.item.kind === 'sos') {
      dispatchSos({ type: 'send-failed', offline: Boolean(event.error && event.error.offline), at: now() });
    } else if (event.type === 'owner') {
      dispatchSos({ type: 'owner', id: event.id || sos.id, owner: event.owner, at: now() });
    } else if (event.type === 'found') {
      dispatchSos({ type: 'found', id: event.id || sos.id, at: now() });
      state.call = null;
    }
    refresh();
  }

  /** Har ~250 ms: sanoq, 15 soniyalik tasdiq kutish, navbatni qayta yuborish, ekran uyg'oqligi. */
  function tick() {
    const at = now();
    const s = state.sos.status;
    if (s === STATUS.COUNTDOWN || s === STATUS.SENDING) dispatchSos({ type: 'tick', at });
    if (awake && at - awake.since > AWAKE_MAX_MS) releaseAwake();
    if (state.nav.watching && state.nav.heading == null && !state.nav.compassMissing && at - state.nav.startedAt > COMPASS_WAIT_MS) {
      state.nav.compassMissing = true;
    }
    if (outbox.pending().length) {
      const force = isOpen(state.sos) && at - lastForcedFlush >= SOS_RETRY_MS;
      if (force) lastForcedFlush = at;
      flush(force);
    }
    refresh();
  }

  function start() {
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('click', (event) => {
        const el = event.target && event.target.closest ? event.target.closest('[data-act]') : null;
        if (el) act(el.dataset.act, el.dataset);
      });
    }
    if (deps.history && typeof deps.onPopState === 'function') deps.onPopState(() => act('back'));
    if (deps.ready && state.ready) {
      deps.ready.then((ok) => {
        if (state.ready === 'loading') state.ready = ok ? 'ready' : 'failed';
        render();
      }, () => {
        if (state.ready === 'loading') state.ready = 'failed';
        render();
      });
    }
    if (isOpen(state.sos)) acquireAwake();
    render();
    flush(true);
  }

  // ---------- sinovchi (Phase 0) uchun boshqaruv ----------
  function setPersona(id) {
    if (!trip.personas[id] || id === state.personaId) return;
    state.personaId = id;
    state.scale = defaultScale(persona());
    resetFlow();
  }
  function resetFlow() {
    dispatchSos({ type: 'reset', at: now() });
    state.view = 'home';
    state.call = null;
    state.voice = false;
    savePrefs();
    render();
  }
  /** Mashq serveri nomidan: kimdir «Кетяпман» bosdi yoki «Топилди». */
  function serverEvent(type, role) {
    if (type === 'owner') {
      const person = role === 'family' ? persona().family : trip.staff[role];
      if (!person) return;
      receive({ type: 'owner', owner: { role, name: person.name, initial: person.initial } });
    } else if (type === 'found') {
      receive({ type: 'found' });
    }
  }

  return {
    state,
    start,
    tick,
    act,
    receive,
    render,
    serverEvent,
    reset: resetFlow,
    setPersona,
    setScript(script) { if (SCRIPTS.includes(script)) { state.script = script; savePrefs(); render(); } },
    setScale(scale) { if (SCALES.includes(scale)) { state.scale = scale; savePrefs(); render(); } },
    setAutoCall(value) { state.autoCall = Boolean(value); savePrefs(); render(); },
    setCity(id) {
      if (!trip.cities[id] || id === state.city) return;
      stopNav();
      state.city = id;
      if (state.view === 'nav') state.view = 'home';
      savePrefs();
      render();
    },
    /** Sinovchi: kun vaqtini qo'lda qo'yish ({ date, minutes }) yoki null — haqiqiy Saudiya vaqti. */
    setDayOverride(value) { state.dayOverride = value; render(); },
    day,
    nextItem,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    persona,
    personas: () => trip.personas,
    contacts,
    currentView: currentViewId,
  };
}

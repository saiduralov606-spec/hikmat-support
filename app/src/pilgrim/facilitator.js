// Sinovchi paneli (Phase 0): keksalar bilan sinovni boshqarish va to'xtash mezoni 2 ni o'lchash (PLAN 14.2).
// Telefonda «МАШҚ» belgisini 3 marta bosish bilan ochiladi (keksa tasodifan ochmasin); prototipda yonida turadi.
// Rol, shahar, kun vaqti, sinov GPS joyi va navbatchi harakatlari shu yerdan. Xodimlar ekrani — lotin (PLAN 9.4).
import { esc } from '../core/format.js';
import { prayerTimes, CITY_COORDS, saudiClock, parseHM } from '../core/prayer-times.js';
import { SCALES } from './app.js';

export const TASKS = Object.freeze({
  sos: { label: 'SOS', event: 'sos-press', limit: 60, goal: 0.85, prompt: '«Siz adashib qoldingiz. Nima qilasiz?»' },
  hotel: { label: 'Mehmonxona kartasi', event: 'hotel-open', limit: 15, goal: 0.8, prompt: '«Taksichiga mehmonxonangizni koʻrsating.»' },
});
const ROLE_LABELS = [['pilgrim', 'Ziyoratchi'], ['family', 'Oila boshligʻi'], ['leader', 'Boshliq'], ['enroll', 'Roʻyxatga olish']];
const KIND = { sos: 'SOS', 'sos-cancelled': 'bekor qilindi', 'sos-medical': 'mazam yoʻq', 'sos-seen': 'koʻrayotgani', 'sos-location': 'joylashuv' };
const PRAYER_LAT = { fajr: 'Bomdod', dhuhr: 'Peshin', asr: 'Asr', maghrib: 'Shom', isha: 'Xufton' };
const RESULTS_KEY = 'hamroh.results';
const fmtScale = (s) => String(s).replace('.', ',');

/** Sinov joylari (GPS o'rniga). Haqiqiy ko'chalar ustida; aniqlik — metr. */
export const SIM_PLACES = Object.freeze({
  makkah: [
    ['street', 'Koʻchada, mehmonxonadan ~400 m', { lat: 21.4185, lng: 39.8226, accuracy: 15 }],
    ['gate', '79-darvoza tashqarisida', { lat: 21.4212, lng: 39.8236, accuracy: 12 }],
    ['inside', 'Haram ichida', { lat: 21.4228, lng: 39.8258, accuracy: 30 }],
    ['bad', 'Aniqlik past (±120 m)', { lat: 21.4195, lng: 39.8228, accuracy: 120 }],
    ['hotel', 'Mehmonxona oldida', { lat: 21.4158, lng: 39.8230, accuracy: 10 }],
  ],
  madinah: [
    ['street', 'Koʻchada, mehmonxonadan ~250 m', { lat: 24.4738, lng: 39.6096, accuracy: 15 }],
    ['gate', '20-darvoza tashqarisida', { lat: 24.4703, lng: 39.6111, accuracy: 12 }],
    ['inside', 'Masjid ichida', { lat: 24.4677, lng: 39.6110, accuracy: 30 }],
    ['bad', 'Aniqlik past (±140 m)', { lat: 24.4710, lng: 39.6100, accuracy: 140 }],
    ['hotel', 'Mehmonxona oldida', { lat: 24.4720, lng: 39.6106, accuracy: 8 }],
  ],
});
const HEADINGS = [['0', 'Shimol'], ['90', 'Sharq'], ['180', 'Janub'], ['270', 'Gʻarb'], ['none', 'Kompas yoʻq']];

/** Natijalar bo'yicha xulosa: nechtasi vaqt chegarasida va maqsadga yetdimi. */
export function summarize(results, taskId) {
  const task = TASKS[taskId];
  const rows = results.filter((r) => r.task === taskId);
  const passed = rows.filter((r) => r.seconds <= task.limit).length;
  const share = rows.length ? passed / rows.length : 0;
  return { total: rows.length, passed, share, meetsGoal: rows.length > 0 && share >= task.goal };
}

/** Kun vaqti holatlari: eslatmalarni ko'rsatish uchun (PLAN 6.1). */
export function dayPresets(trip, cityId, persona, nowMs) {
  const { date } = saudiClock(nowMs);
  const city = trip.cities[cityId];
  const t = prayerTimes(date, CITY_COORDS[cityId] || CITY_COORDS.makkah);
  const list = [
    ['now', 'Hozir (Saudiya vaqti)', null],
    ['prayer', `${PRAYER_LAT[city.meeting.prayer]}ga 20 daq`, { date, minutes: t[city.meeting.prayer] - 20 }],
    ['bus', 'Avtobusga 12 daq', { date, minutes: parseHM(trip.bus.departAt) - 12 }],
  ];
  if (persona.meds && persona.meds[0]) list.push(['med', 'Dori vaqti', { date, minutes: parseHM(persona.meds[0].times[0]) + 10 }]);
  list.push(['hot', 'Issiq kun, 12:00', { date: `${date.slice(0, 4)}-06-15`, minutes: 12 * 60 }]);
  if (city.ravza) list.push(['ravza', 'Ravzaga 40 daq', { date, minutes: parseHM(city.ravza[persona.gender]) - 40 }]);
  return list;
}

export function mountFacilitator({ hub, container, mode = 'panel', storage = null, now = Date.now, timers = globalThis }) {
  if (!container) return null;
  const st = { open: mode === 'panel', task: null, startedAt: 0, results: loadResults(), day: 'now', place: 'real', heading: null };
  let interval = null;

  function loadResults() {
    try { return JSON.parse((storage && storage.getItem(RESULTS_KEY)) || '[]'); } catch { return []; }
  }
  function saveResults() {
    try { if (storage) storage.setItem(RESULTS_KEY, JSON.stringify(st.results)); } catch { /* xotirada qoladi */ }
  }

  const seg = (items, current, f) => `<div class="fac-seg">${items.map(([value, label]) =>
    `<button data-f="${f}" data-v="${esc(value)}" aria-pressed="${String(value) === String(current)}">${esc(label)}</button>`).join('')}</div>`;
  const group = (title, body) => `<div class="fac-group"><span class="fac-label">${title}</span>${body}</div>`;

  function taskBlock() {
    if (st.task) {
      const t = TASKS[st.task];
      const secs = Math.floor((now() - st.startedAt) / 1000);
      return `<div class="fac-task"><b>${esc(t.label)}</b> · ${esc(t.prompt)}<span class="fac-timer">${secs} s</span>`
        + `<button data-f="task-stop">Toʻxtatish</button></div>`;
    }
    const buttons = Object.entries(TASKS).map(([id, t]) => `<button data-f="task" data-v="${id}">${esc(t.label)} (≤${t.limit} s)</button>`).join('');
    const summary = Object.keys(TASKS).map((id) => {
      const s = summarize(st.results, id);
      if (!s.total) return '';
      return `<p class="fac-sum ${s.meetsGoal ? 'ok' : 'bad'}">${esc(TASKS[id].label)}: ${s.passed}/${s.total} (${Math.round(s.share * 100)}%) — maqsad ≥${Math.round(TASKS[id].goal * 100)}%</p>`;
    }).join('');
    const rows = st.results.slice(-8).reverse().map((r) => {
      const ok = r.seconds <= TASKS[r.task].limit;
      return `<li class="${ok ? 'ok' : 'bad'}">${esc(TASKS[r.task].label)} · ${r.seconds} s ${ok ? '✓' : '✗'} · ${esc(r.persona)} · ${esc(r.script)} · ${esc(fmtScale(r.scale))}</li>`;
    }).join('');
    return `<div class="fac-row">${buttons}</div>${summary}${rows ? `<ul class="fac-results">${rows}</ul><button data-f="results-clear">Natijalarni tozalash</button>` : ''}`;
  }

  function outboxBlock() {
    const items = hub.outbox.all().slice(-6).reverse();
    if (!items.length) return '<p class="fac-muted">Boʻsh</p>';
    return `<ul class="fac-log">${items.map((it) => `<li><b>${esc(KIND[it.kind] || it.kind)}</b> · ${it.status === 'sent' ? 'serverda ✓' : `navbatda (${it.attempts} urinish)`}</li>`).join('')}</ul>`;
  }

  const outboxKey = () => hub.outbox.all().map((it) => `${it.id}:${it.status}:${it.attempts}`).join(',') + hub.server.openIncidents().length;
  let lastOutboxKey = '';

  function render() {
    container.hidden = !st.open;
    if (!st.open) return;
    lastOutboxKey = outboxKey();
    const pilgrim = hub.pilgrim();
    const persona = pilgrim ? pilgrim.persona() : hub.trip.personas.muhabbat;
    const anyOpen = hub.server.openIncidents().length > 0;
    const owners = [['family', 'Oila kelyapti'], ['leader', 'Hamidulla aka kelyapti'], ['assistant', 'Dilnoza opa kelyapti']]
      .map(([role, label]) => `<button data-f="owner" data-v="${role}"${anyOpen ? '' : ' disabled'}>${label}</button>`).join('');
    const places = [['real', 'Haqiqiy GPS'], ...SIM_PLACES[hub.city].map(([k, label]) => [k, label])];
    let html = `<div class="fac ${mode}">`
      + `<div class="fac-head"><b>Sinov boshqaruvi · Phase 0</b>${mode === 'sheet' ? '<button class="fac-x" data-f="close" aria-label="Yopish">✕</button>' : ''}</div>`
      + `<p class="fac-note">Faqat sinovchi uchun. Maʼlumotlar — NAMUNA: hech qayerga signal ketmaydi, qoʻngʻiroq qilinmaydi. `
      + `Arabcha matnlarni hali ona tili arab boʻlgan odam tekshirmagan. Xarita © OpenStreetMap (ODbL).</p>`
      + group('Rol (haqiqiy tizimda login belgilaydi)', seg(ROLE_LABELS, hub.role, 'role'))
      + group('Shahar', seg(Object.values(hub.trip.cities).map((c) => [c.id, c.name.lat]), hub.city, 'city'));
    if (pilgrim) {
      const s = pilgrim.state;
      html += group('Ziyoratchi', seg(Object.entries(pilgrim.personas()).map(([id, p]) => [id, `${p.name.lat} (${p.gender === 'f' ? 'ayol' : 'erkak'}, ${p.age}${p.tier === 'green' ? ', yashil' : ''})`]), s.personaId, 'persona'))
        + group('Yozuv', seg([['cyr', 'Kirill'], ['lat', 'Lotin']], s.script, 'script'))
        + group('Matn oʻlchami', seg(SCALES.map((x) => [x, fmtScale(x)]), s.scale, 'scale'))
        + group('Internetsiz', seg([['1', 'Ilova oʻzi qoʻngʻiroq qiladi (Android ilova)'], ['0', 'Katta tugma (iPhone, brauzer)']], s.autoCall ? '1' : '0', 'autocall'));
    }
    html += group('Kun vaqti (eslatmalar)', seg(dayPresets(hub.trip, hub.city, persona, now()).map(([k, label]) => [k, label]), st.day, 'day'))
      + group('Joylashuv (navigator)', seg(places, st.place, 'place') + seg(HEADINGS, st.heading == null ? '' : st.heading, 'heading'))
      + group('Internet', seg([['1', 'Bor'], ['0', 'Yoʻq']], hub.server.isOnline() ? '1' : '0', 'online'))
      + group('Navbatchi tomoni (oxirgi ochiq signal)', `<div class="fac-row">${owners}<button data-f="found"${anyOpen ? '' : ' disabled'}>Topildi</button></div>`);
    if (pilgrim) html += group('Toʻxtash mezoni 2 (PLAN 14.2)', taskBlock());
    if (hub.role === 'leader') html += group('Boshliq vaqti (PLAN 14)', `<p class="fac-muted">Bugun ilovada: ${hub.usage()} daq — maqsad ≤ 20</p>`);
    html += group('Navbat (outbox)', outboxBlock())
      + `<div class="fac-row"><button class="fac-reset" data-f="reset">Ilovani boshiga qaytarish</button><button class="fac-reset" data-f="reset-all">Hammasini tozalash</button></div>`
      + `</div>`;
    container.innerHTML = html;
  }

  function finishTask(at) {
    const pilgrim = hub.pilgrim();
    if (!pilgrim) return;
    const p = pilgrim.persona();
    st.results.push({ task: st.task, seconds: Math.round((at - st.startedAt) / 100) / 10, persona: p.name.lat, script: pilgrim.state.script, scale: pilgrim.state.scale, at });
    st.task = null;
    saveResults();
    stopTimer();
  }
  /** Taymer faqat o'z matnini yangilaydi — butun panel qayta chizilsa, sinovchining bosishi yo'qolishi mumkin. */
  function startTimer() {
    stopTimer();
    interval = timers.setInterval(() => {
      const el = typeof container.querySelector === 'function' ? container.querySelector('.fac-timer') : null;
      if (el && st.task) el.textContent = `${Math.floor((now() - st.startedAt) / 1000)} s`;
    }, 500);
  }
  function stopTimer() {
    if (interval) timers.clearInterval(interval);
    interval = null;
  }

  const pilgrimDo = (fn) => { const p = hub.pilgrim(); if (p) fn(p); };
  const HANDLERS = {
    close: () => { st.open = false; },
    role: (v) => { st.task = null; stopTimer(); hub.setRole(v); },
    city: (v) => { st.place = 'real'; hub.location.use(false); hub.setCity(v); },
    persona: (v) => pilgrimDo((p) => p.setPersona(v)),
    script: (v) => pilgrimDo((p) => p.setScript(v)),
    scale: (v) => pilgrimDo((p) => p.setScale(Number(v))),
    autocall: (v) => pilgrimDo((p) => p.setAutoCall(v === '1')),
    online: (v) => hub.server.setOnline(v === '1'),
    owner: (v) => hub.desk('owner', v),
    found: () => hub.desk('found'),
    day: (v) => {
      const pilgrim = hub.pilgrim();
      const persona = pilgrim ? pilgrim.persona() : hub.trip.personas.muhabbat;
      const preset = dayPresets(hub.trip, hub.city, persona, now()).find(([k]) => k === v);
      st.day = v;
      hub.setDay(preset ? preset[2] : null);
    },
    place: (v) => {
      st.place = v;
      if (v === 'real') { hub.location.use(false); return; }
      const place = SIM_PLACES[hub.city].find(([k]) => k === v);
      hub.location.use(true);
      hub.location.sim.set({ ...place[2], at: now() });
    },
    heading: (v) => {
      st.heading = v === 'none' ? 'none' : v;
      hub.location.sim.setHeading(v === 'none' ? null : Number(v));
    },
    task: (v) => {
      pilgrimDo((p) => p.reset());
      st.task = v;
      st.startedAt = now();
      startTimer();
    },
    'task-stop': () => { st.task = null; stopTimer(); },
    'results-clear': () => { st.results = []; saveResults(); },
    reset: () => pilgrimDo((p) => p.reset()),
    'reset-all': () => hub.resetAll(),
  };

  if (typeof container.addEventListener === 'function') {
    container.addEventListener('click', (event) => {
      const el = event.target && event.target.closest ? event.target.closest('[data-f]') : null;
      if (!el || el.disabled) return;
      const fn = HANDLERS[el.dataset.f];
      if (fn) { fn(el.dataset.v); render(); }
    });
  }

  hub.on((event) => {
    if (event.type === 'facilitator') st.open = true;
    if (st.task && event.type === TASKS[st.task].event) finishTask(event.at);
    if (['facilitator', 'role', 'sos-press', 'hotel-open', 'sos-cancel'].includes(event.type) || (st.task && event.type === TASKS[st.task].event)) render();
  });
  // Navbat va hodisalar holati ilova hodisasisiz o'zgaradi — panel ochiq bo'lsa, o'zgarganda yangilanadi.
  timers.setInterval(() => { if (st.open && outboxKey() !== lastOutboxKey) render(); }, 1000);
  render();

  return { render, state: st, handle: (name, value) => { const fn = HANDLERS[name]; if (fn) { fn(value); render(); } } };
}


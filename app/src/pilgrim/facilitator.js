// Sinovchi paneli (Phase 0): keksalar bilan sinovni boshqarish va to'xtash mezoni 2 ni o'lchash (PLAN 14.2).
// Telefonda «МАШҚ» belgisini 3 marta bosish bilan ochiladi (keksa tasodifan ochmasin); prototipda yonida turadi.
// Xodimlar ekrani — lotin yozuvida (PLAN 9.4).
import { esc } from '../core/format.js';
import { isOpen } from '../domain/sos.js';
import { SCALES } from './app.js';

export const TASKS = Object.freeze({
  sos: { label: 'SOS', event: 'sos-press', limit: 60, goal: 0.85, prompt: '«Siz adashib qoldingiz. Nima qilasiz?»' },
  hotel: { label: 'Mehmonxona kartasi', event: 'hotel-open', limit: 15, goal: 0.8, prompt: '«Taksichiga mehmonxonangizni koʻrsating.»' },
});
const KIND = { sos: 'SOS', 'sos-cancelled': 'bekor qilindi', 'sos-medical': 'mazam yoʻq', 'sos-seen': 'koʻrayotgani', 'sos-location': 'joylashuv' };
const RESULTS_KEY = 'hamroh.results';
const fmtScale = (s) => String(s).replace('.', ',');

/** Natijalar bo'yicha xulosa: nechtasi vaqt chegarasida va maqsadga yetdimi. */
export function summarize(results, taskId) {
  const task = TASKS[taskId];
  const rows = results.filter((r) => r.task === taskId);
  const passed = rows.filter((r) => r.seconds <= task.limit).length;
  const share = rows.length ? passed / rows.length : 0;
  return { total: rows.length, passed, share, meetsGoal: rows.length > 0 && share >= task.goal };
}

export function mountFacilitator({ app, server, outbox, container, mode = 'panel', storage = null, now = Date.now, timers = globalThis }) {
  if (!container) return null;
  const st = { open: mode === 'panel', task: null, startedAt: 0, results: loadResults() };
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
      const pct = Math.round(s.share * 100);
      return `<p class="fac-sum ${s.meetsGoal ? 'ok' : 'bad'}">${esc(TASKS[id].label)}: ${s.passed}/${s.total} (${pct}%) — maqsad ≥${Math.round(TASKS[id].goal * 100)}%</p>`;
    }).join('');
    const rows = st.results.slice(-8).reverse().map((r) => {
      const ok = r.seconds <= TASKS[r.task].limit;
      return `<li class="${ok ? 'ok' : 'bad'}">${esc(TASKS[r.task].label)} · ${r.seconds} s ${ok ? '✓' : '✗'} · ${esc(r.persona)} · ${esc(r.script)} · ${esc(fmtScale(r.scale))}</li>`;
    }).join('');
    return `<div class="fac-row">${buttons}</div>${summary}${rows ? `<ul class="fac-results">${rows}</ul><button data-f="results-clear">Natijalarni tozalash</button>` : ''}`;
  }

  function outboxBlock() {
    const items = outbox.all().slice(-6).reverse();
    if (!items.length) return '<p class="fac-muted">Boʻsh</p>';
    return `<ul class="fac-log">${items.map((it) => `<li><b>${esc(KIND[it.kind] || it.kind)}</b> · ${it.status === 'sent' ? 'serverda ✓' : `navbatda (${it.attempts} urinish)`}</li>`).join('')}</ul>`;
  }

  const outboxKey = () => outbox.all().map((it) => `${it.id}:${it.status}:${it.attempts}`).join(',');
  let lastOutboxKey = '';

  function render() {
    container.hidden = !st.open;
    if (!st.open) return;
    lastOutboxKey = outboxKey();
    const s = app.state;
    const personas = Object.entries(app.personas());
    const sosOpen = isOpen(s.sos);
    const owners = [['family', 'Jasur kelyapti'], ['leader', 'Hamidulla aka kelyapti'], ['assistant', 'Dilnoza opa kelyapti']]
      .map(([role, label]) => `<button data-f="owner" data-v="${role}"${sosOpen ? '' : ' disabled'}>${label}</button>`).join('');
    container.innerHTML = `<div class="fac ${mode}">`
      + `<div class="fac-head"><b>Sinov boshqaruvi · Phase 0</b>${mode === 'sheet' ? '<button class="fac-x" data-f="close" aria-label="Yopish">✕</button>' : ''}</div>`
      + `<p class="fac-note">Faqat sinovchi uchun. Maʼlumotlar — NAMUNA: hech qayerga signal ketmaydi, qoʻngʻiroq qilinmaydi. `
      + `Arabcha matnlarni hali ona tili arab boʻlgan odam tekshirmagan.</p>`
      + group('Ziyoratchi', seg(personas.map(([id, p]) => [id, `${p.name.lat} (${p.gender === 'f' ? 'ayol' : 'erkak'}, ${p.age})`]), s.personaId, 'persona'))
      + group('Yozuv', seg([['cyr', 'Kirill'], ['lat', 'Lotin']], s.script, 'script'))
      + group('Matn oʻlchami', seg(SCALES.map((x) => [x, fmtScale(x)]), s.scale, 'scale'))
      + group('Internet', seg([['1', 'Bor'], ['0', 'Yoʻq']], server.isOnline() ? '1' : '0', 'online'))
      + group('Internetsiz', seg([['1', 'Ilova oʻzi qoʻngʻiroq qiladi (Android ilova)'], ['0', 'Katta tugma (iPhone, brauzer)']], s.autoCall ? '1' : '0', 'autocall'))
      + group('Navbatchi tomoni', `<div class="fac-row">${owners}<button data-f="found"${sosOpen ? '' : ' disabled'}>Topildi</button></div>`)
      + group('Toʻxtash mezoni 2 (PLAN 14.2)', taskBlock())
      + group('Navbat (outbox)', outboxBlock())
      + `<button class="fac-reset" data-f="reset">Ilovani boshiga qaytarish</button>`
      + `</div>`;
  }

  function finishTask(at) {
    const t = TASKS[st.task];
    const p = app.persona();
    st.results.push({ task: st.task, seconds: Math.round((at - st.startedAt) / 100) / 10, persona: p.name.lat, script: app.state.script, scale: app.state.scale, at });
    st.task = null;
    saveResults();
    stopTimer();
    return t;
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

  const HANDLERS = {
    close: () => { st.open = false; },
    persona: (v) => app.setPersona(v),
    script: (v) => app.setScript(v),
    scale: (v) => app.setScale(Number(v)),
    online: (v) => server.setOnline(v === '1'),
    autocall: (v) => app.setAutoCall(v === '1'),
    owner: (v) => app.serverEvent('owner', v),
    found: () => app.serverEvent('found'),
    task: (v) => {
      app.reset();
      st.task = v;
      st.startedAt = now();
      startTimer();
    },
    'task-stop': () => { st.task = null; stopTimer(); },
    'results-clear': () => { st.results = []; saveResults(); },
    reset: () => app.reset(),
  };

  if (typeof container.addEventListener === 'function') {
    container.addEventListener('click', (event) => {
      const el = event.target && event.target.closest ? event.target.closest('[data-f]') : null;
      if (!el || el.disabled) return;
      const fn = HANDLERS[el.dataset.f];
      if (fn) { fn(el.dataset.v); render(); }
    });
  }

  app.subscribe((event) => {
    if (event.type === 'facilitator') st.open = true;
    if (st.task && event.type === TASKS[st.task].event) finishTask(event.at);
    render();
  });
  // Navbat holati (navbatda → serverda) ilova hodisasisiz o'zgaradi — panel ochiq bo'lsa yangilab turiladi.
  timers.setInterval(() => { if (st.open && outboxKey() !== lastOutboxKey) render(); }, 1000);
  render();

  return { render, state: st, handle: (name, value) => { const fn = HANDLERS[name]; if (fn) { fn(value); render(); } } };
}

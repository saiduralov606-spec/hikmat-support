// Kirish ekrani (PLAN 9.5): ro'yxatga olish punktida xodim bergan bir martalik kod.
// Kod birinchi telefonga bog'lanadi va qayta ishlamaydi. Parol yo'q, sayohat tugaguncha chiqib ketmaydi.
// Matnlar — kirill (ziyoratchi ham, oila boshlig'i ham shu ekranni ko'radi).
import { esc } from '../core/format.js';
import { ART } from '../pilgrim/art.js';

export const LOGIN_TEXTS = Object.freeze({
  title: 'Ҳамроҳ',
  lead: 'Ходим берган кодни киритинг',
  placeholder: 'XXXX-XXXX',
  submit: 'КИРИШ',
  busy: 'Текширилмоқда…',
  hint: 'Код фақат бир марта ишлайди. Уни ҳеч кимга берманг.',
  invalid_code: 'Код нотўғри ёки ишлатилган. Ходимдан янги код сўранг.',
  too_many_attempts: 'Кўп уриниш бўлди. 1 соатдан кейин уриниб кўринг ёки ходимга мурожаат қилинг.',
  offline: 'Интернет йўқ. Wi-Fi ёки мобил интернетга уланинг.',
  other: 'Хатолик. Қайта уриниб кўринг ёки ходимга мурожаат қилинг.',
  short: 'Код 8 та белгидан иборат.',
});

/** Kodni ko'rinish uchun: «k7q2m9xp» → «K7Q2-M9XP». Server ham xuddi shunday normallashtiradi. */
export const normalizeCode = (value) => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/**
 * @param {Object} o
 * @param {Object} o.root
 * @param {(code:string) => Promise<{ok?:boolean, error?:string}>} o.onSubmit
 * @param {string} [o.notice]   masalan, «qurilma bloklangan»
 */
export function createLoginApp(o) {
  const t = LOGIN_TEXTS;
  const state = { busy: false, error: o.notice || null, code: '' };

  function render() {
    const err = state.error ? `<p class="st-line warn" role="alert">${esc(t[state.error] || state.error)}</p>` : '';
    o.root.innerHTML = `<div class="pg-screen center login">`
      + (o.logo ? `<img class="login-logo" src="${esc(o.logo)}" alt="HIKMAT TRAVEL">` : `<div class="login-mark">${ART.check}</div>`)
      + `<p class="login-title">${t.title}</p><p class="pg-me">HIKMAT TRAVEL</p>`
      + `<form class="login-form" data-form="login" novalidate><label class="st-title" for="code">${t.lead}</label>`
      + `<input id="code" class="code-input" name="code" type="text" inputmode="text" autocapitalize="characters" autocomplete="one-time-code"`
      + ` spellcheck="false" maxlength="11" placeholder="${t.placeholder}" value="${esc(state.code)}"${state.busy ? ' disabled' : ''}>`
      + `<button class="primary wide" type="submit"${state.busy ? ' disabled' : ''}>${state.busy ? t.busy : t.submit}</button></form>`
      + `${err}<p class="st-small">${t.hint}</p></div>`;
  }

  async function submit(raw) {
    const code = normalizeCode(raw);
    state.code = raw;
    if (code.length !== 8) { state.error = 'short'; render(); return; }
    state.busy = true;
    state.error = null;
    render();
    let result;
    try { result = await o.onSubmit(code); } catch { result = { error: 'other' }; }
    state.busy = false;
    if (!result || !result.ok) { state.error = (result && result.error) || 'other'; render(); }
  }

  return {
    state,
    render,
    submit,
    start() {
      if (typeof o.root.addEventListener === 'function') {
        o.root.addEventListener('submit', (e) => {
          e.preventDefault();
          const input = o.root.querySelector('#code');
          submit(input ? input.value : '');
        });
      }
      render();
    },
  };
}

/** Birinchi ochilish, internet yo'q va saqlangan to'plam ham yo'q. */
export function offlineHtml() {
  return `<div class="pg-screen center"><p class="st-title">Биринчи марта очиш учун интернет керак.</p>`
    + `<p class="st-text">Wi-Fi ёки мобил интернетга уланинг. Кейин илова интернетсиз ҳам ишлайди.</p>`
    + `<button class="primary wide" data-act="retry-pack">ҚАЙТА УРИНИШ</button></div>`;
}

/** To'plam to'liq bo'lmaganda (admin hali kiritmagan) — tushunarli ekran. */
export function notReadyHtml(problems) {
  const labels = {
    city: 'shahar va mehmonxona', hotel: 'mehmonxona nomi', 'hotel-point': 'mehmonxona joyi (xaritada)', meeting: 'uchrashuv joylari',
    leader: 'guruh boshligʻi', hotline: 'ishonch raqami',
  };
  return `<div class="pg-screen center"><p class="st-title">Маълумот ҳали тўлиқ эмас.</p>`
    + `<p class="st-text">Бошлиққа ёки ходимга айтинг.</p>`
    + `<p class="st-small">Admin panelda toʻldirilsin: ${problems.map((p) => esc(labels[p] || p)).join(', ')}.</p>`
    + `<button class="primary wide" data-act="retry-pack">ҚАЙТА УРИНИШ</button></div>`;
}

// QR topuvchi sahifasi (PLAN 5, M10): bilakuzukdagi QR'ni har kim skanerlaydi — login yo'q.
// Faqat «o'zbek tilida gapiradi», ID va ishonch raqami. Rasm va ism yo'q (ayollar va o'g'rilar sababli).
// Joylashuv faqat topuvchi bossa yuboriladi — topuvchining interneti va GPS'i bilan.
import { esc } from '../core/format.js';
import { SAMPLE_TRIP } from '../pilgrim/sample-trip.js';

export function readId(hash) {
  const id = String(hash || '').replace(/^#/, '').toUpperCase();
  return /^[A-Z]{2}-\d{4}-[A-Z]-\d{3}$/.test(id) ? id : null;
}

export function finderHtml({ id, hotline, status, sample }) {
  const sent = status === 'sent' ? '<p class="st-line ok">✓ تم الإرسال · Sent</p>'
    : status === 'denied' ? '<p class="st-line warn">لم يتم السماح بالموقع · Location not allowed</p>'
      : status === 'sending' ? '<p class="st-line">…</p>' : '';
  return `<div class="pg-screen finder">`
    + `<p class="pg-me">HIKMAT TRAVEL · UZBEKISTAN · أوزبكستان</p>`
    + `<p class="ar xl" lang="ar" dir="rtl">صاحب هذا السوار معتمر من أوزبكستان ولا يتكلم العربية.</p>`
    + `<p class="en lg" lang="en">The wearer of this band is a pilgrim from Uzbekistan and speaks only Uzbek.</p>`
    + `<p class="st-text" lang="uz-Cyrl">Бу билакузук эгаси — Ўзбекистонлик зиёратчи.</p>`
    + (id ? `<p class="id-line">ID: ${esc(id)}</p>` : '')
    + (hotline.tel
      ? `<a class="big-call" href="tel:${esc(hotline.tel)}">📞 <span lang="ar">اتصل الآن</span> · Call now</a>`
      : `<p class="big-call">📞 <span lang="ar">اتصل الآن</span> · Call now</p>`)
    + `<p class="num finder-num" dir="ltr">${esc(hotline.display)}</p>`
    + `<button class="primary wide" data-act="send-location">📍 <span lang="ar">أرسل الموقع للمجموعة</span> · Send location</button>${sent}`
    + `<p class="st-small" lang="ar" dir="rtl">من فضلك ابقَ معه حتى يصل المرشد.</p><p class="st-small">Please stay with them until the group leader arrives.</p>`
    + (sample ? '<p class="tag">NAMUNA · DEMO — hech qayerga yuborilmaydi</p>' : '')
    + `</div>`;
}

function boot(win, doc) {
  const root = doc.getElementById('app');
  const state = { status: null };
  const render = () => {
    root.innerHTML = finderHtml({ id: readId(win.location.hash), hotline: SAMPLE_TRIP.hotline, status: state.status, sample: SAMPLE_TRIP.sample });
  };
  root.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-act="send-location"]');
    if (!el) return;
    const geo = win.navigator.geolocation;
    if (!geo) { state.status = 'denied'; render(); return; }
    state.status = 'sending';
    render();
    // Prototip: joylashuv olinadi, lekin hech qayerga yuborilmaydi (MVP'da — serverga, PLAN 11)
    geo.getCurrentPosition(() => { state.status = 'sent'; render(); }, () => { state.status = 'denied'; render(); }, { enableHighAccuracy: true, timeout: 15000 });
  });
  win.addEventListener('hashchange', render);
  render();
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') boot(window, document);

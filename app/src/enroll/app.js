// Ro'yxatga olish punkti (PLAN 4.6) — xodim uchun chek-list, sekundomer va to'xtash mezoni 1 (≤6 daqiqa, PLAN 14.2).
// Barcha ruxsatlar SHU YERDA so'raladi — SOS ichida hech qachon (PLAN 2).
import { esc } from '../core/format.js';
import { qrSvg } from '../core/qr.js';
import { createScreenApp } from '../shell/screen-app.js';
import { ART } from '../pilgrim/art.js';
import { CARDS } from '../pilgrim/texts.js';
import { sampleGroup } from '../leader/sample-group.js';
import { drawWallpaper } from './wallpaper.js';

export const TARGET_SECONDS = 6 * 60;
export const TARGET_SHARE = 0.9;
const RESULTS_KEY = 'hamroh.enroll.results';

export const STEPS = Object.freeze([
  { id: 'install', text: 'Ilova oʻrnatildi', hint: 'iPhone: Safari → Ulashish → «Bosh ekranga qoʻshish». Android: Google Play.' },
  { id: 'code', text: 'Bir martalik kod bilan kirildi', hint: 'Kod birinchi telefonga bogʻlanadi va qayta ishlamaydi. Kod kartada emas — alohida varaqada.' },
  { id: 'perm-location', text: 'Joylashuv ruxsati', perm: 'location' },
  { id: 'perm-notify', text: 'Bildirishnoma ruxsati', perm: 'notify', hint: 'iPhone: faqat bosh ekranga qoʻshilgan ilovada.' },
  { id: 'perm-compass', text: 'Kompas (navigator oʻqi)', perm: 'compass' },
  { id: 'battery', text: 'Android: batareya tejash oʻchirildi', hint: 'Sozlamalar → Ilovalar → Ҳамроҳ → Batareya → «Cheklovsiz». Redmi, Tecno — alohida.' },
  { id: 'ready', text: '«✓ Тайёр — интернетсиз ҳам ишлайди» koʻrindi' },
  { id: 'wallpaper', text: 'Ekran qulfi rasmi qoʻyildi', view: 'wallpaper' },
  { id: 'medical-id', text: 'Favqulodda maʼlumotga ishonch raqami yozildi', hint: 'iPhone: Salomatlik → Medical ID. Android: Sozlamalar → Xavfsizlik va favqulodda holat.' },
  { id: 'contact', text: 'Ishonch raqami kontaktlarda; tugmali telefonda «1» tez terish' },
  { id: 'test-sos', text: 'Sinov signali yuborildi, navbatchi qoʻngʻiroq qildi', sos: true },
  { id: 'band', text: 'Bilakuzuk va ID karta berildi', view: 'band' },
]);

export function summarizeEnroll(results) {
  const ok = results.filter((r) => r.seconds <= TARGET_SECONDS && r.complete).length;
  const share = results.length ? ok / results.length : 0;
  return { total: results.length, ok, share, meetsGoal: results.length > 0 && share >= TARGET_SHARE };
}

/**
 * @param {Object} deps { root, doc, win, trip, outbox, clock, newId, storage, city(), finderBase, readyStatus(), drill, onEvent, downloads }
 */
export function createEnrollApp(deps) {
  const { trip, clock } = deps;
  const group = sampleGroup(trip);
  const s = { personId: null, startedAt: 0, done: {}, perms: {}, wallpaper: null, results: load() };

  function load() {
    try { return JSON.parse((deps.storage && deps.storage.getItem(RESULTS_KEY)) || '[]'); } catch { return []; }
  }
  function save() {
    try { if (deps.storage) deps.storage.setItem(RESULTS_KEY, JSON.stringify(s.results)); } catch { /* xotirada */ }
  }
  const person = () => group.byId.get(s.personId) || null;
  const city = () => trip.cities[deps.city()];
  const elapsed = () => (s.startedAt ? Math.floor((clock.now() - s.startedAt) / 1000) : 0);
  const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const back = (to = 'check') => `<button class="back" data-act="go" data-to="${to}">${ART.back}<span>Orqaga</span></button>`;
  const finderUrl = (id) => `${deps.finderBase || 'https://example.invalid/hamroh/t/'}#${id}`;

  function stepRow(step) {
    const done = Boolean(s.done[step.id]);
    const perm = step.perm ? s.perms[step.perm] : null;
    const extra = step.perm ? `<button class="chip-btn" data-act="perm" data-perm="${step.perm}">${perm ? esc(perm) : 'Soʻrash'}</button>`
      : step.view ? `<button class="chip-btn" data-act="go" data-to="${step.view}">Ochish</button>`
        : step.sos ? `<button class="chip-btn" data-act="test-sos">Yuborish</button>`
          : step.id === 'ready' ? `<span class="chip-note">${esc(deps.readyStatus ? deps.readyStatus() : '—')}</span>` : '';
    return `<div class="check-row${done ? ' done' : ''}"><button class="check-box" data-act="toggle-step" data-step="${step.id}" aria-pressed="${done}">${done ? '✓' : ''}</button>`
      + `<span class="row-main"><b>${esc(step.text)}</b>${step.hint ? `<small>${esc(step.hint)}</small>` : ''}</span>${extra}</div>`;
  }

  const VIEWS = [
    { id: 'main', render: () => {
      const sum = summarizeEnroll(s.results);
      const rows = group.people.map((p) => `<button class="row" data-act="start" data-id="${esc(p.id)}"><span class="ava ${p.gender === 'f' ? 'assistant' : 'leader'}">${esc(p.name[0])}</span>`
        + `<span class="row-main"><b>${esc(p.name)}, ${p.age}</b><small>${esc(p.id)}${p.phone !== 'smart' ? ` · ${p.phone === 'none' ? 'telefonsiz' : 'tugmali telefon'}` : ''}</small></span><span class="chev">›</span></button>`).join('');
      return `<div class="pg-screen staff"><header class="pg-top"><span class="pg-me">Roʻyxatga olish punkti</span>${deps.drill ? '<button class="pg-drill" data-act="drill-badge">MASHQ</button>' : ''}</header>`
        + `<section class="banner ${sum.total && !sum.meetsGoal ? 'bad' : 'ok'}">Toʻxtash mezoni 1: <b>${sum.ok}/${sum.total}</b> telefon ≤ 6 daq`
        + `${sum.total ? ` (${Math.round(sum.share * 100)}%, maqsad ≥ 90%)` : ''}</section>`
        + `<p class="st-small">Ziyoratchini tanlang — sekundomer boshlanadi.</p>${rows}</div>`;
    } },
    { id: 'check', render: () => {
      const p = person();
      if (!p) return `<div class="pg-screen staff">${back('main')}</div>`;
      const sec = elapsed();
      const count = STEPS.filter((st) => s.done[st.id]).length;
      return `<div class="pg-screen staff"><p class="lead">${esc(p.name)}, ${p.age} · ${esc(p.id)}</p>`
        + `<section class="banner ${sec > TARGET_SECONDS ? 'bad' : 'ok'}"><span class="timer" data-started="${s.startedAt}">${mmss(sec)}</span> · ${count}/${STEPS.length} qadam · maqsad ≤ 6:00</section>`
        + STEPS.map(stepRow).join('')
        + `<button class="primary wide" data-act="finish">Tugatish va saqlash</button>${back('main')}</div>`;
    } },
    { id: 'wallpaper', render: () => {
      const img = s.wallpaper ? `<img class="wall-img" src="${s.wallpaper}" alt="Ekran qulfi rasmi">` : '<p class="st-line warn">Bu qurilmada rasm yasab boʻlmadi.</p>';
      return `<div class="pg-screen staff"><p class="lead">Ekran qulfi rasmi</p>${img}`
        + `<p class="st-small">iPhone: rasmni uzoq bosing → «Rasmni saqlash» → Sozlamalar → Fon rasmi → Qulf ekrani.<br>Android: «Yuklab olish» → Galereya → «Qulf ekrani foni».</p>`
        // Yuklab olish havolasi faqat telefondagi ilovada (prototip ko'rish oynasi yuklab olishni taqiqlaydi)
        + (s.wallpaper && deps.downloads ? `<a class="ghost-btn" href="${s.wallpaper}" download="hamroh-qulf-ekrani.png">Yuklab olish</a>` : '')
        + `<button class="primary wide" data-act="mark" data-step="wallpaper">✓ Qoʻyildi</button>${back()}</div>`;
    } },
    { id: 'band', render: () => {
      const p = person();
      if (!p) return `<div class="pg-screen staff">${back('main')}</div>`;
      const g = p.gender === 'f' ? 'f' : 'm';
      const h = city().hotel;
      return `<div class="pg-screen staff"><p class="lead">Bilakuzuk va ID karta</p>`
        + `<div class="band"><div class="band-qr">${qrSvg(finderUrl(p.id), { label: 'Topuvchi sahifasi QR' })}</div><div class="band-txt">`
        + `<b class="band-num">${esc(trip.hotline.display)}</b><span lang="ar" dir="rtl">${g === 'f' ? 'إذا وجدتني تائهةً فاتصل' : 'إذا وجدتني تائهًا فاتصل'}</span>`
        + `<span>UZBEKISTAN · أوزبكستان</span><span class="nowrap">${esc(p.id)}</span></div></div>`
        + `<p class="st-small">Silikon, suv oʻtkazmaydi. Ism va xona yoʻq. QR — topuvchi sahifasi (rasm va ismsiz).</p>`
        + `<article class="paper idcard"><div class="photo-box">Rasm</div><div><p class="en lg b">${esc(p.name)}</p>`
        + `<p class="ar" lang="ar" dir="rtl">${esc(CARDS.speaks.ar[g])}</p><p class="en">${esc(CARDS.speaks.en)}</p>`
        + `<p class="num sm">${esc(trip.hotline.display)}</p><p class="en">${esc(h.name.en)} · ${esc(h.name.ar)}</p><p class="id">${esc(p.id)} · HIKMAT TRAVEL · NAMUNA</p></div></article>`
        + `<button class="primary wide" data-act="mark" data-step="band">✓ Berildi</button>${back()}</div>`;
    } },
  ];

  async function requestPerm(kind) {
    const win = deps.win || {};
    const nav = win.navigator || {};
    try {
      if (kind === 'location') {
        if (!nav.geolocation) return 'yoʻq';
        return await new Promise((resolve) => nav.geolocation.getCurrentPosition(() => resolve('✓ berildi'), (e) => resolve(e && e.code === 1 ? 'rad etildi' : 'xato'), { timeout: 15000 }));
      }
      if (kind === 'notify') {
        if (!win.Notification || typeof win.Notification.requestPermission !== 'function') return 'qoʻllanmaydi';
        const r = await win.Notification.requestPermission();
        return r === 'granted' ? '✓ berildi' : 'rad etildi';
      }
      if (kind === 'compass') {
        const D = win.DeviceOrientationEvent;
        if (D && typeof D.requestPermission === 'function') return (await D.requestPermission()) === 'granted' ? '✓ berildi' : 'rad etildi';
        return D ? '✓ kerak emas' : 'yoʻq';
      }
    } catch { return 'xato'; }
    return '—';
  }

  let taps = [];
  const go = (d, api) => { api.state.view = d.to; api.state.params = { ...d }; };
  const actions = {
    go,
    start: (d, api) => { s.personId = d.id; s.startedAt = clock.now(); s.done = {}; s.perms = {}; s.wallpaper = null; go({ to: 'check' }, api); },
    'toggle-step': (d) => { s.done[d.step] = !s.done[d.step]; },
    mark: (d, api) => { s.done[d.step] = true; go({ to: 'check' }, api); },
    perm: (d, api) => {
      // Ruxsat so'rovi bosish ichida boshlanadi (iPhone talabi)
      requestPerm(d.perm).then((r) => { s.perms[d.perm] = r; if (r.startsWith('✓')) s.done[`perm-${d.perm}`] = true; api.render(); });
    },
    'test-sos': () => {
      const p = person();
      if (!p || !deps.outbox) return;
      deps.outbox.enqueue('sos', { pilgrimId: p.id, gender: p.gender, at: clock.now(), by: 'enroll-test', drill: true }, deps.newId());
      deps.outbox.flush({ force: true }).catch(() => {});
      s.done['test-sos'] = true;
    },
    finish: (d, api) => {
      const p = person();
      if (!p) return;
      const complete = STEPS.every((st) => s.done[st.id]);
      s.results.push({ id: p.id, name: p.name, seconds: elapsed(), complete, steps: STEPS.filter((st) => s.done[st.id]).length, at: clock.now() });
      save();
      s.personId = null;
      go({ to: 'main' }, api);
    },
    'drill-badge': () => {
      const now = clock.now();
      taps = taps.filter((t) => now - t < 1500).concat(now);
      if (taps.length >= 3 && deps.onEvent) { taps = []; deps.onEvent({ type: 'facilitator' }); }
    },
  };

  const app = createScreenApp({
    root: deps.root, views: VIEWS, actions,
    context: (state) => {
      if (state.view === 'wallpaper' && !s.wallpaper && person()) {
        s.wallpaper = drawWallpaper(deps.doc, { person: person(), hotel: city().hotel, hotline: trip.hotline.display });
      }
      return {};
    },
    key: () => `${s.personId}`,
  });
  /** Sekundomer faqat o'z matnini yangilaydi — butun ekran qayta chizilsa, xodimning bosishi yo'qolishi mumkin. */
  function tick() {
    const el = typeof deps.root.querySelector === 'function' ? deps.root.querySelector('.timer') : null;
    if (el && s.startedAt) el.textContent = mmss(elapsed());
  }
  return { ...app, tick, enrollState: s };
}

// Prototip kirish nuqtasi: dizaynni ko'rib chiqish uchun (namuna ma'lumot, xodimlar paneli, galereya).
import texts from './generated/texts.js';
import { CONFIG } from './config.js';
import { createApp } from './app.js';
import { createPrefs } from './core/prefs.js';
import { createInquiry } from './domain/inquiry.js';
import { createSampleRepository } from './data/sample-repository.js';
import { createLaunchRepository } from './data/launch-repository.js';
import { CUSTOMER_SCREENS, STAFF_SCREENS, DEMO_SCREENS } from './screens/index.js';

const SAMPLE_TODAY = '2026-11-30'; // namuna narxlarning amal qilish muddatlari shu sanaga moslangan
const $ = (id) => document.getElementById(id);

/** Prototip platformasi: Telegram sarlavhasi va tugmalari sahifa ichida taqlid qilinadi. */
function createPrototypePlatform() {
  let theme = null;
  let onTheme = () => {};
  return {
    name: 'prototype', user: null, nativeMainButton: false, showWebBack: false, startParam: '',
    notify: () => {},
    init(callbacks) { onTheme = callbacks.onTheme; },
    sync({ depth }) { $('tg-left').textContent = depth > 1 ? '‹ Orqaga' : '✕ Yopish'; syncNav(); },
    haptic() {},
    openPhone() {},
    openTelegram(username) { this.notify(`Telegram: @${username} ochiladi`); },
    getInitData: () => '',
    themeClass: () => theme,
    setTheme(value) { theme = value; onTheme(); },
  };
}

const sample = createSampleRepository();
const launch = createLaunchRepository();
const features = { ai: true, staff: true, notes: true, sampleTag: true, samplePhone: true, sampleFaq: true };
const platform = createPrototypePlatform();
const app = createApp({
  dom: { root: document.documentElement, themeRoot: $('phone'), phone: $('phone'), screen: $('screen'), bottom: $('bottom'), tabbar: $('tabbar'), overlay: $('overlay') },
  platform,
  repo: sample.customer,
  staff: sample.staff,
  texts,
  config: { ...CONFIG, assetBase: '' },
  features,
  prefs: createPrefs(null),
  today: SAMPLE_TODAY,
  user: { firstName: 'Aziz', fullName: 'Aziz Karimov', phoneMasked: '+998 •• ••• •• 67' },
});
[...CUSTOMER_SCREENS, ...STAFF_SCREENS, ...DEMO_SCREENS].forEach((screen) => app.register(screen));
platform.notify = (msg) => app.ctx.ui.toast(msg);

// ---------- chap panel ----------
const NAV = {
  'nav-c': [['home', 'C1', 'Bosh sahifa'], ['catalog', 'C2', 'Katalog'], ['package', 'C3', 'Paket', { id: 'PKG-000004' }], ['inquiry', 'C4', 'Soʻrov', { pkg: 'PKG-000004' }],
    ['requests', 'C5', 'Murojaatlar'], ['profile', 'C6', 'Profil'], ['about', 'C7', 'Biz haqimizda'], ['support', 'C8', 'Yordam'], ['ai', 'C9', 'AI (keyinroq)']],
  'nav-s': [['admin', 'A1', 'Bosh panel'], ['leads', 'A2', 'Leadlar'], ['lead', 'A3', 'Lead kartasi', { id: 'LEAD-000032' }], ['adminPackages', 'A4', 'Paketlar'], ['adminPackage', 'A5', 'Paket tahriri', { id: 'PKG-000013' }]],
  'nav-st': [['state', '', 'Yuklanish', { kind: 'loading' }], ['state', '', 'Xato', { kind: 'error' }], ['state', '', 'Internet yoʻq', { kind: 'offline' }], ['state', '', 'Telegram tashqarisida', { kind: 'auth' }]],
};
Object.entries(NAV).forEach(([el, items]) => {
  $(el).innerHTML = items.map(([s, code, label, p]) => `<button data-nav="${s}" data-p='${JSON.stringify(p || {})}'>${code ? `<code>${code}</code>` : ''}${label}</button>`).join('');
});
function syncNav() {
  const c = app.state.stack[app.state.stack.length - 1];
  document.querySelectorAll('[data-nav]').forEach((b) => {
    const p = JSON.parse(b.dataset.p);
    b.setAttribute('aria-current', String(b.dataset.nav === c.s && (!p.kind || p.kind === c.kind)));
  });
}
const press = (selector, el) => document.querySelectorAll(selector).forEach((b) => b.setAttribute('aria-pressed', String(b === el)));

function setDataMode(mode) {
  features.sampleTag = mode === 'sample';
  app.setRepository(mode === 'sample' ? sample.customer : launch);
  if ($('gallery').hidden) app.render(); else renderGallery();
}

// ---------- barcha ekranlar (galereya) ----------
const ready = async () => { app.ctx.data.packages(); app.ctx.data.requests(); await new Promise((r) => setTimeout(r, 0)); };
const GALLERY = [
  ['C1', 'Bosh sahifa', (s) => { s.stack = [{ s: 'home' }]; }],
  ['C1·0', 'Bosh sahifa — ishga tushish kuni', (s) => { s.stack = [{ s: 'home' }]; }, { repo: launch, packages: [], features: { sampleTag: false } }],
  ['C2', 'Paketlar katalogi', (s) => { s.stack = [{ s: 'catalog' }]; s.filter = { cat: 'all', month: '' }; }],
  ['C3', 'Paket sahifasi', (s) => { s.stack = [{ s: 'catalog' }, { s: 'package', id: 'PKG-000004' }]; }],
  ['C4', 'Soʻrov — telefon', (s, ctx) => { s.stack = [{ s: 'package', id: 'PKG-000004' }, { s: 'inquiry' }]; s.form = Object.assign(createInquiry({ pkg: pkgById(ctx, 'PKG-000004'), name: 'Aziz Karimov' }), { i: 2, consent: true }); }],
  ['C4·r', 'Soʻrov — tekshirish', (s) => { s.stack = [{ s: 'home' }, { s: 'inquiry' }]; s.form = Object.assign(createInquiry({ category: 'individual', name: 'Aziz Karimov' }), { i: 7, consent: true, phone: '+998 90 123 45 67', travelers: 3, destination: 'Malayziya', dateText: 'iyun' }); }],
  ['C4·✓', 'Soʻrov yuborildi', (s, ctx) => { s.stack = [{ s: 'home' }, { s: 'inquiry' }]; s.form = Object.assign(createInquiry({ pkg: pkgById(ctx, 'PKG-000004') }), { done: true, leadId: 'LEAD-000037' }); }],
  ['C5', 'Mening murojaatlarim', (s) => { s.stack = [{ s: 'requests' }]; s.reqTab = 'leads'; s.open = { 'LEAD-000032': true }; }],
  ['C6', 'Profil (shrift oʻlchami)', (s) => { s.stack = [{ s: 'profile' }]; }],
  ['C7', 'Biz haqimizda', (s) => { s.stack = [{ s: 'home' }, { s: 'about' }]; }],
  ['C8', 'Yordam', (s) => { s.stack = [{ s: 'home' }, { s: 'support' }]; s.tkOpen = false; }],
  ['A1', 'Boshqaruv paneli', (s) => { s.stack = [{ s: 'admin' }]; s.role = 'admin'; }],
  ['A2', 'Leadlar', (s) => { s.stack = [{ s: 'admin' }, { s: 'leads' }]; s.staffFilter = 'all'; s.role = 'admin'; }],
  ['A3', 'Lead kartasi', (s) => { s.stack = [{ s: 'leads' }, { s: 'lead', id: 'LEAD-000032' }]; s.role = 'admin'; }],
  ['A4', 'Paketlar (admin)', (s) => { s.stack = [{ s: 'admin' }, { s: 'adminPackages' }]; s.role = 'admin'; }],
  ['A5', 'Paket tahriri', (s, ctx) => { s.stack = [{ s: 'adminPackages' }, { s: 'adminPackage', id: 'PKG-000013' }]; s.role = 'admin'; s.edit = { ...ctx.staff.getPackage('PKG-000013') }; }],
];
const pkgById = (ctx, id) => ctx.staff.getPackage(id);

async function renderGallery() {
  await ready();
  const themeCls = $('phone').className.replace(/\bphone\b/, '').trim();
  $('gallery').innerHTML = GALLERY.map(([code, label, setup, overrides]) => {
    const shot = app.snapshot(setup, overrides);
    const strip = (html) => html.replace(/\sid="[^"]*"/g, '');
    return `<figure class="gitem"><h3><code>${code}</code>${label}</h3>
      <div class="phone gphone ${themeCls}" aria-hidden="true">
        <div class="tghead"><span class="l">${shot.depth > 1 ? '‹ Orqaga' : '✕ Yopish'}</span><div class="c"><b>HIKMAT TRAVEL</b><small>mini ilova</small></div><span class="r">⋯</span></div>
        <main class="screen">${strip(shot.html)}</main>
        ${shot.mainBtn || shot.extra ? `<div class="bottom">${shot.mainBtn}${strip(shot.extra)}</div>` : ''}
        ${shot.isTab ? `<nav class="tabbar">${shot.tabbar}</nav>` : ''}</div></figure>`;
  }).join('');
}
function setView(view) {
  const gallery = view === 'gallery';
  $('wrap').classList.toggle('gallery-mode', gallery);
  $('phone-wrap').hidden = gallery;
  $('gallery').hidden = !gallery;
  if (gallery) renderGallery(); else app.render();
}

$('side').addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]');
  if (nav) { press('[data-view]', document.querySelector('[data-view="phone"]')); setView('phone'); app.jump(nav.dataset.nav, JSON.parse(nav.dataset.p)); return; }
  const role = e.target.closest('[data-role]');
  if (role) { app.state.role = role.dataset.role; press('[data-role]', role); app.render(); return; }
  const data = e.target.closest('[data-data]');
  if (data) { press('[data-data]', data); setDataMode(data.dataset.data); return; }
  const view = e.target.closest('[data-view]');
  if (view) { press('[data-view]', view); setView(view.dataset.view); return; }
  const scale = e.target.closest('[data-scale]');
  if (scale) { press('[data-scale]', scale); app.dispatch('text-size', { v: scale.dataset.scale }); if (!$('gallery').hidden) renderGallery(); return; }
  const theme = e.target.closest('[data-t]');
  if (theme) { press('[data-t]', theme); platform.setTheme(theme.dataset.t === 'auto' ? null : `tg-${theme.dataset.t}`); if (!$('gallery').hidden) renderGallery(); }
});

app.start();

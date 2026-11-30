import { test } from 'node:test';
import assert from 'node:assert/strict';
import texts from '../app/src/generated/texts.js';
import { createApp } from '../app/src/app.js';
import { CONFIG } from '../app/src/config.js';
import { createPrefs } from '../app/src/core/prefs.js';
import { createSampleRepository } from '../app/src/data/sample-repository.js';
import { createLaunchRepository } from '../app/src/data/launch-repository.js';
import { CUSTOMER_SCREENS, STAFF_SCREENS, DEMO_SCREENS } from '../app/src/screens/index.js';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function fakeElement() {
  return {
    innerHTML: '', textContent: '', hidden: false, scrollTop: 0, scrollHeight: 0,
    style: { props: {}, setProperty(k, v) { this.props[k] = v; } },
    classList: { set: new Set(), toggle(c, on) { if (on) this.set.add(c); else this.set.delete(c); } },
    addEventListener() {}, querySelector: () => null,
  };
}
function fakePlatform() {
  const calls = [];
  return {
    calls, name: 'test', user: null, nativeMainButton: false, showWebBack: true, startParam: '',
    init() {}, sync(s) { calls.push(['sync', s.depth, s.main && s.main.text]); }, haptic(t) { calls.push(['haptic', t]); },
    openPhone(p) { calls.push(['phone', p]); }, openTelegram(u) { calls.push(['telegram', u]); }, getInitData: () => '', themeClass: () => null,
  };
}
function makeApp({ mode }) {
  const dom = { root: fakeElement(), themeRoot: fakeElement(), phone: fakeElement(), screen: fakeElement(), bottom: fakeElement(), tabbar: fakeElement(), overlay: fakeElement(), webhead: fakeElement() };
  const sample = createSampleRepository();
  const platform = fakePlatform();
  const prototype = mode === 'prototype';
  const app = createApp({
    dom, platform, texts, config: CONFIG, prefs: createPrefs(null), today: '2026-11-30',
    repo: prototype ? sample.customer : createLaunchRepository(),
    staff: prototype ? sample.staff : null,
    features: prototype ? { ai: true, staff: true, notes: true, sampleTag: true, samplePhone: true, sampleFaq: true }
      : { ai: false, staff: false, notes: false, sampleTag: false, samplePhone: false, sampleFaq: false },
    user: prototype ? { firstName: 'Aziz', fullName: 'Aziz Karimov' } : null,
  });
  [...CUSTOMER_SCREENS, ...STAFF_SCREENS, ...DEMO_SCREENS].forEach((s) => app.register(s));
  app.start();
  const out = () => dom.screen.innerHTML + dom.bottom.innerHTML + dom.overlay.innerHTML + dom.tabbar.innerHTML;
  return { app, dom, platform, sample, out };
}
function assertClean(html, label) {
  const missing = html.match(/\[[a-z_]+\.[a-z0-9_.]+\]/g);
  assert.equal(missing, null, `${label}: lugʻatda yoʻq kalitlar ${missing}`);
  assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/, `${label}: undefined/NaN`);
}

const ALL = [['home'], ['catalog'], ['package', { id: 'PKG-000004' }], ['package', { id: 'PKG-000012' }], ['inquiry', { pkg: 'PKG-000004' }], ['inquiry', { cat: 'individual' }],
  ['requests'], ['profile'], ['about'], ['support'], ['ai'], ['admin'], ['leads'], ['lead', { id: 'LEAD-000032' }], ['adminPackages'], ['adminPackage', { id: 'PKG-000013' }],
  ['adminPackage', { id: 'new' }], ['state', { kind: 'loading' }], ['state', { kind: 'error' }], ['state', { kind: 'offline' }], ['state', { kind: 'auth' }]];

test('prototip: barcha ekranlar lugʻat bilan, xatosiz chiziladi', async () => {
  const { app, out } = makeApp({ mode: 'prototype' });
  await tick();
  for (const [id, params] of ALL) { app.jump(id, params || {}); await tick(); assertClean(out(), id); }
});

test('production (ishga tushish): soxta narx yoʻq, xodim/AI ekranlari yopiq, soʻrov oʻrniga aloqa', async () => {
  const { app, out, platform } = makeApp({ mode: 'production' });
  await tick();
  for (const [id, params] of ALL) { app.jump(id, params || {}); await tick(); assertClean(out(), `prod:${id}`); }
  app.jump('home'); await tick();
  const home = out();
  assert.match(home, /Paketlar tez orada/);
  assert.doesNotMatch(home, /USD|UZS|namuna/i, 'ishga tushish rejimida narx yoki namuna boʻlmasligi kerak');
  assert.doesNotMatch(home, /data-to="ai"/, 'AI tugmasi yashirin');
  app.dispatch('individual'); await tick();
  assert.match(out(), /Biz bilan bogʻlanish/, 'individual soʻrov — aloqa oynasi');
  app.dispatch('call');
  assert.deepEqual(platform.calls.find((c) => c[0] === 'phone'), ['phone', CONFIG.contacts.phone]);
  app.dispatch('telegram');
  assert.deepEqual(platform.calls.find((c) => c[0] === 'telegram'), ['telegram', CONFIG.contacts.telegram]);
  app.tab('profile'); await tick();
  assert.doesNotMatch(out(), /data-to="admin"/, 'productionda boshqaruv paneli havolasi yoʻq');
  const depth = app.state.stack.length;
  app.go('admin'); assert.equal(app.state.stack.length, depth, 'oʻchirilgan ekranga oʻtib boʻlmaydi');
});

test('soʻrov formasi: toʻliq oqim namuna manbaiga yuboriladi', async () => {
  const { app, out, platform } = makeApp({ mode: 'prototype' });
  await tick();
  app.jump('inquiry', { pkg: 'PKG-000004' });
  const form = app.state.form;
  assert.equal(form.pkg.id, 'PKG-000004');
  form.consent = true; app.dispatch('form-next');
  app.dispatch('form-next');                       // ism (Telegram'dan)
  app.dispatch('share-phone'); app.dispatch('form-next');
  app.dispatch('form-skip'); app.dispatch('form-skip'); app.dispatch('form-skip');
  assert.match(out(), /Ma.lumotlarni tekshiring/);
  await app.dispatch('form-next');
  assert.equal(form.done, true);
  assert.match(form.leadId, /^LEAD-\d{6}$/);
  assert.ok(platform.calls.some((c) => c[0] === 'haptic' && c[1] === 'success'));
  assert.match(out(), new RegExp(form.leadId));
});

test('AI: foydalanuvchi matni escape qilinadi', async () => {
  const { app, out } = makeApp({ mode: 'prototype' });
  await tick();
  app.jump('ai');
  app.screens.get('ai').onSubmit(app.ctx, { querySelector: () => ({ value: '<img src=x onerror=alert(1)>' }) });
  await new Promise((r) => setTimeout(r, 950));
  assert.doesNotMatch(out(), /<img src=x/);
  assert.match(out(), /&lt;img src=x/);
});

test('rollar: sales_manager paketlarni tahrirlay olmaydi, sales_agent begona leadni koʻrmaydi', async () => {
  const { app, out } = makeApp({ mode: 'prototype' });
  await tick();
  app.state.role = 'sales_manager'; app.jump('adminPackages');
  assert.match(out(), /ruxsatingiz yoʻq/);
  app.state.role = 'sales_agent'; app.jump('lead', { id: 'LEAD-000036' });
  assert.match(out(), /ruxsatingiz yoʻq/);
  app.jump('leads');
  assert.doesNotMatch(out(), /LEAD-000036|Madina Saidova/);
});

test('admin: toʻliq boʻlmagan paket nashr qilinmaydi, toʻliq paket katalogda chiqadi', async () => {
  const { app, out, sample } = makeApp({ mode: 'prototype' });
  await tick();
  app.state.role = 'admin';
  app.jump('adminPackage', { id: 'PKG-000013' });
  app.dispatch('pkg-publish');
  assert.equal(sample.staff.getPackage('PKG-000013').status, 'draft');
  Object.assign(app.state.edit, { price: 1700, valid: '2027-01-31', inc: 'Viza', exc: 'Shaxsiy xarajatlar', verified: 'MGR-000001' });
  app.dispatch('pkg-publish');
  assert.equal(sample.staff.getPackage('PKG-000013').status, 'active');
  app.tab('catalog'); await tick();
  assert.match(out(), /PKG-000013/);
});

test('45+: shrift oʻlchami butun ilovaga qoʻllanadi', async () => {
  const { app, dom } = makeApp({ mode: 'production' });
  await tick();
  app.dispatch('text-size', { v: '1.25' });
  assert.equal(dom.root.style.props['--text-scale'], '1.25');
  app.dispatch('text-size', { v: '7' });
  assert.equal(dom.root.style.props['--text-scale'], '1.25', 'notoʻgʻri qiymat rad etiladi');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApiRepository } from '../app/src/data/api-repository.js';
import { createLaunchRepository } from '../app/src/data/launch-repository.js';
import { createSampleRepository } from '../app/src/data/sample-repository.js';
import { createBrowserPlatform } from '../app/src/platform/browser.js';

const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test('API: initData sarlavhada, action tanasida yuboriladi', async () => {
  let seen;
  const repo = createApiRepository({ baseUrl: 'https://x/webhook', getInitData: () => 'query_id=1', fetchImpl: async (url, init) => { seen = { url, init }; return json(200, { ok: true, data: { packages: [{ id: 'PKG-1' }] } }); } });
  assert.deepEqual(await repo.listPackages(), [{ id: 'PKG-1' }]);
  assert.equal(seen.init.headers.Authorization, 'tma query_id=1');
  assert.equal(JSON.parse(seen.init.body).action, 'catalog');
});

test('API: xatolar kodlarga aylanadi', async () => {
  const make = (impl) => createApiRepository({ baseUrl: 'u', getInitData: () => '', fetchImpl: impl, timeoutMs: 20 });
  await assert.rejects(make(async () => json(401, {})).listPackages(), { code: 'auth' });
  await assert.rejects(make(async () => json(429, {})).listPackages(), { code: 'rate' });
  await assert.rejects(make(async () => json(500, {})).listPackages(), { code: 'server' });
  await assert.rejects(make(async () => json(200, { ok: false })).listPackages(), { code: 'server' });
  await assert.rejects(make(async () => { throw new TypeError('Failed to fetch'); }).listPackages(), { code: 'network' });
  await assert.rejects(make((url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(Object.assign(new Error('a'), { name: 'AbortError' }))))).listPackages(), { code: 'timeout' });
});

test('API: paketli soʻrov "inquiry", individual — "individual"', async () => {
  const actions = [];
  const repo = createApiRepository({ baseUrl: 'u', getInitData: () => '', fetchImpl: async (u, init) => { actions.push(JSON.parse(init.body).action); return json(200, { ok: true, data: { lead_id: 'LEAD-1' } }); } });
  assert.deepEqual(await repo.submitInquiry({ package_id: 'PKG-1' }), { leadId: 'LEAD-1' });
  await repo.submitInquiry({ package_id: null });
  assert.deepEqual(actions, ['inquiry', 'individual']);
});

test('ishga tushish rejimi: soxta maʼlumot yoʻq, soʻrov yuborib boʻlmaydi', async () => {
  const repo = createLaunchRepository();
  assert.equal(repo.canSubmit, false);
  assert.deepEqual(await repo.listPackages(), []);
  await assert.rejects(repo.submitInquiry({}), { code: 'unavailable' });
});

test('namuna: mijoz faqat koʻrinadigan paketlarni oladi, xodim — hammasini', async () => {
  const { customer, staff } = createSampleRepository();
  const visible = await customer.listPackages();
  assert.ok(visible.every((p) => p.status === 'active' && p.verified));
  assert.ok(staff.listAllPackages().some((p) => p.status === 'draft'));
  const { leadId } = await customer.submitInquiry({ package_id: 'PKG-000004' });
  assert.match(leadId, /^LEAD-\d{6}$/);
  assert.equal((await customer.myRequests()).leads[0].id, leadId);
});

test('brauzer platformasi: ekranlar tarixi bilan sinxron (Android "Orqaga")', () => {
  const listeners = {};
  const calls = [];
  const win = { addEventListener: (n, fn) => { listeners[n] = fn; }, history: { pushState: () => calls.push('push'), go: (n) => calls.push(`go(${n})`) }, location: {} };
  const platform = createBrowserPlatform(win, { name: 'android' });
  let backs = 0;
  platform.init({ onBack: () => { backs += 1; } });
  platform.sync({ depth: 2 });              // ichki ekranga o'tildi
  platform.sync({ depth: 3 });
  assert.deepEqual(calls, ['push', 'push']);
  listeners.popstate();                     // telefonning "Orqaga" tugmasi
  assert.equal(backs, 1);
  platform.sync({ depth: 2 });              // ilova bir qadam qaytdi — tarix allaqachon mos
  assert.deepEqual(calls, ['push', 'push']);
  platform.sync({ depth: 1 });              // ekrandagi "Orqaga" yoki tab — tarix ham qaytariladi
  assert.deepEqual(calls, ['push', 'push', 'go(-1)']);
  listeners.popstate();                     // o'zimiz chaqirgan hodisa e'tiborsiz
  assert.equal(backs, 1);
});

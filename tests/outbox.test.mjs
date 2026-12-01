import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOutbox, createLocalStore, backoff, BACKOFF_MAX_MS } from '../app/src/data/outbox.js';
import { createDrillServer } from '../app/src/data/drill-server.js';

function memoryStorage() {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}
function setup({ transport, storage = memoryStorage() } = {}) {
  let t = 0;
  let n = 0;
  const sent = [];
  const failed = [];
  const outbox = createOutbox({
    store: createLocalStore(storage), transport, now: () => t, newId: () => `id-${++n}`,
    onSent: (item) => sent.push(item.id), onFailed: (item) => failed.push(item.id),
  });
  return { outbox, sent, failed, storage, setTime: (v) => { t = v; } };
}

test('qayta urinish oralig\'i: 2 s, 4 s, 8 s … ko\'pi bilan 5 daqiqa', () => {
  assert.equal(backoff(1), 2000);
  assert.equal(backoff(2), 4000);
  assert.equal(backoff(3), 8000);
  assert.equal(backoff(30), BACKOFF_MAX_MS);
});

test('yuboriladi va serverda bir marta qayd etiladi', async () => {
  const calls = [];
  const { outbox, sent } = setup({ transport: { send: async (item) => { calls.push(item.id); return { receivedAt: 1 }; } } });
  outbox.enqueue('sos', { a: 1 }, 'SOS-1');
  await outbox.flush();
  assert.deepEqual(calls, ['SOS-1']);
  assert.deepEqual(sent, ['SOS-1']);
  assert.equal(outbox.pending().length, 0);
  await outbox.flush();
  assert.deepEqual(calls, ['SOS-1'], 'yuborilgani qayta ketmaydi');
});

test('internet yo\'q: yozuv yo\'qolmaydi, vaqti kelguncha qayta urinilmaydi', async () => {
  let online = false;
  const transport = { send: async () => { if (!online) { const e = new Error('offline'); e.offline = true; throw e; } return {}; } };
  const { outbox, sent, failed, setTime } = setup({ transport });
  outbox.enqueue('sos', {}, 'SOS-1');
  await outbox.flush();
  assert.deepEqual(failed, ['SOS-1']);
  assert.equal(outbox.pending()[0].attempts, 1);
  setTime(1000);
  await outbox.flush();
  assert.equal(outbox.pending()[0].attempts, 1, '2 soniya o\'tmaguncha urinmaydi');
  online = true;
  setTime(2000);
  await outbox.flush();
  assert.deepEqual(sent, ['SOS-1']);
});

test('force: oraliqni kutmasdan darhol yuboradi (SOS paytida)', async () => {
  let online = false;
  const transport = { send: async () => { if (!online) throw Object.assign(new Error('x'), { offline: true }); return {}; } };
  const { outbox, sent } = setup({ transport });
  outbox.enqueue('sos', {}, 'S');
  await outbox.flush();
  online = true;
  await outbox.flush({ force: true });
  assert.deepEqual(sent, ['S']);
});

test('ilova qayta ochilsa navbat saqlanib qoladi', async () => {
  const storage = memoryStorage();
  const offline = { send: async () => { throw Object.assign(new Error('x'), { offline: true }); } };
  const first = setup({ transport: offline, storage });
  first.outbox.enqueue('sos', { who: 'M' }, 'SOS-9');
  await first.outbox.flush();
  const second = setup({ transport: { send: async () => ({}) }, storage });
  assert.equal(second.outbox.pending().length, 1);
  assert.equal(second.outbox.pending()[0].payload.who, 'M');
  await second.outbox.flush({ force: true });
  assert.deepEqual(second.sent, ['SOS-9']);
});

test('bir vaqtda ikki flush — bitta yuborish', async () => {
  let calls = 0;
  let release;
  const transport = { send: () => { calls += 1; return new Promise((resolve) => { release = resolve; }); } };
  const { outbox } = setup({ transport });
  outbox.enqueue('sos', {}, 'S');
  const a = outbox.flush();
  const b = outbox.flush();
  release({});
  await Promise.all([a, b]);
  assert.equal(calls, 1);
});

test('mashq serveri: bir xil ID ikki marta kelsa ham bitta yozuv (idempotent)', async () => {
  const server = createDrillServer({ now: () => 5, schedule: (fn) => fn(), latencyMs: 0 });
  await server.transport.send({ id: 'X', kind: 'sos' });
  await server.transport.send({ id: 'X', kind: 'sos' });
  assert.equal(server.log().length, 1);
  server.setOnline(false);
  await assert.rejects(server.transport.send({ id: 'Y' }), (e) => e.offline === true);
});

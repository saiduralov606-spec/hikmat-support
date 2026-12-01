import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reduceSos, initialSos, secondsLeft, sosRecipients, STATUS, COUNTDOWN_MS, RECEIPT_TIMEOUT_MS } from '../app/src/domain/sos.js';

const run = (events, start = initialSos()) => events.reduce((acc, e) => {
  const r = reduceSos(acc.sos, e);
  return { sos: r.sos, effects: acc.effects.concat(r.effects) };
}, { sos: start, effects: [] });
const kinds = (effects) => effects.filter((e) => e.type === 'enqueue' || e.type === 'log').map((e) => e.kind);

test('sanoq: 5 soniya, keyin bitta ID bilan navbatga yoziladi', () => {
  const { sos, effects } = run([{ type: 'press', at: 0, id: 'A' }, { type: 'tick', at: 4999 }]);
  assert.equal(sos.status, STATUS.COUNTDOWN);
  assert.equal(secondsLeft(sos, 0), 5);
  assert.equal(secondsLeft(sos, 4100), 1);
  assert.deepEqual(kinds(effects), []);
  const after = run([{ type: 'tick', at: COUNTDOWN_MS }], sos);
  assert.equal(after.sos.status, STATUS.SENDING);
  assert.deepEqual(after.effects.filter((e) => e.type === 'enqueue'), [{ type: 'enqueue', kind: 'sos', id: 'A', at: COUNTDOWN_MS }]);
});

test('«Йўқ, адашмадим»: hech kimga signal ketmaydi, faqat jurnal', () => {
  const { sos, effects } = run([{ type: 'press', at: 0, id: 'A' }, { type: 'cancel', at: 2000 }, { type: 'tick', at: 6000 }]);
  assert.equal(sos.status, STATUS.CANCELLED);
  assert.deepEqual(kinds(effects), ['sos-cancelled']);
});

test('yuborilgandan keyin bekor qilib bo\'lmaydi', () => {
  const { sos } = run([{ type: 'press', at: 0, id: 'A' }, { type: 'tick', at: 5000 }, { type: 'cancel', at: 5100 }]);
  assert.equal(sos.status, STATUS.SENDING);
});

test('server tasdig\'i: yetkazildi', () => {
  const { sos } = run([{ type: 'press', at: 0, id: 'A' }, { type: 'tick', at: 5000 }, { type: 'received', id: 'A', at: 5600 }]);
  assert.equal(sos.status, STATUS.DELIVERED);
  assert.equal(sos.callFallback, false);
});

test('15 soniyada tasdiq yo\'q — qo\'ng\'iroqqa o\'tadi; keyin yetib borsa ham qo\'ng\'iroq qilingani esda qoladi', () => {
  const sent = run([{ type: 'press', at: 0, id: 'A' }, { type: 'tick', at: 5000 }]);
  const waiting = run([{ type: 'tick', at: 5000 + RECEIPT_TIMEOUT_MS - 1 }], sent.sos);
  assert.equal(waiting.sos.status, STATUS.SENDING);
  const timedOut = run([{ type: 'tick', at: 5000 + RECEIPT_TIMEOUT_MS }], sent.sos);
  assert.equal(timedOut.sos.status, STATUS.NO_NETWORK);
  assert.ok(timedOut.effects.some((e) => e.type === 'call-hotline'));
  const late = run([{ type: 'received', id: 'A', at: 40000 }], timedOut.sos);
  assert.equal(late.sos.status, STATUS.DELIVERED);
  assert.equal(late.sos.callFallback, true);
});

test('internet aniq yo\'q bo\'lsa — 15 soniya kutilmaydi', () => {
  const { sos, effects } = run([{ type: 'press', at: 0, id: 'A' }, { type: 'tick', at: 5000 }, { type: 'send-failed', offline: true, at: 5050 }]);
  assert.equal(sos.status, STATUS.NO_NETWORK);
  assert.ok(effects.some((e) => e.type === 'call-hotline'));
  const timeout = run([{ type: 'press', at: 0, id: 'B' }, { type: 'tick', at: 5000 }, { type: 'send-failed', offline: false, at: 6000 }]);
  assert.equal(timeout.sos.status, STATUS.SENDING, 'server xatosi — tasdiqni 15 soniya kutadi');
});

test('kelyapti → topildi; boshqa ID bilan kelgan hodisa e\'tiborga olinmaydi', () => {
  const base = run([{ type: 'press', at: 0, id: 'A' }, { type: 'tick', at: 5000 }, { type: 'received', id: 'A', at: 5500 }]);
  const wrong = run([{ type: 'owner', id: 'X', owner: { role: 'family' }, at: 6000 }], base.sos);
  assert.equal(wrong.sos.status, STATUS.DELIVERED);
  const owned = run([{ type: 'owner', id: 'A', owner: { role: 'assistant' }, at: 6000 }], base.sos);
  assert.equal(owned.sos.status, STATUS.OWNED);
  assert.equal(owned.sos.owner.role, 'assistant');
  const found = run([{ type: 'found', id: 'A', at: 9000 }], owned.sos);
  assert.equal(found.sos.status, STATUS.FOUND);
  assert.ok(found.effects.some((e) => e.type === 'release-awake'));
});

test('МАЗАМ ЙЎҚ va «Нимани кўряпсиз?» — bir marta, faqat ochiq SOS da', () => {
  const idle = run([{ type: 'medical', at: 0 }, { type: 'seen', answer: 'kaaba', at: 0 }]);
  assert.deepEqual(kinds(idle.effects), []);
  const open = run([{ type: 'press', at: 0, id: 'A' }, { type: 'tick', at: 5000 },
    { type: 'medical', at: 6000 }, { type: 'medical', at: 6100 }, { type: 'seen', answer: 'nonsense', at: 6200 }, { type: 'seen', answer: 'unknown', at: 6300 }]);
  assert.deepEqual(kinds(open.effects), ['sos', 'sos-medical', 'sos-seen']);
  assert.equal(open.sos.medical, true);
  assert.equal(open.sos.seen, 'unknown');
});

test('signal hammaga bir vaqtda; ayolda ayol yordamchi — shoshilinch (PLAN 6.2)', () => {
  const woman = sosRecipients({ gender: 'f', family: {} });
  const man = sosRecipients({ gender: 'm', family: {} });
  const alone = sosRecipients({ gender: 'm' });
  assert.deepEqual(woman.map((r) => r.role), ['desk', 'family', 'assistant', 'leader']);
  assert.equal(woman.find((r) => r.role === 'assistant').priority, 'urgent');
  assert.equal(man.find((r) => r.role === 'assistant').priority, 'info');
  assert.equal(alone.some((r) => r.role === 'family'), false);
  assert.ok(woman.find((r) => r.role === 'desk').calls, 'navbatchi qo\'ng\'iroq qiladi');
});

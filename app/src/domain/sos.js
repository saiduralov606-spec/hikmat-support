// Yordam so'rovi (SOS) — ziyoratchi telefonidagi holat mashinasi (PLAN 6.1, 11.4).
// Sof modul: vaqt va hodisalar tashqaridan beriladi, natija — yangi holat va bajariladigan ishlar (effects).
//
//   idle ──press──▶ countdown ──5 s──▶ sending ──received──▶ delivered ──owner──▶ owned ──found──▶ found
//                      │                  │  └─15 s / offline─▶ no_network ──received──▶ delivered
//                      └──cancel──▶ cancelled (hech kimga signal ketmaydi, faqat jurnal)

export const COUNTDOWN_MS = 5000;
/** Server tasdig'i shuncha vaqtda kelmasa — qo'ng'iroqqa o'tiladi. */
export const RECEIPT_TIMEOUT_MS = 15000;

export const STATUS = Object.freeze({
  IDLE: 'idle',
  COUNTDOWN: 'countdown',
  SENDING: 'sending',
  DELIVERED: 'delivered',
  NO_NETWORK: 'no_network',
  OWNED: 'owned',
  FOUND: 'found',
  CANCELLED: 'cancelled',
});

/** SOS ochiq (yuborilgan, hali topilmagan) holatlar. */
export const OPEN_STATUSES = Object.freeze([STATUS.SENDING, STATUS.DELIVERED, STATUS.NO_NETWORK, STATUS.OWNED]);

export const SEEN_ANSWERS = Object.freeze(['kaaba', 'tower', 'street', 'unknown']);

export const initialSos = () => ({
  status: STATUS.IDLE, pressedAt: null, sentAt: null, receivedAt: null, id: null,
  owner: null, medical: false, seen: null, callFallback: false,
});

export const isOpen = (sos) => OPEN_STATUSES.includes(sos.status);

/** Sanoqda qolgan butun soniyalar (5, 4, … 1). */
export function secondsLeft(sos, now) {
  if (sos.status !== STATUS.COUNTDOWN) return 0;
  return Math.max(1, Math.ceil((COUNTDOWN_MS - (now - sos.pressedAt)) / 1000));
}

/**
 * @param {Object} sos     joriy holat
 * @param {Object} event   { type, at, ... }
 * @returns {{ sos: Object, effects: Array<Object> }}
 */
export function reduceSos(sos, event) {
  const same = { sos, effects: [] };
  const at = event.at;
  switch (event.type) {
    case 'press':
      if (sos.status !== STATUS.IDLE && sos.status !== STATUS.CANCELLED && sos.status !== STATUS.FOUND) return same;
      // ID shu yerda beriladi: qayta yuborilsa ham server uni bitta signal deb hisoblaydi.
      return { sos: { ...initialSos(), status: STATUS.COUNTDOWN, pressedAt: at, id: event.id }, effects: [{ type: 'vibrate', pattern: [60] }, { type: 'keep-awake' }] };

    case 'cancel':
      if (sos.status !== STATUS.COUNTDOWN) return same;
      return { sos: { ...sos, status: STATUS.CANCELLED }, effects: [{ type: 'log', kind: 'sos-cancelled', id: sos.id, at }, { type: 'release-awake' }] };

    case 'tick':
      if (sos.status === STATUS.COUNTDOWN && at - sos.pressedAt >= COUNTDOWN_MS) {
        return {
          sos: { ...sos, status: STATUS.SENDING, sentAt: at },
          effects: [{ type: 'enqueue', kind: 'sos', id: sos.id, at }, { type: 'vibrate', pattern: [120, 80, 120] }, { type: 'locate', id: sos.id }],
        };
      }
      if (sos.status === STATUS.SENDING && at - sos.sentAt >= RECEIPT_TIMEOUT_MS) return toNoNetwork(sos);
      return same;

    case 'send-failed':
      // Qurilma internet yo'qligini aniq bilsa, 15 soniya kutish shart emas.
      if (sos.status === STATUS.SENDING && event.offline) return toNoNetwork(sos);
      return same;

    case 'received':
      if (event.id !== sos.id) return same;
      if (sos.status === STATUS.SENDING || sos.status === STATUS.NO_NETWORK) {
        return { sos: { ...sos, status: STATUS.DELIVERED, receivedAt: at }, effects: [] };
      }
      return same;

    case 'owner':
      if (!isOpen(sos) || event.id !== sos.id) return same;
      return { sos: { ...sos, status: STATUS.OWNED, owner: event.owner, receivedAt: sos.receivedAt || at }, effects: [{ type: 'vibrate', pattern: [200] }] };

    case 'medical':
      if (!isOpen(sos) || sos.medical) return same;
      return { sos: { ...sos, medical: true }, effects: [{ type: 'enqueue', kind: 'sos-medical', id: sos.id, at }] };

    case 'seen':
      if (!isOpen(sos) || !SEEN_ANSWERS.includes(event.answer)) return same;
      return { sos: { ...sos, seen: event.answer }, effects: [{ type: 'enqueue', kind: 'sos-seen', id: sos.id, answer: event.answer, at }] };

    case 'found':
      if (!isOpen(sos) || event.id !== sos.id) return same;
      return { sos: { ...sos, status: STATUS.FOUND }, effects: [{ type: 'release-awake' }] };

    case 'reset':
      return { sos: initialSos(), effects: [{ type: 'release-awake' }] };

    default:
      return same;
  }
}

function toNoNetwork(sos) {
  return { sos: { ...sos, status: STATUS.NO_NETWORK, callFallback: true }, effects: [{ type: 'call-hotline' }] };
}

/**
 * Signal kimga va qanday ustuvorlikda boradi (PLAN 6.2) — hammasi bir vaqtda.
 * Ayol ziyoratchining signali ayol yordamchiga birinchi soniyadan shoshilinch boradi.
 * @param {{ gender: 'f'|'m', family?: Object }} pilgrim
 */
export function sosRecipients(pilgrim) {
  const woman = pilgrim.gender === 'f';
  const list = [{ role: 'desk', priority: 'urgent', calls: true }];
  if (pilgrim.family) list.push({ role: 'family', priority: 'urgent', calls: false });
  list.push({ role: 'assistant', priority: woman ? 'urgent' : 'info', calls: false });
  list.push({ role: 'leader', priority: 'urgent', calls: false });
  return list;
}

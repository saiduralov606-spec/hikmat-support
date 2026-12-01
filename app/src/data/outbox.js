// Navbat (outbox): internet bo'lmasa ham hech bir hodisa yo'qolmaydi (PLAN 9.2).
// Har bir yozuv noyob ID bilan saqlanadi — qayta yuborilsa ham server uni bir marta hisoblaydi.
// Bog'liqliklar tashqaridan: saqlash joyi, transport, soat, ID yaratuvchi (sinovda almashtiriladi).

export const BACKOFF_START_MS = 2000;
export const BACKOFF_MAX_MS = 5 * 60 * 1000;

/** 1-urinishdan keyin 2 s, keyin 4, 8, … ko'pi bilan 5 daqiqa. */
export const backoff = (attempts) => Math.min(BACKOFF_START_MS * 2 ** Math.max(0, attempts - 1), BACKOFF_MAX_MS);

/** localStorage ustidan oddiy saqlash adapteri. Saqlab bo'lmasa — xotirada ishlaydi. */
export function createLocalStore(storage, key = 'hamroh.outbox') {
  let memory = [];
  return {
    load() {
      try {
        const raw = storage && storage.getItem(key);
        return raw ? JSON.parse(raw) : memory.slice();
      } catch {
        return memory.slice();
      }
    },
    save(items) {
      memory = items.slice();
      try { if (storage) storage.setItem(key, JSON.stringify(items)); } catch { /* xotirada qoladi */ }
    },
  };
}

/**
 * @param {Object} deps
 * @param {{load():Array, save(items):void}} deps.store
 * @param {{send(item):Promise<{receivedAt:number}>}} deps.transport  xato bo'lsa reject; error.offline = true — internet yo'q
 * @param {() => number} deps.now
 * @param {() => string} deps.newId
 * @param {(item, receipt) => void} [deps.onSent]
 * @param {(item, error) => void} [deps.onFailed]
 */
export function createOutbox({ store, transport, now, newId, onSent = () => {}, onFailed = () => {} }) {
  let items = store.load();
  let flushing = null;

  const persist = () => store.save(items);

  function enqueue(kind, payload = {}, id = newId()) {
    const at = now();
    const item = { id, kind, payload, createdAt: at, attempts: 0, nextAt: at, status: 'pending' };
    items.push(item);
    persist();
    return item;
  }

  async function sendOne(item) {
    try {
      const receipt = await transport.send({ id: item.id, kind: item.kind, payload: item.payload, createdAt: item.createdAt });
      item.status = 'sent';
      item.sentAt = now();
      persist();
      onSent(item, receipt || {});
    } catch (error) {
      item.attempts += 1;
      item.nextAt = now() + backoff(item.attempts);
      persist();
      onFailed(item, error || {});
    }
  }

  /** Vaqti kelgan barcha yozuvlarni ketma-ket yuboradi. Bir vaqtda faqat bitta flush ishlaydi. */
  function flush({ force = false } = {}) {
    if (flushing) return flushing;
    const due = items.filter((it) => it.status === 'pending' && (force || it.nextAt <= now()));
    if (!due.length) return Promise.resolve(0);
    flushing = (async () => {
      for (const item of due) await sendOne(item);
      return due.length;
    })().finally(() => { flushing = null; });
    return flushing;
  }

  return {
    enqueue,
    flush,
    pending: () => items.filter((it) => it.status === 'pending'),
    all: () => items.slice(),
    /** Yuborilgan yozuvlarni tozalaydi (jurnal serverda qoladi). */
    prune() {
      items = items.filter((it) => it.status !== 'sent');
      persist();
    },
  };
}

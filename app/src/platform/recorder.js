// Ovoz yozish (oila boshlig'i ota-onasi uchun «Ойи, қўрқманг…» yozadi; PLAN 6.2).
// Mikrofon ruxsati faqat «Ёзиш» bosilganda so'raladi. Yozuv ko'pi bilan 10 soniya.

export const MAX_RECORD_MS = 10000;

export function createRecorder(win) {
  const nav = (win && win.navigator) || {};
  const supported = Boolean(nav.mediaDevices && typeof nav.mediaDevices.getUserMedia === 'function' && win.MediaRecorder);
  let rec = null;
  let stream = null;
  let chunks = [];
  let timer = null;
  let pending = null;

  function finish() {
    return new Promise((resolve) => {
      if (!rec) { resolve(null); return; }
      const r = rec;
      r.onstop = () => {
        if (stream) stream.getTracks().forEach((t) => t.stop());
        const blob = new win.Blob(chunks, { type: r.mimeType || 'audio/webm' });
        const reader = new win.FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      };
      rec = null;
      r.stop();
    });
  }

  return {
    supported,
    get recording() { return Boolean(rec); },
    async start(onAutoStop) {
      if (!supported || rec) return false;
      stream = await nav.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      rec = new win.MediaRecorder(stream);
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.start();
      timer = win.setTimeout(() => { pending = finish(); pending.then(onAutoStop); }, MAX_RECORD_MS);
      return true;
    },
    stop() {
      if (timer) win.clearTimeout(timer);
      timer = null;
      return pending && !rec ? pending : finish();
    },
  };
}

/** Yozuvlar ombori (qurilmada; ziyoratchi ilovasi shu yerdan o'qiydi). Kalit — personaj. */
export function createRecordings(storage) {
  const key = (id) => `hamroh.voice.${id}`;
  return {
    get(id) { try { return (storage && storage.getItem(key(id))) || null; } catch { return null; } },
    set(id, dataUrl) {
      try { if (storage) storage.setItem(key(id), dataUrl); return true; } catch { return false; }
    },
  };
}

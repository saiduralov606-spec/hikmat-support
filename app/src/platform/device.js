// Qurilma imkoniyatlari (PLAN 9.1). Ilova platforma nomiga emas, imkoniyatga qarab ishlaydi:
// yo'q imkoniyat hamma joyda bir xil ko'rinishga tushadi (tebranish yo'q — ekranda puls, o'zi qo'ng'iroq yo'q — katta tugma).

export function createDevice(win) {
  const nav = (win && win.navigator) || {};
  const ua = nav.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const cap = win && win.Capacitor;
  const nativeApp = Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());

  const can = Object.freeze({
    // Android ilovada o'zi qo'ng'iroq qilish — native plagin bilan MVP'da (PLAN 9.6). Hozircha hamma joyda tugma.
    autoCall: false,
    vibrate: !ios && typeof nav.vibrate === 'function',
    wakeLock: Boolean(nav.wakeLock && typeof nav.wakeLock.request === 'function'),
    geolocation: Boolean(nav.geolocation),
  });

  return {
    kind: nativeApp ? 'android-app' : ios ? 'ios-web' : 'web',
    can,

    vibrate(pattern) {
      if (!can.vibrate) return;
      try { nav.vibrate(pattern); } catch { /* ba'zi brauzerlar foydalanuvchi bosmaguncha ruxsat bermaydi */ }
    },

    /** Ekran o'chmasin (faqat SOS ekrani ochiq paytda). Qaytaradi: bo'shatish funksiyasi yoki null. */
    async keepAwake() {
      if (!can.wakeLock) return null;
      try {
        const sentinel = await nav.wakeLock.request('screen');
        return () => { sentinel.release().catch(() => {}); };
      } catch {
        return null;
      }
    },

    /**
     * Bitta GPS surati. Ruxsat oynasi SOS ichida hech qachon chiqmasin (PLAN 2) —
     * faqat ro'yxatga olishda oldindan berilgan ruxsat bilan ishlaydi, aks holda null.
     */
    async locateOnce(timeoutMs = 10000) {
      if (!can.geolocation || !nav.permissions || typeof nav.permissions.query !== 'function') return null;
      try {
        const status = await nav.permissions.query({ name: 'geolocation' });
        if (status.state !== 'granted') return null;
      } catch {
        return null;
      }
      return new Promise((resolve) => {
        nav.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy), at: pos.timestamp }),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 30000 },
        );
      });
    },

    /** Oldindan yozilgan ovozni ijro etish (faqat bosilganda — PLAN 2). */
    play(url) {
      try { const audio = new win.Audio(url); const p = audio.play(); if (p && p.catch) p.catch(() => {}); } catch { /* ovoz ijro etilmadi */ }
    },

    dial(tel) {
      try { win.location.href = `tel:${tel}`; } catch { /* qo'ng'iroqni ochib bo'lmadi */ }
    },

    online: () => nav.onLine !== false,
  };
}

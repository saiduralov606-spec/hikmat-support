/**
 * Brauzer va Android (Capacitor WebView) platformasi.
 * Ilova ichidagi ekranlar brauzer tarixi bilan sinxron: telefonning "Orqaga" tugmasi
 * ilovani yopmaydi, oldingi ekranga qaytaradi.
 */
export function createBrowserPlatform(win = globalThis, { name = 'browser' } = {}) {
  let depth = 0;          // tarixda ilova qo'shgan yozuvlar soni
  let ignorePops = 0;     // o'zimiz chaqirgan history.go() hodisalari
  let onBackCb = () => {};

  return {
    name,
    user: null,
    nativeMainButton: false,
    showWebBack: true,
    startParam: '',

    init({ onBack }) {
      onBackCb = onBack;
      win.addEventListener('popstate', () => {
        if (ignorePops > 0) { ignorePops -= 1; return; }
        depth = Math.max(0, depth - 1);
        onBackCb();
      });
    },

    sync({ depth: stackDepth }) {
      const target = Math.max(0, stackDepth - 1);
      if (target > depth) {
        for (let i = depth; i < target; i += 1) win.history.pushState({ hikmat: i + 1 }, '');
        depth = target;
      } else if (target < depth) {
        ignorePops += 1;
        win.history.go(target - depth);
        depth = target;
      }
    },

    haptic() {},
    openPhone(e164) { win.location.href = `tel:${e164}`; },
    openTelegram(username) {
      const url = `https://t.me/${username}`;
      // Android ilovada tashqi havola tizim orqali (Telegram ilovasi) ochiladi.
      const opened = name !== 'android' && typeof win.open === 'function' ? win.open(url, '_blank') : null;
      if (opened) { try { opened.opener = null; } catch { /* boshqa domen */ } } else win.location.href = url;
    },
    getInitData: () => '',
    themeClass: () => null,
  };
}

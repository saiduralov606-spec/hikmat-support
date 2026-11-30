/**
 * Telegram Mini App platformasi. Telegram'ning o'z MainButton, BackButton va mavzusidan foydalanadi.
 *
 * Platforma kontrakti (barcha platformalar uchun bir xil):
 *   name, user, nativeMainButton, showWebBack,
 *   init({ onBack, onMain, onTheme }), sync({ depth, main }),
 *   haptic(type), openPhone(e164), openTelegram(username), getInitData(), themeClass()
 */
const BG = { dark: '#0F1216', light: '#F5F7FA' };
const BAR = { dark: '#171B21', light: '#FFFFFF' };
const GOLD = '#D6A84F';
const ON_GOLD = '#1B1F27';

export function createTelegramPlatform(webApp, win = globalThis) {
  const tg = webApp;
  const atLeast = (v) => Boolean(tg.isVersionAtLeast && tg.isVersionAtLeast(v));
  const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
  const safe = (fn) => { try { fn(); } catch { /* eski Telegram versiyasi */ } };

  function paintChrome() {
    const scheme = tg.colorScheme === 'dark' ? 'dark' : 'light';
    if (atLeast('6.1')) safe(() => { tg.setBackgroundColor(BG[scheme]); tg.setHeaderColor(atLeast('6.9') ? BG[scheme] : 'bg_color'); });
    if (atLeast('7.10')) safe(() => tg.setBottomBarColor(BAR[scheme]));
  }

  return {
    name: 'telegram',
    user: u ? { firstName: u.first_name || '', fullName: [u.first_name, u.last_name].filter(Boolean).join(' ') } : null,
    nativeMainButton: atLeast('6.1'),
    showWebBack: !atLeast('6.1'),
    startParam: (tg.initDataUnsafe && tg.initDataUnsafe.start_param) || '',

    init({ onBack, onMain, onTheme }) {
      safe(() => tg.ready());
      safe(() => tg.expand());
      if (atLeast('7.7')) safe(() => tg.disableVerticalSwipes());
      safe(() => tg.onEvent('themeChanged', () => { paintChrome(); onTheme(); }));
      if (atLeast('6.1')) {
        tg.MainButton.onClick(onMain);
        tg.BackButton.onClick(onBack);
      }
      paintChrome();
    },

    sync({ depth, main }) {
      if (!atLeast('6.1')) return;
      if (depth > 1) tg.BackButton.show(); else tg.BackButton.hide();
      if (main) tg.MainButton.setParams({ text: main.text, color: GOLD, text_color: ON_GOLD, is_active: !main.disabled, is_visible: true });
      else tg.MainButton.hide();
    },

    haptic(type) { if (atLeast('6.1')) safe(() => tg.HapticFeedback.notificationOccurred(type)); },
    openPhone(e164) { safe(() => { win.location.href = `tel:${e164}`; }); },
    openTelegram(username) {
      const url = `https://t.me/${username}`;
      if (atLeast('6.1')) safe(() => tg.openTelegramLink(url)); else safe(() => { win.location.href = url; });
    },
    getInitData: () => tg.initData || '',
    themeClass: () => (tg.colorScheme === 'dark' ? 'tg-dark' : 'tg-light'),
  };
}

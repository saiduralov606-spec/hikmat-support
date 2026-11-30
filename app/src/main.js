// Production kirish nuqtasi (Telegram Mini App, Vercel sayti, Android ilova). Bog'liqliklar shu yerda yig'iladi.
import texts from './generated/texts.js';
import { CONFIG, parseStartParam } from './config.js';
import { createApp } from './app.js';
import { createPrefs } from './core/prefs.js';
import { todayISO } from './core/format.js';
import { createTelegramPlatform } from './platform/telegram.js';
import { createBrowserPlatform } from './platform/browser.js';
import { createLaunchRepository } from './data/launch-repository.js';
import { createApiRepository } from './data/api-repository.js';
import { CUSTOMER_SCREENS } from './screens/index.js';

function detectPlatform(win) {
  const tg = win.Telegram && win.Telegram.WebApp;
  if (tg && tg.initData) return createTelegramPlatform(tg, win);
  const cap = win.Capacitor;
  const isAndroidApp = Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  return createBrowserPlatform(win, { name: isAndroidApp ? 'android' : 'browser' });
}

function createRepository(platform) {
  return CONFIG.apiBase
    ? createApiRepository({ baseUrl: CONFIG.apiBase, getInitData: () => platform.getInitData() })
    : createLaunchRepository();
}

function safeStorage(win) {
  try { return win.localStorage; } catch { return null; }
}

const $ = (id) => document.getElementById(id);
const platform = detectPlatform(window);
const app = createApp({
  dom: { root: document.documentElement, themeRoot: document.body, phone: $('phone'), screen: $('screen'), bottom: $('bottom'), tabbar: $('tabbar'), overlay: $('overlay'), webhead: $('webhead') },
  platform,
  repo: createRepository(platform),
  texts,
  config: CONFIG,
  features: { ai: false, staff: false, notes: false, sampleTag: false, samplePhone: false, sampleFaq: false },
  prefs: createPrefs(safeStorage(window)),
  today: todayISO(),
});
CUSTOMER_SCREENS.forEach((screen) => app.register(screen));
app.start({ initial: parseStartParam(platform.startParam) });

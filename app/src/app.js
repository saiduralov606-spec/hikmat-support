// Ilova yadrosi: navigatsiya, ma'lumot keshi, render va hodisalar.
// Platforma, ma'lumot manbai va ekranlar tashqaridan beriladi (Dependency Inversion).
import { createI18n } from './core/i18n.js';
import { esc, fmtPhone } from './core/format.js';
import { ic, TAB_ICON } from './ui/icons.js';
import { contactButtons } from './ui/components.js';

const TABS = Object.freeze(['home', 'catalog', 'requests', 'profile']);
/** Ichki ekranga to'g'ridan-to'g'ri o'tilganda "Orqaga" qayerga olib borishi. */
const ROOTS = Object.freeze({ package: 'catalog', inquiry: 'home', ai: 'home', about: 'home', support: 'home', leads: 'admin', lead: 'admin', adminPackages: 'admin', adminPackage: 'admin', state: 'home' });

/**
 * @param {Object} deps
 * @param {Object} deps.dom        { root, themeRoot, phone, screen, bottom, tabbar, overlay, webhead? }
 * @param {Object} deps.platform   platform/* kontrakti
 * @param {Object} deps.repo       CustomerRepository
 * @param {Object} [deps.staff]    StaffRepository (faqat features.staff)
 * @param {Object} deps.texts      bot/texts.uz.json
 * @param {Object} deps.config
 * @param {Object} deps.features   { ai, staff, notes, sampleTag, samplePhone, sampleFaq }
 * @param {Object} deps.prefs
 * @param {string} deps.today      YYYY-MM-DD
 * @param {Object|null} [deps.user]
 * @param {Array}  deps.screens
 */
export function createApp(deps) {
  const { dom, platform, texts, config, features, prefs, today } = deps;
  const i18n = createI18n(texts);
  const screens = new Map();
  const state = {
    stack: [{ s: 'home' }], filter: { cat: 'all', month: '' }, form: null, chat: [], chatPkg: null, typing: false,
    marketing: true, open: {}, reqTab: 'leads', sheet: null, toast: null, tkOpen: false, edit: null, role: 'admin', staffFilter: 'mine',
  };
  let main = null;
  let toastTimer = null;

  // ---------- ma'lumot keshi ----------
  function resource(loader) {
    let current = { status: 'idle' };
    return {
      get() {
        if (current.status === 'idle') {
          current = { status: 'loading' };
          loader().then((value) => { current = { status: 'ready', value }; render(); }, (error) => { current = { status: 'error', error }; render(); });
        }
        return current;
      },
      reload() { current = { status: 'idle' }; },
    };
  }
  let resources;
  function setRepository(repo) {
    ctx.repo = repo;
    resources = { packages: resource(() => ctx.repo.listPackages()), requests: resource(() => ctx.repo.myRequests()) };
  }

  // ---------- kontekst (ekranlar faqat shu orqali ishlaydi) ----------
  const ctx = {
    ...i18n, texts, state, config, features, platform, prefs, today,
    staff: deps.staff || null,
    user: deps.user || platform.user || null,
    repo: null,
    asset: (name) => `${config.assetBase || ''}${name}`,
    render: () => render(),
    data: {
      packages: () => resources.packages.get(),
      requests: () => resources.requests.get(),
      reload: (name) => resources[name].reload(),
    },
    nav: {
      current: () => state.stack[state.stack.length - 1],
      go: (id, params) => go(id, params),
      tab: (id) => tab(id),
      back: () => back(),
    },
    ui: {
      toast: (text) => toast(text),
      sheet: (html) => { state.sheet = { html }; render(); },
      closeSheet: () => { state.sheet = null; render(); },
      scrollTop: () => { dom.screen.scrollTop = 0; },
      value: (id) => { const el = dom.phone.querySelector(`#${id}`); return el ? el.value : ''; },
      show: (id) => { const el = dom.phone.querySelector(`#${id}`); if (el) el.hidden = false; },
      setText: (id, text) => { const el = dom.phone.querySelector(`#${id}`); if (el) el.textContent = text; },
      setHtml: (id, html) => { const el = dom.phone.querySelector(`#${id}`); if (el) el.innerHTML = html; },
    },
  };
  setRepository(deps.repo);

  const enabled = (screen) => Boolean(screen) && (!screen.feature || Boolean(features[screen.feature]));
  const current = () => state.stack[state.stack.length - 1];

  // ---------- navigatsiya ----------
  function go(id, params = {}) {
    const screen = screens.get(id);
    if (!enabled(screen)) return;
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v != null && v !== ''));
    state.sheet = null;
    if (screen.onEnter) screen.onEnter(ctx, clean);
    state.stack.push({ s: id, ...clean });
    render();
    dom.screen.scrollTop = 0;
  }
  function tab(id) {
    if (!enabled(screens.get(id))) id = 'home';
    state.stack = [{ s: id }];
    state.sheet = null;
    render();
    dom.screen.scrollTop = 0;
  }
  function back() {
    if (state.stack.length <= 1) return false;
    state.stack.pop();
    state.sheet = null;
    render();
    return true;
  }
  /** Prototip navigatsiyasi va deep link uchun: ichki ekranni ildiz ekran ustiga ochadi. */
  function jump(id, params = {}) {
    if (!enabled(screens.get(id))) { tab('home'); return; }   // masalan, eskirgan yoki begona havola
    const root = ROOTS[id];
    state.stack = [{ s: root || id }];
    state.sheet = null;
    if (root) go(id, params); else { render(); dom.screen.scrollTop = 0; }
  }

  // ---------- umumiy buyruqlar ----------
  function openContactSheet() {
    const c = config.contacts;
    ctx.ui.sheet(`<p class="h2">${i18n.t('miniapp.contact_title')}</p><p class="body">${i18n.t('miniapp.contact_sub')}</p>
      ${c.phone ? `<p class="big-phone">${esc(fmtPhone(c.phone))}</p>` : ''}${contactButtons(ctx)}
      <p class="muted">${i18n.t('miniapp.contact_hours', { hours: c.hours || i18n.plain('miniapp.value_pending') })}</p>
      <button class="btn ghost block" data-act="sheet-close">${i18n.t('common.btn_cancel')}</button>`);
  }
  const GLOBAL_ACTIONS = {
    go: (_, d) => go(d.to, { id: d.id, cat: d.cat, pkg: d.pkg }),
    tab: (_, d) => tab(d.to),
    back: () => back(),
    toast: (_, d) => toast(d.msg),
    contact: () => openContactSheet(),
    individual: () => (ctx.repo.canSubmit ? go('inquiry', { cat: 'individual' }) : openContactSheet()),
    call: () => {
      const phone = config.contacts.phone;
      if (!phone) return;
      platform.openPhone(phone);
      toast(i18n.plain('miniapp.contact_phone_hint', { phone: fmtPhone(phone) }));
    },
    telegram: () => { if (config.contacts.telegram) platform.openTelegram(config.contacts.telegram); },
    'text-size': (_, d) => { prefs.setTextScale(Number(d.v)); applyTextScale(); render(); },
    retry: () => { resources.packages.reload(); resources.requests.reload(); render(); },
    'sheet-close': () => ctx.ui.closeSheet(),
    'sheet-x': () => ctx.ui.closeSheet(),
  };
  function dispatch(name, data = {}) {
    const screen = screens.get(current().s);
    const handler = (screen && screen.actions && screen.actions[name]) || GLOBAL_ACTIONS[name];
    if (handler) return handler(ctx, data);
    return undefined;
  }

  // ---------- render ----------
  function toast(text) {
    state.toast = String(text);
    render();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { state.toast = null; render(); }, 3500);
  }
  function applyTextScale() { dom.root.style.setProperty('--text-scale', String(prefs.textScale)); }
  function applyTheme() {
    const cls = platform.themeClass();
    dom.themeRoot.classList.toggle('tg-dark', cls === 'tg-dark');
    dom.themeRoot.classList.toggle('tg-light', cls === 'tg-light');
  }

  /** Ekran atrofidagi elementlar (tab bar, asosiy tugma, pastki panel). Galereya ham shuni ishlatadi. */
  function chrome() {
    const screen = screens.get(current().s);
    const isTab = Boolean(screen.tab) && state.stack.length === 1;
    const mainSpec = screen.main ? screen.main(ctx) : null;
    const tabbar = isTab ? TABS.map((k) => `<button class="tab" data-act="tab" data-to="${k}" ${current().s === k ? 'aria-current="page"' : ''}><span class="tab-ic">${ic(TAB_ICON[k])}</span><span>${i18n.t('miniapp.tab_' + k)}</span></button>`).join('') : '';
    const mainBtn = mainSpec ? `<button class="mainbtn" data-act="${esc(mainSpec.act)}" ${Object.entries(mainSpec.data || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${mainSpec.disabled ? 'disabled' : ''}>${mainSpec.text}</button>` : '';
    const extra = screen.bottom ? screen.bottom(ctx) : '';
    const fab = Boolean(screen.fab) && features.ai && state.stack.length === 1;
    return { isTab, tabbar, main: mainSpec, mainBtn, extra, fab };
  }

  function render() {
    const screen = screens.get(current().s);
    const ch = chrome();
    dom.screen.innerHTML = screen.render(ctx);
    dom.tabbar.hidden = !ch.isTab;
    dom.tabbar.innerHTML = ch.tabbar;
    dom.bottom.innerHTML = (platform.nativeMainButton ? '' : ch.mainBtn) + ch.extra;
    dom.overlay.innerHTML = (ch.fab ? `<button class="fab" data-act="go" data-to="ai">${ic('spark')}<span>${i18n.t('miniapp.ai_title')}</span></button>` : '')
      + (state.toast ? `<div class="toast" role="status">${esc(state.toast)}</div>` : '')
      + (state.sheet ? `<div class="scrim" data-act="sheet-x"><div class="sheet" role="dialog" aria-modal="true"><span class="grab"></span>${state.sheet.html}</div></div>` : '');
    if (dom.webhead) dom.webhead.hidden = !(platform.showWebBack && state.stack.length > 1);
    if (screen.scrollToEnd) dom.screen.scrollTop = dom.screen.scrollHeight;
    main = ch.main;
    platform.sync({ depth: state.stack.length, main: main && { text: String(main.text).replace(/<[^>]+>/g, ''), disabled: Boolean(main.disabled) } });
  }

  /**
   * Galereya uchun: holatni (va kerak bo'lsa ma'lumot manbasini) vaqtincha o'zgartirib,
   * ekranni HTML ko'rinishida oladi, so'ng hammasini tiklaydi.
   */
  function snapshot(setup, overrides = {}) {
    const savedState = { ...state, stack: [...state.stack] };
    const savedData = { ...ctx.data };
    const savedRepo = ctx.repo;
    const savedFeatures = { ...features };
    try {
      if (overrides.repo) ctx.repo = overrides.repo;
      if (overrides.packages) ctx.data.packages = () => ({ status: 'ready', value: overrides.packages });
      if (overrides.requests) ctx.data.requests = () => ({ status: 'ready', value: overrides.requests });
      if (overrides.features) Object.assign(features, overrides.features);
      setup(state, ctx);
      const screen = screens.get(current().s);
      return { html: screen.render(ctx), ...chrome(), depth: state.stack.length };
    } finally {
      Object.keys(state).forEach((k) => { if (!(k in savedState)) delete state[k]; });
      Object.assign(state, savedState);
      Object.assign(ctx.data, savedData);
      ctx.repo = savedRepo;
      Object.assign(features, savedFeatures);
    }
  }

  // ---------- hodisalar ----------
  function bindEvents() {
    dom.phone.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el || el.disabled) return;
      if (el.dataset.act === 'sheet-x' && e.target !== el) return;
      dispatch(el.dataset.act, { ...el.dataset });
    });
    const forward = (method) => (e) => {
      const screen = screens.get(current().s);
      if (screen && screen[method]) screen[method](ctx, e.target);
    };
    dom.phone.addEventListener('input', forward('onInput'));
    dom.phone.addEventListener('change', forward('onChange'));
    dom.phone.addEventListener('submit', (e) => {
      e.preventDefault();
      const screen = screens.get(current().s);
      if (screen && screen.onSubmit) screen.onSubmit(ctx, e.target);
    });
  }

  return {
    state, ctx, screens, chrome, render, dispatch, snapshot, go, tab, back, jump, setRepository,
    register(screen) { screens.set(screen.id, screen); return this; },
    start({ initial } = {}) {
      bindEvents();
      platform.init({ onBack: () => back(), onMain: () => { if (main && !main.disabled) dispatch(main.act, main.data || {}); }, onTheme: () => { applyTheme(); render(); } });
      applyTextScale();
      applyTheme();
      if (initial) jump(initial.id, initial.params); else render();
    },
  };
}

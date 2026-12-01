// Kichik ekran ilovasi yadrosi — boshliq, oila boshlig'i va ro'yxatga olish ekranlari uchun umumiy.
// Ko'rinishlar, harakatlar va kontekst tashqaridan beriladi; render — innerHTML, hodisalar — data-act / data-field.
// Ziyoratchi ilovasi (SOS holat mashinasi bilan) alohida: pilgrim/app.js.

/**
 * @param {Object} o
 * @param {Object} o.root
 * @param {Array<{id:string, render(c):string}>} o.views
 * @param {Object<string,Function>} o.actions   (data, api) => void
 * @param {(state) => Object} o.context
 * @param {(state) => string} [o.key]            o'zgarishni aniqlash (refresh uchun)
 * @param {string} [o.initial]
 * @param {(name, value, data, api) => void} [o.onField]  matn maydonlari (input/change)
 */
export function createScreenApp(o) {
  const views = new Map(o.views.map((v) => [v.id, v]));
  const initial = o.initial || 'main';
  const state = { view: initial, params: {}, ...(o.state || {}) };
  const key = o.key || (() => '');
  let lastKey = null;
  const BASE = {
    go: (data) => { state.view = views.has(data.to) ? data.to : initial; state.params = { ...data }; },
    back: () => { state.view = state.params.from && views.has(state.params.from) ? state.params.from : initial; state.params = {}; },
  };

  function render() {
    const view = views.get(state.view) || views.get(initial);
    o.root.innerHTML = view.render(o.context(state));
    lastKey = `${state.view}|${JSON.stringify(state.params)}|${key(state)}`;
  }
  function refresh() {
    if (`${state.view}|${JSON.stringify(state.params)}|${key(state)}` !== lastKey) render();
  }
  function act(name, data = {}) {
    const fn = o.actions[name] || BASE[name];
    if (!fn) return;
    fn(data, api);
    render();
  }
  function start() {
    if (typeof o.root.addEventListener === 'function') {
      o.root.addEventListener('click', (event) => {
        const el = event.target && event.target.closest ? event.target.closest('[data-act]') : null;
        if (el && !el.disabled) act(el.dataset.act, el.dataset);
      });
      const field = (event) => {
        const el = event.target;
        if (el && el.dataset && el.dataset.field && o.onField) o.onField(el.dataset.field, el.value, el.dataset, api);
      };
      o.root.addEventListener('change', field);
    }
    render();
  }
  const api = { state, act, render, refresh, start };
  return api;
}

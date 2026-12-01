// Birinchi kirish: sayohat to'plami telefonga yuklanadi (PLAN 9.2, M1).
// «✓ Тайёр» faqat hamma fayl haqiqatan saqlangandan keyin chiqadi.
import { ART } from '../art.js';

export const readyView = {
  id: 'ready',
  render(c) {
    const { tx } = c;
    switch (c.state.ready) {
      case 'failed':
        return `<div class="pg-screen center"><p class="st-title">${tx('ready.fail')}</p>`
          + `<button class="primary" data-act="ready-retry">${tx('ready.retry')}</button></div>`;
      case 'ready':
        return `<div class="pg-screen center ready">${ART.check}<p class="st-title">${tx('ready.done')}</p>`
          + `<button class="primary" data-act="ready-go">${tx('ready.go')}</button></div>`;
      default:
        return `<div class="pg-screen center"><div class="spinner" aria-hidden="true"></div>`
          + `<p class="st-title" aria-live="polite">${tx('ready.loading')}</p><p class="st-text">${tx('ready.keep')}</p></div>`;
    }
  },
};

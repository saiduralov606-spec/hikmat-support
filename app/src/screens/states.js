// Holatlar namoyishi (faqat prototip): yuklanish, xato, internet yo'q, Telegram tashqarisi.
import { resourceState, art } from '../ui/components.js';

export default {
  id: 'state',
  feature: 'notes',
  render(ctx) {
    const kind = ctx.nav.current().kind;
    if (kind === 'loading') return resourceState(ctx, { status: 'loading' });
    if (kind === 'auth') return `<div class="state">${art('lock')}<p>${ctx.t('miniapp.auth_error')}</p></div>`;
    return resourceState(ctx, { status: 'error', error: { code: kind === 'offline' ? 'network' : 'server' } });
  },
};

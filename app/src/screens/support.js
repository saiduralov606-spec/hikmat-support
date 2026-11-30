import { esc } from '../core/format.js';
import { ic } from '../ui/icons.js';

export default {
  id: 'support',
  onEnter(ctx) { ctx.state.tkOpen = false; },
  render(ctx) {
    const { t, L } = ctx;
    const options = [
      ['call', 'phone', t('miniapp.support_call'), t('miniapp.support_call_sub')],
      ['telegram', 'send', t('miniapp.contact_telegram'), t('miniapp.support_write_sub')],
      ...(ctx.features.ai ? [['ai', 'spark', t('miniapp.ai_title'), t('miniapp.support_ai_sub')]] : []),
    ];
    const ticketForm = !ctx.repo.canSubmit ? '' : ctx.state.tkOpen
      ? `<section class="card section"><h2 class="h3">${t('miniapp.support_new')}</h2>
          <label class="lbl-sm" for="f-tkcat">${t('miniapp.support_category_label')}</label>
          <select class="input-lg" id="f-tkcat">${Object.keys(ctx.texts.labels.ticket_category).map((k) => `<option value="${esc(k)}">${L('ticket_category', k)}</option>`).join('')}</select>
          <label class="lbl-sm" for="f-tkdesc">${t('miniapp.support_description_label')}</label><textarea class="input-lg" id="f-tkdesc"></textarea>
          <button class="btn gold block" data-act="ticket-send">${t('miniapp.form_submit')}</button></section>`
      : `<button class="btn ghost block" data-act="ticket-open">${ic('plus')}${t('miniapp.support_new')}</button>`;
    return `<header class="page-head"><h1 class="display sm">${t('miniapp.support_title')}</h1></header><p class="lead-text">${t('miniapp.contact_sub')}</p>
      <div class="list">${options.map(([act, icon, title, sub]) => `<button class="card contact-row" ${act === 'ai' ? 'data-act="go" data-to="ai"' : `data-act="${act}"`}>
          <span class="cat-ic">${ic(icon)}</span><span class="cat-txt"><b>${title}</b><small>${sub}</small></span>${ic('chevR', 'chev')}</button>`).join('')}</div>
      ${ticketForm}`;
  },
  actions: {
    'ticket-open': (ctx) => { ctx.state.tkOpen = true; ctx.render(); },
    'ticket-send': async (ctx) => {
      const category = ctx.ui.value('f-tkcat');
      const description = ctx.ui.value('f-tkdesc').trim();
      if (!description) { ctx.ui.toast(ctx.plain('flow.ask_support_description')); return; }
      try {
        const { ticketId } = await ctx.repo.submitTicket({ category, description });
        ctx.state.tkOpen = false;
        ctx.data.reload('requests');
        ctx.ui.toast(ctx.plain('support.support_received', { ticket_id: ticketId }));
      } catch { ctx.ui.toast(ctx.plain('miniapp.submit_error')); }
    },
  },
};

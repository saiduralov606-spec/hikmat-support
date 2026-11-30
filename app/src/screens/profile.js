import { esc, initials } from '../core/format.js';
import { TEXT_SCALES } from '../core/prefs.js';
import { ic } from '../ui/icons.js';
import { row } from '../ui/components.js';

export default {
  id: 'profile',
  tab: true,
  render(ctx) {
    const { t } = ctx;
    const name = (ctx.user && ctx.user.fullName) || t('common.customer_fallback_name');
    const sizes = TEXT_SCALES.map((v, i) => `<button role="radio" aria-checked="${ctx.prefs.textScale === v}" data-act="text-size" data-v="${v}" style="font-size:${v}em">${t('miniapp.text_size_' + (i + 1))}</button>`).join('');
    return `<section class="profile-card"><span class="avatar lg">${esc(initials(name))}</span>
        <div><b class="h2">${esc(name)}</b>${ctx.user ? `<small>${ic('shield')}${t('miniapp.profile_via_telegram')}</small>` : ''}</div></section>
      <section class="card section"><h2 class="h3 with-ic">${ic('text')}${t('miniapp.profile_text_size')}</h2>
        <div class="segmented big" role="radiogroup" aria-label="${t('miniapp.profile_text_size')}">${sizes}</div></section>
      <div class="group">
        ${ctx.user && ctx.user.phoneMasked ? row('phone', t('miniapp.about_phone'), esc(ctx.user.phoneMasked)) : ''}
        ${row('lang', t('miniapp.profile_language'), t('miniapp.profile_language_uz'))}
        ${ctx.repo.canSubmit ? `<label class="row" for="f-mkt">${ic('bell')}<span class="lbl">${t('miniapp.profile_marketing')}</span><input type="checkbox" role="switch" class="switch" id="f-mkt" ${ctx.state.marketing ? 'checked' : ''}></label>` : ''}
      </div>
      <div class="group">
        ${row('info', t('miniapp.about_title'), null, 'data-act="go" data-to="about"')}
        ${row('headset', t('miniapp.support_title'), null, 'data-act="go" data-to="support"')}
      </div>
      ${ctx.features.staff ? `<div class="group">${row('grid', t('miniapp.admin_title'), `<span class="pill gold">${t('miniapp.staff_badge')}</span>`, 'data-act="go" data-to="admin"')}</div>` : ''}
      ${ctx.repo.canSubmit ? `<div class="group"><button class="row danger" data-act="delete-request">${ic('trash')}<span class="lbl">${t('miniapp.profile_delete_request')}</span></button></div>` : ''}
      <p class="version">HIKMAT TRAVEL · v${esc(ctx.config.version)}</p>`;
  },
  actions: {
    'delete-request': (ctx) => ctx.ui.sheet(`<p class="h3">${ctx.t('miniapp.profile_delete_request')}</p><p class="body">${ctx.t('miniapp.profile_delete_confirm')}</p>
      <div class="btnrow"><button class="btn ghost" data-act="sheet-close">${ctx.t('common.btn_cancel')}</button><button class="btn gold" data-act="delete-confirm">${ctx.t('miniapp.form_submit')}</button></div>`),
    'delete-confirm': async (ctx) => {
      ctx.ui.closeSheet();
      try {
        const { ticketId } = await ctx.repo.submitTicket({ category: 'general', description: 'data_deletion_request' });
        ctx.data.reload('requests');
        ctx.ui.toast(ctx.plain('support.data_deletion_received', { ticket_id: ticketId }));
      } catch { ctx.ui.toast(ctx.plain('miniapp.submit_error')); }
    },
  },
  onChange(ctx, el) {
    if (el.id === 'f-mkt') {
      ctx.state.marketing = el.checked;
      ctx.ui.toast(ctx.plain(el.checked ? 'chat.optin_confirmed' : 'chat.optout_confirmed'));
    }
  },
};

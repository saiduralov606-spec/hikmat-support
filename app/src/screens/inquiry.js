import { esc, fmtRange } from '../core/format.js';
import { createInquiry, currentStep, next, skip, editStep, changeTravelers, toPayload, isOptional } from '../domain/inquiry.js';
import { ic } from '../ui/icons.js';
import { photo, note, categoryIcon } from '../ui/components.js';

const newRequestId = () => `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function successView(ctx, form) {
  const { t } = ctx;
  return `<div class="success"><svg class="check-anim" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="m20 33 8 8 16-17"/></svg>
      <h1 class="display sm">${t('miniapp.form_success_title')}</h1><p class="lead-text">${t('miniapp.form_success_text', { lead_id: form.leadId })}</p></div>
    <section class="card section"><h2 class="h3">${t('miniapp.success_next_title')}</h2>
      <ol class="steps compact">${[1, 2, 3].map((i) => `<li><span class="step-n">${i}</span><div><b>${t('miniapp.success_step_' + i)}</b></div></li>`).join('')}</ol></section>
    ${note(ctx, 'chatga keladigan xabar', t('flow.lead_saved'))}
    <button class="btn ghost block" data-act="tab" data-to="requests">${ic('inbox')}${t('miniapp.requests_title')}</button>`;
}

function stepView(ctx, form) {
  const { t } = ctx;
  const step = currentStep(form);
  const skipBtn = isOptional(step) ? `<button class="btn ghost block" data-act="form-skip">${t('common.btn_skip')}</button>` : '';
  switch (step) {
    case 'consent':
      return `<h2 class="q">${t('miniapp.form_consent_q')}</h2>
        <label class="check card"><input type="checkbox" id="f-consent" ${form.consent ? 'checked' : ''}><span>${t('miniapp.form_consent')}</span></label>`;
    case 'name':
      return `<label class="q" for="f-name">${t('miniapp.form_name_label')}</label><input class="input-lg" id="f-name" autocomplete="name" value="${esc(form.name)}">`;
    case 'phone':
      return `<label class="q" for="f-phone">${t('miniapp.form_phone_label')}</label>
        ${ctx.features.samplePhone ? `<button class="btn gold block" data-act="share-phone">${ic('phone')}${t('miniapp.form_phone_share')}</button><div class="or"><span>${t('miniapp.or')}</span></div>` : ''}
        <input class="input-lg" id="f-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 XX XXX XX XX" value="${esc(form.phone)}">
        ${form.phoneVerified ? `<span class="okline">${ic('check')}${t('miniapp.form_phone_verified')}</span>` : ''}`;
    case 'travelers':
      return `<span class="q" id="tc-l">${t('miniapp.form_travelers_label')}</span>
        <div class="stepper" role="group" aria-labelledby="tc-l"><button data-act="form-tc" data-d="-1" aria-label="${t('miniapp.stepper_minus')}">${ic('minus')}</button>
          <output aria-live="polite">${form.travelers}</output><button data-act="form-tc" data-d="1" aria-label="${t('miniapp.stepper_plus')}">${ic('plus')}</button></div>${skipBtn}`;
    case 'destination':
      return `<label class="q" for="f-dest">${t('flow.ask_destination')}</label><input class="input-lg" id="f-dest" value="${esc(form.destination)}">${skipBtn}`;
    case 'date':
      return `<label class="q" for="f-date">${t('miniapp.form_date_label')}</label><input class="input-lg" id="f-date" placeholder="${t('miniapp.form_date_placeholder')}" value="${esc(form.dateText)}">${skipBtn}`;
    case 'budget':
      return `<label class="q" for="f-budget">${t('miniapp.form_budget_label')}</label>
        <div class="budget"><input class="input-lg" id="f-budget" inputmode="decimal" value="${esc(form.budget)}">
          <select class="input-lg" id="f-cur" aria-label="${t('miniapp.currency_label')}">${['USD', 'UZS'].map((c) => `<option ${form.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>${skipBtn}`;
    case 'special':
      return `<label class="q" for="f-special">${t('miniapp.form_special_label')}</label><textarea class="input-lg" id="f-special" maxlength="500">${esc(form.special)}</textarea>${skipBtn}`;
    case 'review': {
      const notSet = `<span class="muted">${t('flow.not_specified')}</span>`;
      const rows = [
        ['name', t('miniapp.form_name_label'), form.name],
        ['phone', t('miniapp.form_phone_label'), form.phone],
        ['travelers', t('miniapp.form_travelers_label'), form.travelersSkipped ? '' : form.travelers],
        ...(form.pkg ? [[null, t('miniapp.review_package'), form.pkg.title]]
          : [['destination', t('miniapp.review_destination'), form.destination], ['date', t('miniapp.form_date_label'), form.dateText]]),
        ['budget', t('miniapp.form_budget_label'), form.budget ? `${form.budget} ${form.currency}` : ''],
        ['special', t('miniapp.form_special_label'), form.special],
      ];
      return `<h2 class="q">${t('miniapp.form_review')}</h2><dl class="card review">${rows.map(([step, label, value]) => `<div class="rv"><dt>${label}</dt>
          <dd>${value !== '' && value != null ? esc(value) : notSet}</dd>
          ${step ? `<button class="rv-edit" data-act="form-edit" data-v="${step}">${ic('edit')}<span>${t('miniapp.edit')}</span></button>` : '<span></span>'}</div>`).join('')}</dl>`;
    }
    default:
      return '';
  }
}

async function submit(ctx) {
  const form = ctx.state.form;
  form.submitting = true;
  form.error = null;
  ctx.render();
  try {
    const { leadId } = await ctx.repo.submitInquiry(toPayload(form, newRequestId()));
    form.done = true;
    form.leadId = leadId;
    ctx.platform.haptic('success');
    ctx.data.reload('requests');
  } catch {
    form.error = 'miniapp.submit_error';
    ctx.platform.haptic('error');
  } finally {
    form.submitting = false;
    ctx.render();
    ctx.ui.scrollTop();
  }
}

export default {
  id: 'inquiry',
  onEnter(ctx, params) {
    const res = ctx.data.packages();
    const pkg = params.pkg && res.status === 'ready' ? res.value.find((p) => p.id === params.pkg) || null : null;
    ctx.state.form = createInquiry({ pkg, category: params.cat, name: (ctx.user && ctx.user.fullName) || '' });
  },
  render(ctx) {
    const { t, L } = ctx;
    const form = ctx.state.form;
    if (form.done) return successView(ctx, form);
    const total = form.steps.length;
    const cat = form.category || 'individual';
    return `<div class="form-head">
        <div class="mini-pkg">${form.pkg ? photo(ctx, form.pkg, 'thumb') : `<span class="cat-ic">${ic(categoryIcon(cat))}</span>`}
          <div><b>${form.pkg ? esc(form.pkg.title) : L('category', cat)}</b><small>${form.pkg ? fmtRange(form.pkg.dep, form.pkg.ret) : t('miniapp.form_title')}</small></div></div>
        <div class="seg-progress" role="progressbar" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${form.i + 1}">${form.steps.map((_, i) => `<i class="${i <= form.i ? 'on' : ''}"></i>`).join('')}</div>
        <span class="muted">${t('miniapp.form_step', { step: form.i + 1, total })}</span></div>
      <div class="form-body">${stepView(ctx, form)}
        ${form.error ? `<p class="err" role="alert">${ic('alert')}${t(form.error)}</p>` : ''}</div>`;
  },
  main(ctx) {
    const form = ctx.state.form;
    if (form.done) return null;
    if (form.submitting) return { text: ctx.t('miniapp.submitting'), act: 'noop', data: {}, disabled: true };
    return { text: currentStep(form) === 'review' ? ctx.t('miniapp.form_submit') : ctx.t('miniapp.form_next'), act: 'form-next', data: {} };
  },
  actions: {
    'form-next': (ctx) => {
      const result = next(ctx.state.form);
      if (result === 'submit') return submit(ctx);
      ctx.render();
      if (result === 'next') ctx.ui.scrollTop();
      return undefined;
    },
    'form-skip': (ctx) => { skip(ctx.state.form); ctx.render(); ctx.ui.scrollTop(); },
    'form-edit': (ctx, d) => { editStep(ctx.state.form, d.v); ctx.render(); ctx.ui.scrollTop(); },
    'form-tc': (ctx, d) => { changeTravelers(ctx.state.form, Number(d.d)); ctx.render(); },
    'share-phone': (ctx) => {
      // Faqat prototip/demo: haqiqiy raqam so'ralmaydi (productionda Telegram requestContact)
      Object.assign(ctx.state.form, { phone: '+998 90 123 45 67', phoneVerified: true, error: null });
      ctx.ui.toast(ctx.t('miniapp.sample_phone_note'));
    },
    noop: () => {},
  },
  onInput(ctx, el) {
    const form = ctx.state.form;
    const map = { 'f-name': 'name', 'f-dest': 'destination', 'f-date': 'dateText', 'f-budget': 'budget', 'f-special': 'special' };
    if (map[el.id]) form[map[el.id]] = el.value;
    if (el.id === 'f-phone') { form.phone = el.value; form.phoneVerified = false; }
  },
  onChange(ctx, el) {
    const form = ctx.state.form;
    if (el.id === 'f-consent') { form.consent = el.checked; form.error = null; }
    if (el.id === 'f-cur') form.currency = el.value;
  },
};

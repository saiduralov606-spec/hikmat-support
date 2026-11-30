// Paketlarni boshqarish (faqat admin). Nashr qoidalari domain/packages.js da — mijoz katalogi bilan bir xil.
import { esc, fmtPrice, fmtRange } from '../core/format.js';
import { byDeparture, publishChecks, canPublish, visibilityOf, durationDays } from '../domain/packages.js';
import { ic } from '../ui/icons.js';
import { photo, note, denied } from '../ui/components.js';
import { isAdmin } from './staff.js';

const VIS = { live: ['on', 'eye'], no_price: ['warn', 'alert'], hidden: ['off', 'eyeOff'] };

export const adminPackagesScreen = {
  id: 'adminPackages',
  feature: 'staff',
  render(ctx) {
    if (!isAdmin(ctx)) return denied(ctx);
    const { t, L } = ctx;
    const packages = [...ctx.staff.listAllPackages()].sort(byDeparture);
    return `<header class="page-head"><h1 class="display sm">${t('miniapp.admin_packages')}</h1></header><p class="muted">${t('miniapp.catalog_count', { count: packages.length })}</p>
      <button class="btn gold block" data-act="go" data-to="adminPackage" data-id="new">${ic('plus')}${t('miniapp.admin_add_package')}</button>
      <div class="list">${packages.map((p) => {
        const visibility = visibilityOf(p, ctx.today);
        const [cls, icon] = VIS[visibility];
        return `<button class="card arow" data-act="go" data-to="adminPackage" data-id="${esc(p.id)}">${photo(ctx, p, 'thumb')}
          <span class="lmain"><b>${esc(p.title || t('miniapp.admin_new_title'))}</b><small>${fmtRange(p.dep, p.ret) || '—'} · ${p.price !== '' ? `${fmtPrice(p.price)} ${esc(p.cur)}` : '—'}</small>
            <span class="vis ${cls}">${ic(icon)}${t('miniapp.vis_' + visibility)}</span></span>
          <span class="pill status-${esc(p.status)}">${L('package_status', p.status)}</span></button>`;
      }).join('')}</div>
      ${note(ctx, 'maʼlumot manbai', 'Har bir oʻzgarish Travel_Packages varagʻiga yoziladi (WF-10). Birinchi versiyada admin buni Google Sheets’da qiladi.')}`;
  },
};

const checklist = (ctx, pkg) => publishChecks(pkg, ctx.today).map(([key, ok]) => `<li class="${ok ? 'ok' : ''}">${ic(ok ? 'check' : 'minus')}${ctx.t('miniapp.chk_' + key)}</li>`).join('');
const NUMERIC = new Set(['price', 'seats', 'stars']);

export const adminPackageScreen = {
  id: 'adminPackage',
  feature: 'staff',
  onEnter(ctx, params) {
    const existing = params.id && params.id !== 'new' ? ctx.staff.getPackage(params.id) : null;
    ctx.state.edit = existing ? { ...existing } : ctx.staff.newPackage();
  },
  render(ctx) {
    if (!isAdmin(ctx)) return denied(ctx);
    const { t, L } = ctx;
    const e = ctx.state.edit;
    const isNew = !ctx.staff.getPackage(e.id);
    const field = (k, label, type = 'text', extra = '') => `<label class="lbl-sm" for="e-${k}">${label}</label><input class="input-lg" id="e-${k}" type="${type}" value="${esc(e[k] ?? '')}" ${extra}>`;
    const select = (k, label, options) => `<label class="lbl-sm" for="e-${k}">${label}</label><select class="input-lg" id="e-${k}">${options.map(([v, l]) => `<option value="${esc(v)}" ${String(e[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const area = (k, label) => `<label class="lbl-sm" for="e-${k}">${label}</label><textarea class="input-lg" id="e-${k}">${esc(e[k] ?? '')}</textarea>`;
    const days = durationDays(e);
    return `<header class="page-head"><h1 class="display sm">${isNew ? t('miniapp.admin_new_title') : t('miniapp.admin_edit_title')}</h1></header><span class="mono">${esc(e.id)}</span>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_photo')}</h2><div class="dropzone">${photo(ctx, e, 'wide')}
        <button class="btn ghost" data-act="toast" data-msg="${esc(ctx.plain('miniapp.photo_upload_later'))}">${ic('upload')}${t('miniapp.photo_upload')}</button><small class="muted">${t('miniapp.photo_hint')}</small></div></section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_basic')}</h2>
        ${field('title', t('miniapp.f_title'))}${select('cat', t('miniapp.f_category'), [['umrah', L('category', 'umrah')], ['tour', L('category', 'tour')]])}
        ${field('country', t('miniapp.f_country'))}${field('cities', t('miniapp.f_cities'))}${field('from', t('miniapp.f_from'))}</section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_dates')}</h2>
        ${field('dep', t('miniapp.f_dep'), 'date')}${field('ret', t('miniapp.f_ret'), 'date')}
        <p class="muted" id="e-days-out">${days ? t('miniapp.card_days', { duration_days: days }) : ''}</p></section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_price')}</h2>
        ${field('price', t('miniapp.f_price'), 'number', 'min="0" inputmode="decimal"')}${select('cur', t('miniapp.currency_label'), [['USD', 'USD'], ['UZS', 'UZS']])}
        ${select('basis', t('miniapp.f_basis'), ['per_person', 'per_room', 'per_group'].map((b) => [b, L('price_basis', b)]))}
        ${field('valid', t('miniapp.f_valid'), 'date')}${field('seats', t('miniapp.f_seats'), 'number', 'min="0" inputmode="numeric"')}</section>
      <section class="card section"><h2 class="h3">${t('miniapp.pkg_section_services')}</h2>
        ${field('hotel', t('miniapp.pkg_hotel'))}${select('stars', t('miniapp.f_stars'), [['', '—'], [3, '★★★'], [4, '★★★★'], [5, '★★★★★']])}
        ${field('flight', t('miniapp.pkg_flight'))}${field('transport', t('miniapp.pkg_transport'))}${field('meals', t('miniapp.pkg_meals'))}${field('visa', t('miniapp.pkg_visa'))}
        ${area('inc', t('miniapp.f_inc'))}${area('exc', t('miniapp.f_exc'))}</section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_publish')}</h2>
        ${select('status', t('miniapp.f_status'), ['draft', 'active', 'sold_out', 'archived'].map((s) => [s, L('package_status', s)]))}
        <label class="check"><input type="checkbox" id="e-verified" ${e.verified ? 'checked' : ''}><span>${t('miniapp.verify_label')}</span></label>
        <ul class="checklist" id="checklist">${checklist(ctx, e)}</ul>
        <button class="btn ghost block" data-act="pkg-save">${t('miniapp.btn_save_draft')}</button></section>`;
  },
  main(ctx) { return isAdmin(ctx) ? { text: ctx.t('miniapp.btn_publish'), act: 'pkg-publish', data: {} } : null; },
  actions: {
    'pkg-save': (ctx) => { ctx.staff.savePackage(ctx.state.edit); ctx.ui.toast(ctx.plain('miniapp.saved_toast', { id: ctx.state.edit.id })); },
    'pkg-publish': (ctx) => {
      if (!isAdmin(ctx)) { ctx.ui.toast(ctx.plain('staff.access_denied')); return; }
      if (!canPublish(ctx.state.edit, ctx.today)) { ctx.platform.haptic('error'); ctx.ui.toast(ctx.plain('miniapp.publish_blocked')); return; }
      ctx.state.edit.status = 'active';
      ctx.staff.savePackage(ctx.state.edit);
      ctx.data.reload('packages');
      ctx.platform.haptic('success');
      ctx.ui.toast(ctx.plain('miniapp.published_toast'));
    },
  },
  onInput: bindField,
  onChange: bindField,
};

/** Forma maydonini tahrirdagi paketga yozadi va tekshiruv ro'yxatini joyida yangilaydi (fokus yo'qolmaydi). */
function bindField(ctx, el) {
  if (!el.id || !el.id.startsWith('e-') || !ctx.state.edit) return;
  const key = el.id.slice(2);
  let value = el.type === 'checkbox' ? el.checked : el.value;
  if (key === 'verified') value = value ? 'MGR-000001' : '';
  if (NUMERIC.has(key)) value = value === '' ? '' : Number(value);
  ctx.state.edit[key] = value;
  const days = durationDays(ctx.state.edit);
  ctx.ui.setText('e-days-out', days ? ctx.plain('miniapp.card_days', { duration_days: days }) : '');
  ctx.ui.setHtml('checklist', checklist(ctx, ctx.state.edit));
}

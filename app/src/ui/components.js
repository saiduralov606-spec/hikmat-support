// Qayta ishlatiladigan UI bo'laklari. Har biri HTML satr qaytaradi; tashqi ma'lumot doim esc() orqali.
import { esc, fmtPrice, fmtRange } from '../core/format.js';
import { isPriceValid } from '../domain/packages.js';
import { ic, CATEGORY_ICON } from './icons.js';

export const categoryIcon = (cat) => CATEGORY_ICON[cat] || CATEGORY_ICON.other;

/** Paket rasmi; rasm bo'lmasa — brend uslubidagi "Rasm tez orada" bloki. */
export function photo(ctx, pkg, cls = '') {
  if (pkg && pkg.img) return `<img class="ph-img ${cls}" src="${esc(pkg.img)}" alt="" loading="lazy">`;
  const cat = (pkg && pkg.cat) || 'umrah';
  return `<div class="ph ph-${esc(cat)} ${cls}">${ic(categoryIcon(cat), 'ph-ic')}<span class="ph-label">${ic('image')}${ctx.t('miniapp.photo_pending')}</span></div>`;
}

export const art = (icon) => `<div class="art" aria-hidden="true"><span>${ic(icon)}</span></div>`;
export const stars = (n) => (n ? `<span class="stars" role="img" aria-label="${Number(n)} ★">${'★'.repeat(Number(n))}</span>` : '—');
export const sampleTag = (ctx) => (ctx.features.sampleTag ? '<span class="tag-sample">namuna</span>' : '');

export function note(ctx, title, body) {
  return ctx.features.notes ? `<div class="note"><b>Prototip izohi · ${title}</b><span>${body}</span></div>` : '';
}

export function priceInline(ctx, pkg) {
  if (!isPriceValid(pkg, ctx.today)) return `<span class="price pending"><b>${ctx.t('miniapp.card_price_pending')}</b></span>`;
  return `<span class="price"><b>${ctx.t('miniapp.card_from', { price: fmtPrice(pkg.price), currency: pkg.cur })}</b><small>${ctx.L('price_basis', pkg.basis)}</small></span>`;
}

export function seatsPill(ctx, pkg) {
  if (pkg.seats === '' || pkg.seats == null) return '';
  return Number(pkg.seats) <= 5
    ? `<span class="pill warn">${ctx.t('miniapp.card_seats_low', { seats_available: pkg.seats })}</span>`
    : `<span class="pill ok">${ctx.t('miniapp.pkg_seats_ok', { seats_available: pkg.seats })}</span>`;
}

/** Paket kartochkasi — butun karta bitta katta bosiladigan maydon. */
export function packageCard(ctx, pkg) {
  return `<button class="card pcard" data-act="go" data-to="package" data-id="${esc(pkg.id)}">
    <div class="pmedia">${photo(ctx, pkg)}<span class="pill glass">${ic(categoryIcon(pkg.cat))}${ctx.L('category', pkg.cat)}</span>${sampleTag(ctx)}</div>
    <div class="pbody"><span class="ptitle">${esc(pkg.title)}</span>
      <span class="pmeta">${ic('calendar')}${fmtRange(pkg.dep, pkg.ret)}</span>
      <span class="pmeta">${ic('clock')}${ctx.t('miniapp.card_days', { duration_days: pkg.days })}</span>
      ${Number(pkg.seats) <= 5 ? seatsPill(ctx, pkg) : ''}
      <span class="prow">${priceInline(ctx, pkg)}<span class="more">${ctx.t('catalog.btn_details')}${ic('chevR')}</span></span></div></button>`;
}

/** Ma'lumot hali yo'q (ishga tushish kuni) — halol holat + aloqa. */
export function pendingCard(ctx) {
  return `<div class="pending card">${art('kaaba')}<b class="h3">${ctx.t('miniapp.pending_title')}</b><p class="muted">${ctx.t('miniapp.pending_text')}</p>
    ${contactButtons(ctx)}</div>`;
}

/** Katta "Qo'ng'iroq" va "Telegram" tugmalari — keksa foydalanuvchilar uchun asosiy aloqa yo'li. */
export function contactButtons(ctx, { dark = false } = {}) {
  return `<div class="contact-actions">
    <button class="btn gold block" data-act="call">${ic('phone')}${ctx.t('miniapp.support_call')}</button>
    <button class="btn ${dark ? 'night-ghost' : 'ghost'} block" data-act="telegram">${ic('send')}${ctx.t('miniapp.contact_telegram')}</button></div>`;
}

export function contactCard(ctx) {
  return `<section class="help-card"><div><b class="h3">${ctx.t('miniapp.help_title')}</b><small>${ctx.t('miniapp.contact_sub')}</small></div>${contactButtons(ctx, { dark: true })}</section>`;
}

export const prioPill = (ctx, prio) => `<span class="pill prio-${esc(prio)}"><i class="dot"></i>${ctx.L('priority', prio)}</span>`;
export const denied = (ctx) => `<div class="state">${art('lock')}<p>${ctx.t('staff.access_denied')}</p></div>`;

/** Ro'yxat qatori. attrs bo'lsa — bosiladigan tugma. */
export function row(icon, label, value, attrs = '') {
  const tag = attrs ? 'button' : 'div';
  return `<${tag} class="row" ${attrs}>${ic(icon)}<span class="lbl">${label}</span>${value != null ? `<span class="val">${value}</span>` : ''}${attrs ? ic('chevR', 'chev') : ''}</${tag}>`;
}

/** Ma'lumot yuklanish holatlari uchun umumiy ko'rinish. */
export function resourceState(ctx, resource) {
  if (resource.status === 'loading' || resource.status === 'idle') {
    return `<span class="sr">${ctx.t('miniapp.loading')}</span><div class="sk" style="height:7rem"></div><div class="sk" style="height:15rem"></div>`;
  }
  const code = resource.error && resource.error.code;
  const key = code === 'auth' ? 'miniapp.auth_error' : code === 'rate' ? 'chat.rate_limited' : code === 'network' || code === 'timeout' ? 'miniapp.offline' : 'miniapp.error_title';
  return `<div class="state">${art(code === 'network' || code === 'timeout' ? 'wifiOff' : 'alert')}<p>${ctx.t(key)}</p>
    ${code === 'auth' ? '' : `<button class="btn ghost" data-act="retry">${ctx.t('miniapp.error_retry')}</button>`}</div>`;
}

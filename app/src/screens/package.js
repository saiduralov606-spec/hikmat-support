import { esc, fmtDate, fmtPrice, fmtRange, splitList } from '../core/format.js';
import { isPriceValid } from '../domain/packages.js';
import { ic } from '../ui/icons.js';
import { photo, stars, seatsPill, sampleTag, resourceState, pendingCard, categoryIcon } from '../ui/components.js';

const findPackage = (ctx) => {
  const res = ctx.data.packages();
  return res.status === 'ready' ? res.value.find((p) => p.id === ctx.nav.current().id) || null : undefined;
};

export default {
  id: 'package',
  render(ctx) {
    const { t, L } = ctx;
    const pkg = findPackage(ctx);
    if (pkg === undefined) return resourceState(ctx, ctx.data.packages());
    if (!pkg) return pendingCard(ctx);

    const facts = [
      ['calendar', t('miniapp.pkg_dates'), fmtRange(pkg.dep, pkg.ret)],
      ['clock', t('miniapp.pkg_duration'), t('miniapp.card_days', { duration_days: pkg.days })],
      ['plane', t('miniapp.pkg_departure_label'), esc(pkg.from)],
      ['bed', t('miniapp.pkg_hotel'), stars(pkg.stars)],
    ];
    const services = [['bed', t('miniapp.pkg_hotel'), pkg.hotel], ['plane', t('miniapp.pkg_flight'), pkg.flight], ['bus', t('miniapp.pkg_transport'), pkg.transport],
      ['meal', t('miniapp.pkg_meals'), pkg.meals], ['passport', t('miniapp.pkg_visa'), pkg.visa]].filter((r) => r[2]);
    const price = isPriceValid(pkg, ctx.today)
      ? `<div class="pc-main"><small>${t('miniapp.price_label')}</small><b class="price-big">${fmtPrice(pkg.price)}<span>${esc(pkg.cur)}</span></b><small>${L('price_basis', pkg.basis)}</small></div>
         <div class="pc-side">${seatsPill(ctx, pkg)}<small>${t('miniapp.pkg_price_valid', { price_valid_until: fmtDate(pkg.valid) })}</small></div>`
      : `<div class="pc-main"><small>${t('miniapp.price_label')}</small><b class="price-pend">${t('miniapp.card_price_pending')}</b><small>${t('ai.price_by_manager')}</small></div>`;

    return `<div class="pkg-hero">${photo(ctx, pkg, 'tall')}${sampleTag(ctx)}
        <div class="pkg-hero-text"><span class="pill glass">${ic(categoryIcon(pkg.cat))}${L('category', pkg.cat)}</span>
          <h1 class="display">${esc(pkg.title)}</h1><span class="hero-sub">${ic('pin')}${esc(pkg.country)}${pkg.cities ? ` · ${esc(pkg.cities)}` : ''}</span></div></div>
      <section class="price-card">${price}</section>
      <div class="facts-grid">${facts.map(([i, l, v]) => `<div class="fact">${ic(i)}<small>${l}</small><b>${v}</b></div>`).join('')}</div>
      <section class="card section"><h2 class="h3">${t('miniapp.pkg_section_services')}</h2>
        <dl class="svc">${services.map(([i, l, v]) => `<div class="svc-row"><span class="svc-ic">${ic(i)}</span><div><dt>${l}</dt><dd>${esc(v)}</dd></div></div>`).join('')}</dl></section>
      <section class="card section"><h2 class="h3">${t('miniapp.pkg_included')}</h2><ul class="ticks">${splitList(pkg.inc).map((x) => `<li>${ic('check')}${esc(x)}</li>`).join('')}</ul>
        <h2 class="h3">${t('miniapp.pkg_excluded')}</h2><ul class="ticks minus">${splitList(pkg.exc).map((x) => `<li>${ic('minus')}${esc(x)}</li>`).join('')}</ul></section>
      <button class="btn ghost block" data-act="call">${ic('phone')}${t('miniapp.support_call')}</button>
      ${ctx.features.ai ? `<button class="btn ghost block" data-act="go" data-to="ai" data-pkg="${esc(pkg.id)}">${ic('spark')}${t('miniapp.pkg_ask_ai')}</button>` : ''}
      <p class="trust">${ic('shield')}<span>${ctx.t('miniapp.trust_note')}</span></p>`;
  },
  main(ctx) {
    const pkg = findPackage(ctx);
    if (!pkg) return null;
    return ctx.repo.canSubmit
      ? { text: ctx.t('miniapp.pkg_cta'), act: 'go', data: { to: 'inquiry', pkg: pkg.id } }
      : { text: ctx.t('miniapp.contact_manager'), act: 'contact', data: {} };
  },
};

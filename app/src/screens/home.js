import { esc } from '../core/format.js';
import { byDeparture } from '../domain/packages.js';
import { ic } from '../ui/icons.js';
import { packageCard, pendingCard, contactCard, resourceState, categoryIcon } from '../ui/components.js';

function categoryRow(ctx, cat, packages) {
  const count = packages.filter((p) => p.cat === cat).length;
  const desc = { umrah: ctx.t('miniapp.cat_umrah_sub'), tour: ctx.t('miniapp.cat_tour_sub'), individual: ctx.t('miniapp.cat_individual_sub') }[cat];
  const status = cat === 'individual' ? '' : count ? ctx.t('miniapp.home_cat_count', { count }) : ctx.t('miniapp.cat_soon');
  const act = cat === 'individual' ? 'data-act="individual"' : `data-act="go" data-to="catalog" data-cat="${cat}"`;
  return `<button class="card cat-row" ${act}><span class="cat-ic">${ic(categoryIcon(cat))}</span>
    <span class="cat-txt"><b>${ctx.L('category', cat)}</b><small>${desc}${status ? ` · ${status}` : ''}</small></span>${ic('chevR', 'chev')}</button>`;
}

export default {
  id: 'home',
  tab: true,
  fab: true,
  render(ctx) {
    const res = ctx.data.packages();
    const packages = res.status === 'ready' ? res.value : [];
    const upcoming = [...packages].sort(byDeparture).slice(0, 3);
    const name = (ctx.user && ctx.user.firstName) || ctx.t('common.customer_fallback_name');
    let upcomingBody;
    if (res.status !== 'ready') upcomingBody = resourceState(ctx, res);
    else if (!upcoming.length) upcomingBody = pendingCard(ctx);
    else upcomingBody = `<div class="list">${upcoming.map((p) => packageCard(ctx, p)).join('')}</div>`;

    return `<section class="hero-band">
        <div class="hero-top"><span class="brandmark"><img src="${esc(ctx.asset('logo.png'))}" alt=""><span>HIKMAT TRAVEL</span></span></div>
        <h1 class="display">${ctx.t('miniapp.home_greeting', { first_name: name })}</h1>
        <p class="hero-sub">${ctx.t('miniapp.home_subtitle')}</p>
      </section>
      <section class="sec lift" aria-label="${ctx.t('miniapp.categories_title')}">
        ${['umrah', 'tour', 'individual'].map((c) => categoryRow(ctx, c, packages)).join('')}
      </section>
      <section class="sec">
        <div class="sec-head"><h2 class="h2">${ctx.t('miniapp.home_upcoming')}</h2>
          ${upcoming.length ? `<button class="link" data-act="tab" data-to="catalog">${ctx.t('miniapp.home_see_all')}${ic('chevR')}</button>` : ''}</div>
        ${upcomingBody}
      </section>
      ${upcoming.length ? contactCard(ctx) : ''}
      <section class="sec"><h2 class="h2">${ctx.t('miniapp.how_title')}</h2>
        <ol class="steps">${[1, 2, 3, 4].map((i) => `<li><span class="step-n">${i}</span><div><b>${ctx.t('miniapp.how_' + i)}</b><small>${ctx.t('miniapp.how_' + i + '_sub')}</small></div></li>`).join('')}</ol>
      </section>
      <p class="trust">${ic('shield')}<span>${ctx.t('miniapp.trust_note')}</span></p>`;
  },
};

import { MONTHS } from '../core/format.js';
import { byDeparture } from '../domain/packages.js';
import { packageCard, pendingCard, resourceState, art, note } from '../ui/components.js';

export default {
  id: 'catalog',
  tab: true,
  fab: true,
  onEnter(ctx, params) {
    if (params.cat) ctx.state.filter = { cat: params.cat, month: '' };
  },
  render(ctx) {
    const { t, L } = ctx;
    const res = ctx.data.packages();
    const head = `<header class="page-head"><h1 class="display sm">${t('miniapp.tab_catalog')}</h1></header>`;
    if (res.status !== 'ready') return head + resourceState(ctx, res);
    const all = res.value;
    if (!all.length) return head + pendingCard(ctx);

    const f = ctx.state.filter;
    const months = [...new Set(all.map((p) => p.dep.slice(0, 7)))].sort();
    const list = all.filter((p) => (f.cat === 'all' || p.cat === f.cat) && (!f.month || p.dep.startsWith(f.month))).sort(byDeparture);
    const seg = (v) => `<button role="tab" aria-selected="${f.cat === v}" data-act="filter-cat" data-v="${v}">${v === 'all' ? t('miniapp.filter_all') : L('category', v)}</button>`;
    const body = list.length
      ? `<div class="list">${list.map((p) => packageCard(ctx, p)).join('')}</div>`
      : `<div class="empty">${art('search')}<p>${t('miniapp.catalog_empty')}</p>
          <button class="btn ghost block" data-act="filter-reset">${t('miniapp.filter_reset')}</button>
          <button class="btn gold block" data-act="individual">${t('miniapp.individual_cta')}</button></div>`;
    return `${head}<p class="muted">${t('miniapp.catalog_count', { count: list.length })}</p>
      <div class="segmented" role="tablist">${seg('all')}${seg('umrah')}${seg('tour')}</div>
      ${months.length > 1 ? `<div class="chips">${['', ...months].map((m) => `<button class="chip" data-act="filter-month" data-v="${m}" aria-pressed="${f.month === m}">${m ? `${MONTHS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}` : t('miniapp.filter_any_month')}</button>`).join('')}</div>` : ''}
      ${body}
      ${note(ctx, 'narx qoidasi', '«BAA — Dubay» paketida narx muddati oʻtgan — narx oʻrniga «Narx soʻrov boʻyicha» chiqadi. Qoralama paket mijozga koʻrinmaydi.')}`;
  },
  actions: {
    'filter-cat': (ctx, d) => { ctx.state.filter.cat = d.v; ctx.render(); },
    'filter-month': (ctx, d) => { ctx.state.filter.month = d.v; ctx.render(); },
    'filter-reset': (ctx) => { ctx.state.filter = { cat: 'all', month: '' }; ctx.render(); },
  },
};

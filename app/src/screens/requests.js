import { esc, fmtPrice } from '../core/format.js';
import { ic } from '../ui/icons.js';
import { art, resourceState, contactButtons } from '../ui/components.js';

const LEAD_ORDER = ['new', 'contacted', 'qualified', 'consultation', 'offer_sent', 'negotiation', 'converted'];

function leadCard(ctx, lead) {
  const { t, L } = ctx;
  const reached = LEAD_ORDER.indexOf(lead.status);
  const open = ctx.state.open[lead.id];
  const timeline = open ? `<ol class="tl">${LEAD_ORDER.map((s, i) => `<li class="${i <= reached ? 'on' : ''}"><span class="dot"></span><span>${L('lead_status_customer', s)}</span><span class="mono">${i <= reached ? esc((lead.dates || [])[i] || '') : ''}</span></li>`).join('')}</ol>` : '';
  return `<article class="card req"><div class="req-top"><div><b>${esc(lead.title)}</b><span class="mono">${esc(lead.id)}</span></div><span class="pill gold">${L('lead_status_customer', lead.status)}</span></div>
    <div class="mini-steps" aria-hidden="true">${LEAD_ORDER.slice(0, 6).map((_, i) => `<i class="${i <= reached ? 'on' : ''}"></i>`).join('')}</div>
    ${timeline}<button class="btn ghost" data-act="toggle-timeline" data-id="${esc(lead.id)}">${open ? t('miniapp.requests_hide_progress') : t('miniapp.requests_show_progress')}</button></article>`;
}

function bookingCard(ctx, b) {
  const pct = Math.round((b.paid / b.total) * 100);
  return `<article class="card req"><div class="req-top"><div><b>${esc(b.title)}</b><span class="mono">${esc(b.id)}</span></div><span class="pill">${ctx.L('booking_status', b.book)}</span></div>
    <div class="kv"><span>${ctx.t('miniapp.booking_payment')}</span><span class="pill warn">${ctx.L('payment_status', b.pay)}</span></div>
    <div class="paybar"><i style="width:${pct}%"></i></div>
    <div class="kv"><span class="muted">${fmtPrice(b.paid)} / ${fmtPrice(b.total)} ${esc(b.cur)}</span><span class="muted">${pct}%</span></div></article>`;
}

const ticketCard = (ctx, k) => `<article class="card req"><div class="req-top"><div><b>${ctx.L('ticket_category', k.cat)}</b><span class="mono">${esc(k.id)}</span></div>
  <span class="pill ${k.status === 'resolved' ? 'ok' : ''}">${ctx.L('ticket_status', k.status)}</span></div></article>`;

export default {
  id: 'requests',
  tab: true,
  render(ctx) {
    const { t } = ctx;
    const head = `<header class="page-head"><h1 class="display sm">${t('miniapp.requests_title')}</h1></header>`;
    const res = ctx.data.requests();
    if (res.status !== 'ready') return head + resourceState(ctx, res);
    const r = res.value;
    if (!r.leads.length && !r.bookings.length && !r.tickets.length) {
      return `${head}<div class="empty">${art('inbox')}<p>${ctx.repo.canSubmit ? t('miniapp.requests_empty') : t('miniapp.requests_empty_launch')}</p></div>${contactButtons(ctx)}`;
    }
    const tabs = [['leads', t('miniapp.requests_section_leads'), r.leads.length], ['bookings', t('miniapp.requests_section_bookings'), r.bookings.length], ['tickets', t('miniapp.req_tab_tickets'), r.tickets.length]];
    const tab = ctx.state.reqTab;
    const items = { leads: r.leads.map((l) => leadCard(ctx, l)), bookings: r.bookings.map((b) => bookingCard(ctx, b)), tickets: r.tickets.map((k) => ticketCard(ctx, k)) }[tab];
    return `${head}<div class="segmented" role="tablist">${tabs.map(([k, label, n]) => `<button role="tab" aria-selected="${tab === k}" data-act="req-tab" data-v="${k}">${label}${n ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</div>
      <div class="list">${items.length ? items.join('') : `<div class="empty">${art('inbox')}<p>${t('miniapp.requests_empty')}</p></div>`}</div>
      <button class="btn ghost block" data-act="contact">${ic('headset')}${t('miniapp.contact_manager')}</button>`;
  },
  actions: {
    'req-tab': (ctx, d) => { ctx.state.reqTab = d.v; ctx.render(); },
    'toggle-timeline': (ctx, d) => { ctx.state.open[d.id] = !ctx.state.open[d.id]; ctx.render(); },
  },
};

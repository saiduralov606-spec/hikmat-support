// Xodimlar paneli: bosh panel, leadlar, lead kartasi. Faqat features.staff yoqilganda.
// Productionda har bir amalda rol serverda (WF-22) qayta tekshiriladi; bu yerdagi cheklovlar — qulaylik.
import { esc, fmtDate, fmtPrice, initials } from '../core/format.js';
import { isPriceValid } from '../domain/packages.js';
import { ic } from '../ui/icons.js';
import { row, note, denied, prioPill, art, categoryIcon } from '../ui/components.js';

const LEAD_ORDER = ['new', 'contacted', 'qualified', 'consultation', 'offer_sent', 'negotiation', 'converted'];
const isAgent = (ctx) => ctx.state.role === 'sales_agent';
export const isAdmin = (ctx) => ctx.state.role === 'admin';

export const adminScreen = {
  id: 'admin',
  feature: 'staff',
  render(ctx) {
    const { t, staff } = ctx;
    const leads = staff.listLeads().filter((l) => !isAgent(ctx) || l.mine);
    const kpis = [
      ['inbox', t('miniapp.kpi_new'), leads.filter((l) => l.status === 'new').length],
      ['spark', t('miniapp.kpi_hot'), leads.filter((l) => l.prio === 'hot').length],
      ['users', t('miniapp.kpi_in_work'), leads.filter((l) => !['new', 'converted', 'lost'].includes(l.status)).length],
      ['wallet', t('miniapp.kpi_sales'), leads.filter((l) => l.sale && l.sale.verified).length],
    ];
    const attention = [];
    if (!isAgent(ctx)) staff.listLeads().filter((l) => l.status === 'new' && !l.mine)
      .forEach((l) => attention.push(['users', t('miniapp.attn_unassigned'), `${l.id} · ${l.name}`, `data-act="go" data-to="lead" data-id="${esc(l.id)}"`]));
    if (isAdmin(ctx)) staff.listAllPackages().forEach((p) => {
      if (p.status === 'draft') attention.push(['box', t('miniapp.attn_draft'), p.title, `data-act="go" data-to="adminPackage" data-id="${esc(p.id)}"`]);
      else if (p.status === 'active' && !isPriceValid(p, ctx.today)) attention.push(['alert', t('miniapp.attn_price_expired'), p.title, `data-act="go" data-to="adminPackage" data-id="${esc(p.id)}"`]);
    });
    return `<section class="hero-band admin"><div class="hero-top"><span class="brandmark"><img src="${esc(ctx.asset('logo.png'))}" alt=""><span>${t('miniapp.admin_title')}</span></span><span class="pill glass">${esc(ctx.state.role)}</span></div>
        <h1 class="display sm">${t('miniapp.admin_today', { date: fmtDate(ctx.today) })}</h1></section>
      <div class="kpis lift">${kpis.map(([i, l, n]) => `<div class="kpi">${ic(i)}<b>${n}</b><small>${l}</small></div>`).join('')}</div>
      <div class="group">
        ${row('users', t('miniapp.admin_leads'), `<span class="count">${leads.length}</span>`, 'data-act="go" data-to="leads"')}
        ${isAdmin(ctx) ? row('box', t('miniapp.admin_packages'), `<span class="count">${staff.listAllPackages().length}</span>`, 'data-act="go" data-to="adminPackages"') : ''}
      </div>
      ${attention.length ? `<section class="sec"><h2 class="h2">${t('miniapp.admin_attention')}</h2><div class="group">${attention.map(([i, label, value, attrs]) => `<button class="row attn" ${attrs}>${ic(i)}<span class="lbl"><b>${esc(value)}</b><small>${label}</small></span>${ic('chevR', 'chev')}</button>`).join('')}</div></section>` : ''}`;
  },
};

export const leadsScreen = {
  id: 'leads',
  feature: 'staff',
  render(ctx) {
    const { t, L } = ctx;
    const filter = isAgent(ctx) ? 'mine' : ctx.state.staffFilter;
    const rank = { hot: 0, warm: 1, cold: 2 };
    const list = ctx.staff.listLeads().filter((l) => filter === 'all' || l.mine).sort((a, b) => rank[a.prio] - rank[b.prio] || b.score - a.score);
    return `<header class="page-head"><h1 class="display sm">${t('miniapp.staff_leads_title')}</h1></header>
      <div class="segmented" role="tablist"><button role="tab" aria-selected="${filter === 'mine'}" data-act="leads-filter" data-v="mine">${t('miniapp.staff_filter_mine')}</button>
        <button role="tab" aria-selected="${filter === 'all'}" data-act="leads-filter" data-v="all" ${isAgent(ctx) ? 'disabled' : ''}>${t('miniapp.staff_filter_all')}</button></div>
      ${isAgent(ctx) ? note(ctx, 'rol', 'sales_agent faqat oʻziga biriktirilgan leadlarni koʻradi (RBAC).') : ''}
      <div class="list">${list.length ? list.map((l) => `<button class="card lrow" data-act="go" data-to="lead" data-id="${esc(l.id)}">
          <span class="score-ring" style="--v:${Number(l.score)}" role="img" aria-label="${t('miniapp.staff_score', { score: l.score })}"><b>${Number(l.score)}</b></span>
          <span class="lmain"><b>${esc(l.name)}</b><small>${L('category', l.cat)} · ${esc(l.dest)}</small><span class="lpills">${prioPill(ctx, l.prio)}<span class="pill">${L('lead_status', l.status)}</span></span></span>
          ${ic('chevR', 'chev')}</button>`).join('') : `<div class="empty">${art('inbox')}</div>`}</div>`;
  },
  actions: { 'leads-filter': (ctx, d) => { ctx.state.staffFilter = d.v; ctx.render(); } },
};

export const leadScreen = {
  id: 'lead',
  feature: 'staff',
  render(ctx) {
    const { t, L } = ctx;
    const lead = ctx.staff.getLead(ctx.nav.current().id);
    if (!lead || (isAgent(ctx) && !lead.mine)) return denied(ctx);
    const i = LEAD_ORDER.indexOf(lead.status);
    const nextStatus = lead.status === 'lost' || lead.status === 'converted' ? null : LEAD_ORDER[i + 1];
    const value = (x) => (x !== '' && x != null ? esc(x) : `<span class="muted">${t('flow.not_specified')}</span>`);
    let status = `<section class="card section"><div class="kv"><h2 class="h3">${t('miniapp.staff_status')}</h2><span class="pill gold">${L('lead_status', lead.status)}</span></div>
      <div class="mini-steps" aria-hidden="true">${LEAD_ORDER.slice(0, 6).map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`;
    if (nextStatus === 'converted') status += `<button class="btn ghost block" disabled>${L('lead_status', 'converted')}</button>${note(ctx, 'qoida', '«Sotildi» faqat tasdiqlangan toʻlov bilan, WF-14 orqali.')}`;
    else if (nextStatus) status += `<button class="btn gold block" data-act="lead-next">${ic('chevR')}${L('lead_status', nextStatus)}</button>`;
    if (nextStatus) status += `<button class="btn ghost block danger-text" data-act="lead-lost">${L('lead_status', 'lost')}…</button>`;
    status += '</section>';
    let payment = '';
    if (lead.sale) {
      const s = lead.sale;
      const pct = Math.round((s.paid / s.total) * 100);
      const canVerify = !isAgent(ctx);
      payment = `<section class="card section"><div class="kv"><h2 class="h3">${esc(s.id)}</h2><span class="pill ${s.verified ? 'ok' : 'warn'}">${s.verified ? `${L('payment_status', 'partially_paid')} ✓` : L('payment_status', 'pending')}</span></div>
        <div class="paybar"><i style="width:${pct}%"></i></div><div class="kv"><span class="muted">${t('miniapp.staff_paid')}</span><span>${fmtPrice(s.paid)} / ${fmtPrice(s.total)} ${esc(s.cur)}</span></div>
        ${s.verified ? '' : `<button class="btn ${canVerify ? 'gold' : 'ghost'} block" data-act="pay-verify" ${canVerify ? '' : 'aria-disabled="true"'}>${ic('shield')}${t('miniapp.staff_verify_payment')}</button>`}
        ${canVerify ? '' : note(ctx, 'rol', 'sales_agent toʻlovni tasdiqlay olmaydi (D6). Bosilsa — rad etiladi va jurnalga yoziladi.')}</section>`;
    }
    return `<section class="lead-head card"><span class="avatar">${esc(initials(lead.name))}</span><div><b class="h2">${esc(lead.name)}</b><span class="mono">${esc(lead.id)}</span></div>
        <span class="score-ring lg" style="--v:${Number(lead.score)}" role="img" aria-label="${t('miniapp.staff_score', { score: lead.score })}"><b>${Number(lead.score)}</b></span></section>
      <div class="lpills">${prioPill(ctx, lead.prio)}<span class="pill">${lead.mine ? t('miniapp.staff_assigned_me') : esc(lead.owner)}</span></div>
      <div class="btnrow"><button class="btn ghost" data-act="toast" data-msg="tel:">${ic('phone')}${t('miniapp.staff_call')}</button>
        <button class="btn ghost" data-act="toast" data-msg="tg://user">${ic('send')}${t('miniapp.staff_write')}</button></div>
      <div class="group">${row('phone', t('miniapp.staff_field_phone'), value(lead.phone))}${row(categoryIcon(lead.cat), t('miniapp.staff_field_destination'), `${L('category', lead.cat)} · ${esc(lead.dest)}`)}
        ${row('calendar', t('miniapp.staff_field_date'), value(lead.date))}${row('users', t('miniapp.staff_field_travelers'), value(lead.tc))}
        ${row('wallet', t('miniapp.staff_field_budget'), value(lead.budget))}${row('edit', t('miniapp.staff_field_special'), value(lead.special))}
        ${row('route', t('miniapp.staff_field_source'), L('source', lead.src))}</div>
      ${status}${payment}`;
  },
  actions: {
    'lead-next': (ctx) => {
      const lead = ctx.staff.getLead(ctx.nav.current().id);
      const old = lead.status;
      ctx.staff.setLeadStatus(lead.id, LEAD_ORDER[LEAD_ORDER.indexOf(old) + 1]);
      ctx.ui.toast(ctx.plain('staff.status_changed', { lead_id: lead.id, old_status_label: ctx.plain(`labels.lead_status.${old}`), new_status_label: ctx.plain(`labels.lead_status.${lead.status}`) }));
    },
    'lead-lost': (ctx) => {
      const { t, L } = ctx;
      const lead = ctx.staff.getLead(ctx.nav.current().id);
      ctx.ui.sheet(`<p class="h3">${t('staff.lost_reason_prompt', { lead_id: lead.id })}</p>
        <select class="input-lg" id="f-lost"><option value="">—</option>${Object.keys(ctx.texts.labels.lost_reason).map((k) => `<option value="${esc(k)}">${L('lost_reason', k)}</option>`).join('')}</select>
        <p class="err" id="lost-err" hidden>${t('miniapp.staff_lost_reason_required')}</p>
        <div class="btnrow"><button class="btn ghost" data-act="sheet-close">${t('common.btn_cancel')}</button><button class="btn gold" data-act="lead-lost-confirm">${t('staff.btn_confirm')}</button></div>`);
    },
    'lead-lost-confirm': (ctx) => {
      const reason = ctx.ui.value('f-lost');
      if (!reason) { ctx.ui.show('lost-err'); return; }
      const lead = ctx.staff.getLead(ctx.nav.current().id);
      const old = lead.status;
      ctx.staff.setLeadStatus(lead.id, 'lost', reason);
      ctx.ui.closeSheet();
      ctx.ui.toast(ctx.plain('staff.status_changed', { lead_id: lead.id, old_status_label: ctx.plain(`labels.lead_status.${old}`), new_status_label: `${ctx.plain('labels.lead_status.lost')} (${ctx.plain(`labels.lost_reason.${reason}`)})` }));
    },
    'pay-verify': (ctx) => {
      const { t } = ctx;
      if (isAgent(ctx)) { ctx.ui.toast(`${ctx.plain('staff.access_denied')}\nSystem_Logs: access_denied`); return; }
      const s = ctx.staff.getLead(ctx.nav.current().id).sale;
      ctx.ui.sheet(`<div class="body">${t('staff.payment_confirm_prompt', { sale_id: s.id, paid_amount: fmtPrice(s.paid), currency: s.cur, total_amount: fmtPrice(s.total), payment_method_label: ctx.plain(`labels.payment_method.${s.method}`), payment_reference: s.ref })}</div>
        <div class="btnrow"><button class="btn ghost" data-act="sheet-close">${t('common.btn_cancel')}</button><button class="btn gold" data-act="pay-confirm">${t('staff.btn_confirm')}</button></div>`);
    },
    'pay-confirm': (ctx) => {
      const lead = ctx.staff.getLead(ctx.nav.current().id);
      ctx.staff.verifyPayment(lead.id);
      ctx.ui.closeSheet();
      ctx.platform.haptic('success');
      ctx.ui.toast(ctx.plain('staff.payment_confirmed_staff', { sale_id: lead.sale.id, manager_name: 'Siz' }));
    },
  },
};

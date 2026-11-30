// HIKMAT TRAVEL Mini App — umumiy kod (prototip va Telegram demo).
// Dizayn v2. Barcha matnlar bot/texts.uz.json dan (t() orqali). Qobiq HOST obyektini beradi.
const T = __TEXTS__;
const TODAY = '2026-11-30';  // prototip: namuna maʼlumot shu sanaga moslangan. Productionda muddat serverda hisoblanadi.
const SAMPLE_DATA = true;    // prototip/demo: namuna maʼlumot. Productionda — API (WF-22).

// ---------- yordamchilar ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function t(key, vars){
  const s = key.split('.').reduce((o, k) => (o == null ? o : o[k]), T);
  if (typeof s !== 'string') return '[' + key + ']';
  return s.replace(/\{([a-z0-9_]+)\}/g, (m, k) => (vars && vars[k] != null ? esc(vars[k]) : m));
}
const L = (group, v) => t('labels.' + group + '.' + v);
const MONTHS = ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
function fmtD(iso, withYear = true){ const [y,m,d] = iso.split('-').map(Number); return d + '-' + MONTHS[m-1] + (withYear ? ' ' + y : ''); }
function fmtRange(a, b){ return a.slice(0,4) === b.slice(0,4) ? fmtD(a,false) + ' – ' + fmtD(b) : fmtD(a) + ' – ' + fmtD(b); }
const fmtP = n => Number(n).toLocaleString('ru-RU').replace(/ /g, ' ');
const valid = p => !!p.valid && p.valid >= TODAY;
const visible = p => p.status === 'active' && !!p.verified;
const byDep = (a, b) => a.dep.localeCompare(b.dep);
const splitList = s => String(s || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const initials = name => (name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'HT';

// ---------- ikonkalar (24×24, chiziqli) ----------
const I = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid:'<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  inbox:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  plane:'<path d="M21 15.5v-2l-8-5V3.8a1.5 1.5 0 0 0-3 0v4.7l-8 5v2l8-2.5v5l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z"/>',
  bed:'<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="1.8"/>',
  meal:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2.5-3 6h3v12"/>',
  bus:'<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 21v-3M16 21v-3"/>',
  passport:'<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  minus:'<path d="M6 12h12"/>',
  chevR:'<path d="m9 6 6 6-6 6"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/>',
  send:'<path d="M4 12 20 4l-6 16-3-7z"/>',
  spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  shield:'<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
  kaaba:'<path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5z"/><path d="M4 7.5 12 11l8-3.5M12 11v9M4 10.5l8 3.5 8-3.5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  route:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  lang:'<path d="M4 5h9M8.5 3v2M6 5c.8 3.5 3 6 6 7.5M11 5c-.8 3.5-3 6-6.5 7.5"/><path d="m13 21 4-9 4 9M14.5 18h5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  ticket:'<path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4z"/>',
  box:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/>',
  wifiOff:'<path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.7M19 13a10 10 0 0 0-3-2.2M2 9.5a15 15 0 0 1 5-2.9M22 9.5a15 15 0 0 0-9.5-3.4M12 20v.01"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.4-1"/>',
  pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const ic = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[name]}</svg>`;
const CAT = { umrah:{ icon:'kaaba' }, tour:{ icon:'globe' }, individual:{ icon:'route' }, other:{ icon:'route' } };
const TAB_ICON = { home:'home', catalog:'grid', requests:'inbox', profile:'user' };

// ---------- NAMUNA maʼlumotlar (productionda Travel_Packages dan, WF-07 orqali) ----------
const PKGS = [
  { id:'PKG-000005', cat:'umrah', title:'Umra — Fevral, Standart', country:'Saudiya Arabistoni', cities:'Makka, Madina', from:'Toshkent', dep:'2027-02-12', ret:'2027-02-26', days:15,
    hotel:'[mehmonxona nomi] · Haramgacha [masofa]', stars:4, flight:'[aviakompaniya], toʻgʻridan-toʻgʻri', transport:'Aeroport transferi', meals:'Nonushta', visa:'[tasdiqlangan viza maʼlumoti]',
    price:1890, cur:'USD', basis:'per_person', valid:'2026-12-31', seats:4, inc:'Viza, aviabilet, mehmonxona, transfer', exc:'Shaxsiy xarajatlar', status:'active', verified:'MGR-000001', img:null },
  { id:'PKG-000004', cat:'umrah', title:'Umra — Mart, Ekonom', country:'Saudiya Arabistoni', cities:'Makka, Madina', from:'Toshkent', dep:'2027-03-10', ret:'2027-03-24', days:15,
    hotel:'[mehmonxona nomi] · Haramgacha [masofa]', stars:3, flight:'[aviakompaniya], toʻgʻridan-toʻgʻri', transport:'Aeroport transferi', meals:'Nonushta', visa:'[tasdiqlangan viza maʼlumoti]',
    price:1450, cur:'USD', basis:'per_person', valid:'2026-12-31', seats:12, inc:'Viza, aviabilet, mehmonxona, transfer', exc:'Shaxsiy xarajatlar', status:'active', verified:'MGR-000001', img:null },
  { id:'PKG-000006', cat:'umrah', title:'Umra — Aprel, Premium', country:'Saudiya Arabistoni', cities:'Makka, Madina', from:'Toshkent', dep:'2027-04-05', ret:'2027-04-19', days:15,
    hotel:'[mehmonxona nomi] · Haramga yaqin', stars:5, flight:'[aviakompaniya], toʻgʻridan-toʻgʻri', transport:'Shaxsiy transfer', meals:'Nonushta va kechki ovqat', visa:'[tasdiqlangan viza maʼlumoti]',
    price:2650, cur:'USD', basis:'per_person', valid:'2027-01-15', seats:20, inc:'Viza, aviabilet, mehmonxona, transfer, ziyorat', exc:'Shaxsiy xarajatlar', status:'active', verified:'MGR-000001', img:null },
  { id:'PKG-000011', cat:'tour', title:'Turkiya — Istanbul va Kapadokya', country:'Turkiya', cities:'Istanbul, Kapadokya', from:'Toshkent', dep:'2027-01-15', ret:'2027-01-22', days:8,
    hotel:'[mehmonxona nomi]', stars:4, flight:'[aviakompaniya]', transport:'Ekskursiya transporti', meals:'Nonushta', visa:'',
    price:890, cur:'USD', basis:'per_person', valid:'2026-12-20', seats:9, inc:'Aviabilet, mehmonxona, ekskursiyalar', exc:'Muzey chiptalari', status:'active', verified:'MGR-000001', img:null },
  { id:'PKG-000012', cat:'tour', title:'BAA — Dubay, 7 kun', country:'BAA', cities:'Dubay', from:'Toshkent', dep:'2027-03-02', ret:'2027-03-08', days:7,
    hotel:'[mehmonxona nomi]', stars:4, flight:'[aviakompaniya]', transport:'', meals:'Nonushta', visa:'',
    price:760, cur:'USD', basis:'per_person', valid:'2026-11-20', seats:15, inc:'Aviabilet, mehmonxona', exc:'Viza toʻlovi, ekskursiyalar', status:'active', verified:'MGR-000001', img:null },
  { id:'PKG-000013', cat:'umrah', title:'Umra — May, Standart', country:'Saudiya Arabistoni', cities:'Makka, Madina', from:'Toshkent', dep:'2027-05-08', ret:'2027-05-22', days:15,
    hotel:'', stars:'', flight:'', transport:'', meals:'', visa:'',
    price:'', cur:'USD', basis:'per_person', valid:'', seats:'', inc:'', exc:'', status:'draft', verified:'', img:null },
];
const LEAD_ORDER = ['new','contacted','qualified','consultation','offer_sent','negotiation','converted'];

const S = {
  stack:[{ s:'home' }], data:'sample', filter:{ cat:'all', month:'' }, form:null, chat:[], chatPkg:null, typing:false, marketing:true,
  open:{}, role:'admin', staffFilter:'mine', reqTab:'leads', sheet:null, toast:null, tkOpen:false, edit:null,
  myLeads:[{ id:'LEAD-000032', title:'Umra — Mart, Ekonom', status:'offer_sent', dates:['28-noyabr','28-noyabr','29-noyabr','29-noyabr','29-noyabr'] }],
  bookings:[{ id:'SALE-000005', title:'Umra — Fevral, Standart', pay:'partially_paid', book:'pending', paid:2000, total:4350, cur:'USD' }],
  tickets:[{ id:'TICKET-000003', cat:'schedule_change', status:'investigating' }],
  leads:[
    { id:'LEAD-000032', name:'Aziz Karimov', cat:'umrah', dest:'Makka, Madina', date:'mart boshida', tc:3, budget:'1 500 USD', special:'Haramga yaqin mehmonxona', prio:'hot', score:82, status:'offer_sent', mine:true, phone:'+998 90 123 45 67', src:'instagram_ad',
      sale:{ id:'SALE-000005', paid:2000, total:4350, cur:'USD', method:'bank_transfer', ref:'KV-2026-118', verified:false } },
    { id:'LEAD-000035', name:'Dilshod Rahimov', cat:'tour', dest:'Istanbul', date:'yanvar oʻrtasi', tc:2, budget:'', special:'', prio:'warm', score:55, status:'contacted', mine:true, phone:'+998 90 000 00 02', src:'telegram_organic' },
    { id:'LEAD-000029', name:'Jasur Toshmatov', cat:'umrah', dest:'Makka', date:'aprel', tc:6, budget:'', special:'Katta guruh', prio:'warm', score:64, status:'negotiation', mine:false, owner:'Dilnoza R.', phone:'+998 90 000 00 03', src:'telegram_deeplink' },
    { id:'LEAD-000036', name:'Madina Saidova', cat:'individual', dest:'Malayziya', date:'yozda', tc:4, budget:'', special:'', prio:'cold', score:30, status:'new', mine:false, owner:'—', phone:'+998 90 000 00 04', src:'telegram_miniapp' },
  ],
};
const cur = () => S.stack[S.stack.length - 1];
const TABS = ['home','catalog','requests','profile'];
const visiblePkgs = () => S.data === 'pending' ? [] : PKGS.filter(visible);
const myReqs = () => S.data === 'pending' ? { leads:[], bookings:[], tickets:[] } : { leads:S.myLeads, bookings:S.bookings, tickets:S.tickets };
const isAdmin = () => S.role === 'admin';

// ---------- komponentlar ----------
const note = (title, body) => HOST.notes ? `<div class="note"><b>Prototip izohi · ${title}</b><span>${body}</span></div>` : '';
const sampleTag = () => SAMPLE_DATA && S.data === 'sample' ? '<span class="tag-sample">namuna</span>' : '';
function photo(p, cls = ''){
  if (p && p.img) return `<img class="ph-img ${cls}" src="${esc(p.img)}" alt="" loading="lazy">`;
  const c = (p && p.cat) || 'umrah';
  return `<div class="ph ph-${c} ${cls}">${ic(CAT[c].icon, 'ph-ic')}<span class="ph-label">${ic('image')}${t('miniapp.photo_pending')}</span></div>`;
}
const art = name => `<div class="art" aria-hidden="true"><span>${ic(name)}</span></div>`;
const stars = n => n ? `<span class="stars" aria-label="${n}">${'★'.repeat(n)}</span>` : '—';
function priceInline(p){
  return valid(p) ? `<span class="price"><b>${t('miniapp.card_from',{price:fmtP(p.price),currency:p.cur})}</b><small>${L('price_basis',p.basis)}</small></span>`
                  : `<span class="price pending"><b>${t('miniapp.card_price_pending')}</b></span>`;
}
const seatsPill = p => p.seats !== '' && p.seats <= 5 ? `<span class="pill warn">${t('miniapp.card_seats_low',{seats_available:p.seats})}</span>`
                                                       : `<span class="pill ok">${t('miniapp.pkg_seats_ok',{seats_available:p.seats})}</span>`;
function pkgCard(p, wide = false){
  return `<button class="card pcard${wide ? ' wide' : ''}" data-act="go" data-to="pkg" data-id="${p.id}">
    <div class="pmedia">${photo(p)}<span class="pill glass">${ic(CAT[p.cat].icon)}${L('category',p.cat)}</span>
      ${p.seats <= 5 ? `<span class="pill warn corner">${t('miniapp.card_seats_low',{seats_available:p.seats})}</span>` : ''}${sampleTag()}</div>
    <div class="pbody"><span class="ptitle">${esc(p.title)}</span>
      <span class="pmeta">${ic('calendar')}${fmtRange(p.dep,p.ret)}</span>
      <span class="pmeta">${ic('clock')}${t('miniapp.card_days',{duration_days:p.days})}<i class="sep"></i>${ic('plane')}${t('miniapp.pkg_departure',{departure_city:p.from})}</span>
      <span class="prow">${priceInline(p)}<span class="go">${ic('chevR')}</span></span></div></button>`;
}
function pendingCard(){
  return `<div class="pending card">${art('kaaba')}<b class="h3">${t('miniapp.pending_title')}</b><p class="muted">${t('miniapp.pending_text')}</p>
    <button class="btn gold" data-act="go" data-to="support">${ic('headset')}${t('miniapp.contact_manager')}</button></div>`;
}
const prioPill = p => `<span class="pill prio-${p}"><i class="dot"></i>${L('priority',p)}</span>`;
const denied = () => `<div class="state">${art('lock')}<p>${t('staff.access_denied')}</p></div>`;
const row = (icon, label, val, act = '') => `<${act ? 'button' : 'div'} class="row" ${act}>${ic(icon)}<span class="lbl">${label}</span>${val != null ? `<span class="val">${val}</span>` : ''}${act ? ic('chevR','chev') : ''}</${act ? 'button' : 'div'}>`;

// ---------- ekranlar: mijoz ----------
const SCREENS = {
  home(){
    const list = visiblePkgs(), up = [...list].sort(byDep).slice(0, 4);
    const name = HOST.firstName || t('common.customer_fallback_name');
    const count = c => list.filter(p => p.cat === c).length;
    const tile = (c, to) => {
      const sub = c === 'individual' ? t('miniapp.cat_individual_sub') : count(c) ? t('miniapp.home_cat_count',{count:count(c)}) : t('miniapp.cat_soon');
      return `<button class="cat" data-act="go" data-to="${to}" data-cat="${c}"><span class="cat-ic">${ic(CAT[c].icon)}</span><b>${L('category',c)}</b><small>${sub}</small></button>`;
    };
    return `<section class="hero-band">
        <div class="hero-top"><span class="brandmark"><img src="logo.png" alt=""><span>HIKMAT TRAVEL</span></span>
          <button class="avatar" data-act="tab" data-to="profile" aria-label="${t('miniapp.tab_profile')}">${esc(initials(HOST.fullName))}</button></div>
        <h1 class="display">${t('miniapp.home_greeting',{first_name:name})}</h1>
        <p class="hero-sub">${t('miniapp.home_subtitle')}</p>
        <button class="searchbar" data-act="tab" data-to="catalog">${ic('search')}<span>${t('miniapp.search_placeholder')}</span></button>
      </section>
      <div class="cats">${tile('umrah','catalog')}${tile('tour','catalog')}${tile('individual','form')}</div>
      <section class="sec"><div class="sec-head"><h2 class="h2">${t('miniapp.home_upcoming')}</h2>${up.length ? `<button class="link" data-act="tab" data-to="catalog">${t('miniapp.home_see_all')}</button>` : ''}</div>
        ${up.length ? `<div class="carousel">${up.map(p => pkgCard(p, true)).join('')}</div>` : pendingCard()}</section>
      <section class="sec"><h2 class="h2">${t('miniapp.how_title')}</h2>
        <ol class="steps">${[1,2,3,4].map(i => `<li><span class="step-n">${i}</span><div><b>${t('miniapp.how_' + i)}</b><small>${t('miniapp.how_' + i + '_sub')}</small></div></li>`).join('')}</ol></section>
      <section class="help-card"><div><b class="h3">${t('miniapp.help_title')}</b><small>${t('miniapp.help_sub')}</small></div>
        <div class="help-actions"><button class="btn gold sm" data-act="go" data-to="ai">${ic('spark')}${t('miniapp.ai_title')}</button>
        <button class="btn night-ghost sm" data-act="go" data-to="support">${ic('headset')}${t('miniapp.contact_manager_short')}</button></div></section>
      <p class="trust">${ic('shield')}<span>${t('miniapp.trust_note')}</span></p>`;
  },

  catalog(){
    const f = S.filter, all = visiblePkgs();
    const months = [...new Set(all.map(p => p.dep.slice(0, 7)))].sort();
    const list = all.filter(p => (f.cat === 'all' || p.cat === f.cat) && (!f.month || p.dep.startsWith(f.month))).sort(byDep);
    const seg = v => `<button role="tab" aria-selected="${f.cat === v}" data-act="cat" data-v="${v}">${v === 'all' ? t('miniapp.filter_all') : L('category', v)}</button>`;
    let body;
    if (!all.length) body = pendingCard();
    else if (!list.length) body = `<div class="empty">${art('search')}<p>${t('miniapp.catalog_empty')}</p>
        <button class="btn ghost" data-act="reset">${t('miniapp.filter_reset')}</button>
        <button class="btn gold" data-act="go" data-to="form" data-cat="individual">${t('miniapp.individual_cta')}</button></div>`;
    else body = `<div class="list">${list.map(p => pkgCard(p)).join('')}</div>`;
    return `<header class="page-head"><h1 class="display sm">${t('miniapp.tab_catalog')}</h1><span class="muted small">${t('miniapp.catalog_count',{count:list.length})}</span></header>
      <div class="segmented" role="tablist">${seg('all')}${seg('umrah')}${seg('tour')}</div>
      ${months.length ? `<div class="chips scroll-x"><button class="chip" data-act="month" data-v="" aria-pressed="${!f.month}">${t('miniapp.filter_any_month')}</button>
        ${months.map(m => `<button class="chip" data-act="month" data-v="${m}" aria-pressed="${f.month === m}">${MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}</button>`).join('')}</div>` : ''}
      ${body}
      ${all.length ? note('narx qoidasi','«BAA — Dubay» paketida narx muddati (price_valid_until) oʻtgan — shuning uchun narx oʻrniga «Narx soʻrov boʻyicha» chiqadi. «Umra — May» qoralama — mijozga koʻrinmaydi.') : ''}`;
  },

  pkg(){
    const p = PKGS.find(x => x.id === cur().id);
    const facts = [['calendar', t('miniapp.pkg_dates'), fmtRange(p.dep, p.ret)], ['clock', t('miniapp.pkg_duration'), t('miniapp.card_days',{duration_days:p.days})],
                   ['plane', t('miniapp.pkg_departure_label'), esc(p.from)], ['bed', t('miniapp.pkg_hotel'), stars(p.stars)]];
    const services = [['bed', t('miniapp.pkg_hotel'), p.hotel], ['plane', t('miniapp.pkg_flight'), p.flight], ['bus', t('miniapp.pkg_transport'), p.transport],
                      ['meal', t('miniapp.pkg_meals'), p.meals], ['passport', t('miniapp.pkg_visa'), p.visa]].filter(r => r[2]);
    const price = valid(p)
      ? `<section class="price-card"><div class="pc-main"><small>${t('miniapp.price_label')}</small><b class="price-big">${fmtP(p.price)}<span>${p.cur}</span></b><small>${L('price_basis',p.basis)}</small></div>
          <div class="pc-side">${seatsPill(p)}<small>${t('miniapp.pkg_price_valid',{price_valid_until:fmtD(p.valid)})}</small></div></section>`
      : `<section class="price-card"><div class="pc-main"><small>${t('miniapp.price_label')}</small><b class="price-pend">${t('miniapp.card_price_pending')}</b><small>${t('ai.price_by_manager')}</small></div>
          <div class="pc-side">${seatsPill(p)}</div></section>`;
    return `<div class="pkg-hero">${photo(p, 'tall')}${sampleTag()}
        <div class="pkg-hero-text"><span class="pill glass">${ic(CAT[p.cat].icon)}${L('category',p.cat)}</span>
          <h1 class="display">${esc(p.title)}</h1><span class="hero-sub">${ic('pin')}${esc(p.country)}${p.cities ? ' · ' + esc(p.cities) : ''}</span></div></div>
      <div class="facts-grid">${facts.map(([i, l, v]) => `<div class="fact">${ic(i)}<small>${l}</small><b>${v}</b></div>`).join('')}</div>
      ${price}
      <section class="card section"><h2 class="h3">${t('miniapp.pkg_section_services')}</h2>
        <dl class="svc">${services.map(([i, l, v]) => `<div class="svc-row"><span class="svc-ic">${ic(i)}</span><div><dt>${l}</dt><dd>${esc(v)}</dd></div></div>`).join('')}</dl></section>
      <section class="card section"><h2 class="h3">${t('miniapp.pkg_included')}</h2><ul class="ticks">${splitList(p.inc).map(x => `<li>${ic('check')}${esc(x)}</li>`).join('')}</ul>
        <h2 class="h3">${t('miniapp.pkg_excluded')}</h2><ul class="ticks minus">${splitList(p.exc).map(x => `<li>${ic('minus')}${esc(x)}</li>`).join('')}</ul></section>
      <button class="btn ghost block" data-act="go" data-to="ai" data-pkg="${p.id}">${ic('spark')}${t('miniapp.pkg_ask_ai')}</button>
      <p class="trust">${ic('shield')}<span>${t('miniapp.trust_note')}</span></p>`;
  },

  form(){
    const F = S.form;
    if (F.done) return `<div class="success"><svg class="check-anim" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="m20 33 8 8 16-17"/></svg>
        <h1 class="display sm">${t('miniapp.form_success_title')}</h1><p class="muted">${t('miniapp.form_success_text',{lead_id:F.leadId})}</p></div>
      <section class="card section"><h2 class="h3">${t('miniapp.success_next_title')}</h2>
        <ol class="steps compact">${[1,2,3].map(i => `<li><span class="step-n">${i}</span><div><b>${t('miniapp.success_step_' + i)}</b></div></li>`).join('')}</ol></section>
      ${note('chatga keladigan xabar', t('flow.lead_saved'))}
      <button class="btn ghost block" data-act="to-chat">${t('miniapp.form_back_to_chat')}</button>`;
    const step = F.steps[F.i], total = F.steps.length, c = F.cat || 'individual';
    const head = `<div class="form-head">
        <div class="mini-pkg">${F.pkg ? photo(F.pkg, 'thumb') : `<span class="cat-ic">${ic(CAT[c].icon)}</span>`}
          <div><b>${F.pkg ? esc(F.pkg.title) : L('category', c)}</b><small>${F.pkg ? fmtRange(F.pkg.dep, F.pkg.ret) : t('miniapp.form_title')}</small></div></div>
        <div class="seg-progress" role="progressbar" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${F.i + 1}">${F.steps.map((_, i) => `<i class="${i <= F.i ? 'on' : ''}"></i>`).join('')}</div>
        <span class="small muted">${t('miniapp.form_step',{step:F.i + 1, total})}</span></div>`;
    const err = F.error ? `<p class="err" role="alert">${ic('alert')}${F.error}</p>` : '';
    const skip = `<button class="btn ghost block" data-act="skip">${t('common.btn_skip')}</button>`;
    let body = '';
    if (step === 'consent') body = `<h2 class="q">${t('miniapp.form_consent_q')}</h2>
        <label class="check card"><input type="checkbox" id="f-consent" ${F.consent ? 'checked' : ''}><span>${t('miniapp.form_consent')}</span></label>
        <button class="link" data-act="toast" data-msg="Phase 6: maxfiylik siyosati FAQs (policy) dan">${ic('lock')}${t('miniapp.profile_privacy')}</button>`;
    if (step === 'name') body = `<label class="q" for="f-name">${t('miniapp.form_name_label')}</label><input class="input-lg" id="f-name" autocomplete="name" value="${esc(F.name)}">`;
    if (step === 'phone') body = `<label class="q" for="f-phone">${t('miniapp.form_phone_label')}</label>
        <button class="btn gold block" data-act="share-phone">${ic('phone')}${t('miniapp.form_phone_share')}</button>
        <div class="or"><span>${t('miniapp.or')}</span></div>
        <input class="input-lg" id="f-phone" inputmode="tel" placeholder="+998 XX XXX XX XX" value="${esc(F.phone)}">
        ${F.verified ? `<span class="okline">${ic('check')}${t('miniapp.form_phone_verified')}</span>` : ''}`;
    if (step === 'travelers') body = `<span class="q" id="tc-l">${t('miniapp.form_travelers_label')}</span>
        <div class="stepper" role="group" aria-labelledby="tc-l"><button data-act="tc" data-d="-1" aria-label="${t('miniapp.stepper_minus')}">${ic('minus')}</button>
          <output>${F.travelers}</output><button data-act="tc" data-d="1" aria-label="${t('miniapp.stepper_plus')}">${ic('plus')}</button></div>${skip}`;
    if (step === 'destination') body = `<label class="q" for="f-dest">${t('flow.ask_destination')}</label><input class="input-lg" id="f-dest" value="${esc(F.dest)}">${skip}`;
    if (step === 'date') body = `<label class="q" for="f-date">${t('miniapp.form_date_label')}</label><input class="input-lg" id="f-date" placeholder="${t('miniapp.form_date_placeholder')}" value="${esc(F.date)}">${skip}`;
    if (step === 'budget') body = `<label class="q" for="f-budget">${t('miniapp.form_budget_label')}</label>
        <div class="budget"><input class="input-lg" id="f-budget" inputmode="decimal" value="${esc(F.budget)}">
          <select class="input-lg" id="f-cur" aria-label="${t('miniapp.currency_label')}"><option ${F.cur === 'USD' ? 'selected' : ''}>USD</option><option ${F.cur === 'UZS' ? 'selected' : ''}>UZS</option></select></div>${skip}`;
    if (step === 'special') body = `<label class="q" for="f-special">${t('miniapp.form_special_label')}</label><textarea class="input-lg" id="f-special" maxlength="500">${esc(F.special)}</textarea>${skip}`;
    if (step === 'review') {
      const ns = t('flow.not_specified');
      const rows = [['name', t('miniapp.form_name_label'), F.name], ['phone', t('miniapp.form_phone_label'), F.phone], ['travelers', t('miniapp.form_travelers_label'), F.travelSkipped ? '' : F.travelers],
        ...(F.pkg ? [[null, t('miniapp.review_package'), F.pkg.title]] : [['destination', t('miniapp.review_destination'), F.dest], ['date', t('miniapp.form_date_label'), F.date]]),
        ['budget', t('miniapp.form_budget_label'), F.budget ? F.budget + ' ' + F.cur : ''], ['special', t('miniapp.form_special_label'), F.special]];
      body = `<h2 class="q">${t('miniapp.form_review')}</h2><dl class="card review">${rows.map(([st, l, v]) => `<div class="rv"><dt>${l}</dt><dd>${v !== '' && v != null ? esc(v) : `<span class="muted">${ns}</span>`}</dd>
          ${st ? `<button class="rv-edit" data-act="fedit" data-v="${st}" aria-label="${t('miniapp.edit')}">${ic('edit')}</button>` : '<span></span>'}</div>`).join('')}</dl>`;
    }
    return head + `<div class="form-body">${body}${err}</div>`;
  },

  ai(){
    const intro = S.chatPkg ? `<div class="bubble bot">${t('miniapp.ai_pkg_context',{title:S.chatPkg.title})}</div>` : '';
    const msgs = S.chat.map(m => {
      if (m.from === 'me') return `<div class="bubble me">${esc(m.text)}</div>`;
      let h = `<div class="bubble bot">${esc(m.text)}${m.sample ? '<span class="tagline">namunaviy AI javobi</span>' : ''}</div>`;
      if (m.pkgs) h += `<div class="carousel in-chat">${m.pkgs.map(id => pkgCard(PKGS.find(p => p.id === id), true)).join('')}</div>`;
      if (m.ask) h += `<div class="chips"><button class="chip" data-act="ai-yes">${t('common.btn_yes')}</button><button class="chip" data-act="ai-no">${t('common.btn_no')}</button></div>`;
      return h;
    }).join('');
    return `<div class="ai-head"><span class="ai-avatar">${ic('spark')}</span><div><b>${t('miniapp.ai_title')}</b><small>${t('miniapp.ai_status')}</small></div>
        <button class="btn ghost sm" data-act="ai-mgr">${ic('headset')}${t('miniapp.contact_manager_short')}</button></div>
      <p class="disclaimer">${ic('shield')}<span>${t('ai.disclaimer')}</span></p>
      <div class="chat" id="chat">${intro}${msgs}${S.typing ? `<span class="typing"><i></i><i></i><i></i><span class="sr">${t('miniapp.ai_typing')}</span></span>` : ''}</div>
      ${S.chat.length < 2 ? `<div class="chips">${[1,2,3].map(i => `<button class="chip" data-act="suggest" data-i="${i}">${t('miniapp.ai_suggest_' + i)}</button>`).join('')}</div>` : ''}`;
  },

  requests(){
    const R = myReqs(), total = R.leads.length + R.bookings.length + R.tickets.length;
    const head = `<header class="page-head"><h1 class="display sm">${t('miniapp.requests_title')}</h1></header>`;
    if (!total) return head + `<div class="empty">${art('inbox')}<p>${t('miniapp.requests_empty')}</p><button class="btn gold" data-act="tab" data-to="catalog">${t('miniapp.requests_browse')}</button></div>`;
    const tabs = [['leads', t('miniapp.requests_section_leads'), R.leads.length], ['bookings', t('miniapp.requests_section_bookings'), R.bookings.length], ['tickets', t('miniapp.req_tab_tickets'), R.tickets.length]];
    const lead = l => {
      const reached = LEAD_ORDER.indexOf(l.status);
      const tl = S.open[l.id] ? `<ol class="tl">${LEAD_ORDER.map((s, i) => `<li class="${i <= reached ? 'on' : ''}"><span class="dot"></span><span>${L('lead_status_customer', s)}</span><span class="mono">${i <= reached ? (l.dates[i] || '') : ''}</span></li>`).join('')}</ol>` : '';
      return `<article class="card req"><div class="req-top"><div><b>${esc(l.title)}</b><span class="mono">${l.id}</span></div><span class="pill gold">${L('lead_status_customer', l.status)}</span></div>
        <div class="mini-steps" aria-hidden="true">${LEAD_ORDER.slice(0, 6).map((_, i) => `<i class="${i <= reached ? 'on' : ''}"></i>`).join('')}</div>
        ${tl}<button class="link" data-act="tl" data-id="${l.id}">${S.open[l.id] ? t('miniapp.requests_hide_progress') : t('miniapp.requests_show_progress')}</button></article>`;
    };
    const book = b => `<article class="card req"><div class="req-top"><div><b>${esc(b.title)}</b><span class="mono">${b.id}</span></div><span class="pill">${L('booking_status', b.book)}</span></div>
        <div class="kv"><span class="muted">${t('miniapp.booking_payment')}</span><span class="pill warn">${L('payment_status', b.pay)}</span></div>
        <div class="paybar"><i style="width:${Math.round(b.paid / b.total * 100)}%"></i></div>
        <div class="kv small"><span class="muted">${fmtP(b.paid)} / ${fmtP(b.total)} ${b.cur}</span><span class="muted">${Math.round(b.paid / b.total * 100)}%</span></div></article>`;
    const tk = k => `<article class="card req"><div class="req-top"><div><b>${L('ticket_category', k.cat)}</b><span class="mono">${k.id}</span></div><span class="pill ${k.status === 'resolved' ? 'ok' : ''}">${L('ticket_status', k.status)}</span></div></article>`;
    const list = { leads:R.leads.map(lead), bookings:R.bookings.map(book), tickets:R.tickets.map(tk) }[S.reqTab];
    return head + `<div class="segmented" role="tablist">${tabs.map(([k, l, n]) => `<button role="tab" aria-selected="${S.reqTab === k}" data-act="reqtab" data-v="${k}">${l}${n ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</div>
      <div class="list">${list.length ? list.join('') : `<div class="empty">${art('inbox')}<p>${t('miniapp.requests_empty')}</p></div>`}</div>`;
  },

  profile(){
    const name = HOST.fullName || 'Aziz Karimov';
    return `<section class="profile-card"><span class="avatar lg">${esc(initials(name))}</span>
        <div><b class="h2">${esc(name)}</b><small>${ic('shield')}${t('miniapp.profile_via_telegram')}</small></div></section>
      <div class="group">${row('phone', t('miniapp.about_phone'), '+998 •• ••• •• 67')}${row('lang', t('miniapp.profile_language'), t('miniapp.profile_language_uz'))}
        <label class="row" for="f-mkt">${ic('bell')}<span class="lbl">${t('miniapp.profile_marketing')}</span><input type="checkbox" role="switch" class="switch" id="f-mkt" ${S.marketing ? 'checked' : ''}></label></div>
      <div class="group">${row('info', t('miniapp.about_title'), null, 'data-act="go" data-to="about"')}${row('lock', t('miniapp.profile_privacy'), null, 'data-act="go" data-to="about"')}
        ${row('headset', t('miniapp.support_title'), null, 'data-act="go" data-to="support"')}</div>
      ${HOST.staff ? `<div class="group">${row('grid', t('miniapp.admin_title'), `<span class="pill gold">${t('miniapp.staff_badge')}</span>`, 'data-act="go" data-to="admin"')}</div>` : ''}
      <div class="group"><button class="row danger" data-act="del">${ic('trash')}<span class="lbl">${t('miniapp.profile_delete_request')}</span></button></div>
      <p class="version">HIKMAT TRAVEL · v0.3</p>`;
  },

  about(){
    const faqs = ['Umra uchun qanday hujjatlar kerak?','Toʻlovni qanday amalga oshiraman?','Bronni bekor qilsam, pul qaytariladimi?','Viza qancha vaqtda tayyor boʻladi?','Narxga nimalar kiradi?'];
    const pend = `<span class="pill">${t('miniapp.value_pending')}</span>`;
    return `<section class="hero-band center"><img class="logo-xl" src="logo.png" alt="HIKMAT TRAVEL"><h1 class="display sm">HIKMAT TRAVEL</h1><p class="hero-sub">${t('miniapp.about_services')}</p></section>
      <div class="group">${row('pin', t('miniapp.about_address'), pend)}${row('phone', t('miniapp.about_phone'), pend)}${row('clock', t('miniapp.about_hours'), pend)}
        ${row('send', 'Telegram', pend)}${row('image', 'Instagram', pend)}</div>
      ${note('maʼlumot manbai','Kontaktlar Phase 6 da tasdiqlanib, FAQs varagʻidan (company_info, contact) olinadi. Bot matnlariga qoʻlda yozilmaydi.')}
      <section class="sec"><h2 class="h2">${t('miniapp.faq_title')}</h2>
        <label class="searchbar light">${ic('search')}<input id="f-faq" type="search" placeholder="${t('miniapp.faq_search')}" aria-label="${t('miniapp.faq_search')}"></label>
        <div class="list" id="faqlist">${faqs.map(q => `<details class="faq card" data-q="${esc(q.toLowerCase())}"><summary>${esc(q)}${ic('plus')}</summary><p>${t('miniapp.faq_pending')}</p></details>`).join('')}</div></section>`;
  },

  support(){
    const form = S.tkOpen ? `<section class="card section"><h2 class="h3">${t('miniapp.support_new')}</h2>
        <label class="lbl-sm" for="f-tkcat">${t('miniapp.support_category_label')}</label>
        <select class="input-lg" id="f-tkcat">${Object.keys(T.labels.ticket_category).map(k => `<option value="${k}">${L('ticket_category', k)}</option>`).join('')}</select>
        <label class="lbl-sm" for="f-tkdesc">${t('miniapp.support_description_label')}</label><textarea class="input-lg" id="f-tkdesc"></textarea>
        <button class="btn gold block" data-act="tk-send">${t('miniapp.form_submit')}</button></section>`
      : `<button class="btn ghost block" data-act="tk-new">${ic('plus')}${t('miniapp.support_new')}</button>`;
    const tickets = myReqs().tickets;
    return `<header class="page-head"><h1 class="display sm">${t('miniapp.support_title')}</h1><span class="muted small">${t('miniapp.support_sub')}</span></header>
      <div class="contact-grid">
        <button class="contact" data-act="contact">${ic('headset')}<b>${t('miniapp.support_write')}</b><small>${t('miniapp.support_write_sub')}</small></button>
        <button class="contact" data-act="toast" data-msg="${esc(t('miniapp.value_pending'))}">${ic('phone')}<b>${t('miniapp.support_call')}</b><small>${t('miniapp.value_pending')}</small></button>
        <button class="contact" data-act="go" data-to="ai">${ic('spark')}<b>${t('miniapp.ai_title')}</b><small>${t('miniapp.support_ai_sub')}</small></button>
      </div>
      ${form}
      ${tickets.length ? `<section class="sec"><h2 class="h2">${t('miniapp.requests_section_tickets')}</h2><div class="list">${tickets.map(k => `<article class="card req"><div class="req-top"><div><b>${L('ticket_category', k.cat)}</b><span class="mono">${k.id}</span></div><span class="pill">${L('ticket_status', k.status)}</span></div></article>`).join('')}</div></section>` : ''}`;
  },

  // ---------- ekranlar: boshqaruv paneli (xodimlar) ----------
  admin(){
    const mine = S.role === 'sales_agent', leads = S.leads.filter(l => !mine || l.mine);
    const kpi = [['inbox', t('miniapp.kpi_new'), leads.filter(l => l.status === 'new').length], ['spark', t('miniapp.kpi_hot'), leads.filter(l => l.prio === 'hot').length],
                 ['users', t('miniapp.kpi_in_work'), leads.filter(l => !['new','converted','lost'].includes(l.status)).length], ['wallet', t('miniapp.kpi_sales'), leads.filter(l => l.sale && l.sale.verified).length]];
    const attn = [];
    S.leads.filter(l => l.status === 'new' && !l.mine && !mine).forEach(l => attn.push(['users', t('miniapp.attn_unassigned'), l.id + ' · ' + l.name, `data-act="go" data-to="lead" data-id="${l.id}"`]));
    if (isAdmin()) PKGS.forEach(p => {
      if (p.status === 'draft') attn.push(['box', t('miniapp.attn_draft'), p.title, `data-act="go" data-to="adminPkg" data-id="${p.id}"`]);
      else if (p.status === 'active' && !valid(p)) attn.push(['alert', t('miniapp.attn_price_expired'), p.title, `data-act="go" data-to="adminPkg" data-id="${p.id}"`]);
    });
    return `<section class="hero-band admin"><div class="hero-top"><span class="brandmark"><img src="logo.png" alt=""><span>${t('miniapp.admin_title')}</span></span><span class="pill glass">${S.role}</span></div>
        <h1 class="display sm">${t('miniapp.admin_today',{date:fmtD(TODAY)})}</h1></section>
      <div class="kpis">${kpi.map(([i, l, n]) => `<div class="kpi">${ic(i)}<b>${n}</b><small>${l}</small></div>`).join('')}</div>
      <div class="group">${row('users', t('miniapp.admin_leads'), `<span class="count">${leads.length}</span>`, 'data-act="go" data-to="staff"')}
        ${isAdmin() ? row('box', t('miniapp.admin_packages'), `<span class="count">${PKGS.length}</span>`, 'data-act="go" data-to="adminPkgs"') : ''}
        ${row('ticket', t('miniapp.admin_tickets'), `<span class="count">${S.tickets.length}</span>`, 'data-act="toast" data-msg="Phase 13"')}</div>
      ${attn.length ? `<section class="sec"><h2 class="h2">${t('miniapp.admin_attention')}</h2><div class="group">${attn.map(([i, l, v, a]) => `<button class="row attn" ${a}>${ic(i)}<span class="lbl"><b>${esc(v)}</b><small>${l}</small></span>${ic('chevR','chev')}</button>`).join('')}</div></section>` : ''}`;
  },

  staff(){
    const agent = S.role === 'sales_agent', filt = agent ? 'mine' : S.staffFilter, rank = { hot:0, warm:1, cold:2 };
    const list = S.leads.filter(l => filt === 'all' || l.mine).sort((a, b) => rank[a.prio] - rank[b.prio] || b.score - a.score);
    return `<header class="page-head"><h1 class="display sm">${t('miniapp.staff_leads_title')}</h1></header>
      <div class="segmented" role="tablist"><button role="tab" aria-selected="${filt === 'mine'}" data-act="sf" data-v="mine">${t('miniapp.staff_filter_mine')}</button>
        <button role="tab" aria-selected="${filt === 'all'}" data-act="sf" data-v="all" ${agent ? 'disabled' : ''}>${t('miniapp.staff_filter_all')}</button></div>
      ${agent ? note('rol','sales_agent faqat oʻziga biriktirilgan leadlarni koʻradi (RBAC).') : ''}
      <div class="list">${list.map(l => `<button class="card lrow" data-act="go" data-to="lead" data-id="${l.id}">
          <span class="score-ring" style="--v:${l.score}"><b>${l.score}</b></span>
          <span class="lmain"><b>${esc(l.name)}</b><small>${L('category', l.cat)} · ${esc(l.dest)}</small><span class="lpills">${prioPill(l.prio)}<span class="pill">${L('lead_status', l.status)}</span></span></span>
          ${ic('chevR','chev')}</button>`).join('')}</div>`;
  },

  lead(){
    const l = S.leads.find(x => x.id === cur().id);
    if (S.role === 'sales_agent' && !l.mine) return denied();
    const i = LEAD_ORDER.indexOf(l.status), next = (l.status === 'lost' || l.status === 'converted') ? null : LEAD_ORDER[i + 1];
    const ns = `<span class="muted">${t('flow.not_specified')}</span>`, v = x => x !== '' && x != null ? esc(x) : ns;
    let status = `<section class="card section"><div class="kv"><h2 class="h3">${t('miniapp.staff_status')}</h2><span class="pill gold">${L('lead_status', l.status)}</span></div>
      <div class="mini-steps" aria-hidden="true">${LEAD_ORDER.slice(0, 6).map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`;
    if (next === 'converted') status += `<button class="btn ghost block" disabled>${L('lead_status','converted')}</button>` + note('qoida','«Sotildi» faqat tasdiqlangan toʻlov bilan, WF-14 orqali.');
    else if (next) status += `<button class="btn gold block" data-act="st-next">${ic('chevR')}${L('lead_status', next)}</button>`;
    if (next) status += `<button class="btn ghost block danger-text" data-act="st-lost">${L('lead_status','lost')}…</button>`;
    status += '</section>';
    let pay = '';
    if (l.sale) {
      const s = l.sale, canPay = S.role !== 'sales_agent', pct = Math.round(s.paid / s.total * 100);
      pay = `<section class="card section"><div class="kv"><h2 class="h3">${s.id}</h2><span class="pill ${s.verified ? 'ok' : 'warn'}">${s.verified ? L('payment_status','partially_paid') + ' ✓' : L('payment_status','pending')}</span></div>
        <div class="paybar"><i style="width:${pct}%"></i></div><div class="kv small"><span class="muted">${t('miniapp.staff_paid')}</span><span>${fmtP(s.paid)} / ${fmtP(s.total)} ${s.cur}</span></div>
        ${s.verified ? '' : `<button class="btn ${canPay ? 'gold' : 'ghost'} block" data-act="pay" ${canPay ? '' : 'aria-disabled="true"'}>${ic('shield')}${t('miniapp.staff_verify_payment')}</button>`}
        ${canPay ? '' : note('rol','sales_agent toʻlovni tasdiqlay olmaydi (D6). Bosilsa — rad etiladi va jurnalga yoziladi.')}</section>`;
    }
    return `<section class="lead-head card"><span class="avatar">${esc(initials(l.name))}</span><div><b class="h2">${esc(l.name)}</b><small class="mono">${l.id}</small></div>
        <span class="score-ring lg" style="--v:${l.score}" role="img" aria-label="${t('miniapp.staff_score',{score:l.score})}"><b>${l.score}</b></span></section>
      <div class="lpills">${prioPill(l.prio)}<span class="pill">${l.mine ? t('miniapp.staff_assigned_me') : esc(l.owner)}</span></div>
      <div class="btnrow"><button class="btn ghost" data-act="toast" data-msg="tel: havolasi ochiladi">${ic('phone')}${t('miniapp.staff_call')}</button>
        <button class="btn ghost" data-act="toast" data-msg="tg://user?id=… havolasi ochiladi">${ic('send')}${t('miniapp.staff_write')}</button></div>
      <div class="group">${row('phone', t('miniapp.staff_field_phone'), v(l.phone))}${row(CAT[l.cat].icon, t('miniapp.staff_field_destination'), L('category', l.cat) + ' · ' + esc(l.dest))}
        ${row('calendar', t('miniapp.staff_field_date'), v(l.date))}${row('users', t('miniapp.staff_field_travelers'), v(l.tc))}${row('wallet', t('miniapp.staff_field_budget'), v(l.budget))}
        ${row('edit', t('miniapp.staff_field_special'), v(l.special))}${row('route', t('miniapp.staff_field_source'), L('source', l.src))}</div>
      ${status}${pay}`;
  },

  adminPkgs(){
    if (!isAdmin()) return denied();
    const vis = p => !visible(p) ? `<span class="vis off">${ic('eyeOff')}${t('miniapp.vis_hidden')}</span>`
                  : valid(p) ? `<span class="vis on">${ic('eye')}${t('miniapp.vis_live')}</span>` : `<span class="vis warn">${ic('alert')}${t('miniapp.vis_no_price')}</span>`;
    return `<header class="page-head"><h1 class="display sm">${t('miniapp.admin_packages')}</h1><span class="muted small">${t('miniapp.catalog_count',{count:PKGS.length})}</span></header>
      <button class="btn gold block" data-act="pkg-new">${ic('plus')}${t('miniapp.admin_add_package')}</button>
      <div class="list">${[...PKGS].sort(byDep).map(p => `<button class="card arow" data-act="go" data-to="adminPkg" data-id="${p.id}">${photo(p, 'thumb')}
          <span class="lmain"><b>${esc(p.title)}</b><small>${fmtRange(p.dep, p.ret)} · ${p.price !== '' ? fmtP(p.price) + ' ' + p.cur : '—'}</small>${vis(p)}</span>
          <span class="pill status-${p.status}">${L('package_status', p.status)}</span></button>`).join('')}</div>
      ${note('maʼlumot manbai','Har bir oʻzgarish Travel_Packages varagʻiga yoziladi (WF-10). Birinchi versiyada admin buni Google Sheets’da qiladi — ekran shu qoidalarni koʻrsatadi.')}`;
  },

  adminPkg(){
    if (!isAdmin()) return denied();
    const e = S.edit, isNew = !PKGS.some(p => p.id === e.id);
    const inp = (k, label, type = 'text', extra = '') => `<label class="lbl-sm" for="e-${k}">${label}</label><input class="input-lg" id="e-${k}" type="${type}" value="${esc(e[k] ?? '')}" ${extra}>`;
    const sel = (k, label, opts) => `<label class="lbl-sm" for="e-${k}">${label}</label><select class="input-lg" id="e-${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(e[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const txt = (k, label) => `<label class="lbl-sm" for="e-${k}">${label}</label><textarea class="input-lg" id="e-${k}">${esc(e[k] ?? '')}</textarea>`;
    return `<header class="page-head"><h1 class="display sm">${isNew ? t('miniapp.admin_new_title') : t('miniapp.admin_edit_title')}</h1><span class="mono">${e.id}</span></header>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_photo')}</h2><div class="dropzone">${photo(e, 'wide')}
        <button class="btn ghost sm" data-act="toast" data-msg="${esc(t('miniapp.photo_upload_later'))}">${ic('upload')}${t('miniapp.photo_upload')}</button><small class="muted">${t('miniapp.photo_hint')}</small></div></section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_basic')}</h2>
        ${inp('title', t('miniapp.f_title'))}${sel('cat', t('miniapp.f_category'), [['umrah', L('category','umrah')], ['tour', L('category','tour')]])}
        <div class="two">${'<div>' + inp('country', t('miniapp.f_country')) + '</div><div>' + inp('cities', t('miniapp.f_cities')) + '</div>'}</div>${inp('from', t('miniapp.f_from'))}</section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_dates')}</h2>
        <div class="two"><div>${inp('dep', t('miniapp.f_dep'), 'date')}</div><div>${inp('ret', t('miniapp.f_ret'), 'date')}</div></div>
        <p class="small muted" id="e-days-out">${e.dep && e.ret ? t('miniapp.card_days',{duration_days:daysBetween(e.dep, e.ret) + 1}) : ''}</p></section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_price')}</h2>
        <div class="two"><div>${inp('price', t('miniapp.f_price'), 'number', 'min="0" inputmode="decimal"')}</div><div>${sel('cur', t('miniapp.currency_label'), [['USD','USD'], ['UZS','UZS']])}</div></div>
        ${sel('basis', t('miniapp.f_basis'), ['per_person','per_room','per_group'].map(b => [b, L('price_basis', b)]))}
        <div class="two"><div>${inp('valid', t('miniapp.f_valid'), 'date')}</div><div>${inp('seats', t('miniapp.f_seats'), 'number', 'min="0"')}</div></div></section>
      <section class="card section"><h2 class="h3">${t('miniapp.pkg_section_services')}</h2>
        ${inp('hotel', t('miniapp.pkg_hotel'))}${sel('stars', t('miniapp.f_stars'), [['', '—'], [3, '★★★'], [4, '★★★★'], [5, '★★★★★']])}
        ${inp('flight', t('miniapp.pkg_flight'))}${inp('transport', t('miniapp.pkg_transport'))}${inp('meals', t('miniapp.pkg_meals'))}${inp('visa', t('miniapp.pkg_visa'))}
        ${txt('inc', t('miniapp.f_inc'))}${txt('exc', t('miniapp.f_exc'))}</section>
      <section class="card section"><h2 class="h3">${t('miniapp.sec_publish')}</h2>
        ${sel('status', t('miniapp.f_status'), ['draft','active','sold_out','archived'].map(s => [s, L('package_status', s)]))}
        <label class="check"><input type="checkbox" id="e-verified" ${e.verified ? 'checked' : ''}><span>${t('miniapp.verify_label')}</span></label>
        <ul class="checklist" id="checklist">${checklistHtml(e)}</ul>
        <button class="btn ghost block" data-act="pkg-save">${t('miniapp.btn_save_draft')}</button></section>`;
  },

  state(){
    const k = cur().kind;
    if (k === 'loading') return `<span class="sr">${t('miniapp.loading')}</span><div class="sk" style="height:150px;border-radius:0 0 28px 28px;margin:-16px -16px 0"></div>
      <div class="cats"><div class="sk" style="height:104px"></div><div class="sk" style="height:104px"></div><div class="sk" style="height:104px"></div></div><div class="sk" style="height:24px;width:50%"></div><div class="sk" style="height:250px"></div>`;
    const m = { error:['alert', t('miniapp.error_title'), true], offline:['wifiOff', t('miniapp.offline'), true], auth:['lock', t('miniapp.auth_error'), false] }[k];
    return `<div class="state">${art(m[0])}<p>${m[1]}</p>${m[2] ? `<button class="btn ghost" data-act="toast" data-msg="…">${t('miniapp.error_retry')}</button>` : ''}</div>`;
  },
};

function pkgChecks(e){
  const req = ['title','cat','country','from','dep','ret','price','cur','basis','valid','inc','exc'].every(k => e[k] !== '' && e[k] != null);
  return [['required', req], ['price_valid', !!e.valid && e.valid >= TODAY], ['verified', !!e.verified]];
}
const checklistHtml = e => pkgChecks(e).map(([k, ok]) => `<li class="${ok ? 'ok' : ''}">${ic(ok ? 'check' : 'minus')}${t('miniapp.chk_' + k)}</li>`).join('');
function blankPkg(){
  return { id:'PKG-' + String(14 + PKGS.length - 6).padStart(6, '0'), cat:'umrah', title:'', country:'', cities:'', from:'Toshkent', dep:'', ret:'', days:'', hotel:'', stars:'', flight:'',
           transport:'', meals:'', visa:'', price:'', cur:'USD', basis:'per_person', valid:'', seats:'', inc:'', exc:'', status:'draft', verified:'', img:null };
}

// ---------- render ----------
const $ = id => document.getElementById(id);
let MAIN = null;
function chrome(){
  const c = cur(), isTab = TABS.includes(c.s) && S.stack.length === 1;
  let main = null;
  if (c.s === 'pkg') main = { text:t('miniapp.pkg_cta'), act:'go', data:{ to:'form', pkg:c.id } };
  if (c.s === 'form' && !S.form.done) main = { text: S.form.steps[S.form.i] === 'review' ? t('miniapp.form_submit') : t('miniapp.form_next'), act:'main', data:{} };
  if (c.s === 'adminPkg' && isAdmin()) main = { text:t('miniapp.btn_publish'), act:'pkg-publish', data:{} };
  const tabbar = isTab ? TABS.map(k => `<button class="tab" data-act="tab" data-to="${k}" ${c.s === k ? 'aria-current="page"' : ''}><span class="tab-ic">${ic(TAB_ICON[k])}</span><span>${t('miniapp.tab_' + k)}</span></button>`).join('') : '';
  const mainBtn = main ? `<button class="mainbtn" data-act="${main.act}" ${Object.entries(main.data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${main.text}</button>` : '';
  const composer = c.s === 'ai' ? `<form class="composer" id="composer"><input id="f-msg" autocomplete="off" placeholder="${t('miniapp.ai_placeholder')}" aria-label="${t('miniapp.ai_placeholder')}"><button type="submit" aria-label="${t('miniapp.ai_send')}">${ic('send')}</button></form>` : '';
  const fab = (c.s === 'home' || c.s === 'catalog') && S.stack.length === 1;
  return { main, isTab, tabbar, mainBtn, composer, fab };
}
function render(){
  const c = cur(), ch = chrome();
  $('screen').innerHTML = SCREENS[c.s]();
  $('tabbar').hidden = !ch.isTab;
  $('tabbar').innerHTML = ch.tabbar;
  MAIN = ch.main;
  $('bottom').innerHTML = (HOST.nativeMain ? '' : ch.mainBtn) + ch.composer;
  $('overlay').innerHTML = (ch.fab ? `<button class="fab" data-act="go" data-to="ai" aria-label="${t('miniapp.ai_title')}">${ic('spark')}</button>` : '')
    + (S.toast ? `<div class="toast" role="status">${S.toast}</div>` : '')
    + (S.sheet ? `<div class="scrim" data-act="sheet-x"><div class="sheet" role="dialog" aria-modal="true"><span class="grab"></span>${S.sheet.html}</div></div>` : '');
  if (c.s === 'ai') { const sc = $('screen'); sc.scrollTop = sc.scrollHeight; }
  HOST.sync(S.stack.length > 1, MAIN);
}
function toast(html){ S.toast = html; render(); clearTimeout(toast.h); toast.h = setTimeout(() => { S.toast = null; render(); }, 2800); }
function go(s, p = {}){
  if (s === 'form') S.form = newForm(p);
  if (s === 'ai') { S.chat = []; S.chatPkg = p.pkg ? PKGS.find(x => x.id === p.pkg) : null; }
  if (s === 'catalog' && p.cat) S.filter = { cat:p.cat, month:'' };
  if (s === 'adminPkg') S.edit = p.id === 'new' || !p.id ? blankPkg() : { ...PKGS.find(x => x.id === p.id) };
  S.stack.push({ s, ...p }); S.sheet = null; render(); $('screen').scrollTop = 0;
}
const ROOTS = { pkg:'catalog', form:'home', ai:'home', about:'home', support:'home', staff:'admin', lead:'admin', adminPkgs:'admin', adminPkg:'admin', state:'home' };
function jump(s, p = {}){
  const root = ROOTS[s];
  S.stack = [{ s: root || s }]; S.sheet = null;
  if (root) go(s, p); else { render(); $('screen').scrollTop = 0; }
}
function back(){ if (S.stack.length > 1) { S.stack.pop(); S.sheet = null; render(); } else toast('Mini App yopiladi va chat ochiladi'); }

function newForm(p){
  const pkg = p.pkg ? PKGS.find(x => x.id === p.pkg) : null;
  const steps = ['consent','name','phone','travelers', ...(pkg ? [] : ['destination','date']), 'budget','special','review'];
  return { pkg, cat: p.cat || (pkg ? pkg.cat : ''), steps, i:0, consent:false, name:HOST.fullName || '', phone:'', verified:false,
           travelers:1, travelSkipped:false, dest:'', date:'', budget:'', cur:'USD', special:'', error:'', done:false, leadId:'LEAD-000037' };
}
function normPhone(s){ let d = s.replace(/\D/g, ''); if (d.length === 9) d = '998' + d; return /^998\d{9}$/.test(d) ? '+' + d : null; }
function formNext(){
  const F = S.form, step = F.steps[F.i]; F.error = '';
  if (step === 'consent' && !F.consent) F.error = t('miniapp.form_consent_required');
  if (step === 'name' && !/^[\p{L}][\p{L}\s'ʻʼ-]{1,59}$/u.test(F.name.trim())) F.error = t('flow.name_invalid');
  if (step === 'phone') { const n = normPhone(F.phone); if (!n) F.error = t('miniapp.form_phone_invalid'); else if (!F.verified) F.phone = n.replace(/^(\+998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5'); }
  if (F.error) return render();
  if (step === 'review') {
    F.done = true; HOST.haptic('success');
    S.myLeads.unshift({ id:F.leadId, title: F.pkg ? F.pkg.title : L('category', F.cat || 'individual') + (F.dest ? ' — ' + F.dest : ''), status:'new', dates:['30-noyabr'] });
  } else if (F.back != null) { F.i = F.back; F.back = null; }
  else F.i++;
  render(); $('screen').scrollTop = 0;
}

// ---------- AI (prototip: tayyor javoblar) ----------
function aiAsk(text, kind){
  S.chat.push({ from:'me', text }); S.typing = true; render();
  setTimeout(() => {
    S.typing = false;
    if (kind === 'price') S.chat.push({ from:'bot', sample:true, text:'Hozir quyidagi Umra paketlari faol. Narx va sanalar tasdiqlangan katalogdan olinadi — kartochkani bosib, batafsil koʻring.', pkgs: visiblePkgs().filter(p => p.cat === 'umrah' && valid(p)).map(p => p.id) });
    else if (kind === 'docs') S.chat.push({ from:'bot', text:t('ai.info_unavailable'), ask:true });
    else if (kind === 'mgr') S.chat.push({ from:'bot', text:t('chat.handover_confirmed') });
    else S.chat.push({ from:'bot', text:t('ai.low_confidence') });
    render();
  }, 900);
}
function classify(s){ s = s.toLowerCase(); if (/narx|qancha|umra|paket/.test(s)) return 'price'; if (/hujjat|viza|pasport/.test(s)) return 'docs'; if (/menejer|operator|odam/.test(s)) return 'mgr'; return 'other'; }

// ---------- hodisalar ----------
$('phone').addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.dataset.act === 'sheet-x' && e.target !== el) return;
  act(el.dataset.act, el.dataset);
});
// Telegram MainButton ham shu funksiya orqali ishlaydi: act(MAIN.act, MAIN.data)
function act(a, d){
  switch (a) {
    case 'go': go(d.to, { id:d.id, cat:d.cat, pkg:d.pkg }); break;
    case 'tab': S.stack = [{ s:d.to }]; render(); $('screen').scrollTop = 0; break;
    case 'back': back(); break;
    case 'cat': S.filter.cat = d.v; render(); break;
    case 'month': S.filter.month = d.v; render(); break;
    case 'reset': S.filter = { cat:'all', month:'' }; render(); break;
    case 'reqtab': S.reqTab = d.v; render(); break;
    case 'main': formNext(); break;
    case 'fedit': S.form.back = S.form.steps.indexOf('review'); S.form.i = S.form.steps.indexOf(d.v); render(); break;
    case 'skip': { const F = S.form, st = F.steps[F.i]; if (st === 'travelers') F.travelSkipped = true; if (st === 'destination') F.dest = ''; if (st === 'date') F.date = ''; if (st === 'budget') F.budget = ''; if (st === 'special') F.special = '';
      F.error = ''; if (F.back != null) { F.i = F.back; F.back = null; } else F.i++; render(); break; }
    case 'tc': S.form.travelers = Math.min(100, Math.max(1, S.form.travelers + Number(d.d))); S.form.travelSkipped = false; render(); break;
    case 'share-phone':
      // Demo/prototip: haqiqiy raqam so'ralmaydi va hech qayerga yuborilmaydi (Phase 8 da Telegram.WebApp.requestContact)
      S.form.phone = '+998 90 123 45 67'; S.form.verified = true; S.form.error = '';
      if (HOST.demo) toast('Demo: haqiqiy ilovada Telegram raqamingizni ulashishni soʻraydi. Hozir namuna raqam qoʻyildi.'); else render();
      break;
    case 'to-chat': toast('Mini App yopiladi. Chatga «' + t('flow.lead_saved').slice(0, 40) + '…» xabari keladi.'); S.stack = [{ s:'requests' }]; S.reqTab = 'leads'; setTimeout(render, 0); break;
    case 'suggest': aiAsk(t('miniapp.ai_suggest_' + d.i).replace(/<[^>]+>/g, ''), ['', 'price', 'docs', 'mgr'][d.i]); break;
    case 'ai-yes': S.chat.forEach(m => m.ask = false); aiAsk(t('common.btn_yes'), 'mgr'); break;
    case 'ai-no': S.chat.forEach(m => m.ask = false); S.chat.push({ from:'me', text:t('common.btn_no') }); render(); break;
    case 'ai-mgr': aiAsk(t('miniapp.contact_manager'), 'mgr'); break;
    case 'contact': toast(esc(t('chat.handover_confirmed'))); break;
    case 'tl': S.open[d.id] = !S.open[d.id]; render(); break;
    case 'toast': toast(esc(d.msg)); break;
    case 'del': S.sheet = { html:`<p class="h3">${t('miniapp.profile_delete_request')}</p><p class="body">${t('miniapp.profile_delete_confirm')}</p>
        <div class="btnrow"><button class="btn ghost" data-act="sheet-close">${t('common.btn_cancel')}</button><button class="btn gold" data-act="del-ok">${t('miniapp.form_submit')}</button></div>` }; render(); break;
    case 'del-ok': S.sheet = null; S.tickets.unshift({ id:'TICKET-000004', cat:'general', status:'new' }); toast(t('support.data_deletion_received',{ticket_id:'TICKET-000004'})); break;
    case 'sheet-close': case 'sheet-x': S.sheet = null; render(); break;
    case 'tk-new': S.tkOpen = true; render(); break;
    case 'tk-send': {
      const desc = $('f-tkdesc').value.trim();
      if (!desc) { toast(t('flow.ask_support_description').replace(/<[^>]+>/g, '')); break; }
      S.tickets.unshift({ id:'TICKET-000005', cat:$('f-tkcat').value, status:'new' }); S.tkOpen = false;
      toast(t('support.support_received',{ticket_id:'TICKET-000005'})); break;
    }
    case 'sf': S.staffFilter = d.v; render(); break;
    case 'st-next': {
      const l = S.leads.find(x => x.id === cur().id), old = l.status; l.status = LEAD_ORDER[LEAD_ORDER.indexOf(old) + 1];
      toast(t('staff.status_changed',{lead_id:l.id, old_status_label:L('lead_status', old), new_status_label:L('lead_status', l.status)})); break;
    }
    case 'st-lost': {
      const l = S.leads.find(x => x.id === cur().id);
      S.sheet = { html:`<p class="h3">${t('staff.lost_reason_prompt',{lead_id:l.id})}</p>
        <select class="input-lg" id="f-lost"><option value="">—</option>${Object.keys(T.labels.lost_reason).map(k => `<option value="${k}">${L('lost_reason', k)}</option>`).join('')}</select>
        <p class="err" id="lost-err" hidden>${t('miniapp.staff_lost_reason_required')}</p>
        <div class="btnrow"><button class="btn ghost" data-act="sheet-close">${t('common.btn_cancel')}</button><button class="btn gold" data-act="lost-ok">${t('staff.btn_confirm')}</button></div>` }; render(); break;
    }
    case 'lost-ok': {
      const v = $('f-lost').value; if (!v) { $('lost-err').hidden = false; break; }
      const l = S.leads.find(x => x.id === cur().id), old = l.status; l.status = 'lost'; S.sheet = null;
      toast(t('staff.status_changed',{lead_id:l.id, old_status_label:L('lead_status', old), new_status_label:L('lead_status','lost') + ' (' + L('lost_reason', v) + ')'})); break;
    }
    case 'pay': {
      const l = S.leads.find(x => x.id === cur().id), s = l.sale;
      if (S.role === 'sales_agent') { toast(t('staff.access_denied') + '\nSystem_Logs: access_denied'); break; }
      S.sheet = { html:`<div class="body">${t('staff.payment_confirm_prompt',{sale_id:s.id, paid_amount:fmtP(s.paid), currency:s.cur, total_amount:fmtP(s.total), payment_method_label:L('payment_method', s.method), payment_reference:s.ref})}</div>
        <div class="btnrow"><button class="btn ghost" data-act="sheet-close">${t('common.btn_cancel')}</button><button class="btn gold" data-act="pay-ok">${t('staff.btn_confirm')}</button></div>` }; render(); break;
    }
    case 'pay-ok': { const l = S.leads.find(x => x.id === cur().id); l.sale.verified = true; S.sheet = null; HOST.haptic('success'); toast(t('staff.payment_confirmed_staff',{sale_id:l.sale.id, manager_name:'Siz'})); break; }
    case 'pkg-new': go('adminPkg', { id:'new' }); break;
    case 'pkg-save': savePkg(); toast(t('miniapp.saved_toast',{id:S.edit.id})); break;
    case 'pkg-publish': {
      if (!isAdmin()) { toast(t('staff.access_denied')); break; }
      if (!pkgChecks(S.edit).every(c => c[1])) { toast(t('miniapp.publish_blocked')); HOST.haptic('error'); break; }
      S.edit.status = 'active'; savePkg(); HOST.haptic('success'); toast(t('miniapp.published_toast')); break;
    }
  }
}
function savePkg(){
  const e = S.edit; e.days = e.dep && e.ret ? daysBetween(e.dep, e.ret) + 1 : e.days;
  const i = PKGS.findIndex(p => p.id === e.id);
  if (i >= 0) PKGS[i] = { ...e }; else PKGS.push({ ...e });
}
function bindEdit(el){
  const k = el.id.slice(2), E = S.edit; if (!E) return;
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (k === 'verified') v = v ? 'MGR-000001' : '';
  if (['price','seats','stars'].includes(k)) v = v === '' ? '' : Number(v);
  E[k] = v;
  const out = $('e-days-out'); if (out) out.textContent = E.dep && E.ret ? t('miniapp.card_days',{duration_days:daysBetween(E.dep, E.ret) + 1}) : '';
  const cl = $('checklist'); if (cl) cl.innerHTML = checklistHtml(E);
}
$('phone').addEventListener('input', e => {
  const id = e.target.id, v = e.target.value, F = S.form;
  if (id && id.startsWith('e-')) return bindEdit(e.target);
  if (id === 'f-name') F.name = v;
  if (id === 'f-phone') { F.phone = v; F.verified = false; }
  if (id === 'f-dest') F.dest = v;
  if (id === 'f-date') F.date = v;
  if (id === 'f-budget') F.budget = v;
  if (id === 'f-special') F.special = v;
  if (id === 'f-faq') { const q = v.trim().toLowerCase(); document.querySelectorAll('#faqlist details').forEach(x => x.hidden = q && !x.dataset.q.includes(q)); }
});
$('phone').addEventListener('change', e => {
  const id = e.target.id;
  if (id && id.startsWith('e-')) return bindEdit(e.target);
  if (id === 'f-consent') { S.form.consent = e.target.checked; S.form.error = ''; }
  if (id === 'f-cur') S.form.cur = e.target.value;
  if (id === 'f-mkt') { S.marketing = e.target.checked; toast(t(S.marketing ? 'chat.optin_confirmed' : 'chat.optout_confirmed').replace(/<[^>]+>/g, '')); }
});
$('phone').addEventListener('submit', e => {
  if (e.target.id !== 'composer') return; e.preventDefault();
  const v = $('f-msg').value.trim(); if (!v) return; aiAsk(v, classify(v));
});
// Birinchi render qobiq (prototype.html yoki demo.html) tomonidan chaqiriladi.

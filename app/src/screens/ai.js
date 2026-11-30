// AI konsultant ekrani. Hozircha faqat prototipda (features.ai): javoblar tayyor namunalar.
// Productionda WF-04/05 ulanadi (Phase 5–6) va ekran shu interfeys bilan ishlaydi.
import { esc } from '../core/format.js';
import { isPriceValid } from '../domain/packages.js';
import { ic } from '../ui/icons.js';
import { packageCard } from '../ui/components.js';

function classify(text) {
  const s = text.toLowerCase();
  if (/narx|qancha|umra|paket/.test(s)) return 'price';
  if (/hujjat|viza|pasport/.test(s)) return 'docs';
  if (/menejer|operator|odam/.test(s)) return 'manager';
  return 'other';
}

function ask(ctx, text, kind) {
  const st = ctx.state;
  st.chat.push({ from: 'me', text });
  st.typing = true;
  ctx.render();
  setTimeout(() => {
    st.typing = false;
    const res = ctx.data.packages();
    const packages = res.status === 'ready' ? res.value : [];
    if (kind === 'price') {
      const ids = packages.filter((p) => p.cat === 'umrah' && isPriceValid(p, ctx.today)).map((p) => p.id);
      st.chat.push(ids.length ? { from: 'bot', sample: true, text: 'Hozir quyidagi Umra paketlari faol. Narx va sanalar tasdiqlangan katalogdan olinadi.', pkgs: ids }
                              : { from: 'bot', text: ctx.plain('ai.info_unavailable'), ask: true });
    } else if (kind === 'docs') st.chat.push({ from: 'bot', text: ctx.plain('ai.info_unavailable'), ask: true });
    else if (kind === 'manager') st.chat.push({ from: 'bot', text: ctx.plain('chat.handover_confirmed') });
    else st.chat.push({ from: 'bot', text: ctx.plain('ai.low_confidence') });
    ctx.render();
  }, 900);
}

export default {
  id: 'ai',
  feature: 'ai',
  onEnter(ctx, params) {
    ctx.state.chat = [];
    ctx.state.typing = false;
    const res = ctx.data.packages();
    ctx.state.chatPkg = params.pkg && res.status === 'ready' ? res.value.find((p) => p.id === params.pkg) || null : null;
  },
  render(ctx) {
    const { t } = ctx;
    const st = ctx.state;
    const res = ctx.data.packages();
    const byId = (id) => (res.status === 'ready' ? res.value.find((p) => p.id === id) : null);
    const intro = st.chatPkg ? `<div class="bubble bot">${t('miniapp.ai_pkg_context', { title: st.chatPkg.title })}</div>` : '';
    const messages = st.chat.map((m) => {
      if (m.from === 'me') return `<div class="bubble me">${esc(m.text)}</div>`;
      let html = `<div class="bubble bot">${esc(m.text)}${m.sample ? '<span class="tagline">namunaviy AI javobi</span>' : ''}</div>`;
      if (m.pkgs) html += `<div class="list">${m.pkgs.map(byId).filter(Boolean).map((p) => packageCard(ctx, p)).join('')}</div>`;
      if (m.ask) html += `<div class="chips"><button class="chip" data-act="ai-yes">${t('common.btn_yes')}</button><button class="chip" data-act="ai-no">${t('common.btn_no')}</button></div>`;
      return html;
    }).join('');
    return `<div class="ai-head"><span class="ai-avatar">${ic('spark')}</span><div><b>${t('miniapp.ai_title')}</b><small>${t('miniapp.ai_status')}</small></div></div>
      <p class="disclaimer">${ic('shield')}<span>${t('ai.disclaimer')}</span></p>
      <div class="chat">${intro}${messages}${st.typing ? `<span class="typing"><i></i><i></i><i></i><span class="sr">${t('miniapp.ai_typing')}</span></span>` : ''}</div>
      ${st.chat.length < 2 ? `<div class="chips stack">${[1, 2, 3].map((i) => `<button class="chip" data-act="ai-suggest" data-i="${i}">${t('miniapp.ai_suggest_' + i)}</button>`).join('')}</div>` : ''}
      <button class="btn ghost block" data-act="contact">${ic('headset')}${t('miniapp.contact_manager')}</button>`;
  },
  bottom(ctx) {
    return `<form class="composer" id="composer"><input id="f-msg" autocomplete="off" placeholder="${ctx.t('miniapp.ai_placeholder')}" aria-label="${ctx.t('miniapp.ai_placeholder')}">
      <button type="submit">${ic('send')}<span class="sr">${ctx.t('miniapp.ai_send')}</span></button></form>`;
  },
  scrollToEnd: true,
  actions: {
    'ai-suggest': (ctx, d) => ask(ctx, ctx.plain('miniapp.ai_suggest_' + d.i), ['', 'price', 'docs', 'manager'][Number(d.i)]),
    'ai-yes': (ctx) => { ctx.state.chat.forEach((m) => { m.ask = false; }); ask(ctx, ctx.plain('common.btn_yes'), 'manager'); },
    'ai-no': (ctx) => { ctx.state.chat.forEach((m) => { m.ask = false; }); ctx.state.chat.push({ from: 'me', text: ctx.plain('common.btn_no') }); ctx.render(); },
  },
  onSubmit(ctx, formEl) {
    const input = formEl.querySelector('#f-msg');
    const text = input ? input.value.trim() : '';
    if (text) ask(ctx, text, classify(text));
  },
};

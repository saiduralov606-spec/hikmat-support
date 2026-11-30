import { esc, fmtPhone } from '../core/format.js';
import { ic } from '../ui/icons.js';
import { row, note, contactButtons } from '../ui/components.js';

// Tasdiqlangan FAQ Phase 6 da FAQs varag'idan keladi. Prototipda savollar namunasi ko'rsatiladi.
const SAMPLE_QUESTIONS = ['Umra uchun qanday hujjatlar kerak?', 'Toʻlovni qanday amalga oshiraman?', 'Bronni bekor qilsam, pul qaytariladimi?', 'Viza qancha vaqtda tayyor boʻladi?'];

export default {
  id: 'about',
  render(ctx) {
    const { t, config } = ctx;
    const c = config.contacts;
    const pending = `<span class="pill">${t('miniapp.value_pending')}</span>`;
    const faq = ctx.features.sampleFaq
      ? `<section class="sec"><h2 class="h2">${t('miniapp.faq_title')}</h2>
          <div class="list">${SAMPLE_QUESTIONS.map((q) => `<details class="faq card"><summary>${esc(q)}${ic('plus')}</summary><p>${t('miniapp.faq_pending')}</p></details>`).join('')}</div></section>`
      : '';
    return `<section class="hero-band center"><img class="logo-xl" src="${esc(ctx.asset('logo.png'))}" alt="HIKMAT TRAVEL"><h1 class="display sm">HIKMAT TRAVEL</h1><p class="hero-sub">${t('miniapp.about_services')}</p></section>
      <div class="group">
        ${row('phone', t('miniapp.about_phone'), c.phone ? esc(fmtPhone(c.phone)) : pending)}
        ${row('send', 'Telegram', c.telegram ? `@${esc(c.telegram)}` : pending)}
        ${row('clock', t('miniapp.about_hours'), c.hours ? esc(c.hours) : pending)}
        ${row('pin', t('miniapp.about_address'), c.address ? esc(c.address) : pending)}
      </div>
      ${contactButtons(ctx)}
      ${note(ctx, 'maʼlumot manbai', 'Kontaktlar Phase 6 da tasdiqlanadi va FAQs varagʻidan (company_info, contact) olinadi.')}
      ${faq}`;
  },
};

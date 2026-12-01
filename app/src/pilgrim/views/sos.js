// «АДАШДИМ» oqimi (PLAN 6.1): sanoq → yuborildi / internet yo'q → kimdir kelyapti → topildi.
// Avval yuboradi, keyin so'raydi; savol ixtiyoriy, klaviatura yo'q.
import { ART } from '../art.js';
import { STATUS } from '../../domain/sos.js';
import { avatar } from './parts.js';

// Halqa: har soniyada qayta chiziladi; SMIL animatsiyasi keyingi soniyagacha silliq to'ldiradi (CSP'ga mos — style yo'q)
const RING_LEN = 326.73;
function ring(s) {
  const from = RING_LEN * (1 - (5 - s) / 5);
  const to = RING_LEN * (1 - Math.min(5, 6 - s) / 5);
  return `<div class="ring2" aria-hidden="true"><svg viewBox="0 0 120 120"><circle class="ring-bg" cx="60" cy="60" r="52"/>`
    + `<circle class="ring-fg" cx="60" cy="60" r="52" stroke-dasharray="${RING_LEN}" stroke-dashoffset="${from.toFixed(1)}">`
    + `<animate attributeName="stroke-dashoffset" from="${from.toFixed(1)}" to="${to.toFixed(1)}" dur="1s" fill="freeze"/></circle></svg>`
    + `<span>${s}</span></div>`;
}

export const countdownView = {
  id: 'countdown',
  render(c) {
    const { tx, pick } = c;
    const s = c.secondsLeft;
    const faces = c.contacts.map(({ person }) => avatar(c, person, 'lg')).join('');
    const names = c.contacts.map(({ person }) => pick(person.dat)).join(', ');
    return `<div class="pg-screen count" role="alertdialog" aria-live="assertive">`
      + `<div class="faces">${faces}</div>`
      + `<p class="count-title">${tx('count.title', { s })}</p>`
      + ring(s)
      + `<p class="count-to">${tx('count.to', { names })}</p>`
      + `<button class="ghost-btn" data-act="sos-cancel">${tx('count.cancel')}</button>`
      + `</div>`;
  },
};

function statusBlock(c) {
  const { tx, pick, state } = c;
  const { sos } = state;
  switch (sos.status) {
    case STATUS.OWNED: {
      const key = sos.owner.role === 'leader' ? 'sos.owner_leader' : 'sos.owner_other';
      return `<section class="status ok" aria-live="assertive"><div class="owner">${avatar(c, sos.owner, 'lg')}`
        + `<p class="st-title">${tx(key, { name: pick(sos.owner.name) })}</p></div></section>`;
    }
    case STATUS.NO_NETWORK: {
      const call = state.autoCall
        ? `<p class="st-text">${tx('sos.calling')}</p>`
        : `<button class="big-call" data-act="call" data-who="hotline">${ART.phone}<span>${tx('sos.call_now')}</span></button>`;
      return `<section class="status warn" aria-live="assertive"><p class="st-title">${tx('sos.offline')}</p>`
        + `<p class="st-text">${tx('sos.stay')}</p>${call}<p class="st-small">${tx('sos.queued')}</p></section>`;
    }
    case STATUS.DELIVERED:
      return `<section class="status ok" aria-live="assertive"><p class="st-title">${tx(sos.callFallback ? 'sos.delivered_late' : 'sos.sent')}</p>`
        + `<p class="st-text">${tx('sos.stay')}</p><p class="st-text">${tx('sos.will_call')}</p></section>`;
    default:
      return `<section class="status" aria-live="polite"><p class="st-title">${tx('sos.sending')}</p><p class="st-text">${tx('sos.stay')}</p></section>`;
  }
}

function voiceBlock(c) {
  const family = c.persona.family;
  if (!family || !family.voice) return '';
  const quote = c.state.voice ? `<p class="quote">${c.esc(c.pick(family.voice))}</p>` : '';
  return `<button class="voice" data-act="voice" aria-expanded="${c.state.voice}">${ART.play}<span>${c.tx('sos.voice', { name: c.pick(family.gen) })}</span></button>${quote}`;
}

function seenBlock(c) {
  const { tx, state } = c;
  if (state.sos.seen) return `<p class="seen-done">${tx('seen.done')}</p>`;
  const tiles = ['kaaba', 'tower', 'street']
    .map((a) => `<button class="seen-t" data-act="seen" data-answer="${a}">${ART[a]}<span>${tx(`seen.${a}`)}</span></button>`).join('');
  return `<section class="seen"><p class="seen-q">${tx('seen.q')}</p><div class="seen-grid">${tiles}`
    + `<button class="seen-t unknown" data-act="seen" data-answer="unknown">${ART.unknown}<span>${tx('seen.unknown')}</span></button></div></section>`;
}

export const sosView = {
  id: 'sos',
  render(c) {
    const { tx } = c;
    return `<div class="pg-screen sos">${statusBlock(c)}${voiceBlock(c)}`
      + `<div class="two">`
      + `<button class="act med" data-act="go" data-to="medical">${ART.crescent}<span>${tx('sos.medical')}</span></button>`
      + `<button class="act show" data-act="go" data-to="show">${ART.card}<span>${tx('sos.show')}</span></button>`
      + `</div>${seenBlock(c)}</div>`;
  },
};

export const foundView = {
  id: 'found',
  render(c) {
    return `<div class="pg-screen center found">${ART.check}<p class="found-title">${c.tx('found.title')}</p>`
      + `<button class="primary" data-act="found-ok">${c.tx('found.ok')}</button></div>`;
  },
};

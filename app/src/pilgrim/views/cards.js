// Begona odamga ko'rsatiladigan kartalar (PLAN 5, 6.1): oq fon, qora katta yozuv, arabcha birinchi.
// Ziyoratchi uchun yuqorida bitta o'zbekcha ko'rsatma, pastda «Орқага».
import { ART } from '../art.js';
import { CARDS, arabicDigits, afterPrayer } from '../texts.js';
import { STATUS } from '../../domain/sos.js';
import { backButton, sampleTag } from './parts.js';

const ar = (c, text, cls = '') => `<p class="ar ${cls}" lang="ar" dir="rtl">${c.esc(text)}</p>`;
const en = (c, text, cls = '') => `<p class="en ${cls}" lang="en" dir="ltr">${c.esc(text)}</p>`;
const num = (c, text, cls = '') => `<p class="num ${cls}" dir="ltr">${c.esc(text)}</p>`;

export const showView = {
  id: 'show',
  render(c) {
    const g = c.persona.gender === 'f' ? 'f' : 'm';
    const L = CARDS.lost;
    const phone = c.trip.hotline.display;
    return `<div class="pg-screen card-view"><p class="lead">${c.tx('show.lead')}</p>`
      + `<article class="paper">${sampleTag(c)}`
      + L.ar[g].map((t) => ar(c, t, 'lg')).join('')
      + num(c, phone)
      + ar(c, L.arTail)
      + `<div class="hr"></div>`
      + L.en.map((t) => en(c, t)).join('') + num(c, phone, 'sm') + en(c, L.enTail)
      + `<div class="hr"></div>`
      + ar(c, CARDS.speaks.ar[g]) + en(c, CARDS.speaks.en, 'b')
      + `<p class="id" dir="ltr">ID: ${c.esc(c.persona.id)}</p>`
      + `</article>${backButton(c)}</div>`;
  },
};

export const medicalView = {
  id: 'medical',
  render(c) {
    const status = c.state.sos.status;
    const line = !c.medicalSent && status === STATUS.NO_NETWORK
      ? `<p class="st-line warn">${c.tx('sos.queued')}</p>`
      : c.medicalSent ? `<p class="st-line ok">${c.tx('med.sent')}</p>` : '';
    return `<div class="pg-screen card-view"><p class="lead">${c.tx('med.lead')}</p>`
      + `<article class="paper med">${sampleTag(c)}<div class="med-icon">${ART.crescent}</div>`
      + ar(c, CARDS.medical.ar, 'xl') + en(c, CARDS.medical.en, 'lg b')
      + num(c, CARDS.medical.numbers, 'xl')
      + num(c, c.trip.hotline.display, 'sm')
      + `</article>${line}${backButton(c)}</div>`;
  },
};

export const hotelView = {
  id: 'hotel',
  render(c) {
    const { tx } = c;
    const h = c.city.hotel;
    const H = CARDS.hotel;
    return `<div class="pg-screen card-view"><p class="lead">${tx('hotel.lead')}</p>`
      + `<article class="paper">${sampleTag(c)}<div class="paper-art">${ART.hotel}</div>`
      + ar(c, H.ar, 'lg')
      + `<div class="hr"></div>`
      + ar(c, h.name.ar, 'xl') + en(c, h.name.en, 'lg b')
      + ar(c, h.address.ar) + en(c, h.address.en)
      + `<div class="hr"></div>`
      + ar(c, `${H.gate.ar}: ${arabicDigits(h.nearestGate)}`) + en(c, `${H.gate.en}: ${h.nearestGate}`)
      + ar(c, `${H.phone.ar}:`) + num(c, h.phone, 'sm')
      + `<div class="hr"></div>`
      + en(c, H.en)
      + `</article>`
      + `<p class="room-line">${tx('hotel.room', { room: h.room, floor: h.floor })}</p>`
      + `${backButton(c)}</div>`;
  },
};

export const meetingView = {
  id: 'meeting',
  render(c) {
    const { tx, esc, pick } = c;
    const m = c.meeting;
    return `<div class="pg-screen card-view meet"><p class="lead">${tx('meet.title', { when: afterPrayer(c.state.script, m.prayer) })}</p>`
      + `<div class="gate-big">${ART.gate}<span class="gate-n">${esc(m.gate)}</span></div>`
      + `<p class="meet-gate">${tx('gate', { n: m.gate })}</p>`
      + `<p class="meet-ar" lang="ar" dir="rtl">${esc(arabicDigits(m.gate))} · ${esc(m.gateName.ar)}</p>`
      + `<p class="meet-name">${esc(pick(m.gateName))}</p>`
      + `<p class="meet-hint">${esc(pick(m.hint))}</p>`
      + `<p class="meet-hold">${tx('meet.hold')}</p>`
      + `${sampleTag(c)}${backButton(c)}</div>`;
  },
};

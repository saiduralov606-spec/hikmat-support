// «Keyingi ish» tafsiloti (avtobus, dori, suv, Ravza) va tavof/sa'y sanagichi.
import { ART } from '../art.js';
import { BUS_CARD, arabicDigits } from '../texts.js';
import { LAPS, sayLeg } from '../../domain/reminders.js';
import { backButton, sampleTag } from './parts.js';

const doneButton = (c, key) => `<button class="primary wide" data-act="next-done" data-key="${c.esc(key)}">${c.tx('next.done')}</button>`;

export const nextView = {
  id: 'next',
  render(c) {
    const { tx, esc, pick, next, trip } = c;
    let body;
    switch (next.kind) {
      case 'bus': {
        const b = next.bus;
        body = `<p class="lead">${tx('bus.lead')}</p>`
          + `<div class="bus-face">${ART.bus}<span class="bus-n">${esc(b.number)}</span></div>`
          + `<p class="big-line">${tx('bus.title', { n: b.number })} · ${esc(pick(b.color))}</p>`
          + `<p class="st-title">${tx('bus.depart', { time: b.departAt })}</p>`
          + `<p class="st-text">${tx('bus.seat', { seat: c.persona.seat })}</p>`
          + `<p class="st-small">${esc(pick(b.to))}</p>`
          + `<article class="paper">${sampleTag(c)}`
          + `<p class="ar lg" lang="ar" dir="rtl">${esc(BUS_CARD.ar)} ${esc(arabicDigits(b.number))}</p>`
          + `<p class="en" lang="en">${esc(BUS_CARD.en)} ${esc(b.number)} — HIKMAT TRAVEL</p>`
          + `<p class="num sm" dir="ltr">${esc(b.driverPhone)}</p></article>`;
        break;
      }
      case 'med':
        body = `<div class="hero-art med">${ART.pill}</div><p class="lead">${tx('next.med')}</p>`
          + `<p class="big-line">${esc(pick(next.med.name))}</p><p class="st-title">${esc(next.time)}</p>${doneButton(c, next.key)}`;
        break;
      case 'water':
        body = `<div class="hero-art water">${ART.water}</div><p class="big-line">${tx('next.water')}</p>`
          + `<p class="st-text">${tx('next.water_hint')}</p>${doneButton(c, 'water')}`;
        break;
      case 'announce': {
        const a = next.announcement;
        body = `<div class="hero-art">${ART.phone}</div><p class="lead">${tx('next.announce', { name: pick(trip.staff.leader.abl) })}</p>`
          + `<p class="big-line">${esc(pick(a.text))}</p>`;
        break;
      }
      case 'ravza':
        body = `<div class="hero-art">${ART.gate}</div><p class="lead">${tx('next.ravza')}</p><p class="big-line">${esc(next.at)}</p>`
          + `<p class="st-text">${tx('next.ravza_hint')}</p>`;
        break;
      default:
        body = '';
    }
    return `<div class="pg-screen card-view center-col">${body}${trip.sample && next.kind !== 'bus' ? sampleTag(c) : ''}${backButton(c)}</div>`;
  },
};

export const tawafView = {
  id: 'tawaf',
  render(c) {
    const { tx, state } = c;
    const { mode, count } = state.counter;
    const done = count >= LAPS;
    const seg = ['tawaf', 'say'].map((m) => `<button data-act="tw-mode" data-mode="${m}" aria-pressed="${m === mode}">${tx(`tawaf.${m}`)}</button>`).join('');
    const leg = mode === 'say' && !done ? `<p class="tw-leg">${tx(sayLeg(count + 1) === 'safa-marwa' ? 'tawaf.leg_safa' : 'tawaf.leg_marwa')}</p>` : '';
    const status = done ? `<p class="tw-done">${tx(mode === 'say' ? 'tawaf.done_say' : 'tawaf.done_tawaf')}</p>` : leg;
    const reset = state.twConfirm
      ? `<button class="ghost-btn danger" data-act="tw-reset-sure">${tx('tawaf.reset_sure')}</button>`
      : `<button class="ghost-btn" data-act="tw-reset">${tx('tawaf.reset')}</button>`;
    return `<div class="pg-screen tawaf"><div class="seg2">${seg}</div>`
      + `<p class="tw-count" aria-live="polite"><b>${count}</b><span>/ ${LAPS}</span></p>${status}`
      + `<button class="tw-plus" data-act="tw-inc"${done ? ' disabled' : ''}>+1</button>`
      + `<div class="two"><button class="ghost-btn" data-act="tw-dec"${count ? '' : ' disabled'}>${tx('tawaf.minus')}</button>${reset}</div>`
      + `${backButton(c)}</div>`;
  },
};

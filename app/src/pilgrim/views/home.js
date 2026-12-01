// Ziyoratchining yagona ekrani: 5 element, menyu yo'q (PLAN 6.1).
//   1. АДАШДИМ  2. oila  3. boshliq (ayolda — ayol yordamchi)  4. mehmonxonam  5. uchrashuv joyi
import { ART } from '../art.js';
import { avatar, topBar } from './parts.js';

export const homeView = {
  id: 'home',
  render(c) {
    const { tx, esc, pick, trip } = c;
    const people = c.contacts.map(({ who, person }) => {
      const name = pick(person.name);
      return `<button class="person" data-act="call" data-who="${who}" aria-label="${esc(`${tx('home.call')}: ${name}`)}">`
        + `${avatar(c, person)}<span class="pname">${esc(name)}</span><span class="callic">${ART.phone}</span></button>`;
    }).join('');

    return `<div class="pg-screen home">${topBar(c)}`
      + `<button class="sos-btn" data-act="sos-press"><span class="sos-label">${tx('home.sos')}</span><span class="sos-hint">${tx('home.sos_hint')}</span></button>`
      + `<div class="people">${people}</div>`
      + `<button class="tile" data-act="go" data-to="hotel">${ART.hotel}<span class="tile-txt">`
      + `<b>${tx('home.hotel')}</b><small>${tx('home.room', { room: trip.hotel.room })}</small></span></button>`
      + `<button class="tile" data-act="go" data-to="meeting">${ART.gate}<span class="tile-txt">`
      + `<small>${tx('home.meet', { when: pick(trip.meeting.when) })}</small><b class="big">${tx('gate', { n: trip.meeting.gate })}</b></span></button>`
      + `</div>`;
  },
};

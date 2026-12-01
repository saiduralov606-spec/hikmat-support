// Ziyoratchining yagona ekrani: 5 element, menyu yo'q (PLAN 6.1).
//   1. АДАШДИМ  2. oila  3. boshliq (ayolda — ayol yordamchi)  4. mehmonxonam
//   5. «keyingi ish»: uchrashuv joyi / avtobus / namozga oz qoldi / dori / suv / Ravza — bittasi, eng muhimi
// Pastda kichik qator: ТАВОФ; ЙЎЛ — faqat mustaqil (yashil) ziyoratchiga: keksaga yo'l ko'rsatish yurishga undaydi (PLAN 7).
import { ART } from '../art.js';
import { avatar, topBar } from './parts.js';
import { PRAYER_NAMES, afterPrayer } from '../texts.js';

const tile = (to, art, small, big, mod = '') => `<button class="tile next ${mod}" data-act="go" data-to="${to}"><span class="ico">${art}</span>`
  + `<span class="tile-txt"><small>${small}</small><b class="big">${big}</b></span><span class="chev" aria-hidden="true">›</span></button>`;

export function nextTile(c) {
  const { tx, esc, pick, next, meeting } = c;
  const gate = tx('gate', { n: meeting.gate });
  switch (next.kind) {
    case 'bus':
      return tile('next', ART.bus, tx('next.bus'), `${esc(next.bus.departAt)} · №${esc(next.bus.number)}`, 'bus');
    case 'prayer-soon':
      return tile('meeting', ART.gate, tx('next.prayer_soon', { prayer: PRAYER_NAMES[c.state.script][next.prayer][1], m: next.minutesLeft }), gate, 'soon');
    case 'announce':
      return tile('next', ART.phone, tx('next.announce', { name: pick(c.trip.staff.leader.abl) }), esc(pick(next.announcement.text)), 'soon');
    case 'ravza':
      return tile('next', ART.gate, tx('next.ravza'), esc(next.at), 'soon');
    case 'med':
      return tile('next', ART.pill, tx('next.med'), esc(pick(next.med.name)), 'med');
    case 'water':
      return tile('next', ART.water, tx('next.water_hint'), tx('next.water'), 'water');
    default:
      return tile('meeting', ART.gate, tx('home.meet', { when: afterPrayer(c.state.script, meeting.prayer) }), gate);
  }
}

export const homeView = {
  id: 'home',
  render(c) {
    const { tx, esc, pick, city } = c;
    const people = c.contacts.map(({ who, person }) => {
      const name = pick(person.name);
      return `<button class="person" data-act="call" data-who="${who}" aria-label="${esc(`${tx('home.call')}: ${name}`)}">`
        + `${avatar(c, person)}<span class="pname">${esc(name)}</span><span class="callic">${ART.phone}</span></button>`;
    }).join('');
    const minis = (c.persona.tier === 'green' ? `<button class="mini" data-act="go" data-to="nav">${ART.compass}<span>${tx('home.nav')}</span></button>` : '')
      + `<button class="mini" data-act="go" data-to="tawaf">${ART.tawaf}<span>${tx('home.tawaf')}</span></button>`;

    return `<div class="pg-screen home">${topBar(c)}`
      + `<button class="sos-btn" data-act="sos-press"><span class="sos-ico">${ART.alert}</span><span class="sos-label">${tx('home.sos')}</span><span class="sos-hint">${tx('home.sos_hint')}</span></button>`
      + `<div class="people">${people}</div>`
      + `<button class="tile" data-act="go" data-to="hotel"><span class="ico">${ART.hotel}</span><span class="tile-txt">`
      + `<b>${tx('home.hotel')}</b><small>${tx('home.room', { room: city.hotel.room })}</small></span><span class="chev" aria-hidden="true">›</span></button>`
      + nextTile(c)
      + `<div class="minis">${minis}</div>`
      + `</div>`;
  },
};

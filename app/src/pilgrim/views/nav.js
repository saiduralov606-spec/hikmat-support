// Navigator (faqat mustaqil ziyoratchi, boshliq va oila boshlig'i uchun; PLAN 7).
// Katta o'q + masofa + bitta ko'rsatma + internetsiz xarita. Joylashuv noaniq yoki Haram ichida bo'lsa —
// yo'l ko'rsatilmaydi, «тўхтанг» qoidasi eslatiladi.
import { ART, navArrow } from '../art.js';
import { walkMinutes } from '../../core/geo.js';
import { backButton } from './parts.js';

const round10 = (m) => Math.max(10, Math.round(m / 10) * 10);

function instruction(c, g) {
  const { tx } = c;
  const next = g.next;
  if (next.turn === 'arrive') return tx('nav.arrive', { m: round10(g.length) });
  if (next.at < 15) return tx(next.turn === 'left' ? 'nav.left_now' : 'nav.right_now');
  return tx(next.turn === 'left' ? 'nav.left' : 'nav.right', { m: round10(next.at) });
}

function panel(c) {
  const { tx, nav } = c;
  const g = nav.guide;
  switch (g.state) {
    case 'map-loading':
      return `<section class="status"><div class="spinner sm" aria-hidden="true"></div><p class="st-text">${tx('nav.map_loading')}</p></section>`;
    case 'map-failed':
      return `<section class="status warn"><p class="st-title">${tx('nav.map_failed')}</p></section>`;
    case 'idle':
      return `<button class="primary wide" data-act="nav-start">${ART.compass}<span>${tx('nav.start')}</span></button>`;
    case 'error':
      return `<section class="status warn"><p class="st-title">${tx(g.error === 'denied' ? 'nav.denied' : 'nav.no_route')}</p></section>`;
    case 'no-fix':
      return `<section class="status"><div class="spinner sm" aria-hidden="true"></div><p class="st-text" aria-live="polite">${tx('nav.locating')}</p></section>`;
    case 'inaccurate':
      return `<section class="status warn" aria-live="polite"><p class="st-title">${tx('nav.inaccurate', { m: g.accuracy })}</p><p class="st-text">${tx('nav.stop_hint')}</p></section>`;
    case 'in-mosque':
      return `<section class="status warn" aria-live="polite"><p class="st-title">${tx('nav.in_mosque')}</p><p class="st-text">${tx('nav.exit_hint')}</p></section>`;
    case 'arrived':
      return `<section class="status ok" aria-live="assertive"><p class="st-title">${tx('nav.arrived')}</p></section>`;
    case 'no-route':
      return `<section class="status warn"><p class="st-title">${tx('nav.no_route')}</p></section>`;
    default: {
      const arrow = nav.heading == null
        ? `<p class="st-small">${tx('nav.no_compass')}</p>`
        : `<div class="arrow-box" data-bearing="${Math.round(g.bearing)}">${navArrow(g.bearing - nav.heading)}</div>`;
      return `<section class="status go">${arrow}<p class="st-title" aria-live="polite">${instruction(c, g)}</p>`
        + `<p class="st-text">${tx('nav.dist', { m: round10(g.length), min: walkMinutes(g.length) })}</p></section>`;
    }
  }
}

export const navView = {
  id: 'nav',
  render(c) {
    const { tx, nav } = c;
    const seg = [['hotel', 'nav.hotel'], ['meeting', 'nav.meet']]
      .map(([t, key]) => `<button data-act="nav-target" data-target="${t}" aria-pressed="${nav.target === t}">${tx(key)}</button>`).join('');
    return `<div class="pg-screen nav"><div class="seg2">${seg}</div>${panel(c)}`
      + `<div class="map-box">${nav.svg}<div class="map-zoom"><button data-act="nav-zoom" data-dir="in" aria-label="+">+</button>`
      + `<button data-act="nav-zoom" data-dir="out" aria-label="−">−</button></div><span class="map-osm">© OpenStreetMap</span></div>`
      + (nav.guide.state === 'go' ? `<p class="st-small">${tx('nav.unverified')}</p>` : '')
      + `${backButton(c)}</div>`;
  },
};

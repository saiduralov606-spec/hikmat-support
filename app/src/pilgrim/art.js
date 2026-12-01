// Oddiy chiziqli rasmlar (SVG). Haqiqiy suratlar (mehmonxona kirishi, darvoza, odamlar) keyinroq qo'shiladi.
// Hammasi aria-hidden: ma'no yozuv bilan beriladi.

const svg = (body, view = '0 0 64 64', extra = '') =>
  `<svg class="art" viewBox="${view}" aria-hidden="true" focusable="false"${extra}>${body}</svg>`;
const line = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';

export const ART = Object.freeze({
  kaaba: svg(`<path d="M12 22 32 14l20 8v26l-20 9-20-9z" fill="#111" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`
    + `<path d="M12 22l20 9 20-9M32 31v26" ${line} stroke-width="2.5"/><path d="M12 28l20 9 20-9" fill="none" stroke="#D6A84F" stroke-width="3.5"/>`),
  tower: svg(`<g ${line} stroke-width="2.5"><path d="M32 3v8"/><path d="M26 17l6-6 6 6v42H26z"/><circle cx="32" cy="25" r="5"/>`
    + `<path d="M32 22v3l2 1.5"/><path d="M18 59V40h8M46 59V40h-8M10 59h44"/></g>`),
  street: svg(`<g ${line} stroke-width="2.5"><path d="M24 8 10 58M40 8l14 50"/><path d="M32 13v6M32 27v8M32 43v10"/><path d="M4 30h9M51 22h9"/></g>`),
  unknown: svg(`<g ${line} stroke-width="3"><circle cx="32" cy="32" r="24"/><path d="M25 25a7 7 0 1 1 10 6c-2 1-3 2.5-3 5v2"/><path d="M32 45v.5"/></g>`),
  hotel: svg(`<g ${line} stroke-width="2.5"><path d="M12 58V12h28v46M40 26h12v32M6 58h52"/>`
    + `<path d="M19 20h4M29 20h4M19 30h4M29 30h4M19 40h4M29 40h4M46 34h2M46 42h2"/><path d="M23 58v-8h6v8"/></g>`),
  gate: svg(`<g ${line} stroke-width="2.5"><path d="M10 58V27a22 22 0 0 1 44 0v31"/><path d="M20 58V31a12 12 0 0 1 24 0v27"/><path d="M4 58h56"/></g>`),
  phone: svg(`<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" ${line} stroke-width="2"/>`, '0 0 24 24'),
  // Yarim oy — qizil xoch o'rniga (PLAN 2)
  crescent: svg(`<path d="M15 2.6a9.6 9.6 0 1 0 6.6 15.7A8 8 0 1 1 15 2.6z" fill="currentColor"/>`, '0 0 24 24'),
  card: svg(`<g ${line} stroke-width="2"><rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2.2"/><path d="M5.5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14 10h5M14 13.5h4"/></g>`, '0 0 24 24'),
  alert: svg(`<g ${line} stroke-width="2.4"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v6.5"/><path d="M12 16.8v.2"/></g>`, '0 0 24 24'),
  back: svg(`<path d="m15 5-7 7 7 7" ${line} stroke-width="2.6"/>`, '0 0 24 24'),
  play: svg(`<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>`, '0 0 24 24'),
  check: svg(`<g ${line} stroke-width="4"><circle cx="32" cy="32" r="26"/><path d="m20 33 8 8 16-17"/></g>`),
  bus: svg(`<g ${line} stroke-width="2.5"><rect x="12" y="8" width="40" height="42" rx="6"/><path d="M12 30h40M18 16h28"/>`
    + `<circle cx="20" cy="40" r="3"/><circle cx="44" cy="40" r="3"/><path d="M18 50v6M46 50v6"/></g>`),
  pill: svg(`<g ${line} stroke-width="2.5"><rect x="9" y="22" width="46" height="20" rx="10" transform="rotate(-35 32 32)"/><path d="m26 23 12 18"/></g>`),
  water: svg(`<path d="M32 8C24 20 16 29 16 39a16 16 0 0 0 32 0C48 29 40 20 32 8z" ${line} stroke-width="2.5"/><path d="M24 40a8 8 0 0 0 8 8" ${line} stroke-width="2.5"/>`),
  compass: svg(`<g ${line} stroke-width="2.5"><circle cx="32" cy="32" r="24"/></g><path d="M32 14l7 18-7 18-7-18z" fill="currentColor"/>`),
  tawaf: svg(`<g ${line} stroke-width="2.5"><rect x="24" y="24" width="16" height="16" fill="#111"/><path d="M50 32a18 18 0 1 1-6-13.4"/><path d="m45 12 0 7-7 0"/></g>`),
});

/** Navigator o'qi: SVG transform atributi bilan buriladi (CSP inline style'ni taqiqlaydi). */
export const navArrow = (angle) => `<svg class="art nav-arrow" viewBox="0 0 64 64" aria-hidden="true" focusable="false">`
  + `<g transform="rotate(${Math.round(angle)} 32 32)"><path d="M32 4 52 56 32 44 12 56z" fill="currentColor"/></g></svg>`;

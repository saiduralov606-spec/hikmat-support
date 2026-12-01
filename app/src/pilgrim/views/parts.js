// Ekranlar uchun umumiy bo'laklar. Har bir tashqi qiymat esc() orqali o'tadi.
import { ART } from '../art.js';

/** Dumaloq rasm o'rnida bosh harf (haqiqiy suratlar keyin). role: family | leader | assistant | desk */
export function avatar(c, person, size = '') {
  const role = person.role || 'desk';
  return `<span class="ava ${role} ${size}" aria-hidden="true">${c.esc(c.pick(person.initial))}</span>`;
}

export const backButton = (c) => `<button class="back" data-act="back">${ART.back}<span>${c.tx('back')}</span></button>`;

export const sampleTag = (c) => (c.trip.sample ? `<span class="tag">${c.tx('sample')}</span>` : '');

export function topBar(c) {
  const drill = c.drill ? `<button class="pg-drill" data-act="drill-badge">${c.tx('top.drill')}</button>` : '';
  const city = c.city ? ` · ${c.esc(c.pick(c.city.name))}` : '';
  const sw = c.switchLabel ? `<button class="pg-drill switch" data-act="switch">${c.esc(c.pick(c.switchLabel))}</button>` : '';
  const logo = c.logo ? `<img class="pg-logo" src="${c.esc(c.logo)}" alt="">` : '';
  return `<header class="pg-top"><span class="pg-brand">${logo}<span class="pg-me">${c.esc(c.pick(c.persona.name))}${city}</span></span>${sw}${drill}</header>`;
}

/** Qo'ng'iroq oynasi. Mashq rejimida haqiqiy qo'ng'iroq qilinmaydi — buni ochiq aytadi. */
export function callOverlay(c) {
  const person = c.callTarget;
  if (!person) return '';
  return `<div class="overlay" role="dialog" aria-modal="true">`
    + `${avatar(c, person, 'xl')}`
    + `<p class="ov-name">${c.esc(c.pick(person.name))}</p>`
    + `<p class="ov-state">${c.tx('call.calling')}</p>`
    + (c.drill ? `<p class="ov-note">${c.tx('call.drill')}</p>` : '')
    + `<button class="end" data-act="call-end">${c.tx('call.end')}</button>`
    + `</div>`;
}

// Boshliq ekranlari (PLAN 6.3). Xodimlar ekrani — lotin yozuvida (PLAN 9.4).
// Asosiy savol — «kim yo'q?»: faqat istisnolar ko'rsatiladi (yordam so'radi, yo'qlamada yo'q).
import { ART } from '../pilgrim/art.js';
import { CARDS } from '../pilgrim/texts.js';
import { PHASE_TEXT } from '../domain/search-protocol.js';

const SEEN = { kaaba: 'Kaʼbani koʻryapti', tower: 'Soat minorasini koʻryapti', street: 'Koʻchada', unknown: 'Bilmayman dedi' };
const CARE = { wheelchair: 'aravacha', memory: 'xotira', medical: 'tibbiy' };
const TIER = { green: 'yashil', yellow: 'sariq', red: 'qizil' };
const PRAYERS = [['fajr', 'Bomdod'], ['dhuhr', 'Peshin'], ['asr', 'Asr'], ['maghrib', 'Shom'], ['isha', 'Xufton']];

const back = (from, id) => `<button class="back" data-act="go" data-to="${from || 'main'}"${id ? ` data-id="${id}"` : ''}>${ART.back}<span>Orqaga</span></button>`;
const ava = (c, p) => `<span class="ava ${p.gender === 'f' ? 'assistant' : 'leader'}" aria-hidden="true">${c.esc(p.name[0])}</span>`;
const who = (c, inc) => (inc.owner ? `${c.esc(inc.owner.name.lat)} ketyapti` : 'Hech kim bosmagan — navbatchida');

function incidentRow(c, inc) {
  const p = inc.person;
  const bits = [`${inc.elapsed} daq`, who(c, inc)];
  if (inc.medical) bits.push('<b class="bad">MAZAM YOʻQ</b>');
  return `<button class="row" data-act="go" data-to="incident" data-id="${c.esc(inc.id)}">${ava(c, p)}`
    + `<span class="row-main"><b>${c.esc(p.name)}, ${p.age}</b><small>${bits.join(' · ')}</small></span><span class="chev">›</span></button>`;
}

export const mainView = {
  id: 'main',
  render(c) {
    const { esc, s, counts, incidents } = c;
    const organized = s.mode === 'organized';
    const banner = organized
      ? `<b>${counts.present}/${counts.total} ✓</b> · ${counts.pending} kutilmoqda · ${counts.missing} yoʻq`
      : 'Erkin vaqt — yoʻqlama yoʻq';
    const sos = incidents.length ? ` · <b>${incidents.length} YORDAM SOʻRADI</b>` : '';
    const squads = organized ? `<h2 class="sec">Yoʻqlama — oʻnboshilar</h2>${c.squads.map((q) => `<button class="row" data-act="go" data-to="roll" data-squad="${q.index}">`
      + `<span class="ava desk">${q.index + 1}</span><span class="row-main"><b>${esc(q.captainName)}</b>`
      + `<small>${q.confirmed ? `${q.size - q.missing}/${q.size} ✓` : 'kutilmoqda'}${q.missing ? ` · yoʻq: ${esc(q.missingNames)}` : ''}</small></span><span class="chev">›</span></button>`).join('')}` : '';
    return `<div class="pg-screen staff">`
      + `<header class="pg-top"><span class="pg-me">${esc(c.leaderName)} · ${esc(c.groupName)} · ${esc(c.cityName)}</span>${c.drillBadge}</header>`
      + `<div class="seg2"><button data-act="mode" data-mode="organized" aria-pressed="${organized}">Uyushgan</button>`
      + `<button data-act="mode" data-mode="free" aria-pressed="${!organized}">Erkin vaqt</button></div>`
      + `<section class="banner ${incidents.length ? 'bad' : 'ok'}" aria-live="polite">${banner}${sos}</section>`
      + (s.handover ? `<p class="st-small">Navbat: ${esc(s.handover)}da</p>` : '')
      + (incidents.length ? `<h2 class="sec">Yordam soʻraganlar</h2>${incidents.map((i) => incidentRow(c, i)).join('')}` : '')
      + squads
      + `<div class="grid2">`
      + `<button class="mini" data-act="go" data-to="announce">${ART.phone}<span>Eʼlon</span></button>`
      + `<button class="mini" data-act="go" data-to="rooms">${ART.hotel}<span>Xonalar</span></button>`
      + `<button class="mini" data-act="go" data-to="map">${ART.compass}<span>Xarita</span></button>`
      + `<button class="mini" data-act="go" data-to="handover">${ART.card}<span>Navbatni berish</span></button></div>`
      + `<p class="st-small">Bugun ilovada: ${c.usage} daq (maqsad ≤ 20)</p>`
      + `</div>`;
  },
};

export const incidentView = {
  id: 'incident',
  render(c) {
    const inc = c.incident;
    if (!inc) return `<div class="pg-screen staff"><p class="st-title">Hodisa yopilgan.</p>${back()}</div>`;
    const { esc } = c;
    const p = inc.person;
    const tags = [`${TIER[p.tier]} daraja`, p.phone === 'smart' ? 'smartfon' : p.phone === 'button' ? 'tugmali telefon' : 'telefonsiz',
      ...p.care.map((k) => CARE[k]), p.family ? `oila: ${p.family}` : null].filter(Boolean);
    const facts = [`${inc.elapsed} daq oldin`, who(c, inc), inc.by === 'family' ? 'oila boshligʻi xabar berdi' : null,
      inc.seen ? SEEN[inc.seen] : null, inc.location ? `joy: ±${inc.location.accuracy} m` : null].filter(Boolean);
    const found = inc.status === 'found';
    return `<div class="pg-screen staff"><p class="lead">${esc(p.name)}, ${p.age} · ${p.gender === 'f' ? 'ayol' : 'erkak'}</p>`
      + `<div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>`
      + `<section class="status ${found ? 'ok' : inc.medical ? 'warn' : ''}">`
      + (inc.medical ? '<p class="st-title bad">MAZAM YOʻQ</p>' : '')
      + `<p class="st-text">${facts.map(esc).join(' · ')}</p></section>`
      + (found ? '<p class="st-title">✓ Topildi</p>' : `<section class="step"><b>Hozir:</b> ${esc(PHASE_TEXT[inc.step.phase])}</section>`
        + `<div class="two"><button class="primary" data-act="ack" data-id="${esc(inc.id)}"${inc.owner ? ' disabled' : ''}>KETYAPMAN</button>`
        + `<button class="primary alt" data-act="found" data-id="${esc(inc.id)}">TOPILDI</button></div>`)
      + `<div class="two"><button class="ghost-btn" data-act="call" data-who="pilgrim">Qoʻngʻiroq: ziyoratchi</button>`
      + `<button class="ghost-btn" data-act="call" data-who="family"${p.family ? '' : ' disabled'}>Qoʻngʻiroq: ${esc(p.family || 'oila')}</button></div>`
      + `<button class="ghost-btn" data-act="go" data-to="seen" data-id="${esc(inc.id)}" data-from="incident">«Kimdir koʻrdimi?» matni</button>`
      + `<button class="ghost-btn" data-act="go" data-to="sheet" data-id="${esc(inc.id)}" data-from="incident">Arabcha varaqa (politsiya, Adashganlar boʻlimi)</button>`
      + `${back()}</div>`;
  },
};

export const seenView = {
  id: 'seen',
  render(c) {
    const inc = c.incident;
    if (!inc) return `<div class="pg-screen staff">${back()}</div>`;
    const p = inc.person;
    const text = `Kimdir koʻrdimi? ${p.name} (${p.age}), ${c.groupName}.${inc.seen ? ` Oxirgi xabari: ${SEEN[inc.seen]}.` : ''}`
      + ` Koʻrsangiz — yonida qoling va qoʻngʻiroq qiling: ${c.hotline}`;
    return `<div class="pg-screen staff"><p class="lead">«Kimdir koʻrdimi?»</p>`
      + `<section class="status ${p.gender === 'f' ? 'warn' : ''}"><p class="st-text">${p.gender === 'f'
        ? 'Ayol: faqat ayollar guruhiga yuboring, rasmsiz (PLAN 2, 10).'
        : 'Guruhning Telegram guruhiga yuboring. Telegram — faqat nusxa, asosiy yoʻl emas.'}</p></section>`
      + `<textarea class="msg" readonly rows="5" id="seen-text">${c.esc(text)}</textarea>`
      + `<div class="two"><button class="primary" data-act="copy" data-text="${c.esc(text)}">Nusxa olish</button>`
      + `<button class="ghost-btn" data-act="share" data-text="${c.esc(text)}">Ulashish</button></div>`
      + (c.s.flash ? `<p class="st-small">${c.esc(c.s.flash)}</p>` : '')
      + `${back('incident', c.esc(inc.id))}</div>`;
  },
};

export const sheetView = {
  id: 'sheet',
  render(c) {
    const inc = c.incident;
    if (!inc) return `<div class="pg-screen staff">${back()}</div>`;
    const p = inc.person;
    const g = p.gender === 'f' ? 'f' : 'm';
    const care = p.care.includes('wheelchair') ? (g === 'f' ? 'تستخدم كرسيًا متحركًا' : 'يستخدم كرسيًا متحركًا')
      : p.care.includes('memory') ? (g === 'f' ? 'تعاني من ضعف الذاكرة' : 'يعاني من ضعف الذاكرة') : '';
    return `<div class="pg-screen card-view"><p class="lead">Politsiya yoki Adashganlar boʻlimiga koʻrsating</p>`
      + `<article class="paper"><span class="tag">NAMUNA · arabchasi tekshirilmagan</span>`
      + `<p class="ar xl" lang="ar" dir="rtl">${g === 'f' ? 'مفقودة' : 'مفقود'}</p><p class="en lg b">Missing person</p>`
      + `<div class="photo-box">${p.gender === 'f' ? 'Rasm — faqat politsiya va ayol xodimga' : 'Rasm (kompaniya bazasidan)'}</div>`
      + `<p class="en lg b">${c.esc(p.name)} · ${p.age}</p>`
      + `<p class="ar lg" lang="ar" dir="rtl">${c.esc(CARDS.lost.ar[g][0])}</p>`
      + `<p class="ar" lang="ar" dir="rtl">${c.esc(CARDS.speaks.ar[g])}</p>`
      + (care ? `<p class="ar" lang="ar" dir="rtl">${c.esc(care)}</p>` : '')
      + `<p class="num">${c.esc(c.hotline)}</p><p class="id">ID: ${c.esc(p.id)} · HIKMAT TRAVEL</p></article>`
      + `${back('incident', c.esc(inc.id))}</div>`;
  },
};

export const rollView = {
  id: 'roll',
  render(c) {
    const q = c.squads[Number(c.s.params.squad) || 0];
    const rows = q.people.map((p) => `<button class="row" data-act="toggle-missing" data-id="${c.esc(p.id)}">${ava(c, p)}`
      + `<span class="row-main"><b>${c.esc(p.name)}</b><small>${p.phone === 'none' ? 'telefonsiz · ' : p.phone === 'button' ? 'tugmali tel. · ' : ''}`
      + `${p.sos ? '<b class="bad">YORDAM SOʻRADI</b>' : p.missing ? '<b class="bad">YOʻQ</b>' : 'bor'}</small></span></button>`).join('');
    return `<div class="pg-screen staff"><p class="lead">${q.index + 1}-oʻnlik · oʻnboshi: ${c.esc(q.captainName)}</p>`
      + `<p class="st-small">Oʻnboshi yuzma-yuz sanaydi va «10/10» bosadi; boshliq faqat kamchilikni koʻradi. Telefonsizlar ham shu yerda belgilanadi.</p>`
      + `<button class="primary wide" data-act="confirm-squad" data-squad="${q.index}">${q.confirmed ? '✓ Tasdiqlangan' : `${q.size - q.missing}/${q.size} — tasdiqlash`}</button>`
      + `${rows}<button class="ghost-btn" data-act="new-roll">Yangi yoʻqlama</button>${back()}</div>`;
  },
};

export const announceView = {
  id: 'announce',
  render(c) {
    const { esc, s } = c;
    const prayers = PRAYERS.map(([k, label]) => `<button data-act="ann-prayer" data-prayer="${k}" aria-pressed="${s.annPrayer === k}">${label}</button>`).join('');
    const points = c.city.meetingPoints.map((m) => `<button data-act="ann-gate" data-gate="${m.gate}" aria-pressed="${String(s.annGate) === String(m.gate)}">${m.gate}-darvoza</button>`).join('');
    const a = c.announcement;
    return `<div class="pg-screen staff"><p class="lead">Uchrashuv eʼloni</p>`
      + `<p class="st-small">Qaysi namozdan keyin</p><div class="chips">${prayers}</div>`
      + `<p class="st-small">Qaysi joy (faqat oldindan belgilangan tashqi nuqtalar)</p><div class="chips">${points}</div>`
      + `<section class="status"><p class="st-small">Ziyoratchi ilovasida (kirill):</p><p class="st-title">${esc(a.text.cyr)}</p>`
      + `<p class="st-small">SMS — tugmali telefonlarga (${a.sms.length}/70 belgi${a.sms.length > 70 ? ' — QISQARTIRING' : ''}):</p><p class="st-text">${esc(a.sms)}</p>`
      + `<p class="st-small">Telegram guruhiga nusxa:</p><p class="st-text">${esc(a.text.lat)}</p></section>`
      + `<button class="primary wide" data-act="announce">Yuborish (mashq): ilova ${c.reach.app} · SMS ${c.reach.sms}</button>`
      + (s.flash ? `<p class="st-small">${esc(s.flash)}</p>` : '') + `${back()}</div>`;
  },
};

export const roomsView = {
  id: 'rooms',
  render(c) {
    const rows = c.people.map((p) => `<label class="room-row"><span>${c.esc(p.name)}</span>`
      + `<input type="text" inputmode="numeric" maxlength="6" data-field="room" data-id="${c.esc(p.id)}" value="${c.esc(c.s.rooms[p.id] || p.room || '')}" aria-label="${c.esc(p.name)} xonasi"></label>`).join('');
    return `<div class="pg-screen staff"><p class="lead">Xona raqamlari</p>`
      + `<p class="st-small">${c.roomsDone}/${c.people.length} kiritildi. Kelgandan keyin 2 soat ichida (PLAN 4.6). Kompaniya mehmonxona roʻyxatini yuklashi ham mumkin.</p>`
      + `<div class="rooms">${rows}</div>${back()}</div>`;
  },
};

export const mapView = {
  id: 'map',
  render(c) {
    return `<div class="pg-screen staff"><p class="lead">${c.esc(c.cityName)} — xarita</p>`
      + `<div class="map-box">${c.mapSvg}<span class="map-osm">© OpenStreetMap</span></div>`
      + `<p class="st-small">Oq — mehmonxona, sariq — uchrashuv darvozasi, qizil — yordam soʻragan (oxirgi joyi). Oltin nuqtalar — tasdiqlangan darvozalar. Internetsiz ishlaydi.</p>`
      + `${back()}</div>`;
  },
};

export const handoverView = {
  id: 'handover',
  render(c) {
    const options = c.handoverOptions.map((name) => `<button class="row" data-act="handover" data-name="${c.esc(name)}">`
      + `<span class="row-main"><b>${c.esc(name)}</b></span>${c.s.handover === name ? '<span class="chev">✓</span>' : ''}</button>`).join('');
    return `<div class="pg-screen staff"><p class="lead">Navbatni berish</p>`
      + `<p class="st-small">Uxlaganda yoki band boʻlganda signallar shu odamga ham boradi. Navbatchi markaz har doim zaxirada.</p>`
      + `${options}<button class="row" data-act="handover" data-name=""><span class="row-main"><b>Oʻzimga qaytarish</b></span></button>${back()}</div>`;
  },
};

export const LEADER_VIEWS = Object.freeze([mainView, incidentView, seenView, sheetView, rollView, announceView, roomsView, mapView, handoverView]);

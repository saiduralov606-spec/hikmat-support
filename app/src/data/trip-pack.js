// Serverdan kelgan sayohat to'plami (my_pack RPC) → ilovalar ishlatadigan shakl (sample-trip.js bilan bir xil).
// To'plam qurilmada saqlanadi — keyin internetsiz ishlaydi (PLAN 9.2).
import { nameForms, initials } from '../core/uz.js';

const PACK_KEY = 'hamroh.pack';
export const CITY_NAMES = Object.freeze({ makkah: { cyr: 'Макка', lat: 'Makka' }, madinah: { cyr: 'Мадина', lat: 'Madina' } });
const HOTLINE_NAME = { cyr: 'Ишонч рақами', lat: 'Ishonch raqami' };
const EMPTY = { cyr: '', lat: '', ar: '' };

export function personFromPack(p, role) {
  if (!p) return null;
  const f = nameForms(p.name, p.forms || {});
  return {
    id: p.id, uid: p.uid, role: role || p.role, name: p.name, dat: f.dat, gen: f.gen, abl: f.abl,
    initial: initials(p.name), gender: p.gender, age: p.age, tier: p.tier, tel: p.phone || null,
  };
}

function city(id, c) {
  const points = (c.meetingPoints || []).map((m) => ({ gate: m.gate, gateName: { ...EMPTY, ...m.gateName }, hint: { cyr: '', lat: '', ...m.hint }, default: m.default }));
  const def = points.find((m) => m.default) || points[0] || null;
  const hotel = c.hotel || {};
  return {
    id,
    name: CITY_NAMES[id] || { cyr: id, lat: id },
    hotel: {
      name: { ...EMPTY, en: '', ...hotel.name }, address: { ar: '', en: '', ...hotel.address },
      phone: hotel.phone || '', nearestGate: hotel.nearestGate, room: hotel.room || '—', floor: hotel.floor || '—', point: hotel.point || null,
    },
    meeting: def
      ? { prayer: c.meetingPrayer || 'asr', gate: def.gate, gateName: def.gateName, hint: def.hint }
      : { prayer: c.meetingPrayer || 'asr', gate: hotel.nearestGate || '—', gateName: EMPTY, hint: { cyr: '', lat: '' } },
    meetingPoints: points,
    ravza: c.ravza || null,
  };
}

/** my_pack → { sample:false, cities, staff, personas:{[uid]: men}, companions, me } */
export function packToTrip(pack) {
  const cities = {};
  for (const [id, c] of Object.entries(pack.cities || {})) cities[id] = city(id, c);
  const me = pack.me;
  const head = pack.familyHead
    ? { ...personFromPack(pack.familyHead, 'family'), voice: pack.familyHead.voice && (pack.familyHead.voice.cyr || pack.familyHead.voice.lat) ? pack.familyHead.voice : null }
    : null;
  const persona = {
    ...personFromPack(me), seat: me.seat || '—', meds: me.meds || [], care: me.care || [], family: head,
  };
  const companions = (pack.companions || []).map((c) => ({
    ...personFromPack(c), key: c.uid, relation: c.relation, family: { name: me.name, voice: c.voice && (c.voice.cyr || c.voice.lat) ? c.voice : null },
  }));
  const staff = pack.staff || {};
  return {
    sample: false,
    company: pack.company,
    group: pack.group ? { name: pack.group.name, size: pack.group.size } : { name: { cyr: '', lat: '' }, size: 0 },
    hotline: { name: HOTLINE_NAME, initial: { cyr: '☎', lat: '☎' }, display: (pack.hotline && pack.hotline.display) || '', tel: (pack.hotline && pack.hotline.tel) || null },
    currentCity: pack.trip && cities[pack.trip.currentCity] ? pack.trip.currentCity : Object.keys(cities)[0],
    cities,
    bus: pack.trip ? pack.trip.bus : null,
    staff: { leader: personFromPack(staff.leader, 'leader'), assistant: personFromPack(staff.assistant, 'assistant') },
    personas: { [me.uid || 'me']: persona },
    companions,
    me: { role: me.role, uid: me.uid },
  };
}

/** Ilova ishlashi uchun yetishmayotgan narsalar (boshliq yoki admin to'ldiradi). */
export function packProblems(trip) {
  const list = [];
  if (!trip.cities[trip.currentCity]) list.push('city');
  else {
    const c = trip.cities[trip.currentCity];
    if (!c.hotel.name.ar && !c.hotel.name.en) list.push('hotel');
    if (!c.hotel.point) list.push('hotel-point');
    if (!c.meetingPoints.length) list.push('meeting');
  }
  if (!trip.staff.leader) list.push('leader');
  if (!trip.hotline.display) list.push('hotline');
  return list;
}
/** Bularsiz ilovani ochib bo'lmaydi. */
export const BLOCKING = Object.freeze(['city', 'leader']);

export function createPackStore(storage) {
  return {
    get() { try { return JSON.parse((storage && storage.getItem(PACK_KEY)) || 'null'); } catch { return null; } },
    set(pack) { try { if (storage) storage.setItem(PACK_KEY, JSON.stringify(pack)); } catch { /* xotirada */ } },
    clear() { try { if (storage) storage.removeItem(PACK_KEY); } catch { /* yo'q */ } },
  };
}

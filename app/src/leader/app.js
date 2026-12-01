// Boshliq (ellik boshi) ilovasi — Phase 0 prototipi (PLAN 6.3, M5).
// Ma'lumot: mashq serveri (hodisalar, e'lonlar) + namuna guruh. Holat qurilmada saqlanadi.
import { esc } from '../core/format.js';
import { createScreenApp } from '../shell/screen-app.js';
import { searchStep } from '../domain/search-protocol.js';
import { HOT_MONTHS } from '../domain/reminders.js';
import { afterPrayer } from '../pilgrim/texts.js';
import { projection, fitView, mapSvg, findGate, mapFor } from '../pilgrim/map/render.js';
import { sampleGroup } from './sample-group.js';
import { LEADER_VIEWS } from './views.js';

const KEY = 'hamroh.leader';
const ANNOUNCE_SMS_MAX = 70;

/** E'lon matnlari: ilovaga (kirill/lotin), tugmali telefonga SMS (kirill, ≤70 belgi). */
export function announcementTexts(prayer, gate) {
  const cyr = `${afterPrayer('cyr', prayer)}: ${gate}-дарвоза`;
  const lat = `${afterPrayer('lat', prayer)}: ${gate}-darvoza`;
  return { text: { cyr, lat }, sms: `Учрашув — ${cyr}. HIKMAT` };
}

/**
 * @param {Object} deps { root, trip, server, clock, storage, day(), city(), usage(), drill, onEvent, roster? }
 */
export function createLeaderApp(deps) {
  const { trip, server, clock } = deps;
  // Ro'yxat: haqiqiy rejimda serverdan (staff_board), sinovda — namuna guruh
  const demo = deps.roster ? null : sampleGroup(trip);
  const group = () => (deps.roster ? deps.roster() : demo);
  const saved = read() || {};
  const s = {
    mode: saved.mode === 'free' ? 'free' : 'organized',
    roll: saved.roll || { confirmed: [], missing: [] },
    rooms: saved.rooms || {},
    handover: saved.handover || '',
    annPrayer: 'asr',
    annGate: null,
    flash: '',
  };

  function read() {
    try { return JSON.parse((deps.storage && deps.storage.getItem(KEY)) || 'null'); } catch { return null; }
  }
  function save() {
    try { if (deps.storage) deps.storage.setItem(KEY, JSON.stringify({ mode: s.mode, roll: s.roll, rooms: s.rooms, handover: s.handover })); } catch { /* xotirada */ }
  }
  const city = () => trip.cities[deps.city()];
  const minutesSince = (at) => Math.max(0, Math.floor((clock.now() - at) / 60000));

  function incidents() {
    const month = Number(deps.day().date.slice(5, 7));
    return server.openIncidents().filter((i) => group().byId.has(i.pilgrimId)).map((i) => {
      const person = group().byId.get(i.pilgrimId);
      const elapsed = minutesSince(i.at);
      return { ...i, person, elapsed, step: searchStep({ elapsedMin: elapsed, tier: person.tier, hot: HOT_MONTHS.includes(month), medical: i.medical, owned: Boolean(i.owner) }) };
    }).sort((a, b) => Number(b.medical) - Number(a.medical) || a.at - b.at);
  }

  function squads(open) {
    const sosIds = new Set(open.map((i) => i.pilgrimId));
    return group().squads.map((q) => {
      const people = q.members.map((id) => {
        const p = group().byId.get(id);
        return { ...p, sos: sosIds.has(id), missing: sosIds.has(id) || s.roll.missing.includes(id) };
      });
      const missingPeople = people.filter((p) => p.missing);
      return {
        index: q.index, size: people.length, people, confirmed: s.roll.confirmed.includes(q.index),
        missing: missingPeople.length, missingNames: missingPeople.map((p) => p.name).join(', '),
        captainName: group().byId.get(q.captain).name,
      };
    });
  }

  function context(state) {
    const open = incidents();
    const sq = squads(open);
    const total = group().people.length;
    const pending = sq.filter((q) => !q.confirmed).reduce((n, q) => n + q.size, 0);
    const missing = sq.reduce((n, q) => n + q.missing, 0);
    const confirmedMissing = sq.filter((q) => q.confirmed).reduce((n, q) => n + q.missing, 0);
    const c = city();
    const gate = s.annGate || (c.meetingPoints && c.meetingPoints[0] ? c.meetingPoints[0].gate : c.meeting.gate);
    s.annGate = gate;
    const ann = announcementTexts(s.annPrayer, gate);
    const incidentId = state.params.id;
    const all = server.incidents().filter((i) => group().byId.has(i.pilgrimId));
    const raw = all.find((i) => i.id === incidentId);
    const incident = raw ? (open.find((i) => i.id === raw.id) || { ...raw, person: group().byId.get(raw.pilgrimId), elapsed: minutesSince(raw.at), step: { phase: 'call' } }) : null;
    return {
      esc, s: { ...s, params: state.params }, trip, city: c, cityName: c.name.lat, groupName: (trip.group && trip.group.name.lat) || '',
      leaderName: trip.staff.leader ? trip.staff.leader.name.lat : '', hotline: trip.hotline.display, people: group().people,
      incidents: open, incident, squads: sq,
      counts: { total, pending, missing, present: total - pending - confirmedMissing },
      announcement: ann,
      reach: { app: group().people.filter((p) => p.phone === 'smart').length, sms: group().people.filter((p) => p.phone === 'button').length },
      roomsDone: group().people.filter((p) => s.rooms[p.id] || p.room).length,
      handoverOptions: [...(trip.staff.assistant ? [trip.staff.assistant.name.lat] : []), ...sq.map((q) => q.captainName)],
      usage: deps.usage ? deps.usage() : 0,
      drillBadge: deps.drill ? '<button class="pg-drill" data-act="drill-badge">MASHQ</button>' : '',
      mapSvg: state.view === 'map' ? leaderMap(open) : '',
    };
  }

  function leaderMap(open) {
    const map = mapFor(deps.city(), () => app.render());
    if (!map) return '<div class="map-wait"><div class="spinner sm" aria-hidden="true"></div></div>';
    const c = city();
    const P = projection(map);
    const hotel = c.hotel.point ? { ...P.toXY(c.hotel.point), kind: 'hotel', label: 'H' } : null;
    const g = findGate(map, c.meeting.gate);
    const marks = [hotel, g ? { x: g.x, y: g.y, kind: 'meeting', label: String(c.meeting.gate) } : null]
      .concat(open.filter((i) => i.location).map((i) => ({ ...P.toXY(i.location), kind: 'sos', label: '!' }))).filter(Boolean);
    return mapSvg(map, { ...fitView(marks, 1.2), marks, gates: 'verified' }, esc);
  }

  let taps = [];
  const actions = {
    mode: (d) => { s.mode = d.mode === 'free' ? 'free' : 'organized'; save(); },
    // Haqiqiy rejimda «Кетяпман» bosgan — telefon egasi (boshliq yoki yordamchi)
    ack: (d) => { server.ack(d.id, deps.me || { role: 'leader', name: trip.staff.leader.name, initial: trip.staff.leader.initial }); },
    found: (d) => { server.found(d.id); },
    call: () => { if (deps.onEvent) deps.onEvent({ type: 'call' }); },
    copy: (d) => {
      s.flash = 'Nusxa olindi.';
      try { const p = globalThis.navigator && navigator.clipboard && navigator.clipboard.writeText(d.text); if (p && p.catch) p.catch(() => {}); } catch { s.flash = 'Matnni qoʻlda belgilab oling.'; }
    },
    share: (d) => {
      try { if (globalThis.navigator && navigator.share) navigator.share({ text: d.text }).catch(() => {}); else s.flash = 'Ulashish bu yerda ishlamaydi — nusxa oling.'; } catch { /* yo'q */ }
    },
    'toggle-missing': (d) => {
      const i = s.roll.missing.indexOf(d.id);
      if (i >= 0) s.roll.missing.splice(i, 1); else s.roll.missing.push(d.id);
      save();
    },
    'confirm-squad': (d) => {
      const n = Number(d.squad);
      if (!s.roll.confirmed.includes(n)) s.roll.confirmed.push(n);
      save();
    },
    'new-roll': () => { s.roll = { confirmed: [], missing: [] }; save(); },
    'ann-prayer': (d) => { s.annPrayer = d.prayer; s.flash = ''; },
    'ann-gate': (d) => { s.annGate = Number(d.gate); s.flash = ''; },
    announce: () => {
      const a = announcementTexts(s.annPrayer, s.annGate);
      server.announce({ city: deps.city(), prayer: s.annPrayer, gate: s.annGate, text: a.text, sms: a.sms });
      s.flash = '✓ Yuborildi (mashq): ziyoratchilar ilovasida «keyingi ish» oʻrnida chiqadi.';
    },
    handover: (d) => { s.handover = d.name || ''; save(); },
    'drill-badge': () => {
      const now = clock.now();
      taps = taps.filter((t) => now - t < 1500).concat(now);
      if (taps.length >= 3 && deps.onEvent) { taps = []; deps.onEvent({ type: 'facilitator' }); }
    },
  };
  const baseGo = (d, api) => { s.flash = ''; api.state.view = d.to; api.state.params = { ...d }; };

  const app = createScreenApp({
    root: deps.root,
    views: LEADER_VIEWS,
    actions: { ...actions, go: baseGo },
    context,
    key: () => JSON.stringify([server.openIncidents().map((i) => [i.id, i.status, i.owner && i.owner.role, i.medical, i.seen, Boolean(i.location)]),
      Math.floor(clock.now() / 60000), deps.city(), deps.usage ? deps.usage() : 0]),
    onField: (name, value, data, api) => {
      if (name === 'room') {
        s.rooms[data.id] = String(value).trim().slice(0, 6);
        save();
        // Haqiqiy rejim: serverga ham — ziyoratchining mehmonxona kartasida ko'rinadi
        const p = group().byId.get(data.id);
        if (server.setRoom && p && p.uid) Promise.resolve(server.setRoom(p.uid, s.rooms[data.id])).catch(() => {});
        api.render();
      }
    },
  });
  return { ...app, get group() { return group(); }, leaderState: s, announcementTexts };
}

export { ANNOUNCE_SMS_MAX };

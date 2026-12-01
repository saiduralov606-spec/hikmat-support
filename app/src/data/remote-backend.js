// Haqiqiy server (Supabase) — mashq serveri (drill-server.js) bilan bir xil interfeys, shuning uchun
// ziyoratchi, oila va boshliq ilovalari o'zgarishsiz ishlaydi.
// Holat har necha soniyada o'qiladi (polling): SOS ochiq bo'lsa — tez-tez. Keyinroq — Realtime (PLAN 11.4).
// Yozish (signal, «Кетяпман», e'lon) — RPC orqali; natija darhol keshga qo'llanadi, keyin server bilan solishtiriladi.

export const POLL_MS = Object.freeze({ pilgrim: 10000, pilgrimOpen: 4000, family: 8000, staff: 5000 });
const FEED = Object.freeze({ pilgrim: 'my_feed', family: 'family_board', staff: 'staff_board' });

/**
 * @param {Object} o
 * @param {Object} o.api        supabase-api.js
 * @param {'pilgrim'|'family'|'staff'} o.role
 * @param {Object} [o.timers]   { setTimeout, clearTimeout }
 */
export function createRemoteBackend({ api, role, timers = globalThis }) {
  const listeners = new Set();
  let incidents = new Map();
  let announcement = null;
  let familyMeeting = null;
  let people = [];
  let online = true;
  let timer = null;
  let stopped = true;
  let polling = null;

  const emit = (event) => listeners.forEach((fn) => fn(event));

  function mergeIncidents(list) {
    const next = new Map((list || []).map((i) => [i.id, i]));
    for (const [id, inc] of next) {
      const prev = incidents.get(id);
      if (inc.owner && (!prev || !prev.owner || prev.owner.uid !== inc.owner.uid)) emit({ type: 'owner', id, owner: inc.owner });
      if (inc.status === 'found' && (!prev || prev.status !== 'found')) emit({ type: 'found', id });
    }
    incidents = next;
  }

  async function poll() {
    if (polling) return polling;
    polling = (async () => {
      try {
        const data = await api.rpc(FEED[role]);
        online = true;
        mergeIncidents(data.incidents);
        if (role === 'pilgrim') {
          const annAt = announcement && announcement.at;
          announcement = data.announcement || null;
          if (announcement && announcement.at !== annAt) emit({ type: 'announce', announcement });
          const fm = JSON.stringify(familyMeeting);
          familyMeeting = data.familyMeeting || null;
          if (JSON.stringify(familyMeeting) !== fm) emit({ type: 'family-meeting' });
        }
        if (role === 'staff') people = data.people || [];
        emit({ type: 'sync' });
      } catch (e) {
        online = !e.offline ? online : false;
        emit({ type: 'sync-error', error: e });
      } finally {
        polling = null;
      }
    })();
    return polling;
  }

  function schedule() {
    if (stopped) return;
    const anyOpen = [...incidents.values()].some((i) => i.status !== 'found');
    const ms = role === 'pilgrim' ? (anyOpen ? POLL_MS.pilgrimOpen : POLL_MS.pilgrim) : POLL_MS[role];
    timer = timers.setTimeout(() => { poll().finally(schedule); }, ms);
  }

  const open = () => [...incidents.values()].filter((i) => i.status === 'open' || i.status === 'owned');

  const transport = {
    async send(item) {
      const payload = { ...(item.payload || {}) };
      const r = await api.rpc('ingest_event', { p_id: item.id, p_kind: item.kind, p_payload: payload });
      online = true;
      if (item.kind === 'sos' || (payload.sosId && incidents.has(payload.sosId))) poll();
      return { receivedAt: r && r.receivedAt ? Date.parse(r.receivedAt) : Date.now() };
    },
  };

  return {
    remote: true,
    transport,
    start() { if (!stopped) return; stopped = false; poll().finally(schedule); },
    stop() { stopped = true; if (timer) timers.clearTimeout(timer); timer = null; },
    poll,
    isOnline: () => online,
    setOnline() { /* haqiqiy tarmoq — sinovchi o'chira olmaydi */ },
    log: () => [],
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    incidents: () => [...incidents.values()],
    incident: (id) => incidents.get(id) || null,
    openIncidents: open,
    people: () => people.slice(),
    ack(id, owner) {
      const inc = incidents.get(id);
      if (inc && !inc.owner) { inc.owner = owner; inc.status = 'owned'; emit({ type: 'owner', id, owner }); }
      api.rpc('ack_incident', { p_id: id }).then(() => poll(), (error) => emit({ type: 'sync-error', error }));
      return true;
    },
    found(id) {
      const inc = incidents.get(id);
      if (inc && inc.status !== 'found') { inc.status = 'found'; emit({ type: 'found', id }); }
      api.rpc('found_incident', { p_id: id }).then(() => poll(), (error) => emit({ type: 'sync-error', error }));
      return true;
    },

    announce(m) {
      return api.rpc('post_announcement', {
        p_city: m.city, p_prayer: m.prayer, p_gate: m.gate, p_text_cyr: m.text.cyr, p_text_lat: m.text.lat, p_sms: m.sms || '',
      }).then(() => emit({ type: 'announce' }), (error) => { emit({ type: 'sync-error', error }); throw error; });
    },
    announcement: () => announcement,
    setFamilyMeeting(m) {
      familyMeeting = m ? { ...m } : null;
      emit({ type: 'family-meeting' });
      return api.rpc('set_family_meeting', { p_city: m.city, p_prayer: m.prayer, p_gate: m.gate })
        .catch((error) => { emit({ type: 'sync-error', error }); throw error; });
    },
    familyMeeting: () => familyMeeting,
    assist(r) {
      return api.rpc('request_assist', { p_person: r.personUid }).catch((error) => { emit({ type: 'sync-error', error }); throw error; });
    },
    assists: () => [],
    setRoom(personUid, room) {
      return api.rpc('staff_set_room', { p_person: personUid, p_room: room }).then(() => poll(), (error) => { emit({ type: 'sync-error', error }); throw error; });
    },
    reset() { /* haqiqiy serverni ilova tozalamaydi */ },
  };
}

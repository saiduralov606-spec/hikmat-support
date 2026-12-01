// Mashq serveri — Phase 0 prototipida haqiqiy server (Supabase, PLAN 11) o'rnida.
// Hech qayerga signal yoki qo'ng'iroq ketmaydi. Bitta qurilmada barcha rollar (ziyoratchi, oila, boshliq)
// bir xil «server»ni ko'radi: ziyoratchi SOS bersa — boshliq ekranida chiqadi, boshliq «Кетяпман» bossa —
// ziyoratchiga yetadi. Holat qurilmada saqlanadi (rol almashganda yo'qolmaydi).
// Server idempotent: bir xil ID qayta kelsa, bitta yozuv qoladi (haqiqiy server ham shunday ishlaydi).

const KEY = 'hamroh.server';
const empty = () => ({ log: [], incidents: {}, announcement: null, familyMeeting: null, assists: [] });

export function createDrillServer({ now, schedule, latencyMs = 700, storage = null }) {
  let online = true;
  const listeners = new Set();
  let db = load();

  function load() {
    try {
      const raw = storage && storage.getItem(KEY);
      return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
    } catch {
      return empty();
    }
  }
  function save() {
    try { if (storage) storage.setItem(KEY, JSON.stringify(db)); } catch { /* xotirada qoladi */ }
  }
  const emit = (event) => listeners.forEach((fn) => fn(event));

  /** Navbatdan kelgan yozuvni hodisalarga qo'llash. */
  function apply(item) {
    const p = item.payload || {};
    const inc = db.incidents[p.sosId];
    switch (item.kind) {
      case 'sos':
        db.incidents[item.id] = {
          id: item.id, pilgrimId: p.pilgrimId, gender: p.gender, by: p.by || 'self', at: p.at || item.createdAt,
          status: 'open', owner: null, medical: false, seen: null, location: null, drill: p.drill !== false,
        };
        break;
      case 'sos-medical': if (inc) inc.medical = true; break;
      case 'sos-seen': if (inc) inc.seen = p.answer; break;
      case 'sos-location': if (inc) inc.location = { lat: p.lat, lng: p.lng, accuracy: p.accuracy, at: p.at }; break;
      default: break;
    }
  }

  const transport = {
    send(item) {
      return new Promise((resolve, reject) => {
        schedule(() => {
          if (!online) {
            const error = new Error('offline');
            error.offline = true;
            reject(error);
            return;
          }
          const receivedAt = now();
          if (!db.log.some((x) => x.id === item.id)) {
            db.log.push({ ...item, receivedAt });
            apply(item);
            save();
            emit({ type: 'received', item });
          }
          resolve({ receivedAt });
        }, online ? latencyMs : 30);
      });
    },
  };

  return {
    transport,
    isOnline: () => online,
    setOnline(value) { online = Boolean(value); },
    log: () => db.log.slice(),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    // ---------- hodisalar (navbatchi, boshliq, oila ko'radi) ----------
    incidents: () => Object.values(db.incidents),
    incident: (id) => db.incidents[id] || null,
    openIncidents: () => Object.values(db.incidents).filter((i) => i.status === 'open' || i.status === 'owned'),
    /** «Кетяпман»: birinchi bosgan — hodisa egasi (PLAN 4.1). */
    ack(id, owner) {
      const inc = db.incidents[id];
      if (!inc || inc.status === 'found') return false;
      if (!inc.owner) { inc.owner = owner; inc.ownedAt = now(); inc.status = 'owned'; }
      save();
      emit({ type: 'owner', id, owner: inc.owner });
      return true;
    },
    found(id) {
      const inc = db.incidents[id];
      if (!inc || inc.status === 'found') return false;
      inc.status = 'found';
      inc.foundAt = now();
      save();
      emit({ type: 'found', id });
      return true;
    },

    // ---------- boshliq e'loni, oila uchrashuv joyi, ayol yordamchini chaqirish ----------
    announce(message) { db.announcement = { ...message, at: now() }; save(); emit({ type: 'announce', announcement: db.announcement }); },
    announcement: () => db.announcement,
    setFamilyMeeting(meeting) { db.familyMeeting = meeting ? { ...meeting, at: now() } : null; save(); emit({ type: 'family-meeting' }); },
    familyMeeting: () => db.familyMeeting,
    assist(request) { db.assists.push({ ...request, at: now() }); save(); emit({ type: 'assist' }); },
    assists: () => db.assists.slice(),

    reset() { db = empty(); save(); emit({ type: 'reset' }); },
  };
}

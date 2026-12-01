// «Keyingi ish» — bosh ekrandagi 5-plitka (PLAN 6.1). Bitta joyda eng muhim bittasi ko'rsatiladi,
// shuning uchun ekran 5 elementdan oshmaydi. Sof funksiya: vaqt va tasdiqlar tashqaridan.
//
// Ustuvorlik: avtobus → boshliq e'loni → uchrashuvga oz qoldi → Ravza → dori → suv (issiqda) → uchrashuv joyi.
// Uchrashuv joyi: oila boshlig'i tanlagan (boshliqning tashqi nuqtalaridan) yoki guruhniki.

export const BUS_BEFORE_MIN = 20;
export const BUS_AFTER_MIN = 5;
export const PRAYER_BEFORE_MIN = 30;
export const RAVZA_BEFORE_MIN = 60;
export const MED_WINDOW_MIN = 180;
export const WATER_EVERY_MIN = 90;
/** Makka va Madinada issiq oylar (taxminan aprel–oktabr). */
export const HOT_MONTHS = Object.freeze([4, 5, 6, 7, 8, 9, 10]);

const medKey = (date, time) => `${date}@${time}`;
export { medKey };

/**
 * @param {Object} s
 * @param {string} s.date       'YYYY-MM-DD' (mahalliy)
 * @param {number} s.now        kun boshidan daqiqa
 * @param {Object} s.times      prayerTimes() natijasi
 * @param {Object} s.city       sayohat to'plamidagi joriy shahar (meeting, ravza)
 * @param {Object} [s.bus]      { departAt: 'HH:MM', ... } — bugungi avtobus
 * @param {Object} s.persona    { gender, meds?: [{ id, name, times:['08:00'] }] }
 * @param {Object} s.acks       { meds: string[] (medKey), waterAt: number|null (daqiqa, bugun) }
 * @param {Object|null} [s.announcement]  boshliq e'loni (faqat amal qilayotgani)
 * @param {Object|null} [s.meeting]       uchrashuv joyi (oila tanlagani yoki guruhniki)
 * @param {(hm:string)=>number} s.parse
 * @returns {Array<Object>} ustuvorlik bo'yicha; [0] — ko'rsatiladigani (oxirgisi doim 'meeting')
 */
export function upcoming(s) {
  const list = [];
  const { now } = s;

  if (s.bus && s.bus.departAt) {
    const left = s.parse(s.bus.departAt) - now;
    if (left <= BUS_BEFORE_MIN && left >= -BUS_AFTER_MIN) list.push({ kind: 'bus', minutesLeft: left, bus: s.bus });
  }

  if (s.announcement) list.push({ kind: 'announce', announcement: s.announcement });

  const meeting = s.meeting || s.city.meeting;
  if (meeting && meeting.prayer && s.times[meeting.prayer] != null) {
    const left = s.times[meeting.prayer] - now;
    if (left >= 0 && left <= PRAYER_BEFORE_MIN) list.push({ kind: 'prayer-soon', minutesLeft: left, prayer: meeting.prayer, meeting });
  }

  const ravza = s.city.ravza && s.city.ravza[s.persona.gender];
  if (ravza) {
    const left = s.parse(ravza) - now;
    if (left >= 0 && left <= RAVZA_BEFORE_MIN) list.push({ kind: 'ravza', minutesLeft: left, at: ravza });
  }

  for (const med of s.persona.meds || []) {
    for (const time of med.times) {
      const since = now - s.parse(time);
      if (since >= 0 && since <= MED_WINDOW_MIN && !s.acks.meds.includes(medKey(s.date, time))) {
        list.push({ kind: 'med', med, time, key: medKey(s.date, time) });
      }
    }
  }

  const month = Number(s.date.slice(5, 7));
  const daytime = now >= 10 * 60 && now <= 17 * 60;
  const waterDue = s.acks.waterAt == null || now - s.acks.waterAt >= WATER_EVERY_MIN;
  if (HOT_MONTHS.includes(month) && daytime && waterDue) list.push({ kind: 'water' });

  list.push({ kind: 'meeting', meeting });
  return list;
}

// ---------- Tavof va sa'y sanagichi ----------
export const LAPS = 7;
export const initialCounter = () => ({ mode: 'tawaf', count: 0 });

export function reduceCounter(state, action) {
  switch (action.type) {
    case 'mode':
      return action.mode === state.mode || !['tawaf', 'say'].includes(action.mode) ? state : { mode: action.mode, count: 0 };
    case 'inc':
      return state.count >= LAPS ? state : { ...state, count: state.count + 1 };
    case 'dec':
      return state.count <= 0 ? state : { ...state, count: state.count - 1 };
    case 'reset':
      return { ...state, count: 0 };
    default:
      return state;
  }
}

/** Sa'yning navbatdagi yo'li: 1, 3, 5, 7 — Safodan Marvaga; 2, 4, 6 — Marvadan Safoga. */
export const sayLeg = (lapNumber) => (lapNumber % 2 === 1 ? 'safa-marwa' : 'marwa-safa');

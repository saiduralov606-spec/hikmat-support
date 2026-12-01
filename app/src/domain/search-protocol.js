// Adashganda qidiruv tartibi (PLAN 4.7): vaqt o'tishi bilan «hozir nima qilish kerak».
// Boshliq va navbatchi ekranida bitta aniq keyingi qadam ko'rsatiladi. Sof funksiya.
// Qizil daraja va yoz issig'ida kasalxona 20-daqiqada tekshiriladi, qolganlarda — 60-daqiqada.

export const PHASES = Object.freeze(['call', 'enroute', 'search', 'hospital', 'wide', 'official']);

/**
 * @param {Object} s
 * @param {number} s.elapsedMin   signaldan beri daqiqa
 * @param {'green'|'yellow'|'red'} s.tier
 * @param {boolean} s.hot         yoz mavsumi
 * @param {boolean} s.medical     «МАЗАМ ЙЎҚ» bosilgan
 * @param {boolean} s.owned       kimdir «Кетяпман» bosgan
 * @returns {{ phase: string, hospitalAt: number }}
 */
export function searchStep(s) {
  const hospitalAt = s.tier === 'red' || s.hot ? 20 : 60;
  if (s.medical) return { phase: 'medical', hospitalAt };
  const m = s.elapsedMin;
  if (m < 2) return { phase: s.owned ? 'enroute' : 'call', hospitalAt };
  if (m < 10) return { phase: 'enroute', hospitalAt };
  if (m < 20) return { phase: 'search', hospitalAt };
  if (m < 60) return { phase: hospitalAt === 20 ? 'hospital' : 'wide', hospitalAt };
  return { phase: 'official', hospitalAt };
}

/** Xodimlar ekrani uchun (lotin). */
export const PHASE_TEXT = Object.freeze({
  medical: 'MAZAM YOʻQ: navbatchi 911 / 937 ga qoʻngʻiroq qiladi. Eng yaqin odam darhol borsin.',
  call: 'Navbatchi ziyoratchiga qoʻngʻiroq qilmoqda. Eng yaqin odam «Ketyapman» bossin.',
  enroute: 'Hodisa egasi yoʻlda. Guruh joyidan qimirlamasin. Ziyoratchi bilan aloqada qoling.',
  search: 'Juft-juft oxirgi yoʻlni qayta yuring. «Kimdir koʻrdimi?» yuboring (ayol rasmi — faqat ayollarga).',
  hospital: 'Kasalxona va tibbiy punktlar tekshirilsin (937). Boshliq arabcha varaqa bilan Adashganlar boʻlimiga.',
  wide: 'Arabcha varaqa bilan Adashganlar boʻlimiga. Mehmonxona qabulxonasi, Saudiyadagi agent, boshqa boshliqlar xabardor.',
  official: 'Politsiya (911), Umra operatori, barcha kasalxonalar. Oilaga faqat kompaniya xabar beradi.',
});

// O'zbekcha: lotin → kirill (ism uchun taklif; admin tuzatishi mumkin) va kelishik qo'shimchalari.
// Sof funksiyalar. Ilova matnlari qo'lda yoziladi (PLAN 9.4) — bu faqat bazaga kiritiladigan ismlar uchun.

// Uzunroq birikmalar birinchi
const PAIRS = [
  ['shch', 'щ'], ['sh', 'ш'], ['ch', 'ч'], ['yo', 'ё'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'], ['ts', 'ц'],
  ["o'", 'ў'], ["g'", 'ғ'],
];
const SINGLE = {
  a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о',
  p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'с', w: 'в',
};

/** «Muhabbat opa» → «Муҳаббат опа», «Gʻayrat» → «Ғайрат», «Ergash» → «Эргаш». */
export function latToCyr(text) {
  const src = String(text || '').replace(/[ʻ‘’`]/g, "'").replace(/ʼ/g, "'");
  let out = '';
  let i = 0;
  while (i < src.length) {
    const rest = src.slice(i).toLowerCase();
    const prev = i === 0 ? ' ' : src[i - 1];
    const wordStart = !/[A-Za-z']/.test(prev);
    let matched = false;
    for (const [lat, cyr] of PAIRS) {
      if (rest.startsWith(lat)) {
        const piece = src.slice(i, i + lat.length);
        out += piece[0] === piece[0].toUpperCase() && /[A-Z]/.test(piece[0]) ? cyr.toUpperCase() : cyr;
        i += lat.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    const ch = src[i];
    const lower = ch.toLowerCase();
    if (lower === "'") { out += 'ъ'; i += 1; continue; } // tutuq belgisi
    let cyr = SINGLE[lower];
    if (lower === 'e' && wordStart) cyr = 'э';
    out += cyr ? (ch !== lower ? cyr.toUpperCase() : cyr) : ch;
    i += 1;
  }
  return out;
}

/** Oxirgi so'zning oxirgi tovushi bo'yicha jo'nalish qo'shimchasi: -га/-ка/-қа. */
function dativeSuffix(word, script) {
  const w = word.toLowerCase();
  if (script === 'cyr') {
    if (/[кг]$/.test(w)) return 'ка';
    if (/[қғ]$/.test(w)) return 'қа';
    return 'га';
  }
  if (/g[ʻ'‘’]$/.test(w) || /q$/.test(w)) return 'qa';
  if (/[kg]$/.test(w)) return 'ka';
  return 'ga';
}

/** { dat, gen, abl } — «Жасурга», «Жасурнинг», «Жасурдан». Bazada qo'lda yozilgan shakl bo'lsa — u ustun. */
export function nameForms(name, given = {}) {
  const make = (script) => {
    const n = String(name[script] || '').trim();
    return {
      dat: n ? n + dativeSuffix(n, script) : '',
      gen: n ? n + (script === 'cyr' ? 'нинг' : 'ning') : '',
      abl: n ? n + (script === 'cyr' ? 'дан' : 'dan') : '',
    };
  };
  const cyr = make('cyr');
  const lat = make('lat');
  const pick = (k) => ({ cyr: (given[k] && given[k].cyr) || cyr[k], lat: (given[k] && given[k].lat) || lat[k] });
  return { dat: pick('dat'), gen: pick('gen'), abl: pick('abl') };
}

export const initials = (name) => ({ cyr: String(name.cyr || '?').trim()[0] || '?', lat: String(name.lat || '?').trim()[0] || '?' });


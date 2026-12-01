// Ziyoratchi ilovasi matnlari — qo'lda, ikki yozuvda (PLAN 9.4). Kirill — standart, lotin — tanlov.
// Qoidalar (tests/pilgrim.test.mjs tekshiradi): ikkala yozuvda kalitlar va {o'zgaruvchilar} bir xil;
// kirill matnda lotin harfi yo'q, lotin matnda kirill harfi yo'q. Ona tili o'zbek bo'lgan odam ko'rib chiqadi.
import { esc } from '../core/format.js';

export const SCRIPTS = Object.freeze(['cyr', 'lat']);

export const TEXTS = Object.freeze({
  cyr: {
    'top.drill': 'МАШҚ',
    'home.sos': 'АДАШДИМ',
    'home.sos_hint': 'Бир марта босинг',
    'home.call': 'Қўнғироқ',
    'home.hotel': 'МЕҲМОНХОНАМ',
    'home.room': 'Хона {room}',
    'home.meet': '{when} учрашамиз:',
    'gate': '{n}-дарвоза',
    'ready.loading': 'Тайёрланмоқда…',
    'ready.keep': 'Илова ёпилмасин.',
    'ready.done': '✓ Тайёр — интернетсиз ҳам ишлайди',
    'ready.go': 'ДАВОМ ЭТИШ',
    'ready.fail': 'Тайёрлаб бўлмади. Интернетни текширинг.',
    'ready.retry': 'ҚАЙТА УРИНИШ',
    'count.title': 'Хабар {s} сониядан кейин кетади',
    'count.to': 'Хабар {names} ва навбатчига боради.',
    'count.cancel': 'Йўқ, адашмадим',
    'sos.sending': 'Хабар юборилмоқда…',
    'sos.sent': 'Хабар кетди.',
    'sos.stay': 'Четга ўтиб, шу ерда туринг.',
    'sos.will_call': 'Ҳозир сизга қўнғироқ қилишади — телефонни қўлда ушланг.',
    'sos.voice': '{name} овози',
    'sos.owner_leader': '{name} сизни топади. Шу ерда туринг.',
    'sos.owner_other': '{name} келяпти. Шу ерда туринг.',
    'sos.offline': 'Интернет йўқ.',
    'sos.calling': 'Ишонч рақамига қўнғироқ қилинмоқда…',
    'sos.call_now': 'ҚЎНҒИРОҚ ҚИЛИНГ',
    'sos.queued': 'Хабар сақланди — интернет келиши билан кетади.',
    'sos.delivered_late': '✓ Хабар етиб борди.',
    'sos.medical': 'МАЗАМ ЙЎҚ',
    'sos.show': 'КЎРСАТИШ',
    'seen.q': 'Нимани кўряпсиз?',
    'seen.kaaba': 'Каъба',
    'seen.tower': 'Соат минораси',
    'seen.street': 'Кўча',
    'seen.unknown': 'БИЛМАЙМАН',
    'seen.done': '✓ Жавобингиз кетди.',
    'show.lead': 'Телефонни полиция ёки аёл ходимга кўрсатинг.',
    'back': 'Орқага',
    'med.lead': 'Буни атрофдагиларга кўрсатинг.',
    'med.sent': '✓ Навбатчига хабар кетди.',
    'hotel.lead': 'Таксичига кўрсатинг',
    'hotel.room': 'Хона {room} · {floor}-қават',
    'meet.title': '{when} учрашамиз',
    'meet.hold': 'Сизни 30 дақиқа кутамиз.',
    'call.calling': 'Қўнғироқ қилинмоқда…',
    'call.drill': 'Машқ: ҳақиқий қўнғироқ қилинмайди.',
    'call.end': 'ТУГАТИШ',
    'found.title': 'Ҳаммаси жойида.',
    'found.ok': 'ЯХШИ',
    'sample': 'НАМУНА',
  },
  lat: {
    'top.drill': 'MASHQ',
    'home.sos': 'ADASHDIM',
    'home.sos_hint': 'Bir marta bosing',
    'home.call': 'Qoʻngʻiroq',
    'home.hotel': 'MEHMONXONAM',
    'home.room': 'Xona {room}',
    'home.meet': '{when} uchrashamiz:',
    'gate': '{n}-darvoza',
    'ready.loading': 'Tayyorlanmoqda…',
    'ready.keep': 'Ilova yopilmasin.',
    'ready.done': '✓ Tayyor — internetsiz ham ishlaydi',
    'ready.go': 'DAVOM ETISH',
    'ready.fail': 'Tayyorlab boʻlmadi. Internetni tekshiring.',
    'ready.retry': 'QAYTA URINISH',
    'count.title': 'Xabar {s} soniyadan keyin ketadi',
    'count.to': 'Xabar {names} va navbatchiga boradi.',
    'count.cancel': 'Yoʻq, adashmadim',
    'sos.sending': 'Xabar yuborilmoqda…',
    'sos.sent': 'Xabar ketdi.',
    'sos.stay': 'Chetga oʻtib, shu yerda turing.',
    'sos.will_call': 'Hozir sizga qoʻngʻiroq qilishadi — telefonni qoʻlda ushlang.',
    'sos.voice': '{name} ovozi',
    'sos.owner_leader': '{name} sizni topadi. Shu yerda turing.',
    'sos.owner_other': '{name} kelyapti. Shu yerda turing.',
    'sos.offline': 'Internet yoʻq.',
    'sos.calling': 'Ishonch raqamiga qoʻngʻiroq qilinmoqda…',
    'sos.call_now': 'QOʻNGʻIROQ QILING',
    'sos.queued': 'Xabar saqlandi — internet kelishi bilan ketadi.',
    'sos.delivered_late': '✓ Xabar yetib bordi.',
    'sos.medical': 'MAZAM YOʻQ',
    'sos.show': 'KOʻRSATISH',
    'seen.q': 'Nimani koʻryapsiz?',
    'seen.kaaba': 'Kaʼba',
    'seen.tower': 'Soat minorasi',
    'seen.street': 'Koʻcha',
    'seen.unknown': 'BILMAYMAN',
    'seen.done': '✓ Javobingiz ketdi.',
    'show.lead': 'Telefonni politsiya yoki ayol xodimga koʻrsating.',
    'back': 'Orqaga',
    'med.lead': 'Buni atrofdagilarga koʻrsating.',
    'med.sent': '✓ Navbatchiga xabar ketdi.',
    'hotel.lead': 'Taksichiga koʻrsating',
    'hotel.room': 'Xona {room} · {floor}-qavat',
    'meet.title': '{when} uchrashamiz',
    'meet.hold': 'Sizni 30 daqiqa kutamiz.',
    'call.calling': 'Qoʻngʻiroq qilinmoqda…',
    'call.drill': 'Mashq: haqiqiy qoʻngʻiroq qilinmaydi.',
    'call.end': 'TUGATISH',
    'found.title': 'Hammasi joyida.',
    'found.ok': 'YAXSHI',
    'sample': 'NAMUNA',
  },
});

/**
 * Begona odamga ko'rsatiladigan kartalar: arabcha (erkak va ayol shakli alohida) va inglizcha (PLAN 5).
 * DIQQAT: ona tili arab bo'lgan odam tekshirmaguncha faqat sinov uchun.
 */
export const CARDS = Object.freeze({
  lost: {
    ar: {
      m: ['أنا معتمر من أوزبكستان.', 'لا أتكلم العربية.', 'أرجو الاتصال بهذا الرقم:'],
      f: ['أنا معتمرة من أوزبكستان.', 'لا أتكلم العربية.', 'أرجو الاتصال بهذا الرقم:'],
    },
    arTail: 'أو إيصالي إلى مكتب إرشاد التائهين.',
    en: ['I am an Umrah pilgrim from Uzbekistan.', 'I do not speak Arabic.', 'Please call this number:'],
    enTail: 'or take me to the Lost Persons Office.',
  },
  speaks: { ar: { m: 'يتكلم الأوزبكية فقط', f: 'تتكلم الأوزبكية فقط' }, en: 'Speaks Uzbek only' },
  medical: { ar: 'أحتاج إلى إسعاف', en: 'I need an ambulance', numbers: '911 · 937' },
  hotel: {
    ar: 'أرجو إيصالي إلى هذا الفندق — المجموعة تدفع الأجرة عند الوصول',
    en: 'Please take me to this hotel. My group will pay the fare on arrival.',
    gate: { ar: 'أقرب باب', en: 'Nearest gate' },
    phone: { ar: 'هاتف الفندق', en: 'Hotel phone' },
    room: { ar: 'الغرفة', en: 'Room' },
  },
});

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
/** 79 → '٧٩' — darvoza raqami ikkala shaklda ko'rsatiladi (PLAN 8.1). */
export const arabicDigits = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

/** Tarjima funksiyasi: matn ishonchli, {o'zgaruvchilar} har doim escape qilinadi. */
export function createTx(script) {
  const dict = TEXTS[script] || TEXTS.cyr;
  return function tx(key, vars) {
    const value = dict[key];
    if (typeof value !== 'string') return `[${key}]`;
    return value.replace(/\{([a-z]+)\}/g, (match, name) => (vars && vars[name] != null ? esc(vars[name]) : match));
  };
}

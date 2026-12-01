// Oila boshlig'i ekrani matnlari — qo'lda, ikki yozuvda (PLAN 9.4). Kirill — standart.
import { esc } from '../core/format.js';

export const FAMILY_TEXTS = Object.freeze({
  cyr: {
    'title': 'оила бошлиғи',
    'ok': 'Ҳаммаси жойида',
    'sos': 'ЁРДАМ СЎРАДИ · {m} дақ олдин',
    'by_me': 'Сиз хабар бердингиз · {m} дақ олдин',
    'coming': '{name} келяпти',
    'nobody': 'Навбатчи қўнғироқ қилмоқда',
    'found': '✓ Топилди',
    'call': 'Қўнғироқ',
    'didnt_f': 'ОЙИМ КЕЛМАДИ',
    'didnt_m': 'ДАДАМ КЕЛМАДИ',
    'assist': 'Ёрдамчи опа керак',
    'assist_sent': '✓ Дилноза опага хабар кетди',
    'meet': 'Намоздан кейин шу ерда учрашамиз',
    'meet_lead': 'Қайси намоздан кейин?',
    'meet_where': 'Қаерда? (бошлиқ белгилаган жойлар)',
    'meet_send': 'ЮБОРИШ',
    'meet_sent': '✓ Ота-онангиз экранига юборилди',
    'voice': 'Овозимни ёзиш',
    'voice_lead': 'Шу гапни ўз овозингиз билан ёзинг. Онангиз ёки отангиз «АДАШДИМ» босганда эшитади.',
    'rec': '● ЁЗИШ',
    'stop': '■ ТЎХТАТИШ',
    'play': '▶ ЭШИТИШ',
    'saved': '✓ Сақланди',
    'no_mic': 'Бу ерда микрофон ишламайди. Телефонда очинг.',
    'map': 'Харита',
    'back': 'Орқага',
    'mother': 'ойим',
    'father': 'дадам',
  },
  lat: {
    'title': 'oila boshligʻi',
    'ok': 'Hammasi joyida',
    'sos': 'YORDAM SOʻRADI · {m} daq oldin',
    'by_me': 'Siz xabar berdingiz · {m} daq oldin',
    'coming': '{name} kelyapti',
    'nobody': 'Navbatchi qoʻngʻiroq qilmoqda',
    'found': '✓ Topildi',
    'call': 'Qoʻngʻiroq',
    'didnt_f': 'OYIM KELMADI',
    'didnt_m': 'DADAM KELMADI',
    'assist': 'Yordamchi opa kerak',
    'assist_sent': '✓ Dilnoza opaga xabar ketdi',
    'meet': 'Namozdan keyin shu yerda uchrashamiz',
    'meet_lead': 'Qaysi namozdan keyin?',
    'meet_where': 'Qayerda? (boshliq belgilagan joylar)',
    'meet_send': 'YUBORISH',
    'meet_sent': '✓ Ota-onangiz ekraniga yuborildi',
    'voice': 'Ovozimni yozish',
    'voice_lead': 'Shu gapni oʻz ovozingiz bilan yozing. Onangiz yoki otangiz «ADASHDIM» bosganda eshitadi.',
    'rec': '● YOZISH',
    'stop': '■ TOʻXTATISH',
    'play': '▶ ESHITISH',
    'saved': '✓ Saqlandi',
    'no_mic': 'Bu yerda mikrofon ishlamaydi. Telefonda oching.',
    'map': 'Xarita',
    'back': 'Orqaga',
    'mother': 'oyim',
    'father': 'dadam',
  },
});

export function createFamilyTx(script) {
  const dict = FAMILY_TEXTS[script] || FAMILY_TEXTS.cyr;
  return (key, vars) => {
    const value = dict[key];
    if (typeof value !== 'string') return `[${key}]`;
    return value.replace(/\{([a-z]+)\}/g, (m, name) => (vars && vars[name] != null ? esc(vars[name]) : m));
  };
}

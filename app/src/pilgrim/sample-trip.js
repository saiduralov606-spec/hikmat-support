// НАМУНА — Phase 0 prototipi uchun xayoliy sayohat to'plami (PLAN 8.7 namunasi asosida).
// Haqiqiy mehmonxona, odam yoki telefon raqami emas. Raqamlar ataylab yashirilgan (•).
// Haqiqiy to'plam MVP'da serverdan keladi va qurilmada saqlanadi (PLAN 9.2).

export const SAMPLE_TRIP = Object.freeze({
  sample: true,
  hotline: {
    name: { cyr: 'Ишонч рақами', lat: 'Ishonch raqami' },
    initial: { cyr: '☎', lat: '☎' },
    display: '+966 •• ••• ••••',
    tel: null,
  },
  hotel: {
    name: { cyr: '«Нур» меҳмонхонаси', lat: '«Nur» mehmonxonasi', ar: 'فندق النور', en: 'Al Noor Hotel' },
    address: { ar: 'شارع إبراهيم الخليل، مكة المكرمة', en: 'Ibrahim Al Khalil St., Makkah' },
    phone: '+966 •• ••• ••••',
    nearestGate: 79,
    room: '1204',
    floor: 12,
  },
  meeting: {
    when: { cyr: 'Асрдан кейин', lat: 'Asrdan keyin' },
    gate: 79,
    gateName: { cyr: 'Қирол Фаҳд дарвозаси', lat: 'Qirol Fahd darvozasi', ar: 'باب الملك فهد' },
    hint: { cyr: 'Дарвоза ташқарисида, гуруҳ байроғи ёнида.', lat: 'Darvoza tashqarisida, guruh bayrogʻi yonida.' },
  },
  staff: {
    leader: {
      role: 'leader',
      name: { cyr: 'Ҳамидулла ака', lat: 'Hamidulla aka' },
      dat: { cyr: 'Ҳамидулла акага', lat: 'Hamidulla akaga' },
      initial: { cyr: 'Ҳ', lat: 'H' },
      tel: null,
    },
    assistant: {
      role: 'assistant',
      name: { cyr: 'Дилноза опа', lat: 'Dilnoza opa' },
      dat: { cyr: 'Дилноза опага', lat: 'Dilnoza opaga' },
      initial: { cyr: 'Д', lat: 'D' },
      tel: null,
    },
  },
  personas: {
    muhabbat: {
      id: 'HT-2612-A-017',
      name: { cyr: 'Муҳаббат опа', lat: 'Muhabbat opa' },
      gender: 'f',
      age: 64,
      family: {
        role: 'family',
        name: { cyr: 'Жасур', lat: 'Jasur' },
        dat: { cyr: 'Жасурга', lat: 'Jasurga' },
        gen: { cyr: 'Жасурнинг', lat: 'Jasurning' },
        initial: { cyr: 'Ж', lat: 'J' },
        tel: null,
        voice: { cyr: 'Ойи, қўрқманг. Шу ерда туринг. Сизни топамиз.', lat: 'Oyi, qoʻrqmang. Shu yerda turing. Sizni topamiz.' },
      },
    },
    abdurahmon: {
      id: 'HT-2612-A-018',
      name: { cyr: 'Абдураҳмон ака', lat: 'Abdurahmon aka' },
      gender: 'm',
      age: 71,
      family: {
        role: 'family',
        name: { cyr: 'Жасур', lat: 'Jasur' },
        dat: { cyr: 'Жасурга', lat: 'Jasurga' },
        gen: { cyr: 'Жасурнинг', lat: 'Jasurning' },
        initial: { cyr: 'Ж', lat: 'J' },
        tel: null,
        voice: { cyr: 'Дада, қўрқманг. Шу ерда туринг. Сизни топамиз.', lat: 'Dada, qoʻrqmang. Shu yerda turing. Sizni topamiz.' },
      },
    },
  },
});

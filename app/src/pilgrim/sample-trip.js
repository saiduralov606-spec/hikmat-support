// НАМУНА — Phase 0 prototipi uchun xayoliy sayohat to'plami (PLAN 8.7 namunasi asosida).
// Haqiqiy mehmonxona, odam yoki telefon raqami emas. Raqamlar ataylab yashirilgan (•).
// Mehmonxona nuqtalari ham xayoliy (haqiqiy ko'chalar ustida, namuna uchun). Darvoza nuqtalari — OpenStreetMap'dan.
// Haqiqiy to'plam MVP'da serverdan keladi va qurilmada saqlanadi (PLAN 9.2).

const HIDDEN = '+966 •• ••• ••••';

export const SAMPLE_TRIP = Object.freeze({
  sample: true,
  group: { name: { cyr: 'А гуруҳ', lat: 'A guruh' }, size: 50 },
  hotline: { name: { cyr: 'Ишонч рақами', lat: 'Ishonch raqami' }, initial: { cyr: '☎', lat: '☎' }, display: HIDDEN, tel: null },
  currentCity: 'makkah',
  cities: {
    makkah: {
      id: 'makkah',
      name: { cyr: 'Макка', lat: 'Makka' },
      hotel: {
        name: { cyr: '«Нур» меҳмонхонаси', lat: '«Nur» mehmonxonasi', ar: 'فندق النور', en: 'Al Noor Hotel' },
        address: { ar: 'شارع إبراهيم الخليل، مكة المكرمة', en: 'Ibrahim Al Khalil St., Makkah' },
        phone: HIDDEN, nearestGate: 79, room: '1204', floor: 12,
        point: { lat: 21.4157, lng: 39.8231 },
      },
      meeting: {
        prayer: 'asr', gate: 79,
        gateName: { cyr: 'Қирол Фаҳд дарвозаси', lat: 'Qirol Fahd darvozasi', ar: 'باب الملك فهد' },
        hint: { cyr: 'Дарвоза ташқарисида, гуруҳ байроғи ёнида.', lat: 'Darvoza tashqarisida, guruh bayrogʻi yonida.' },
      },
      // Boshliq oldindan belgilagan tashqi uchrashuv nuqtalari — oila boshlig'i faqat shulardan tanlaydi (PLAN 6.2)
      meetingPoints: [
        { gate: 79, gateName: { cyr: 'Қирол Фаҳд дарвозаси', lat: 'Qirol Fahd darvozasi', ar: 'باب الملك فهد' }, hint: { cyr: 'Дарвоза ташқарисида, гуруҳ байроғи ёнида.', lat: 'Darvoza tashqarisida, guruh bayrogʻi yonida.' } },
        { gate: 1, gateName: { cyr: 'Қирол Абдулазиз дарвозаси', lat: 'Qirol Abdulaziz darvozasi', ar: 'باب الملك عبد العزيز' }, hint: { cyr: 'Дарвоза ташқарисида, соат минораси томонда.', lat: 'Darvoza tashqarisida, soat minorasi tomonda.' } },
      ],
      ravza: null,
    },
    madinah: {
      id: 'madinah',
      name: { cyr: 'Мадина', lat: 'Madina' },
      hotel: {
        name: { cyr: '«Сафо» меҳмонхонаси', lat: '«Safo» mehmonxonasi', ar: 'فندق الصفا', en: 'Al Safa Hotel' },
        address: { ar: 'طريق الملك فهد، المدينة المنورة', en: 'King Fahd Rd., Madinah' },
        phone: HIDDEN, nearestGate: 20, room: '507', floor: 5,
        point: { lat: 24.4721, lng: 39.6107 },
      },
      meeting: {
        prayer: 'maghrib', gate: 20,
        gateName: { cyr: 'Қирол Фаҳд дарвозаси', lat: 'Qirol Fahd darvozasi', ar: 'باب الملك فهد' },
        hint: { cyr: 'Ҳовлида, соябон остида.', lat: 'Hovlida, soyabon ostida.' },
      },
      // Ravza — Nusuk orqali band qilinadi, erkak va ayollarga alohida vaqt (PLAN 8.2)
      ravza: { m: '23:30', f: '10:00' },
      meetingPoints: [
        { gate: 20, gateName: { cyr: 'Қирол Фаҳд дарвозаси', lat: 'Qirol Fahd darvozasi', ar: 'باب الملك فهد' }, hint: { cyr: 'Ҳовлида, соябон остида.', lat: 'Hovlida, soyabon ostida.' } },
        { gate: 33, gateName: { cyr: 'Қирол Абдулазиз дарвозаси', lat: 'Qirol Abdulaziz darvozasi', ar: 'باب الملك عبد العزيز' }, hint: { cyr: 'Ҳовлида, дарвоза олдида.', lat: 'Hovlida, darvoza oldida.' } },
      ],
    },
  },
  bus: {
    number: 3, departAt: '14:50', color: { cyr: 'оқ', lat: 'oq' },
    driverPhone: HIDDEN, plate: '•••• ••',
    to: { cyr: 'Зиёрат: Арафот ва Жабали Нур', lat: 'Ziyorat: Arafot va Jabali Nur' },
  },
  staff: {
    leader: {
      role: 'leader', name: { cyr: 'Ҳамидулла ака', lat: 'Hamidulla aka' },
      dat: { cyr: 'Ҳамидулла акага', lat: 'Hamidulla akaga' }, abl: { cyr: 'Ҳамидулла акадан', lat: 'Hamidulla akadan' },
      initial: { cyr: 'Ҳ', lat: 'H' }, tel: null,
    },
    assistant: {
      role: 'assistant', name: { cyr: 'Дилноза опа', lat: 'Dilnoza opa' },
      dat: { cyr: 'Дилноза опага', lat: 'Dilnoza opaga' }, initial: { cyr: 'Д', lat: 'D' }, tel: null,
    },
  },
  personas: {
    muhabbat: {
      id: 'HT-2612-A-017', name: { cyr: 'Муҳаббат опа', lat: 'Muhabbat opa' }, gender: 'f', age: 64, tier: 'yellow', seat: 14,
      meds: [{ id: 'bp', name: { cyr: 'Қон босими дориси', lat: 'Qon bosimi dorisi' }, times: ['09:00'] }],
      family: {
        role: 'family', name: { cyr: 'Жасур', lat: 'Jasur' }, dat: { cyr: 'Жасурга', lat: 'Jasurga' },
        gen: { cyr: 'Жасурнинг', lat: 'Jasurning' }, initial: { cyr: 'Ж', lat: 'J' }, tel: null,
        voice: { cyr: 'Ойи, қўрқманг. Шу ерда туринг. Сизни топамиз.', lat: 'Oyi, qoʻrqmang. Shu yerda turing. Sizni topamiz.' },
      },
    },
    abdurahmon: {
      id: 'HT-2612-A-018', name: { cyr: 'Абдураҳмон ака', lat: 'Abdurahmon aka' }, gender: 'm', age: 71, tier: 'yellow', seat: 15,
      meds: [{ id: 'sugar', name: { cyr: 'Қанд дориси', lat: 'Qand dorisi' }, times: ['08:00', '20:00'] }],
      family: {
        role: 'family', name: { cyr: 'Жасур', lat: 'Jasur' }, dat: { cyr: 'Жасурга', lat: 'Jasurga' },
        gen: { cyr: 'Жасурнинг', lat: 'Jasurning' }, initial: { cyr: 'Ж', lat: 'J' }, tel: null,
        voice: { cyr: 'Дада, қўрқманг. Шу ерда туринг. Сизни топамиз.', lat: 'Dada, qoʻrqmang. Shu yerda turing. Sizni topamiz.' },
      },
    },
    sherzod: {
      id: 'HT-2612-A-031', name: { cyr: 'Шерзод', lat: 'Sherzod' }, gender: 'm', age: 47, tier: 'green', seat: 28,
      meds: [],
      family: {
        role: 'family', name: { cyr: 'Нигора', lat: 'Nigora' }, dat: { cyr: 'Нигорага', lat: 'Nigoraga' },
        gen: { cyr: 'Нигоранинг', lat: 'Nigoraning' }, initial: { cyr: 'Н', lat: 'N' }, tel: null, voice: null,
      },
    },
  },
});

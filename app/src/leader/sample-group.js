// НАМУНА — 50 kishilik xayoliy guruh (boshliq ekranini sinash uchun). Haqiqiy odamlar emas.
// Ziyoratchi ilovasidagi 3 ta personaj ham shu ro'yxatda (bir xil ID), shuning uchun ularning SOS'i boshliqda ko'rinadi.
// Ro'yxat deterministik: har safar bir xil chiqadi (testlar va sinov uchun).

const MEN = ['Abdulla', 'Bahodir', 'Davron', 'Erkin', 'Farhod', 'Gʻayrat', 'Hasan', 'Ibrohim', 'Jamshid', 'Karim', 'Lochin', 'Mahmud',
  'Nodir', 'Olim', 'Poʻlat', 'Qodir', 'Rustam', 'Sobir', 'Toʻlqin', 'Umar', 'Xurshid', 'Yusuf', 'Zafar', 'Shavkat'];
const WOMEN = ['Barno', 'Dilfuza', 'Feruza', 'Gulnora', 'Hilola', 'Iroda', 'Kamola', 'Lola', 'Malika', 'Nargiza', 'Oydin', 'Robiya',
  'Saodat', 'Umida', 'Xadicha', 'Yulduz', 'Zuhra', 'Shahnoza', 'Mohira', 'Nodira'];
const CARE = ['wheelchair', 'memory', 'medical'];

export const GROUP_SIZE = 50;
export const SQUAD = 10;

export function sampleGroup(trip) {
  let seed = 20261201;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const people = Object.entries(trip.personas).map(([key, p]) => ({
    id: p.id, name: p.name.lat, gender: p.gender, age: p.age, tier: p.tier, care: [], phone: 'smart', persona: key,
    family: p.family ? p.family.name.lat : null,
  }));
  const used = new Set(people.map((p) => p.id));
  let n = 1;
  while (people.length < GROUP_SIZE) {
    let id;
    do { id = `HT-2612-A-${String(n).padStart(3, '0')}`; n += 1; } while (used.has(id));
    used.add(id);
    const gender = rnd() < 0.5 ? 'f' : 'm';
    const age = 45 + Math.floor(rnd() * 33);
    const base = (gender === 'f' ? WOMEN : MEN)[Math.floor(rnd() * (gender === 'f' ? WOMEN.length : MEN.length))];
    const red = age >= 68 && rnd() < 0.3;
    const roll = rnd();
    people.push({
      id, name: age >= 60 ? `${base} ${gender === 'f' ? 'opa' : 'aka'}` : base, gender, age,
      tier: red ? 'red' : age >= 65 ? 'yellow' : 'green',
      care: red ? [CARE[Math.floor(rnd() * CARE.length)]] : [],
      // Telefonsizlik o'zi qizil emas (PLAN 4.3)
      phone: roll < 0.06 ? 'none' : roll < 0.12 ? 'button' : 'smart',
      persona: null, family: null,
    });
  }
  people.sort((a, b) => a.id.localeCompare(b.id));
  // O'nboshilar: har 10 kishidan biri — guruhdagi eng yoshi mustaqili
  const squads = [];
  for (let i = 0; i < people.length; i += SQUAD) {
    const members = people.slice(i, i + SQUAD);
    const captain = members.filter((p) => p.tier === 'green' && p.phone === 'smart').sort((a, b) => a.age - b.age)[0] || members[0];
    members.forEach((p) => { p.squad = squads.length; });
    squads.push({ index: squads.length, captain: captain.id, members: members.map((p) => p.id) });
  }
  return { people, squads, byId: new Map(people.map((p) => [p.id, p])) };
}

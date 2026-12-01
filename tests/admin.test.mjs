// Admin panel — haqiqiy Postgres'da (PGlite): admin hamma narsani kiritadi, ziyoratchi uning kodi bilan kiradi.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto, randomUUID } from 'node:crypto';
import { createTestDb } from './helpers/pg.mjs';
import { createAdminApp } from '../app/src/admin/app.js';
import { makeCode, formatCode, hashCode, CODE_ALPHABET, parsePeopleCsv, personCode, nextNumber, readiness } from '../app/src/admin/logic.js';

const textOf = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
let env;
let adminUid;

before(async () => {
  env = await createTestDb();
  adminUid = randomUUID();
  await env.sql('insert into auth.users (id) values ($1)', [adminUid]);
  const company = (await env.sql(`insert into companies (name) values ('HIKMAT TRAVEL') returning id`)).rows[0].id;
  await env.sql('insert into admins (user_id, company_id, name) values ($1, $2, $3)', [adminUid, company, 'Admin']);
  // Boshqa kompaniya — admin uni ko'rmasligi kerak
  const other = (await env.sql(`insert into companies (name) values ('Begona') returning id`)).rows[0].id;
  await env.sql(`insert into trips (company_id, name, code) values ($1, 'Begona sayohat', '9999')`, [other]);
});

test('kod: 8 belgi, chalkash harflarsiz; xesh — server bilan bir xil', async () => {
  const codes = new Set(Array.from({ length: 2000 }, () => makeCode(webcrypto)));
  assert.equal(codes.size, 2000, 'takrorlanmaydi');
  for (const c of codes) assert.match(c, new RegExp(`^[${CODE_ALPHABET}]{8}$`));
  assert.doesNotMatch([...codes].join(''), /[01ILO]/);
  assert.equal(formatCode('K7Q2M9XP'), 'K7Q2-M9XP');
  const h = await hashCode('k7q2-m9xp', webcrypto.subtle);
  const server = (await env.sql("select encode(sha256(convert_to(upper(regexp_replace('k7q2-m9xp', '[^A-Za-z0-9]', '', 'g')), 'UTF8')), 'hex') h")).rows[0].h;
  assert.equal(h, server);
});

test('CSV: Excel nusxasi, kirill avtomatik, xatolar qator raqami bilan', () => {
  const { rows, errors } = parsePeopleCsv('ism_lotin\tjins\ttugilgan_yil\ttelefon_turi\txona\nMuhabbat opa\tayol\t1962\tsmartfon\t1204\nShavkat\terkak\t1980\ttugmali\t\n\tayol\t1970\t\t\nX\tnoma\t\t\t');
  assert.equal(rows.length, 2);
  assert.deepEqual([rows[0].name_cyr, rows[0].gender, rows[0].tier, rows[0].room], ['Муҳаббат опа', 'f', 'yellow', '1204']);
  assert.equal(rows[1].phone_kind, 'button');
  assert.deepEqual(errors, ['4-qator: ism yoʻq', '5-qator: jins «ayol» yoki «erkak» boʻlsin']);
  assert.equal(parsePeopleCsv('ism;yosh').errors.length, 1);
  assert.equal(personCode('2612', 'A', 7), 'HT-2612-A-007');
  assert.equal(nextNumber([{ code: 'HT-2612-A-007' }, { code: 'HT-2612-B-030' }], '2612', 'A'), 8);
});

test('admin → ziyoratchi: sayohat, shahar, darvoza, guruh, ro\'yxat, rollar, kodlar — telefon kod bilan kiradi', async () => {
  const root = { innerHTML: '' };
  const api = env.adminApi(adminUid);
  const admin = createAdminApp({ root, api, crypto: webcrypto });
  await admin.start();
  assert.equal(admin.state.view, 'trips');
  assert.doesNotMatch(textOf(root.innerHTML), /Begona/, 'boshqa kompaniya ko\'rinmaydi');

  const A = admin.actions;
  await A['create-trip']({ 'trip-name': 'Yanvar umrasi', 'trip-code': '2701' });
  const tripId = admin.adminState.trips[0].id;
  await A['open-trip']({ id: tripId });
  await A['save-city']({
    city: 'makkah', 'makkah-name_lat': '«Safa» mehmonxonasi', 'makkah-name_ar': 'فندق الصفا', 'makkah-name_en': 'Safa Hotel',
    'makkah-lat': '21.4157', 'makkah-lng': '39.8231', 'makkah-gate': '79', 'makkah-prayer': 'asr',
  });
  assert.equal(admin.adminState.cities[0].hotel_name_cyr, '«Сафа» меҳмонхонаси', 'kirill avtomatik');
  await A['add-point']({ city: 'makkah', 'makkah-pgate': '79', 'makkah-phint_lat': 'Bayroq yonida' });
  assert.equal(admin.adminState.points[0].name_cyr, 'Қирол Фаҳд дарвозаси');
  assert.equal(admin.adminState.points[0].is_default, true);
  await A['add-group']({ 'group-name': 'A guruh', 'group-letter': 'a' });
  const groupId = admin.adminState.groups[0].id;
  await A.import({
    'import-group': groupId,
    csv: 'ism_lotin;jins;tugilgan_yil;xona\nHamidulla aka;erkak;1970;\nDilnoza opa;ayol;1985;\nJasur;erkak;1990;1206\nMuhabbat opa;ayol;1962;1204',
  });
  assert.deepEqual(admin.adminState.people.map((p) => p.code), ['HT-2701-A-001', 'HT-2701-A-002', 'HT-2701-A-003', 'HT-2701-A-004']);
  const P = Object.fromEntries(admin.adminState.people.map((p) => [p.name_lat, p.id]));
  await admin.onField('role', 'leader', { id: P['Hamidulla aka'] });
  await admin.onField('role', 'assistant', { id: P['Dilnoza opa'] });
  await admin.onField('family_head_id', P.Jasur, { id: P['Muhabbat opa'] });
  await admin.onField('relation', 'mother', { id: P['Muhabbat opa'] });

  await A['tab']({ tab: 'status' });
  admin.render();
  assert.match(textOf(root.innerHTML), /✗ Ishonch raqami kiritilgan/);
  await A['save-company']({ 'hot-display': '+966 50 111 2233', 'hot-tel': '+966501112233' });

  await A['make-codes']({ ids: [P['Muhabbat opa'], P['Hamidulla aka']] });
  const slips = admin.adminState.slips;
  assert.equal(slips.length, 2);
  await A.tab({ tab: 'codes' });
  admin.render();
  assert.match(root.innerHTML, /faqat hozir koʻrinadi/);
  const stored = (await env.sql('select count(*)::int n from enrollment_codes where code_hash = any($1)', [slips.map((x) => x.code)])).rows[0].n;
  assert.equal(stored, 0, 'kodning o\'zi bazada yo\'q');

  // Ziyoratchi telefoni: admin bergan kod bilan
  const phone = env.fakeApi();
  await phone.signInAnonymously();
  const mum = slips.find((x) => x.name === 'Muhabbat opa');
  assert.equal((await phone.rpc('claim_enrollment', { p_code: formatCode(mum.code).toLowerCase() })).error, undefined);
  const pack = await phone.rpc('my_pack');
  assert.equal(pack.me.id, 'HT-2701-A-004');
  assert.equal(pack.cities.makkah.hotel.name.ar, 'فندق الصفا');
  assert.equal(pack.cities.makkah.hotel.room, '1204');
  assert.equal(pack.cities.makkah.meetingPoints[0].hint.cyr, 'Байроқ ёнида');
  assert.equal(pack.staff.leader.name.lat, 'Hamidulla aka');
  assert.equal(pack.familyHead.name.lat, 'Jasur');
  assert.equal(pack.hotline.tel, '+966501112233');

  // Holat: ulangan telefon ko'rinadi; bloklash
  await A['open-trip']({ id: tripId });
  const r = readiness({ ...admin.adminState });
  assert.ok(r.items.find((i) => i.text.startsWith('Telefonlar ulangan: 1/')));
  await A.revoke({ id: P['Muhabbat opa'] });
  await assert.rejects(phone.rpc('my_pack'), /not_enrolled/);
});

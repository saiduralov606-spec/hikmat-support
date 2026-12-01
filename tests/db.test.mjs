// Ma'lumotlar bazasi (supabase/migrations/0001_hamroh.sql) — haqiqiy Postgres'da (PGlite) sinov.
// Supabase'ning auth sxemasi va rollari kichik o'rinbosar bilan yaratiladi; RLS va RPC'lar to'liq tekshiriladi.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';

const MIGRATION = new URL('../supabase/migrations/0001_hamroh.sql', import.meta.url);
const SUPABASE_STUB = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
      (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')), '')::uuid $$;
  grant usage on schema public to anon, authenticated; grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`;
const hash = (code) => createHash('sha256').update(code.toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex');

let db;
const ids = {};
const users = {};

async function asUser(uid) {
  await db.exec(`reset role; select set_config('request.jwt.claims', '${JSON.stringify({ sub: uid, role: 'authenticated' })}', false); set role authenticated;`);
}
async function asAnon() {
  await db.exec(`reset role; select set_config('request.jwt.claims', '', false); set role anon;`);
}
async function asSuper() {
  await db.exec(`reset role; select set_config('request.jwt.claims', '', false);`);
}
async function rpc(uid, fn, args = '') {
  await asUser(uid);
  try {
    const r = await db.query(`select public.${fn}(${args}) as r`);
    return r.rows[0].r;
  } finally {
    await asSuper();
  }
}
async function rpcError(uid, fn, args = '') {
  try { await rpc(uid, fn, args); } catch (e) { return e.message; }
  return null;
}
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

before(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STUB);
  const sql = await readFile(MIGRATION, 'utf8');
  await db.exec(sql);
  await db.exec(sql); // qayta ishga tushirish xato bermasligi kerak

  for (const k of ['admin', 'admin2', 'leader', 'assistant', 'jasur', 'muhabbat', 'abdurahmon', 'other', 'stranger']) {
    users[k] = randomUUID();
    await db.query('insert into auth.users (id, email) values ($1, $2)', [users[k], `${k}@test.invalid`]);
  }
  const one = async (text, params) => (await db.query(text, params)).rows[0].id;
  ids.company = await one(`insert into companies (name, hotline_display, hotline_tel) values ('HIKMAT TRAVEL', '+966 50 000 0000', '+966500000000') returning id`);
  ids.company2 = await one(`insert into companies (name) values ('Boshqa kompaniya') returning id`);
  await db.query('insert into admins (user_id, company_id, name) values ($1, $2, $3), ($4, $5, $6)', [users.admin, ids.company, 'Admin', users.admin2, ids.company2, 'Admin 2']);
  ids.trip = await one(`insert into trips (company_id, name, code, current_city, bus) values ($1, 'Dekabr umrasi', '2612', 'makkah', '{"number":3,"departAt":"14:50"}') returning id`, [ids.company]);
  ids.trip2 = await one(`insert into trips (company_id, name, code) values ($1, 'Begona', '9999') returning id`, [ids.company2]);
  await db.query(`insert into trip_cities (trip_id, city, hotel_name_cyr, hotel_name_lat, hotel_name_ar, hotel_name_en, nearest_gate, lat, lng, meeting_prayer, ravza_m, ravza_f)
    values ($1, 'makkah', '«Нур» меҳмонхонаси', '«Nur» mehmonxonasi', 'فندق النور', 'Al Noor Hotel', 79, 21.4157, 39.8231, 'asr', null, null),
           ($1, 'madinah', '«Сафо»', '«Safo»', 'فندق الصفا', 'Al Safa', 20, 24.4721, 39.6107, 'maghrib', '23:30', '10:00')`, [ids.trip]);
  await db.query(`insert into meeting_points (trip_id, city, gate, name_cyr, name_lat, name_ar, is_default) values
    ($1, 'makkah', 79, 'Қирол Фаҳд дарвозаси', 'Qirol Fahd darvozasi', 'باب الملك فهد', true), ($1, 'makkah', 1, 'Қирол Абдулазиз дарвозаси', 'Qirol Abdulaziz darvozasi', '', false)`, [ids.trip]);
  ids.group = await one(`insert into groups (trip_id, name_cyr, name_lat) values ($1, 'А гуруҳ', 'A guruh') returning id`, [ids.trip]);
  const person = (role, code, cyr, lat, gender, extra = {}) => one(
    `insert into people (trip_id, group_id, role, code, name_cyr, name_lat, gender, birth_year, tier, family_head_id, relation, room, meds, consent)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) returning id`,
    [ids.trip, ids.group, role, code, cyr, lat, gender, extra.birth || 1980, extra.tier || 'green', extra.head || null, extra.relation || null,
      extra.room || null, JSON.stringify(extra.meds || []), JSON.stringify(extra.consent || {})]);
  ids.leader = await person('leader', 'HT-2612-A-001', 'Ҳамидулла ака', 'Hamidulla aka', 'm');
  ids.assistant = await person('assistant', 'HT-2612-A-002', 'Дилноза опа', 'Dilnoza opa', 'f');
  ids.jasur = await person('pilgrim', 'HT-2612-A-010', 'Жасур', 'Jasur', 'm');
  ids.muhabbat = await person('pilgrim', 'HT-2612-A-017', 'Муҳаббат опа', 'Muhabbat opa', 'f', { birth: 1962, tier: 'yellow', head: ids.jasur, relation: 'mother', room: '1204' });
  ids.abdurahmon = await person('pilgrim', 'HT-2612-A-018', 'Абдураҳмон ака', 'Abdurahmon aka', 'm',
    { birth: 1955, tier: 'yellow', head: ids.jasur, relation: 'father', meds: [{ id: 'sugar', name: { cyr: 'Қанд дориси', lat: 'Qand dorisi' }, times: ['08:00'] }], consent: { medical: true } });
  ids.other = await person('pilgrim', 'HT-2612-A-031', 'Шерзод', 'Sherzod', 'm');
  ids.foreign = await one(`insert into people (trip_id, role, code, name_cyr, name_lat, gender) values ($1, 'pilgrim', 'HT-9999-A-001', 'Бегона', 'Begona', 'm') returning id`, [ids.trip2]);
});

test('admin: kodlar faqat xesh bilan; boshqa kompaniya odamiga — ruxsat yo\'q', async () => {
  const people = ['leader', 'assistant', 'jasur', 'muhabbat', 'abdurahmon', 'other'];
  const arr = (xs) => `array[${xs.join(',')}]`;
  const n = await rpc(users.admin, 'admin_set_codes', `${arr(people.map((p) => `${q(ids[p])}::uuid`))}, ${arr(people.map((p) => q(hash(`CODE-${p}`))))}`);
  assert.equal(n, 6);
  assert.match(await rpcError(users.admin, 'admin_set_codes', `array[${q(ids.foreign)}::uuid], array[${q(hash('X'))}]`), /forbidden/);
  assert.match(await rpcError(users.leader, 'admin_set_codes', `array[${q(ids.other)}::uuid], array[${q(hash('X'))}]`), /forbidden/);
  assert.match(await rpcError(users.admin, 'admin_set_codes', `array[${q(ids.other)}::uuid], array['not-a-hash']`), /bad_hash/);
  const stored = await db.query('select count(*)::int n from enrollment_codes where code_hash like $1', ['CODE%']);
  assert.equal(stored.rows[0].n, 0, 'kodning o\'zi saqlanmaydi');
});

test('ro\'yxatdan o\'tish: noto\'g\'ri kod yoziladi, 10 urinishdan keyin bloklanadi; to\'g\'ri kod bir marta ishlaydi', async () => {
  const bad = await rpc(users.stranger, 'claim_enrollment', q('WRONG-123'));
  assert.equal(bad.error, 'invalid_code');
  for (let i = 0; i < 9; i += 1) await rpc(users.stranger, 'claim_enrollment', q(`NOPE${i}`));
  assert.equal((await rpc(users.stranger, 'claim_enrollment', q('CODE-other'))).error, 'too_many_attempts', 'to\'g\'ri kod ham — bloklangan foydalanuvchiga emas');

  for (const p of ['leader', 'assistant', 'jasur', 'muhabbat', 'abdurahmon', 'other']) {
    const ok = await rpc(users[p], 'claim_enrollment', q(`code-${p}`)); // katta-kichik harf va tire farq qilmaydi
    assert.equal(ok.error, undefined, p);
  }
  assert.equal((await rpc(users.stranger, 'claim_enrollment', q('CODE-muhabbat'))).error, 'too_many_attempts');
  const again = await rpc(users.admin2, 'claim_enrollment', q('CODE-muhabbat'));
  assert.equal(again.error, 'invalid_code', 'ishlatilgan kod qayta ishlamaydi');
});

test('sayohat to\'plami: o\'zi, mehmonxona, xodimlar, oila; dorilar faqat rozilik bilan', async () => {
  const pack = await rpc(users.muhabbat, 'my_pack');
  assert.equal(pack.me.id, 'HT-2612-A-017');
  assert.equal(pack.cities.makkah.hotel.room, '1204');
  assert.equal(pack.cities.makkah.hotel.name.ar, 'فندق النور');
  assert.equal(pack.cities.makkah.meetingPoints.length, 2);
  assert.deepEqual(pack.cities.madinah.ravza, { m: '23:30', f: '10:00' });
  assert.equal(pack.staff.leader.name.lat, 'Hamidulla aka');
  assert.equal(pack.staff.assistant.name.cyr, 'Дилноза опа');
  assert.equal(pack.familyHead.name.cyr, 'Жасур');
  assert.equal(pack.hotline.tel, '+966500000000');
  assert.deepEqual(pack.me.meds, [], 'rozilik yo\'q — dori ma\'lumoti berilmaydi');
  const father = await rpc(users.abdurahmon, 'my_pack');
  assert.equal(father.me.meds[0].id, 'sugar');
  const head = await rpc(users.jasur, 'my_pack');
  assert.equal(head.companions.length, 2);
  assert.match(await rpcError(users.stranger, 'my_pack'), /not_enrolled/);
});

test('RLS: ziyoratchi jadvallarni o\'qiy olmaydi; admin faqat o\'z kompaniyasini ko\'radi; anon — hech narsa', async () => {
  await asUser(users.muhabbat);
  assert.equal((await db.query('select count(*)::int n from people')).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int n from incidents')).rows[0].n, 0);
  await asUser(users.admin);
  const own = (await db.query('select code from people order by code')).rows.map((r) => r.code);
  assert.ok(own.includes('HT-2612-A-017') && !own.includes('HT-9999-A-001'));
  await assert.rejects(db.query(`update people set name_lat = 'x' where id = ${q(ids.foreign)} returning id`).then((r) => { if (!r.rows.length) throw new Error('0 rows'); }));
  await asAnon();
  await assert.rejects(db.query('select count(*) from people'), /permission denied/);
  await assert.rejects(db.query('select public.my_pack()'), /permission denied/);
  await asSuper();
});

test('signal: idempotent, tafsilotlar hodisaga yoziladi; oila boshlig\'i — faqat o\'z hamrohi uchun', async () => {
  ids.sos = randomUUID();
  await rpc(users.muhabbat, 'ingest_event', `${q(ids.sos)}, 'sos', '{"gender":"f"}'`);
  const dup = await rpc(users.muhabbat, 'ingest_event', `${q(ids.sos)}, 'sos', '{}'`);
  assert.equal(dup.duplicate, true);
  await rpc(users.muhabbat, 'ingest_event', `${q(randomUUID())}, 'sos-medical', ${q(JSON.stringify({ sosId: ids.sos }))}`);
  await rpc(users.muhabbat, 'ingest_event', `${q(randomUUID())}, 'sos-seen', ${q(JSON.stringify({ sosId: ids.sos, answer: 'kaaba' }))}`);
  await rpc(users.muhabbat, 'ingest_event', `${q(randomUUID())}, 'sos-location', ${q(JSON.stringify({ sosId: ids.sos, lat: 21.42, lng: 39.82, accuracy: 35, at: 1 }))}`);
  const inc = (await db.query('select * from incidents where id = $1', [ids.sos])).rows[0];
  assert.deepEqual([inc.status, inc.raised_by, inc.medical, inc.seen, inc.location.accuracy], ['open', 'self', true, 'kaaba', 35]);
  assert.equal((await db.query('select count(*)::int n from incidents')).rows[0].n, 1);

  ids.famSos = randomUUID();
  await rpc(users.jasur, 'ingest_event', `${q(ids.famSos)}, 'sos', ${q(JSON.stringify({ personUid: ids.abdurahmon }))}`);
  assert.equal((await db.query('select raised_by, person_id from incidents where id = $1', [ids.famSos])).rows[0].raised_by, 'family');
  assert.match(await rpcError(users.jasur, 'ingest_event', `${q(randomUUID())}, 'sos', ${q(JSON.stringify({ personUid: ids.other }))}`), /forbidden/);
  assert.match(await rpcError(users.other, 'ingest_event', `${q(randomUUID())}, 'sos', ${q(JSON.stringify({ personUid: ids.muhabbat }))}`), /forbidden/);
});

test('«Кетяпман»: birinchi bosgan — egasi; begona ziyoratchi bosa olmaydi; «Топилди»', async () => {
  assert.match(await rpcError(users.other, 'ack_incident', q(ids.sos)), /forbidden/);
  const first = await rpc(users.assistant, 'ack_incident', q(ids.sos));
  assert.equal(first.status, 'owned');
  await rpc(users.leader, 'ack_incident', q(ids.sos));
  const owner = (await db.query('select owner_person_id from incidents where id = $1', [ids.sos])).rows[0].owner_person_id;
  assert.equal(owner, ids.assistant, 'birinchi bosgan egasi bo\'lib qoladi');
  const feed = await rpc(users.muhabbat, 'my_feed');
  assert.equal(feed.incidents[0].owner.role, 'assistant');
  assert.equal(feed.incidents[0].owner.name.cyr, 'Дилноза опа');
  await rpc(users.jasur, 'ack_incident', q(ids.famSos));
  const famFeed = await rpc(users.abdurahmon, 'my_feed');
  assert.equal(famFeed.incidents[0].owner.role, 'family');
  await rpc(users.leader, 'found_incident', q(ids.sos));
  assert.equal((await rpc(users.muhabbat, 'my_feed')).incidents.find((i) => i.id === ids.sos).status, 'found');
});

test('boshliq paneli, e\'lon, oila uchrashuv joyi, ayol yordamchini chaqirish', async () => {
  const board = await rpc(users.leader, 'staff_board');
  assert.equal(board.people.length, 6);
  assert.ok(board.people.find((p) => p.id === 'HT-2612-A-017').enrolled);
  assert.ok(board.incidents.some((i) => i.id === ids.famSos));
  assert.match(await rpcError(users.muhabbat, 'staff_board'), /forbidden/);

  await rpc(users.leader, 'post_announcement', `'makkah', 'maghrib', 1, 'Шомдан кейин: 1-дарвоза', 'Shomdan keyin: 1-darvoza', 'Учрашув'`);
  assert.equal((await rpc(users.muhabbat, 'my_feed')).announcement.text.cyr, 'Шомдан кейин: 1-дарвоза');
  assert.match(await rpcError(users.muhabbat, 'post_announcement', `'makkah', 'asr', 79, 'x', 'x', 'x'`), /forbidden/);

  assert.match(await rpcError(users.jasur, 'set_family_meeting', `'makkah', 'isha', 45`), /unknown_point/, 'faqat boshliq belgilagan nuqtalar');
  await rpc(users.jasur, 'set_family_meeting', `'makkah', 'isha', 1`);
  const mom = await rpc(users.muhabbat, 'my_feed');
  assert.equal(mom.familyMeeting.gate, 1);
  assert.equal(mom.familyMeeting.gateName.cyr, 'Қирол Абдулазиз дарвозаси');
  assert.equal((await rpc(users.other, 'my_feed')).familyMeeting, null);
  assert.match(await rpcError(users.other, 'set_family_meeting', `'makkah', 'isha', 1`), /forbidden/);

  await rpc(users.jasur, 'request_assist', q(ids.muhabbat));
  assert.match(await rpcError(users.jasur, 'request_assist', q(ids.other)), /forbidden/);
  const family = await rpc(users.jasur, 'family_board');
  assert.ok(family.incidents.length >= 2);
});

test('telefon yo\'qolsa: admin bloklaydi — kirish darhol to\'xtaydi', async () => {
  const n = await rpc(users.admin, 'admin_revoke_devices', q(ids.other));
  assert.equal(n, 1);
  assert.match(await rpcError(users.other, 'my_pack'), /not_enrolled/);
  assert.match(await rpcError(users.admin2, 'admin_revoke_devices', q(ids.muhabbat)), /forbidden/);
});

test('regressiya: NULL (guruhsiz odam, oila boshlig\'isiz) hech qachon «ruxsat» bo\'lmaydi', async () => {
  const loner = (await db.query(`insert into people (trip_id, role, code, name_cyr, name_lat, gender) values ($1, 'pilgrim', 'HT-2612-X-001', 'Ёлғиз', 'Yolgʻiz', 'm') returning id`, [ids.trip])).rows[0].id;
  const uid = randomUUID();
  await db.query('insert into auth.users (id) values ($1)', [uid]);
  await rpc(users.admin, 'admin_set_codes', `array[${q(loner)}::uuid], array[${q(hash('LONER-1'))}]`);
  assert.equal((await rpc(uid, 'claim_enrollment', q('LONER-1'))).error, undefined);
  const sos = randomUUID();
  await rpc(uid, 'ingest_event', `${q(sos)}, 'sos', '{}'`);
  assert.equal((await db.query('select group_id from incidents where id = $1', [sos])).rows[0].group_id, null);
  assert.match(await rpcError(users.leader, 'ack_incident', q(sos)), /forbidden/, 'boshqa guruh boshlig\'i — yo\'q');
  assert.match(await rpcError(users.jasur, 'ingest_event', `${q(randomUUID())}, 'sos', ${q(JSON.stringify({ personUid: loner }))}`), /forbidden/);
});

test('xona raqami: boshliq o\'z guruhiga yozadi, ziyoratchi to\'plamida ko\'rinadi; ziyoratchi yoza olmaydi', async () => {
  await rpc(users.leader, 'staff_set_room', `${q(ids.jasur)}, ' 1206 '`);
  assert.equal((await rpc(users.jasur, 'my_pack')).cities.makkah.hotel.room, '1206');
  assert.match(await rpcError(users.muhabbat, 'staff_set_room', `${q(ids.jasur)}, '1'`), /forbidden/);
  assert.match(await rpcError(users.leader, 'staff_set_room', `${q(ids.foreign)}, '1'`), /forbidden/);
});

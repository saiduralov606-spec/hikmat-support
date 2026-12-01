// Sinov uchun: PGlite'da Supabase o'rnini bosuvchi baza + PostgREST'ga o'xshash «api» (rpc → SQL funksiya).
import { readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { ApiError } from '../../app/src/data/supabase-api.js';

export const SUPABASE_STUB = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
      (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')), '')::uuid $$;
  grant usage on schema public to anon, authenticated; grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`;
export const codeHash = (code) => createHash('sha256').update(code.toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex');

export async function createTestDb() {
  const db = new PGlite();
  await db.exec(SUPABASE_STUB);
  await db.exec(await readFile(new URL('../../supabase/migrations/0001_hamroh.sql', import.meta.url), 'utf8'));
  let chain = Promise.resolve();
  /** PGlite — bitta ulanish: barcha murojaatlar navbat bilan, aks holda bir «telefon» rolida boshqasining so'rovi ketadi. */
  function serial(fn) {
    const p = chain.then(fn, fn);
    chain = p.catch(() => {});
    return p;
  }
  /** Superfoydalanuvchi sifatida (test tekshiruvlari uchun). */
  const sql = (text, params) => serial(() => db.query(text, params));
  function rpcAs(uid, fn, args = {}) {
    const run = async () => {
      const keys = Object.keys(args);
      const sql = `select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`;
      const params = keys.map((k) => (args[k] !== null && typeof args[k] === 'object' && !Array.isArray(args[k]) ? JSON.stringify(args[k]) : args[k]));
      await db.exec(`reset role; select set_config('request.jwt.claims', '${JSON.stringify({ sub: uid, role: 'authenticated' })}', false); set role authenticated;`);
      try {
        return (await db.query(sql, params)).rows[0].r;
      } catch (e) {
        const forbidden = /forbidden|permission denied/.test(e.message);
        throw new ApiError(e.message, { status: forbidden ? 403 : 400, code: e.code || '' });
      } finally {
        await db.exec("reset role; select set_config('request.jwt.claims', '', false);");
      }
    };
    return serial(run);
  }
  /** Telefon uchun «api»: anonim sessiya + rpc. offline = true — tarmoq yo'qdek. */
  function fakeApi() {
    let uid = null;
    const api = {
      offline: false,
      get uid() { return uid; },
      hasSession: () => Boolean(uid),
      async signInAnonymously() {
        if (api.offline) throw new ApiError('offline', { offline: true });
        uid = randomUUID();
        await sql('insert into auth.users (id) values ($1)', [uid]);
        return { user_id: uid };
      },
      async rpc(fn, args) {
        if (api.offline) throw new ApiError('offline', { offline: true });
        if (!uid) throw new ApiError('not_enrolled', { status: 401 });
        return rpcAs(uid, fn, args);
      },
      async signOut() { uid = null; },
    };
    return api;
  }
  const PK = { trip_cities: ['trip_id', 'city'] };
  const JSONB = new Set(['bus', 'meds', 'consent', 'forms']);
  /** Admin uchun PostgREST o'rinbosari: jadval so'rovlari RLS bilan, admin rolida. */
  function adminApi(uid) {
    const claims = JSON.stringify({ sub: uid, role: 'authenticated' });
    const asAdmin = (text, params) => serial(async () => {
      await db.exec(`reset role; select set_config('request.jwt.claims', '${claims}', false); set role authenticated;`);
      try {
        return (await db.query(text, params)).rows;
      } catch (e) {
        throw new ApiError(e.message, { status: 400 });
      } finally {
        await db.exec("reset role; select set_config('request.jwt.claims', '', false);");
      }
    });
    const where = (params, values) => {
      const parts = [];
      for (const [k, v] of Object.entries(params || {})) {
        if (k === 'select' || k === 'order') continue;
        values.push(String(v).replace(/^eq\./, ''));
        parts.push(`${k} = $${values.length}`);
      }
      return parts.length ? ` where ${parts.join(' and ')}` : '';
    };
    const val = (k, v) => (JSONB.has(k) && v != null ? JSON.stringify(v) : v);
    return {
      hasSession: () => true,
      async signInWithPassword() {},
      async signOut() {},
      rpc: (fn, args) => rpcAs(uid, fn, args),
      select(table, params = {}) {
        const values = [];
        const order = params.order ? ` order by ${params.order.split(',').map((o) => o.replace('.desc', ' desc')).join(', ')}` : '';
        return asAdmin(`select ${params.select || '*'} from public.${table}${where(params, values)}${order}`, values);
      },
      async insert(table, rows, { upsert = false } = {}) {
        const out = [];
        for (const row of rows) {
          const cols = Object.keys(row);
          const conflict = upsert && PK[table] ? ` on conflict (${PK[table].join(', ')}) do update set ${cols.map((c) => `${c} = excluded.${c}`).join(', ')}` : '';
          const placeholders = cols.map((c, i) => `$${i + 1}`).join(', ');
          out.push(...await asAdmin(`insert into public.${table} (${cols.join(', ')}) values (${placeholders})${conflict} returning *`, cols.map((c) => val(c, row[c]))));
        }
        return out;
      },
      update(table, filter, patch) {
        const cols = Object.keys(patch);
        const values = cols.map((c) => val(c, patch[c]));
        return asAdmin(`update public.${table} set ${cols.map((c, i) => `${c} = $${i + 1}`).join(', ')}${where(filter, values)} returning *`, values);
      },
      remove(table, filter) {
        const values = [];
        return asAdmin(`delete from public.${table}${where(filter, values)}`, values);
      },
    };
  }
  return { db, sql, rpcAs, fakeApi, adminApi };
}

/** Tez sozlash: kompaniya, sayohat, shaharlar, guruh, odamlar va ularning kodlari. */
export async function seed(db) {
  const one = async (text, params) => (await db.query(text, params)).rows[0].id;
  const company = await one(`insert into companies (name, hotline_display, hotline_tel) values ('HIKMAT TRAVEL', '+966 50 111 2233', '+966501112233') returning id`);
  const trip = await one(`insert into trips (company_id, name, code, current_city, bus) values ($1, 'Dekabr umrasi', '2612', 'makkah', null) returning id`, [company]);
  await db.query(`insert into trip_cities (trip_id, city, hotel_name_cyr, hotel_name_lat, hotel_name_ar, hotel_name_en, address_ar, address_en, nearest_gate, lat, lng, meeting_prayer)
    values ($1, 'makkah', '«Сафа» меҳмонхонаси', '«Safa» mehmonxonasi', 'فندق الصفا', 'Safa Hotel', 'مكة', 'Makkah', 79, 21.4157, 39.8231, 'asr')`, [trip]);
  await db.query(`insert into meeting_points (trip_id, city, gate, name_cyr, name_lat, name_ar, hint_cyr, hint_lat, is_default)
    values ($1, 'makkah', 79, 'Қирол Фаҳд дарвозаси', 'Qirol Fahd darvozasi', 'باب الملك فهد', 'Байроқ ёнида', 'Bayroq yonida', true)`, [trip]);
  const group = await one(`insert into groups (trip_id, name_cyr, name_lat) values ($1, 'Б гуруҳ', 'B guruh') returning id`, [trip]);
  const people = {};
  const add = async (key, role, code, cyr, lat, gender, extra = {}) => {
    people[key] = await one(`insert into people (trip_id, group_id, role, code, name_cyr, name_lat, gender, birth_year, tier, family_head_id, relation, room)
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) returning id`,
    [trip, group, role, code, cyr, lat, gender, extra.birth || 1975, extra.tier || 'green', extra.head || null, extra.relation || null, extra.room || null]);
    await db.query('insert into enrollment_codes (code_hash, person_id) values ($1, $2)', [codeHash(`CODE${key.toUpperCase()}`.slice(0, 8).padEnd(8, 'X')), people[key]]);
  };
  await add('lead', 'leader', 'HT-2612-B-001', 'Ҳамидулла ака', 'Hamidulla aka', 'm');
  await add('asst', 'assistant', 'HT-2612-B-002', 'Дилноза опа', 'Dilnoza opa', 'f');
  await add('jasur', 'pilgrim', 'HT-2612-B-010', 'Жасур', 'Jasur', 'm');
  await add('mum', 'pilgrim', 'HT-2612-B-017', 'Муҳаббат опа', 'Muhabbat opa', 'f', { birth: 1962, tier: 'yellow', head: people.jasur, relation: 'mother', room: '1204' });
  const code = (key) => `CODE${key.toUpperCase()}`.slice(0, 8).padEnd(8, 'X');
  return { company, trip, group, people, code };
}

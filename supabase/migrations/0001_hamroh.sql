-- «Ҳамроҳ» — Umra ziyoratchilari xavfsizligi tizimi: ma'lumotlar bazasi (PLAN 11).
-- Supabase (Postgres): SQL Editor'da bir marta ishga tushiriladi. Qayta ishga tushirilsa ham xato bermaydi.
--
-- Xavfsizlik modeli:
--   * Ziyoratchi, oila boshlig'i va xodimlar — anonim Supabase sessiyasi + bir martalik kod (claim_enrollment).
--     Kod birinchi qurilmaga bog'lanadi; bazada faqat sha256 xeshi saqlanadi; urinishlar cheklangan.
--   * Kompaniya adminlari — email + parol (Supabase Auth) va admins jadvalida yozuv.
--   * Ziyoratchi va oila boshlig'i jadvallarni to'g'ridan-to'g'ri o'qimaydi: faqat RPC funksiyalar orqali,
--     ular aynan ruxsat etilgan narsani qaytaradi. Adminlar — RLS bilan, faqat o'z kompaniyasi.
--   * Qurilma bloklansa (devices.revoked_at) — barcha funksiyalar darhol rad etadi.

-- ======================================================================
-- Jadvallar
-- ======================================================================
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  hotline_display text not null default '',
  hotline_tel text,
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null default ''
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null,
  code text not null,                       -- ID uchun qisqa kod, masalan '2612'
  starts_on date,
  ends_on date,
  current_city text not null default 'makkah' check (current_city in ('makkah', 'madinah')),
  bus jsonb,                                -- { number, departAt, color:{cyr,lat}, driverPhone, to:{cyr,lat} }
  created_at timestamptz not null default now()
);

-- Har shahar uchun: mehmonxona, guruh uchrashuv namozi, Ravza vaqtlari
create table if not exists public.trip_cities (
  trip_id uuid not null references public.trips (id) on delete cascade,
  city text not null check (city in ('makkah', 'madinah')),
  hotel_name_cyr text not null default '', hotel_name_lat text not null default '',
  hotel_name_ar text not null default '', hotel_name_en text not null default '',
  address_ar text not null default '', address_en text not null default '',
  hotel_phone text not null default '',
  nearest_gate int,
  lat double precision, lng double precision,
  meeting_prayer text not null default 'asr' check (meeting_prayer in ('fajr', 'dhuhr', 'asr', 'maghrib', 'isha')),
  ravza_m text, ravza_f text,               -- 'HH:MM'
  primary key (trip_id, city)
);

-- Boshliq oldindan belgilagan tashqi uchrashuv nuqtalari (PLAN 6.2). is_default — guruhniki.
create table if not exists public.meeting_points (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  city text not null check (city in ('makkah', 'madinah')),
  gate int not null,
  name_cyr text not null default '', name_lat text not null default '', name_ar text not null default '',
  hint_cyr text not null default '', hint_lat text not null default '',
  is_default boolean not null default false,
  sort int not null default 0
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  name_cyr text not null, name_lat text not null,
  letter text not null default 'A'
);

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  group_id uuid references public.groups (id) on delete set null,
  role text not null default 'pilgrim' check (role in ('pilgrim', 'leader', 'assistant', 'captain')),
  code text not null,                       -- ko'rinadigan ID: HT-2612-A-017
  name_cyr text not null, name_lat text not null, name_ar text,
  forms jsonb not null default '{}',        -- grammatik shakllar: { dat:{cyr,lat}, gen:{...}, abl:{...} } (ixtiyoriy)
  gender text not null check (gender in ('f', 'm')),
  birth_year int,
  tier text not null default 'yellow' check (tier in ('green', 'yellow', 'red')),
  care text[] not null default '{}',        -- wheelchair | memory | medical (rozilik bilan)
  phone_kind text not null default 'smart' check (phone_kind in ('smart', 'button', 'none')),
  phone text,
  family_head_id uuid references public.people (id) on delete set null,
  relation text,                            -- oila boshlig'iga nisbatan: mother | father | spouse | other
  room text, floor int, seat int,
  meds jsonb not null default '[]',         -- [{ id, name:{cyr,lat}, times:['08:00'] }] — faqat tibbiy rozilik bilan
  consent jsonb not null default '{}',      -- { location, medical, photo, at }
  voice_cyr text, voice_lat text,           -- oila boshlig'ining «Ойи, қўрқманг…» matni
  created_at timestamptz not null default now(),
  unique (trip_id, code)
);
create index if not exists people_group_idx on public.people (group_id);
create index if not exists people_family_idx on public.people (family_head_id);

create table if not exists public.enrollment_codes (
  code_hash text primary key,               -- sha256(kod) hex; kodning o'zi saqlanmaydi
  person_id uuid not null references public.people (id) on delete cascade,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  used_by uuid
);

create table if not exists public.devices (
  user_id uuid primary key references auth.users (id) on delete cascade,
  person_id uuid not null references public.people (id) on delete cascade,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  last_seen timestamptz
);
create index if not exists devices_person_idx on public.devices (person_id);

create table if not exists public.enroll_attempts (
  user_id uuid not null,
  at timestamptz not null default now()
);

-- Telefon navbatidan (outbox) kelgan har bir yozuv. id — telefon bergan UUID: qayta kelsa bitta qoladi.
create table if not exists public.events (
  id uuid primary key,
  person_id uuid not null references public.people (id) on delete cascade,
  by_person_id uuid not null references public.people (id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}',
  received_at timestamptz not null default now()
);

create table if not exists public.incidents (
  id uuid primary key,                      -- SOS yozuvining id'si
  trip_id uuid not null references public.trips (id) on delete cascade,
  group_id uuid references public.groups (id) on delete set null,
  person_id uuid not null references public.people (id) on delete cascade,
  raised_by text not null default 'self' check (raised_by in ('self', 'family', 'enroll-test', 'staff')),
  status text not null default 'open' check (status in ('open', 'owned', 'found')),
  owner_person_id uuid references public.people (id) on delete set null,
  owned_at timestamptz,
  found_at timestamptz,
  medical boolean not null default false,
  seen text,
  location jsonb,
  test boolean not null default false,
  opened_at timestamptz not null default now()
);
create index if not exists incidents_group_idx on public.incidents (group_id, status);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  city text not null,
  prayer text, gate int,
  text_cyr text not null, text_lat text not null, sms text,
  created_by uuid references public.people (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.family_meetings (
  family_head_id uuid primary key references public.people (id) on delete cascade,
  city text not null, prayer text not null, gate int not null,
  name_cyr text, name_lat text, name_ar text, hint_cyr text, hint_lat text,
  updated_at timestamptz not null default now()
);

create table if not exists public.assist_requests (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people (id) on delete cascade,
  by_person_id uuid not null references public.people (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ======================================================================
-- Yordamchi funksiyalar
-- ======================================================================
-- Joriy qurilmaning odami (bloklangan bo'lsa — null)
create or replace function public.hamroh_me() returns public.people
language sql stable security definer set search_path = public as $$
  select p.* from public.devices d join public.people p on p.id = d.person_id
  where d.user_id = auth.uid() and d.revoked_at is null
$$;

create or replace function public.hamroh_admin_company() returns uuid
language sql stable security definer set search_path = public as $$
  select company_id from public.admins where user_id = auth.uid()
$$;

create or replace function public.hamroh_is_staff(p public.people) returns boolean
language sql immutable as $$ select p.role in ('leader', 'assistant', 'captain') $$;

-- Ism shakllari: bazada yozilmagan bo'lsa — oddiy qoida (ilovada ham xuddi shunday)
create or replace function public.hamroh_person_json(p public.people) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'id', p.code, 'uid', p.id, 'role', p.role,
    'name', jsonb_build_object('cyr', p.name_cyr, 'lat', p.name_lat),
    'forms', p.forms, 'gender', p.gender,
    'age', case when p.birth_year is null then null else extract(year from now())::int - p.birth_year end,
    'tier', p.tier, 'phone', p.phone, 'phoneKind', p.phone_kind)
$$;

-- ======================================================================
-- RPC: ro'yxatdan o'tish (bir martalik kod)
-- ======================================================================
create or replace function public.claim_enrollment(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_hash text;
  v_row public.enrollment_codes;
  v_person public.people;
  v_fails int;
begin
  if v_uid is null then raise exception 'auth_required' using errcode = '28000'; end if;
  select count(*) into v_fails from public.enroll_attempts where user_id = v_uid and at > now() - interval '1 hour';
  -- Xato javob sifatida qaytariladi (exception emas): aks holda urinish yozuvi ham bekor bo'lib, cheklov ishlamaydi
  if v_fails >= 10 then return jsonb_build_object('error', 'too_many_attempts'); end if;

  v_hash := encode(sha256(convert_to(upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')), 'UTF8')), 'hex');
  select * into v_row from public.enrollment_codes where code_hash = v_hash for update;
  if not found or v_row.used_at is not null then
    insert into public.enroll_attempts (user_id) values (v_uid);
    return jsonb_build_object('error', 'invalid_code');
  end if;

  update public.enrollment_codes set used_at = now(), used_by = v_uid where code_hash = v_hash;
  insert into public.devices (user_id, person_id) values (v_uid, v_row.person_id)
    on conflict (user_id) do update set person_id = excluded.person_id, revoked_at = null, created_at = now();
  select * into v_person from public.people where id = v_row.person_id;
  return jsonb_build_object('role', v_person.role, 'person', public.hamroh_person_json(v_person));
end $$;

-- ======================================================================
-- RPC: sayohat to'plami (telefon uni internetsiz ishlash uchun saqlaydi, PLAN 9.2)
-- ======================================================================
create or replace function public.my_pack() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
  v_trip public.trips;
  v_company public.companies;
  v_group public.groups;
  v_cities jsonb;
  v_staff jsonb;
  v_companions jsonb;
  v_head jsonb;
begin
  if v_me.id is null then raise exception 'not_enrolled' using errcode = '28000'; end if;
  update public.devices set last_seen = now() where user_id = auth.uid();
  select * into v_trip from public.trips where id = v_me.trip_id;
  select * into v_company from public.companies where id = v_trip.company_id;
  select * into v_group from public.groups where id = v_me.group_id;

  select coalesce(jsonb_object_agg(c.city, jsonb_build_object(
      'id', c.city,
      'hotel', jsonb_build_object(
        'name', jsonb_build_object('cyr', c.hotel_name_cyr, 'lat', c.hotel_name_lat, 'ar', c.hotel_name_ar, 'en', c.hotel_name_en),
        'address', jsonb_build_object('ar', c.address_ar, 'en', c.address_en),
        'phone', c.hotel_phone, 'nearestGate', c.nearest_gate,
        'room', v_me.room, 'floor', v_me.floor,
        'point', case when c.lat is null then null else jsonb_build_object('lat', c.lat, 'lng', c.lng) end),
      'meetingPrayer', c.meeting_prayer,
      'ravza', case when c.ravza_m is null and c.ravza_f is null then null else jsonb_build_object('m', c.ravza_m, 'f', c.ravza_f) end,
      'meetingPoints', coalesce((select jsonb_agg(jsonb_build_object(
          'gate', m.gate, 'default', m.is_default,
          'gateName', jsonb_build_object('cyr', m.name_cyr, 'lat', m.name_lat, 'ar', m.name_ar),
          'hint', jsonb_build_object('cyr', m.hint_cyr, 'lat', m.hint_lat)) order by m.sort, m.gate)
        from public.meeting_points m where m.trip_id = c.trip_id and m.city = c.city), '[]'::jsonb))), '{}'::jsonb)
  into v_cities from public.trip_cities c where c.trip_id = v_trip.id;

  select coalesce(jsonb_object_agg(s.role, public.hamroh_person_json(s)), '{}'::jsonb) into v_staff
  from public.people s where s.group_id = v_me.group_id and s.role in ('leader', 'assistant');

  -- Oila boshlig'i: hamrohlari; hamroh: oila boshlig'i
  select coalesce(jsonb_agg(public.hamroh_person_json(c) || jsonb_build_object('relation', c.relation, 'voice', jsonb_build_object('cyr', c.voice_cyr, 'lat', c.voice_lat))), '[]'::jsonb)
  into v_companions from public.people c where c.family_head_id = v_me.id;
  select public.hamroh_person_json(h) || jsonb_build_object('voice', jsonb_build_object('cyr', v_me.voice_cyr, 'lat', v_me.voice_lat))
  into v_head from public.people h where h.id = v_me.family_head_id;

  return jsonb_build_object(
    'me', public.hamroh_person_json(v_me) || jsonb_build_object('seat', v_me.seat, 'meds', case when (v_me.consent ->> 'medical')::boolean then v_me.meds else '[]'::jsonb end,
      'care', to_jsonb(v_me.care)),
    'familyHead', v_head,
    'companions', v_companions,
    'trip', jsonb_build_object('id', v_trip.id, 'name', v_trip.name, 'startsOn', v_trip.starts_on, 'endsOn', v_trip.ends_on,
      'currentCity', v_trip.current_city, 'bus', v_trip.bus),
    'group', case when v_group.id is null then null else jsonb_build_object('id', v_group.id, 'name', jsonb_build_object('cyr', v_group.name_cyr, 'lat', v_group.name_lat),
      'size', (select count(*) from public.people g where g.group_id = v_group.id and g.role in ('pilgrim', 'captain'))) end,
    'hotline', jsonb_build_object('display', v_company.hotline_display, 'tel', v_company.hotline_tel),
    'company', v_company.name,
    'cities', v_cities,
    'staff', v_staff);
end $$;

-- ======================================================================
-- RPC: telefon navbatidan kelgan yozuv (idempotent)
-- ======================================================================
create or replace function public.ingest_event(p_id uuid, p_kind text, p_payload jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
  v_target public.people;
  v_sos uuid;
  v_by text;
  v_existing timestamptz;
begin
  if v_me.id is null then raise exception 'not_enrolled' using errcode = '28000'; end if;
  select received_at into v_existing from public.events where id = p_id;
  if found then return jsonb_build_object('receivedAt', v_existing, 'duplicate', true); end if;

  -- Kim uchun: o'zi; oila boshlig'i — hamrohi uchun; xodim — o'z guruhidagi odam uchun (sinov signali)
  v_target := v_me;
  if p_payload ? 'personUid' and (p_payload ->> 'personUid')::uuid <> v_me.id then
    select * into v_target from public.people where id = (p_payload ->> 'personUid')::uuid;
    -- coalesce: NULL (oila boshlig'i yoki guruh yo'q) «ruxsat» deb tushunilmasin
    if v_target.id is null or not coalesce(v_target.family_head_id = v_me.id
        or (public.hamroh_is_staff(v_me) and v_target.group_id = v_me.group_id), false) then
      raise exception 'forbidden' using errcode = '42501';
    end if;
  end if;

  insert into public.events (id, person_id, by_person_id, kind, payload) values (p_id, v_target.id, v_me.id, p_kind, coalesce(p_payload, '{}'));

  v_sos := nullif(p_payload ->> 'sosId', '')::uuid;
  if p_kind = 'sos' then
    v_by := case when v_target.id = v_me.id then 'self' when v_target.family_head_id = v_me.id then 'family'
      when coalesce(p_payload ->> 'by', '') = 'enroll-test' then 'enroll-test' else 'staff' end;
    insert into public.incidents (id, trip_id, group_id, person_id, raised_by, test)
      values (p_id, v_target.trip_id, v_target.group_id, v_target.id, v_by, coalesce((p_payload ->> 'test')::boolean, v_by = 'enroll-test'))
      on conflict (id) do nothing;
  elsif v_sos is not null then
    update public.incidents set
      medical = medical or p_kind = 'sos-medical',
      seen = case when p_kind = 'sos-seen' then p_payload ->> 'answer' else seen end,
      location = case when p_kind = 'sos-location' then jsonb_build_object('lat', (p_payload ->> 'lat')::float, 'lng', (p_payload ->> 'lng')::float,
        'accuracy', (p_payload ->> 'accuracy')::float, 'at', p_payload -> 'at') else location end
    where id = v_sos and person_id = v_target.id;
  end if;
  return jsonb_build_object('receivedAt', now());
end $$;

-- ======================================================================
-- RPC: hodisa — «Кетяпман» (birinchi bosgan — egasi) va «Топилди»
-- ======================================================================
create or replace function public.hamroh_can_handle(v_me public.people, v_inc public.incidents) returns boolean
language sql stable security definer set search_path = public as $$
  -- coalesce: guruhsiz hodisa yoki xodim (NULL) hech qachon «ruxsat» bo'lmasin
  select coalesce(v_me.id is not null and (
    (public.hamroh_is_staff(v_me) and v_me.group_id = v_inc.group_id)
    or exists (select 1 from public.people p where p.id = v_inc.person_id and p.family_head_id = v_me.id)), false)
$$;

create or replace function public.ack_incident(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
  v_inc public.incidents;
begin
  select * into v_inc from public.incidents where id = p_id for update;
  if v_inc.id is null or not public.hamroh_can_handle(v_me, v_inc) then raise exception 'forbidden' using errcode = '42501'; end if;
  if v_inc.status = 'open' then
    update public.incidents set status = 'owned', owner_person_id = v_me.id, owned_at = now() where id = p_id returning * into v_inc;
  end if;
  return jsonb_build_object('status', v_inc.status, 'ownerUid', v_inc.owner_person_id);
end $$;

create or replace function public.found_incident(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
  v_inc public.incidents;
begin
  select * into v_inc from public.incidents where id = p_id for update;
  if v_inc.id is null or not public.hamroh_can_handle(v_me, v_inc) then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.incidents set status = 'found', found_at = coalesce(found_at, now()) where id = p_id;
  return jsonb_build_object('status', 'found');
end $$;

create or replace function public.hamroh_incident_json(i public.incidents) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', i.id, 'personUid', i.person_id, 'pilgrimId', p.code, 'gender', p.gender, 'by', i.raised_by,
    'at', (extract(epoch from i.opened_at) * 1000)::bigint, 'status', i.status, 'medical', i.medical, 'seen', i.seen,
    'location', i.location, 'test', i.test,
    'owner', case when o.id is null then null else jsonb_build_object('role', case when o.id = p.family_head_id then 'family' else o.role end,
      'uid', o.id, 'name', jsonb_build_object('cyr', o.name_cyr, 'lat', o.name_lat),
      'initial', jsonb_build_object('cyr', left(o.name_cyr, 1), 'lat', left(o.name_lat, 1))) end)
  from public.people p left join public.people o on o.id = i.owner_person_id
  where p.id = i.person_id
$$;

-- ======================================================================
-- RPC: holatni o'qish (telefon har necha soniyada so'raydi)
-- ======================================================================
-- Ziyoratchi: o'z hodisalari, guruh e'loni (90 daqiqa), oila uchrashuv joyi
create or replace function public.my_feed() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
begin
  if v_me.id is null then raise exception 'not_enrolled' using errcode = '28000'; end if;
  return jsonb_build_object(
    'incidents', coalesce((select jsonb_agg(public.hamroh_incident_json(i)) from public.incidents i
      where i.person_id = v_me.id and i.opened_at > now() - interval '12 hours'), '[]'::jsonb),
    'announcement', (select jsonb_build_object('at', (extract(epoch from a.created_at) * 1000)::bigint, 'city', a.city, 'prayer', a.prayer, 'gate', a.gate,
        'text', jsonb_build_object('cyr', a.text_cyr, 'lat', a.text_lat))
      from public.announcements a where a.group_id = v_me.group_id and a.created_at > now() - interval '90 minutes'
      order by a.created_at desc limit 1),
    'familyMeeting', (select jsonb_build_object('city', f.city, 'prayer', f.prayer, 'gate', f.gate,
        'gateName', jsonb_build_object('cyr', f.name_cyr, 'lat', f.name_lat, 'ar', f.name_ar),
        'hint', jsonb_build_object('cyr', f.hint_cyr, 'lat', f.hint_lat), 'by', 'family')
      from public.family_meetings f where f.family_head_id = v_me.family_head_id),
    'serverTime', (extract(epoch from now()) * 1000)::bigint);
end $$;

-- Oila boshlig'i: hamrohlarining hodisalari
create or replace function public.family_board() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
begin
  if v_me.id is null then raise exception 'not_enrolled' using errcode = '28000'; end if;
  return jsonb_build_object(
    'incidents', coalesce((select jsonb_agg(public.hamroh_incident_json(i)) from public.incidents i
      join public.people p on p.id = i.person_id where p.family_head_id = v_me.id and i.opened_at > now() - interval '12 hours'), '[]'::jsonb),
    'serverTime', (extract(epoch from now()) * 1000)::bigint);
end $$;

-- Boshliq / yordamchi / o'nboshi: guruh ro'yxati va ochiq hodisalar
create or replace function public.staff_board() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
begin
  if v_me.id is null or not public.hamroh_is_staff(v_me) then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object(
    'people', coalesce((select jsonb_agg(public.hamroh_person_json(p) || jsonb_build_object('care', to_jsonb(p.care), 'room', p.room,
        'familyHead', (select h.name_lat from public.people h where h.id = p.family_head_id),
        'enrolled', exists (select 1 from public.devices d where d.person_id = p.id and d.revoked_at is null)) order by p.code)
      from public.people p where p.group_id = v_me.group_id), '[]'::jsonb),
    'incidents', coalesce((select jsonb_agg(public.hamroh_incident_json(i)) from public.incidents i
      where i.group_id = v_me.group_id and (i.status <> 'found' or i.found_at > now() - interval '2 hours')), '[]'::jsonb),
    'serverTime', (extract(epoch from now()) * 1000)::bigint);
end $$;

-- ======================================================================
-- RPC: e'lon, oila uchrashuv joyi, ayol yordamchini chaqirish
-- ======================================================================
create or replace function public.post_announcement(p_city text, p_prayer text, p_gate int, p_text_cyr text, p_text_lat text, p_sms text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me public.people := public.hamroh_me();
begin
  if v_me.id is null or v_me.role not in ('leader', 'assistant') then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into public.announcements (group_id, city, prayer, gate, text_cyr, text_lat, sms, created_by)
    values (v_me.group_id, p_city, p_prayer, p_gate, left(p_text_cyr, 200), left(p_text_lat, 200), left(p_sms, 160), v_me.id);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.set_family_meeting(p_city text, p_prayer text, p_gate int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_me public.people := public.hamroh_me();
  v_point public.meeting_points;
begin
  if v_me.id is null or not exists (select 1 from public.people c where c.family_head_id = v_me.id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  -- Faqat boshliq oldindan belgilagan nuqtalardan (PLAN 6.2)
  select * into v_point from public.meeting_points where trip_id = v_me.trip_id and city = p_city and gate = p_gate limit 1;
  if v_point.id is null then raise exception 'unknown_point' using errcode = 'P0001'; end if;
  insert into public.family_meetings (family_head_id, city, prayer, gate, name_cyr, name_lat, name_ar, hint_cyr, hint_lat, updated_at)
    values (v_me.id, p_city, p_prayer, p_gate, v_point.name_cyr, v_point.name_lat, v_point.name_ar, v_point.hint_cyr, v_point.hint_lat, now())
    on conflict (family_head_id) do update set city = excluded.city, prayer = excluded.prayer, gate = excluded.gate,
      name_cyr = excluded.name_cyr, name_lat = excluded.name_lat, name_ar = excluded.name_ar,
      hint_cyr = excluded.hint_cyr, hint_lat = excluded.hint_lat, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.request_assist(p_person uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me public.people := public.hamroh_me();
begin
  if v_me.id is null or not exists (select 1 from public.people c where c.id = p_person and c.family_head_id = v_me.id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  insert into public.assist_requests (person_id, by_person_id) values (p_person, v_me.id);
  return jsonb_build_object('ok', true);
end $$;

-- Boshliq / yordamchi: o'z guruhidagi odamning xona raqami (kelgandan keyin 2 soat ichida, PLAN 4.6)
create or replace function public.staff_set_room(p_person uuid, p_room text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me public.people := public.hamroh_me();
begin
  if v_me.id is null or v_me.role not in ('leader', 'assistant')
     or not exists (select 1 from public.people p where p.id = p_person and p.group_id = v_me.group_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.people set room = nullif(left(trim(p_room), 6), '') where id = p_person;
  return jsonb_build_object('ok', true);
end $$;

-- ======================================================================
-- RPC: admin — kodlar (kodning o'zi brauzerda yaratiladi, serverga faqat xesh keladi) va bloklash
-- ======================================================================
create or replace function public.admin_set_codes(p_people uuid[], p_hashes text[]) returns int
language plpgsql security definer set search_path = public as $$
declare
  v_company uuid := public.hamroh_admin_company();
  i int;
begin
  if v_company is null then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(array_length(p_people, 1), 0) <> coalesce(array_length(p_hashes, 1), 0) then raise exception 'bad_input' using errcode = 'P0001'; end if;
  for i in 1 .. coalesce(array_length(p_people, 1), 0) loop
    if not exists (select 1 from public.people p join public.trips t on t.id = p.trip_id where p.id = p_people[i] and t.company_id = v_company) then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    if p_hashes[i] !~ '^[0-9a-f]{64}$' then raise exception 'bad_hash' using errcode = 'P0001'; end if;
    -- Eski ishlatilmagan kodlar bekor qilinadi: bir odamga bitta faol kod
    delete from public.enrollment_codes where person_id = p_people[i] and used_at is null;
    insert into public.enrollment_codes (code_hash, person_id) values (p_hashes[i], p_people[i]);
  end loop;
  return coalesce(array_length(p_people, 1), 0);
end $$;

create or replace function public.admin_revoke_devices(p_person uuid) returns int
language plpgsql security definer set search_path = public as $$
declare
  v_company uuid := public.hamroh_admin_company();
  v_count int;
begin
  if v_company is null or not exists (select 1 from public.people p join public.trips t on t.id = p.trip_id where p.id = p_person and t.company_id = v_company) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.devices set revoked_at = now() where person_id = p_person and revoked_at is null;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

-- ======================================================================
-- RLS: adminlar — faqat o'z kompaniyasi; boshqalar jadvallarga to'g'ridan-to'g'ri kira olmaydi
-- ======================================================================
alter table public.companies enable row level security;
alter table public.admins enable row level security;
alter table public.trips enable row level security;
alter table public.trip_cities enable row level security;
alter table public.meeting_points enable row level security;
alter table public.groups enable row level security;
alter table public.people enable row level security;
alter table public.enrollment_codes enable row level security;
alter table public.devices enable row level security;
alter table public.enroll_attempts enable row level security;
alter table public.events enable row level security;
alter table public.incidents enable row level security;
alter table public.announcements enable row level security;
alter table public.family_meetings enable row level security;
alter table public.assist_requests enable row level security;

drop policy if exists companies_admin on public.companies;
create policy companies_admin on public.companies for select to authenticated using (id = public.hamroh_admin_company());
drop policy if exists companies_admin_update on public.companies;
create policy companies_admin_update on public.companies for update to authenticated using (id = public.hamroh_admin_company()) with check (id = public.hamroh_admin_company());
drop policy if exists admins_self on public.admins;
create policy admins_self on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists trips_admin on public.trips;
create policy trips_admin on public.trips for all to authenticated
  using (company_id = public.hamroh_admin_company()) with check (company_id = public.hamroh_admin_company());

drop policy if exists trip_cities_admin on public.trip_cities;
create policy trip_cities_admin on public.trip_cities for all to authenticated
  using (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()))
  with check (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()));
drop policy if exists meeting_points_admin on public.meeting_points;
create policy meeting_points_admin on public.meeting_points for all to authenticated
  using (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()))
  with check (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()));
drop policy if exists groups_admin on public.groups;
create policy groups_admin on public.groups for all to authenticated
  using (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()))
  with check (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()));
drop policy if exists people_admin on public.people;
create policy people_admin on public.people for all to authenticated
  using (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()))
  with check (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()));
drop policy if exists devices_admin on public.devices;
create policy devices_admin on public.devices for select to authenticated
  using (exists (select 1 from public.people p join public.trips t on t.id = p.trip_id where p.id = person_id and t.company_id = public.hamroh_admin_company()));
drop policy if exists incidents_admin on public.incidents;
create policy incidents_admin on public.incidents for select to authenticated
  using (exists (select 1 from public.trips t where t.id = trip_id and t.company_id = public.hamroh_admin_company()));

-- Huquqlar: jadvallar — faqat authenticated (RLS bilan); anon — hech narsa
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on public.trips, public.trip_cities, public.meeting_points, public.groups, public.people to authenticated;
grant select, update on public.companies to authenticated;
grant select on public.admins, public.devices, public.incidents to authenticated;

revoke execute on all functions in schema public from public, anon;
-- RLS siyosatlari chaqiradi: faqat chaqiruvchining o'z kompaniyasini qaytaradi
grant execute on function public.hamroh_admin_company() to authenticated;
grant execute on function public.claim_enrollment(text), public.my_pack(), public.ingest_event(uuid, text, jsonb),
  public.ack_incident(uuid), public.found_incident(uuid), public.my_feed(), public.family_board(), public.staff_board(),
  public.post_announcement(text, text, int, text, text, text), public.set_family_meeting(text, text, int), public.request_assist(uuid),
  public.staff_set_room(uuid, text),
  public.admin_set_codes(uuid[], text[]), public.admin_revoke_devices(uuid) to authenticated;

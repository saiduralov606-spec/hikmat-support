// Admin panel (PLAN 6.5) — kompaniya xodimi uchun, kompyuterda. Lotin yozuvi (xodimlar ekrani, PLAN 9.4).
// Ma'lumot — Supabase REST (RLS: faqat o'z kompaniyasi). Kodlar brauzerda yaratiladi, serverga faqat xesh.
import { esc } from '../core/format.js';
import { latToCyr } from '../core/uz.js';
import { createScreenApp } from '../shell/screen-app.js';
import '../pilgrim/map/embedded.js';
import { MAPS, projection, fitView, mapSvg } from '../pilgrim/map/render.js';
import { makeCode, formatCode, hashCode, personCode, nextNumber, parsePeopleCsv, readiness, GATE_NAMES, CSV_COLUMNS } from './logic.js';

const CITIES = Object.freeze([['makkah', 'Makka'], ['madinah', 'Madina']]);
const PRAYERS = Object.freeze([['fajr', 'Bomdod'], ['dhuhr', 'Peshin'], ['asr', 'Asr'], ['maghrib', 'Shom'], ['isha', 'Xufton']]);
const ROLES = Object.freeze([['pilgrim', 'Ziyoratchi'], ['captain', 'Oʻnboshi'], ['leader', 'Boshliq'], ['assistant', 'Ayol yordamchi']]);
const TABS = Object.freeze([['status', 'Holat'], ['cities', 'Shaharlar'], ['groups', 'Guruhlar'], ['people', 'Odamlar'], ['codes', 'Kodlar'], ['company', 'Kompaniya']]);
const RELATIONS = Object.freeze([['', '—'], ['mother', 'onasi'], ['father', 'otasi'], ['spouse', 'turmush oʻrtogʻi'], ['other', 'boshqa']]);

const opt = (value, label, current) => `<option value="${esc(value)}"${String(value) === String(current ?? '') ? ' selected' : ''}>${esc(label)}</option>`;
const input = (id, label, value = '', attrs = '') => `<label class="f"><span>${label}</span><input id="${id}" value="${esc(value ?? '')}" ${attrs}></label>`;

/**
 * @param {Object} deps { root, api, crypto, print(), now() }
 */
export function createAdminApp(deps) {
  const { api } = deps;
  const s = {
    busy: false, error: '', flash: '', company: null, trips: [], tripId: null,
    trip: null, cities: [], points: [], groups: [], people: [], devices: [], slips: null, csv: null, importGroup: '',
  };
  let app;
  const field = (data, id) => (data && data[id] != null ? data[id] : deps.root.querySelector ? (deps.root.querySelector(`#${id}`) || {}).value : undefined);
  const checked = (id) => Boolean(deps.root.querySelector && (deps.root.querySelector(`#${id}`) || {}).checked);

  async function run(fn, ok) {
    s.busy = true; s.error = ''; s.flash = ''; app.render();
    try {
      await fn();
      if (ok) s.flash = ok;
    } catch (e) {
      s.error = e && e.offline ? 'Internet yoʻq.' : `Xato: ${e && e.message ? e.message : e}`;
    } finally {
      s.busy = false; app.render();
    }
  }

  async function loadCompany() {
    const admins = await api.select('admins', { select: 'company_id,name' });
    if (!admins.length) throw new Error('Bu foydalanuvchi admin emas (admins jadvalida yoʻq)');
    s.company = (await api.select('companies', { select: '*', id: `eq.${admins[0].company_id}` }))[0];
    s.trips = await api.select('trips', { select: '*', order: 'created_at.desc' });
  }
  async function loadTrip(id) {
    const f = { trip_id: `eq.${id}` };
    const [cities, points, groups, people, devices] = await Promise.all([
      api.select('trip_cities', { select: '*', ...f }),
      api.select('meeting_points', { select: '*', ...f, order: 'city,sort,gate' }),
      api.select('groups', { select: '*', ...f, order: 'letter' }),
      api.select('people', { select: '*', ...f, order: 'code' }),
      api.select('devices', { select: 'person_id,revoked_at,last_seen' }),
    ]);
    Object.assign(s, { tripId: id, trip: s.trips.find((t) => t.id === id), cities, points, groups, people, devices });
  }
  const activeDevice = (pid) => s.devices.find((d) => d.person_id === pid && !d.revoked_at);

  // ---------- ko'rinishlar ----------
  const header = (title) => `<header class="ad-head"><b>Ҳамроҳ · Admin</b><span>${esc(s.company ? s.company.name : '')}</span>`
    + `${s.company ? '<button class="ad-link" data-act="logout">Chiqish</button>' : ''}</header>`
    + `${title ? `<h1>${title}</h1>` : ''}${s.error ? `<p class="ad-msg bad" role="alert">${esc(s.error)}</p>` : ''}${s.flash ? `<p class="ad-msg ok">${esc(s.flash)}</p>` : ''}`
    + (s.busy ? '<p class="ad-msg">Yuklanmoqda…</p>' : '');

  function cityCard(id, label) {
    const c = s.cities.find((x) => x.city === id) || {};
    const map = MAPS[id];
    const P = projection(map);
    const mark = c.lat != null ? [{ ...P.toXY({ lat: c.lat, lng: c.lng }), kind: 'hotel', label: 'H' }] : [];
    const view = mark.length ? fitView(mark, 2) : { cx: 0, cy: 0, span: 2400 };
    const pts = s.points.filter((p) => p.city === id);
    const gateOpts = map.gates.filter((g) => g.verified).filter((g, i, a) => a.findIndex((x) => x.ref === g.ref) === i)
      .map((g) => opt(g.ref, `${g.ref} — ${g.en || g.ar}`, '')).join('');
    return `<section class="card"><h2>${label}</h2><div class="grid">`
      + input(`${id}-name_lat`, 'Mehmonxona (lotin)', c.hotel_name_lat) + input(`${id}-name_cyr`, 'Mehmonxona (kirill)', c.hotel_name_cyr)
      + input(`${id}-name_ar`, 'Mehmonxona (arabcha)', c.hotel_name_ar, 'dir="rtl"') + input(`${id}-name_en`, 'Mehmonxona (inglizcha)', c.hotel_name_en)
      + input(`${id}-address_ar`, 'Manzil (arabcha)', c.address_ar, 'dir="rtl"') + input(`${id}-address_en`, 'Manzil (inglizcha)', c.address_en)
      + input(`${id}-phone`, 'Mehmonxona telefoni', c.hotel_phone) + input(`${id}-gate`, 'Eng yaqin darvoza', c.nearest_gate, 'inputmode="numeric"')
      + input(`${id}-lat`, 'Kenglik (lat)', c.lat, 'inputmode="decimal"') + input(`${id}-lng`, 'Uzunlik (lng)', c.lng, 'inputmode="decimal"')
      + `<label class="f"><span>Guruh uchrashuvi — qaysi namozdan keyin</span><select id="${id}-prayer">${PRAYERS.map(([k, l]) => opt(k, l, c.meeting_prayer || 'asr')).join('')}</select></label>`
      + input(`${id}-ravza_m`, 'Ravza — erkaklar (HH:MM)', c.ravza_m) + input(`${id}-ravza_f`, 'Ravza — ayollar (HH:MM)', c.ravza_f)
      + `</div><p class="hint">Mehmonxona joyini xaritadan bosib tanlang (lat/lng oʻzi toʻladi). Kirish eshigi aniq boʻlsin.</p>`
      + `<div class="pick-map" data-city="${id}">${mapSvg(map, { ...view, marks: mark, gates: 'verified' }, esc)}<span class="map-osm">© OpenStreetMap</span></div>`
      + `<button class="btn" data-act="save-city" data-city="${id}">Saqlash</button>`
      + `<h3>Uchrashuv darvozalari (tashqi nuqtalar)</h3><table><tr><th>Darvoza</th><th>Nomi</th><th>Izoh</th><th></th></tr>`
      + pts.map((p) => `<tr><td>${esc(p.gate)}${p.is_default ? ' <b>(guruh)</b>' : ''}</td><td>${esc(p.name_lat)} · ${esc(p.name_cyr)}</td><td>${esc(p.hint_lat)}</td>`
        + `<td>${p.is_default ? '' : `<button class="ad-link" data-act="default-point" data-id="${p.id}">Guruhniki qilish</button>`}`
        + ` <button class="ad-link bad" data-act="del-point" data-id="${p.id}">Oʻchirish</button></td></tr>`).join('') + `</table>`
      + `<div class="grid"><label class="f"><span>Darvoza (tasdiqlanganlar)</span><select id="${id}-pgate">${gateOpts}</select></label>`
      + input(`${id}-phint_lat`, 'Izoh (lotin), masalan «Bayroq yonida»', '') + input(`${id}-phint_cyr`, 'Izoh (kirill) — boʻsh boʻlsa avtomatik', '')
      + `</div><button class="btn ghost" data-act="add-point" data-city="${id}">Darvoza qoʻshish</button></section>`;
  }

  function peopleTable() {
    const byId = new Map(s.people.map((p) => [p.id, p]));
    const heads = s.people.filter((p) => p.role !== 'leader' && p.role !== 'assistant');
    return `<table class="people"><tr><th>ID</th><th>Ism</th><th>Jins / yosh</th><th>Rol</th><th>Guruh</th><th>Oila boshligʻi</th><th>Xona</th><th>Telefon</th><th></th></tr>`
      + s.people.map((p) => {
        const dev = activeDevice(p.id);
        const age = p.birth_year ? new Date().getFullYear() - p.birth_year : '—';
        return `<tr><td class="mono">${esc(p.code)}</td><td>${esc(p.name_lat)}<br><small>${esc(p.name_cyr)}</small></td>`
          + `<td>${p.gender === 'f' ? 'ayol' : 'erkak'} · ${age}</td>`
          + `<td><select data-field="role" data-id="${p.id}">${ROLES.map(([k, l]) => opt(k, l, p.role)).join('')}</select></td>`
          + `<td><select data-field="group_id" data-id="${p.id}">${opt('', '—', p.group_id)}${s.groups.map((g) => opt(g.id, g.name_lat, p.group_id)).join('')}</select></td>`
          + `<td><select data-field="family_head_id" data-id="${p.id}">${opt('', '—', p.family_head_id)}${heads.filter((h) => h.id !== p.id).map((h) => opt(h.id, h.name_lat, p.family_head_id)).join('')}</select>`
          + `${p.family_head_id ? `<select data-field="relation" data-id="${p.id}">${RELATIONS.map(([k, l]) => opt(k, l, p.relation || '')).join('')}</select>` : ''}</td>`
          + `<td><input class="small" data-field="room" data-id="${p.id}" value="${esc(p.room || '')}"></td>`
          + `<td>${dev ? '✓ ulangan' : p.phone_kind === 'smart' ? '—' : p.phone_kind === 'button' ? 'tugmali' : 'yoʻq'}</td>`
          + `<td>${dev ? `<button class="ad-link bad" data-act="revoke" data-id="${p.id}">Bloklash</button>` : ''}`
          + ` <button class="ad-link bad" data-act="del-person" data-id="${p.id}">Oʻchirish</button></td></tr>`;
      }).join('') + `</table>${byId.size ? '' : '<p class="hint">Hali hech kim yoʻq.</p>'}`;
  }

  function tripTab(tab) {
    const data = { company: s.company, trip: s.trip, cities: s.cities, points: s.points, groups: s.groups, people: s.people, devices: s.devices };
    switch (tab) {
      case 'cities':
        return CITIES.map(([id, l]) => cityCard(id, l)).join('');
      case 'groups':
        return `<section class="card"><h2>Sayohat</h2><div class="grid">`
          + `<label class="f"><span>Hozirgi shahar</span><select id="trip-city">${CITIES.map(([k, l]) => opt(k, l, s.trip.current_city)).join('')}</select></label>`
          + input('bus-number', 'Avtobus raqami', s.trip.bus && s.trip.bus.number) + input('bus-time', 'Avtobus jo‘nash vaqti (HH:MM)', s.trip.bus && s.trip.bus.departAt)
          + input('bus-phone', 'Haydovchi telefoni', s.trip.bus && s.trip.bus.driverPhone)
          + `</div><button class="btn" data-act="save-trip">Saqlash</button></section>`
          + `<section class="card"><h2>Guruhlar</h2><table><tr><th>Harf</th><th>Nomi</th><th>Boshliq</th><th>Ayol yordamchi</th><th>Odam</th></tr>`
          + s.groups.map((g) => {
            const m = s.people.filter((p) => p.group_id === g.id);
            const name = (role) => (m.find((p) => p.role === role) || {}).name_lat || '<b class="bad">yoʻq</b>';
            return `<tr><td>${esc(g.letter)}</td><td>${esc(g.name_lat)} · ${esc(g.name_cyr)}</td><td>${name('leader')}</td><td>${name('assistant')}</td><td>${m.length}</td></tr>`;
          }).join('') + `</table><p class="hint">Boshliq va yordamchi «Odamlar» boʻlimida rol orqali tayinlanadi.</p>`
          + `<div class="grid">${input('group-name', 'Yangi guruh nomi (lotin), masalan «A guruh»', '')}${input('group-letter', 'Harf', 'A', 'maxlength="1"')}</div>`
          + `<button class="btn ghost" data-act="add-group">Guruh qoʻshish</button></section>`;
      case 'people':
        return `<section class="card"><h2>Roʻyxatni qoʻshish (Excel'dan nusxa)</h2>`
          + `<p class="hint">Birinchi qator — sarlavha: <code>${CSV_COLUMNS.join('; ')}</code>. Majburiy: ism_lotin, jins (ayol/erkak). Kirill boʻsh boʻlsa — avtomatik (tekshiring).</p>`
          + `<label class="f"><span>Guruh</span><select id="import-group">${opt('', '—', s.importGroup)}${s.groups.map((g) => opt(g.id, g.name_lat, s.importGroup)).join('')}</select></label>`
          + `<textarea id="csv" rows="6" placeholder="ism_lotin;jins;tugilgan_yil;xona&#10;Muhabbat opa;ayol;1962;1204">${esc(s.csv || '')}</textarea>`
          + `<button class="btn" data-act="import">Qoʻshish</button></section>`
          + `<section class="card"><h2>Odamlar (${s.people.length})</h2>${peopleTable()}</section>`;
      case 'codes': {
        if (s.slips) {
          return `<section class="card"><h2>Kodlar — faqat hozir koʻrinadi</h2><p class="ad-msg bad">Kodlar saqlanmaydi (bazada faqat xesh). Hozir chop eting yoki yozib oling. Eski ishlatilmagan kodlar bekor boʻldi.</p>`
            + `<button class="btn" data-act="print">Chop etish</button> <button class="btn ghost" data-act="slips-done">Tayyor</button>`
            + `<div class="slips">${s.slips.map((x) => `<div class="slip"><b>${esc(x.name)}</b><small>${esc(x.id)}</small><span class="code">${esc(formatCode(x.code))}</span>`
              + `<small>Ҳамроҳ иловасини очинг ва шу кодни киритинг. Код бир марта ишлайди. Ҳеч кимга берманг.</small></div>`).join('')}</div></section>`;
        }
        const rows = s.people.map((p) => `<label class="chk"><input type="checkbox" id="pick-${p.id}" data-pick="${p.id}"${activeDevice(p.id) ? '' : ' checked'}>`
          + ` ${esc(p.code)} · ${esc(p.name_lat)}${activeDevice(p.id) ? ' <small>(ulangan)</small>' : ''}</label>`).join('');
        return `<section class="card"><h2>Bir martalik kodlar</h2><p class="hint">Tanlanganlarga yangi kod yaratiladi. Kod birinchi telefonga bogʻlanadi. Roʻyxatga olish punktida beriladi (PLAN 4.6).</p>`
          + `<div class="chks">${rows || '<p class="hint">Avval odamlarni qoʻshing.</p>'}</div><button class="btn" data-act="make-codes">Kod yaratish</button></section>`;
      }
      case 'company':
        return `<section class="card"><h2>Kompaniya</h2><div class="grid">`
          + input('hot-display', 'Ishonch raqami (koʻrinishi), masalan «+966 50 123 4567»', s.company.hotline_display)
          + input('hot-tel', 'Ishonch raqami (qoʻngʻiroq uchun, +966…)', s.company.hotline_tel)
          + `</div><p class="hint">Bilakuzuk, karta va ilovada faqat shu raqam (PLAN 4.1). Oʻzgarmasligi kerak.</p>`
          + `<button class="btn" data-act="save-company">Saqlash</button></section>`;
      default: {
        const r = readiness(data);
        return `<section class="card"><h2>Tayyorlik (T−72 soat, PLAN 4.6)</h2><p class="${r.ok ? 'ad-msg ok' : 'ad-msg bad'}">${r.ok ? 'Hammasi tayyor.' : 'Toʻldirilmagan narsalar bor — guruh joʻnamasin.'}</p>`
          + `<ul class="ready">${r.items.map((i) => `<li class="${i.ok ? 'ok' : 'bad'}">${i.ok ? '✓' : '✗'} ${esc(i.text)}</li>`).join('')}</ul></section>`;
      }
    }
  }

  const VIEWS = [
    { id: 'login', render: () => `<div class="ad">${header('Kirish')}<form class="card narrow" data-form="login">`
      + input('email', 'Email', '', 'type="email" autocomplete="username"') + input('password', 'Parol', '', 'type="password" autocomplete="current-password"')
      + `<button class="btn" data-act="login" type="button">Kirish</button><p class="hint">Admin akkaunti Supabase'da yaratiladi (docs/SUPABASE_SETUP.md).</p></form></div>` },
    { id: 'trips', render: () => `<div class="ad">${header('Sayohatlar')}<section class="card">`
      + (s.trips.length ? `<table><tr><th>Nomi</th><th>Kod</th><th>Sana</th><th></th></tr>${s.trips.map((t) => `<tr><td>${esc(t.name)}</td><td class="mono">${esc(t.code)}</td>`
        + `<td>${esc(t.starts_on || '')} — ${esc(t.ends_on || '')}</td><td><button class="btn small" data-act="open-trip" data-id="${t.id}">Ochish</button></td></tr>`).join('')}</table>` : '<p class="hint">Hali sayohat yoʻq.</p>')
      + `</section><section class="card"><h2>Yangi sayohat</h2><div class="grid">`
      + input('trip-name', 'Nomi, masalan «Dekabr umrasi»') + input('trip-code', 'Qisqa kod (ID uchun), masalan «2612»', '', 'maxlength="6"')
      + input('trip-from', 'Boshlanishi', '', 'type="date"') + input('trip-to', 'Tugashi', '', 'type="date"')
      + `</div><button class="btn" data-act="create-trip">Yaratish</button></section></div>` },
    { id: 'trip', render: (c) => {
      const tab = (c.params && c.params.tab) || 'status';
      return `<div class="ad">${header(esc(s.trip ? s.trip.name : ''))}<nav class="tabs"><button class="ad-link" data-act="go-trips">← Sayohatlar</button>`
        + TABS.map(([k, l]) => `<button class="tab${k === tab ? ' on' : ''}" data-act="tab" data-tab="${k}">${l}</button>`).join('') + `</nav>`
        + (s.trip ? tripTab(tab) : '') + `</div>`;
    } },
  ];

  const go = (view, params = {}) => { app.state.view = view; app.state.params = params; };
  const reloadTrip = async () => { await loadTrip(s.tripId); };
  const actions = {
    login: (d) => run(async () => {
      await api.signInWithPassword(field(d, 'email'), field(d, 'password'));
      await loadCompany();
      go('trips');
    }),
    logout: () => run(async () => { await api.signOut(); Object.assign(s, { company: null, trips: [], trip: null }); go('login'); }),
    'go-trips': () => go('trips'),
    tab: (d) => { s.flash = ''; s.error = ''; go('trip', { tab: d.tab }); },
    'open-trip': (d) => run(async () => { await loadTrip(d.id); go('trip', { tab: 'status' }); }),
    'create-trip': (d) => run(async () => {
      const name = String(field(d, 'trip-name') || '').trim();
      const code = String(field(d, 'trip-code') || '').trim().replace(/[^0-9A-Za-z]/g, '');
      if (!name || !code) throw new Error('Nomi va kodi kerak');
      await api.insert('trips', [{ company_id: s.company.id, name, code, starts_on: field(d, 'trip-from') || null, ends_on: field(d, 'trip-to') || null }]);
      s.trips = await api.select('trips', { select: '*', order: 'created_at.desc' });
    }, 'Sayohat yaratildi'),
    'save-city': (d) => run(async () => {
      const id = d.city;
      const v = (k) => { const x = field(d, `${id}-${k}`); return x === '' || x == null ? null : String(x).trim(); };
      const num = (k) => (v(k) == null ? null : Number(String(v(k)).replace(',', '.')));
      const nameLat = v('name_lat') || '';
      await api.insert('trip_cities', [{
        trip_id: s.tripId, city: id, hotel_name_lat: nameLat, hotel_name_cyr: v('name_cyr') || latToCyr(nameLat),
        hotel_name_ar: v('name_ar') || '', hotel_name_en: v('name_en') || '', address_ar: v('address_ar') || '', address_en: v('address_en') || '',
        hotel_phone: v('phone') || '', nearest_gate: num('gate'), lat: num('lat'), lng: num('lng'),
        meeting_prayer: v('prayer') || 'asr', ravza_m: v('ravza_m'), ravza_f: v('ravza_f'),
      }], { upsert: true });
      await reloadTrip();
    }, 'Saqlandi'),
    'add-point': (d) => run(async () => {
      const id = d.city;
      const gate = Number(field(d, `${id}-pgate`));
      if (!gate) throw new Error('Darvozani tanlang');
      const known = (GATE_NAMES[id] || {})[gate] || {};
      const og = MAPS[id].gates.find((g) => g.ref === String(gate)) || {};
      const hintLat = String(field(d, `${id}-phint_lat`) || '').trim();
      await api.insert('meeting_points', [{
        trip_id: s.tripId, city: id, gate, name_lat: known.lat || og.en || `${gate}-darvoza`, name_cyr: known.cyr || latToCyr(known.lat || og.en || ''),
        name_ar: known.ar || og.ar || '', hint_lat: hintLat, hint_cyr: String(field(d, `${id}-phint_cyr`) || '').trim() || latToCyr(hintLat),
        is_default: !s.points.some((p) => p.city === id),
      }]);
      await reloadTrip();
    }, 'Darvoza qoʻshildi'),
    'del-point': (d) => run(async () => { await api.remove('meeting_points', { id: `eq.${d.id}` }); await reloadTrip(); }),
    'default-point': (d) => run(async () => {
      const p = s.points.find((x) => x.id === d.id);
      await api.update('meeting_points', { trip_id: `eq.${s.tripId}`, city: `eq.${p.city}` }, { is_default: false });
      await api.update('meeting_points', { id: `eq.${d.id}` }, { is_default: true });
      await reloadTrip();
    }),
    'save-trip': (d) => run(async () => {
      const number = String(field(d, 'bus-number') || '').trim();
      const bus = number ? { number, departAt: String(field(d, 'bus-time') || '').trim(), driverPhone: String(field(d, 'bus-phone') || '').trim(), color: { cyr: '', lat: '' }, to: { cyr: '', lat: '' } } : null;
      await api.update('trips', { id: `eq.${s.tripId}` }, { current_city: field(d, 'trip-city') || 'makkah', bus });
      s.trips = await api.select('trips', { select: '*', order: 'created_at.desc' });
      await reloadTrip();
    }, 'Saqlandi'),
    'add-group': (d) => run(async () => {
      const name = String(field(d, 'group-name') || '').trim();
      const letter = String(field(d, 'group-letter') || 'A').trim().toUpperCase().slice(0, 1) || 'A';
      if (!name) throw new Error('Guruh nomi kerak');
      await api.insert('groups', [{ trip_id: s.tripId, name_lat: name, name_cyr: latToCyr(name), letter }]);
      await reloadTrip();
    }, 'Guruh qoʻshildi'),
    import: (d) => run(async () => {
      s.csv = field(d, 'csv') || '';
      s.importGroup = field(d, 'import-group') || '';
      const group = s.groups.find((g) => g.id === s.importGroup);
      if (!group) throw new Error('Guruhni tanlang');
      const { rows, errors } = parsePeopleCsv(s.csv);
      if (errors.length) throw new Error(errors.join('; '));
      let n = nextNumber(s.people, s.trip.code, group.letter);
      await api.insert('people', rows.map((r) => ({ ...r, trip_id: s.tripId, group_id: group.id, role: 'pilgrim', code: personCode(s.trip.code, group.letter, n++) })));
      s.csv = '';
      await reloadTrip();
    }, 'Qoʻshildi'),
    'del-person': (d) => run(async () => { await api.remove('people', { id: `eq.${d.id}` }); await reloadTrip(); }),
    revoke: (d) => run(async () => { await api.rpc('admin_revoke_devices', { p_person: d.id }); await reloadTrip(); }, 'Telefon bloklandi. Yangi kod bering.'),
    'make-codes': (d) => run(async () => {
      const ids = d.ids || s.people.filter((p) => checked(`pick-${p.id}`)).map((p) => p.id);
      if (!ids.length) throw new Error('Hech kim tanlanmagan');
      const slips = ids.map((pid) => { const p = s.people.find((x) => x.id === pid); return { pid, id: p.code, name: p.name_lat, code: makeCode(deps.crypto) }; });
      const hashes = await Promise.all(slips.map((x) => hashCode(x.code, deps.crypto && deps.crypto.subtle)));
      await api.rpc('admin_set_codes', { p_people: slips.map((x) => x.pid), p_hashes: hashes });
      s.slips = slips;
    }),
    print: () => { if (deps.print) deps.print(); },
    'slips-done': () => { s.slips = null; },
    'save-company': (d) => run(async () => {
      await api.update('companies', { id: `eq.${s.company.id}` }, { hotline_display: String(field(d, 'hot-display') || '').trim(), hotline_tel: String(field(d, 'hot-tel') || '').trim() || null });
      s.company = (await api.select('companies', { select: '*', id: `eq.${s.company.id}` }))[0];
    }, 'Saqlandi'),
  };

  async function onField(name, value, data) {
    const patch = { [name]: value === '' ? null : value };
    if (name === 'room') patch.room = String(value).trim().slice(0, 6) || null;
    await run(async () => { await api.update('people', { id: `eq.${data.id}` }, patch); await reloadTrip(); });
  }

  app = createScreenApp({ root: deps.root, views: VIEWS, actions, context: (state) => ({ params: state.params }), initial: 'login', onField });
  const start = app.start;
  app.start = async () => {
    start();
    if (api.hasSession()) await run(async () => { await loadCompany(); go('trips'); });
  };
  return { ...app, adminState: s, actions, onField };
}

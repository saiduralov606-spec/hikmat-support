// Oila boshlig'i ilovasi (Jasur) — Phase 0 prototipi (PLAN 6.2, M6).
// Hamrohlar holati, ular nomidan signal («Ойим келмади»), ayol yordamchini chaqirish,
// namozdan keyingi uchrashuv joyi (faqat boshliq belgilagan tashqi nuqtalardan) va ovoz yozish.
import { esc } from '../core/format.js';
import { createScreenApp } from '../shell/screen-app.js';
import { ART } from '../pilgrim/art.js';
import { PRAYER_NAMES } from '../pilgrim/texts.js';
import { projection, fitView, mapSvg, mapFor } from '../pilgrim/map/render.js';
import { createFamilyTx } from './texts.js';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const RECENT_MS = 2 * 60 * 60 * 1000;

/**
 * @param {Object} deps { root, trip, server, outbox, clock, newId, storage, recorder, recordings, city(), script(), drill, onEvent }
 */
export function createFamilyApp(deps) {
  const { trip, server, outbox, clock } = deps;
  // Haqiqiy rejimda — serverdan (my_pack.companions); sinovda — namunadagi Jasurning ota-onasi
  const companions = deps.companions || Object.entries(trip.personas).filter(([, p]) => p.family && p.family.name.lat === 'Jasur')
    .map(([key, p]) => ({ key, ...p }));
  const head = deps.head || (companions[0] ? companions[0].family : null);
  const byKey = (key) => companions.find((p) => p.key === key);
  const s = { meetPrayer: 'asr', meetGate: null, flash: '', recording: null, saved: {} };

  const city = () => trip.cities[deps.city()];
  const minutes = (at) => Math.max(0, Math.floor((clock.now() - at) / 60000));
  /** Hamrohning so'nggi (2 soat ichidagi) hodisasi. */
  function latest(person) {
    const list = server.incidents().filter((i) => i.pilgrimId === person.id && clock.now() - i.at < RECENT_MS);
    return list.sort((a, b) => b.at - a.at)[0] || null;
  }

  const view = (render) => ({ render });
  const back = (tx) => `<button class="back" data-act="go" data-to="main">${ART.back}<span>${tx('back')}</span></button>`;
  const ava = (p, cls = '') => `<span class="ava ${p.gender === 'f' ? 'assistant' : 'leader'} ${cls}" aria-hidden="true">${esc(p.name.cyr[0])}</span>`;

  function statusLine(c, p) {
    const inc = latest(p);
    const { tx } = c;
    if (!inc) return `<p class="comp-status ok">${tx('ok')}</p>`;
    if (inc.status === 'found') return `<p class="comp-status ok">${tx('found')}</p>`;
    const first = tx(inc.by === 'family' ? 'by_me' : 'sos', { m: minutes(inc.at) });
    const second = inc.owner ? tx('coming', { name: c.pick(inc.owner.name) }) : tx('nobody');
    return `<p class="comp-status bad" aria-live="polite"><b>${first}</b><br>${second}</p>`;
  }

  const VIEWS = [
    { id: 'main', ...view((c) => {
      const { tx, pick } = c;
      const cards = companions.map((p) => `<section class="comp"><div class="comp-head">${ava(p, 'lg')}<div><b>${esc(pick(p.name))}</b>`
        + `<small>${tx(p.gender === 'f' ? 'mother' : 'father')}</small></div></div>${statusLine(c, p)}`
        + `<div class="two"><button class="ghost-btn" data-act="call">${ART.phone}<span>${tx('call')}</span></button>`
        + `<button class="danger-btn" data-act="didnt-come" data-key="${p.key}">${tx(p.gender === 'f' ? 'didnt_f' : 'didnt_m')}</button></div>`
        + (p.gender === 'f' ? `<button class="ghost-btn" data-act="assist" data-key="${p.key}">${tx('assist')}</button>` : '')
        + `</section>`).join('');
      const sw = deps.switchLabel ? `<button class="pg-drill switch" data-act="switch">${esc(pick(deps.switchLabel))}</button>` : '';
      return `<div class="pg-screen staff"><header class="pg-top"><span class="pg-me">${esc(head ? pick(head.name) : '')} · ${tx('title')} · ${esc(pick(city().name))}</span>${sw}${c.drillBadge}</header>`
        + cards + (s.flash ? `<p class="st-line ok">${esc(s.flash)}</p>` : '')
        + `<button class="primary wide" data-act="go" data-to="meet">${ART.gate}<span>${tx('meet')}</span></button>`
        + `<div class="grid2">${deps.recorder ? `<button class="mini" data-act="go" data-to="voice">${ART.play}<span>${tx('voice')}</span></button>` : ''}`
        + `<button class="mini" data-act="go" data-to="map">${ART.compass}<span>${tx('map')}</span></button></div></div>`;
    }) },
    { id: 'meet', ...view((c) => {
      const { tx } = c;
      const names = PRAYER_NAMES[c.script];
      const prayers = PRAYERS.map((k) => `<button data-act="meet-prayer" data-prayer="${k}" aria-pressed="${s.meetPrayer === k}">${esc(names[k][0])}</button>`).join('');
      const points = city().meetingPoints.map((m) => `<button data-act="meet-gate" data-gate="${m.gate}" aria-pressed="${String(s.meetGate) === String(m.gate)}">`
        + `${esc(m.gate)} · ${esc(c.pick(m.gateName))}</button>`).join('');
      return `<div class="pg-screen staff"><p class="lead">${tx('meet')}</p><p class="st-text">${tx('meet_lead')}</p><div class="chips">${prayers}</div>`
        + `<p class="st-text">${tx('meet_where')}</p><div class="chips col">${points}</div>`
        + `<button class="primary wide" data-act="meet-send"${s.meetGate ? '' : ' disabled'}>${tx('meet_send')}</button>`
        + (s.flash ? `<p class="st-line ok">${esc(s.flash)}</p>` : '') + back(tx) + `</div>`;
    }) },
    { id: 'voice', ...view((c) => {
      const { tx, pick } = c;
      const rows = companions.map((p) => {
        const has = deps.recordings && deps.recordings.get(p.key);
        const recording = s.recording === p.key;
        return `<section class="comp"><div class="comp-head">${ava(p)}<b>${esc(pick(p.name))}</b></div>`
          + `<p class="quote">${esc(pick(p.family.voice || { cyr: '', lat: '' }))}</p>`
          + `<div class="two"><button class="${recording ? 'danger-btn' : 'ghost-btn'}" data-act="${recording ? 'rec-stop' : 'rec-start'}" data-key="${p.key}"${deps.recorder && deps.recorder.supported ? '' : ' disabled'}>`
          + `${tx(recording ? 'stop' : 'rec')}</button><button class="ghost-btn" data-act="rec-play" data-key="${p.key}"${has ? '' : ' disabled'}>${tx('play')}</button></div>`
          + (s.saved[p.key] ? `<p class="st-line ok">${tx('saved')}</p>` : '') + `</section>`;
      }).join('');
      return `<div class="pg-screen staff"><p class="lead">${tx('voice')}</p><p class="st-text">${tx('voice_lead')}</p>`
        + (deps.recorder && deps.recorder.supported ? '' : `<p class="st-line warn">${tx('no_mic')}</p>`) + rows + back(tx) + `</div>`;
    }) },
    { id: 'map', ...view((c) => {
      const map = mapFor(deps.city(), () => app.render());
      if (!map) return `<div class="pg-screen staff"><div class="map-wait"><div class="spinner sm" aria-hidden="true"></div></div>${back(c.tx)}</div>`;
      const P = projection(map);
      const marks = [{ ...P.toXY(city().hotel.point), kind: 'hotel', label: 'H' }]
        .concat(companions.map((p) => latest(p)).filter((i) => i && i.location && i.status !== 'found').map((i) => ({ ...P.toXY(i.location), kind: 'sos', label: '!' })));
      return `<div class="pg-screen staff"><p class="lead">${c.tx('map')}</p><div class="map-box">${mapSvg(map, { ...fitView(marks, 1.5), marks, gates: 'verified' }, esc)}`
        + `<span class="map-osm">© OpenStreetMap</span></div>${back(c.tx)}</div>`;
    }) },
  ];

  function context() {
    const script = deps.script ? deps.script() : 'cyr';
    return {
      tx: createFamilyTx(script), script, pick: (v) => (v && (v[script] != null ? v[script] : v.cyr)) || '',
      drillBadge: deps.drill ? '<button class="pg-drill" data-act="drill-badge">МАШҚ</button>' : '',
    };
  }

  let taps = [];
  const go = (d, api) => { s.flash = ''; api.state.view = d.to; api.state.params = { ...d }; };
  const actions = {
    go,
    back: (d, api) => go({ to: 'main' }, api),
    call: () => { if (deps.onEvent) deps.onEvent({ type: 'call' }); },
    'didnt-come': (d) => {
      const p = byKey(d.key);
      if (!p) return;
      outbox.enqueue('sos', { pilgrimId: p.id, personUid: p.uid, gender: p.gender, at: clock.now(), by: 'family', drill: deps.drill !== false }, deps.newId());
      outbox.flush({ force: true }).catch(() => {});
    },
    assist: (d) => {
      const p = byKey(d.key);
      if (!p) return;
      Promise.resolve(server.assist({ pilgrimId: p.id, personUid: p.uid, by: 'family' })).catch(() => {});
      s.flash = createFamilyTx(deps.script ? deps.script() : 'cyr')('assist_sent');
    },
    'meet-prayer': (d) => { s.meetPrayer = d.prayer; s.flash = ''; },
    'meet-gate': (d) => { s.meetGate = Number(d.gate); s.flash = ''; },
    'meet-send': () => {
      const point = city().meetingPoints.find((m) => m.gate === s.meetGate);
      if (!point) return;
      Promise.resolve(server.setFamilyMeeting({ city: deps.city(), prayer: s.meetPrayer, gate: point.gate, gateName: point.gateName, hint: point.hint, by: 'family' })).catch(() => {});
      s.flash = createFamilyTx(deps.script ? deps.script() : 'cyr')('meet_sent');
    },
    'rec-start': (d, api) => {
      if (!deps.recorder) return;
      const save = (url) => { if (url && deps.recordings) { deps.recordings.set(d.key, url); s.saved[d.key] = true; } s.recording = null; api.render(); };
      deps.recorder.start(save).then((ok) => { if (ok) { s.recording = d.key; s.saved[d.key] = false; api.render(); } }, () => { s.recording = null; api.render(); });
    },
    'rec-stop': (d, api) => {
      if (!deps.recorder) return;
      deps.recorder.stop().then((url) => { if (url && deps.recordings) { deps.recordings.set(d.key, url); s.saved[d.key] = true; } s.recording = null; api.render(); });
    },
    'rec-play': (d) => {
      const url = deps.recordings && deps.recordings.get(d.key);
      if (url && deps.play) deps.play(url);
    },
    switch: () => { if (deps.onSwitch) deps.onSwitch(); },
    'drill-badge': () => {
      const now = clock.now();
      taps = taps.filter((t) => now - t < 1500).concat(now);
      if (taps.length >= 3 && deps.onEvent) { taps = []; deps.onEvent({ type: 'facilitator' }); }
    },
  };

  const app = createScreenApp({
    root: deps.root, views: VIEWS, actions, context,
    key: () => JSON.stringify([server.incidents().map((i) => [i.id, i.status, i.owner && i.owner.role]), Math.floor(clock.now() / 60000), deps.city(), deps.script && deps.script()]),
  });
  return { ...app, companions, familyState: s };
}

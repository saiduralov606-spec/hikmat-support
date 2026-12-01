// Joylashuv va kompas manbalari — bitta kontrakt (PLAN 7, 9.1):
//   watch(onFix, onError) → stop      onFix({ lat, lng, accuracy, at })
//   requestHeading() → Promise<bool>  iPhone'da ruxsat faqat bosish ichida so'raladi
//   watchHeading(onHeading) → stop    onHeading(0..360, shimol — 0)
// Haqiqiy (brauzer GPS) va sinov (sinovchi panelidan) manbalari bir-birining o'rnini bosadi.

export function createBrowserLocation(win) {
  const nav = (win && win.navigator) || {};
  return {
    simulated: false,
    watch(onFix, onError = () => {}) {
      if (!nav.geolocation) { onError('unsupported'); return () => {}; }
      const id = nav.geolocation.watchPosition(
        (p) => onFix({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy), at: p.timestamp }),
        (e) => onError(e && e.code === 1 ? 'denied' : 'unavailable'),
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
      );
      return () => nav.geolocation.clearWatch(id);
    },
    requestHeading() {
      const D = win.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function') return D.requestPermission().then((s) => s === 'granted', () => false);
      return Promise.resolve(Boolean(D));
    },
    watchHeading(onHeading) {
      const handler = (e) => {
        if (typeof e.webkitCompassHeading === 'number') onHeading(e.webkitCompassHeading);
        else if (e.absolute && typeof e.alpha === 'number') onHeading((360 - e.alpha) % 360);
      };
      const type = 'ondeviceorientationabsolute' in win ? 'deviceorientationabsolute' : 'deviceorientation';
      win.addEventListener(type, handler);
      return () => win.removeEventListener(type, handler);
    },
  };
}

/** Sinov manbai: joy va yo'nalishni sinovchi qo'lda beradi (prototipda brauzer GPS'i bloklangan). */
export function createSimLocation() {
  let fix = null;
  let heading = null;
  const fixes = new Set();
  const headings = new Set();
  return {
    simulated: true,
    set(value) { fix = value; fixes.forEach((fn) => fn(value)); },
    setHeading(value) { heading = value; headings.forEach((fn) => fn(value)); },
    current: () => ({ fix, heading }),
    watch(onFix) { fixes.add(onFix); if (fix) onFix(fix); return () => fixes.delete(onFix); },
    requestHeading: () => Promise.resolve(true),
    watchHeading(onHeading) { headings.add(onHeading); if (heading != null) onHeading(heading); return () => headings.delete(onHeading); },
  };
}

/** Haqiqiy ↔ sinov almashinuvi: ochiq obunalar yangi manbaga o'tkaziladi. */
export function createSwitchLocation(real, sim) {
  let useSim = false;
  const subs = new Set();
  const source = () => (useSim ? sim : real);
  const attach = (s) => { s.stop = s.kind === 'fix' ? source().watch(s.fn, s.err) : source().watchHeading(s.fn); };
  const subscribe = (s) => { subs.add(s); attach(s); return () => { if (s.stop) s.stop(); subs.delete(s); }; };
  return {
    sim,
    get simulated() { return useSim; },
    use(simulated) {
      if (useSim === Boolean(simulated)) return;
      subs.forEach((s) => { if (s.stop) s.stop(); });
      useSim = Boolean(simulated);
      subs.forEach(attach);
    },
    watch: (fn, err = () => {}) => subscribe({ kind: 'fix', fn, err }),
    watchHeading: (fn) => subscribe({ kind: 'heading', fn }),
    requestHeading: () => source().requestHeading(),
  };
}

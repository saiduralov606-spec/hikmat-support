// Admin panel — kirish nuqtasi (/hamroh/admin/).
import { HAMROH_CONFIG, isConfigured } from '../hamroh-config.js';
import { createSupabaseApi } from '../data/supabase-api.js';
import { MAPS, projection } from '../pilgrim/map/render.js';
import { createAdminApp } from './app.js';

const root = document.getElementById('app');
if (!isConfigured()) {
  root.innerHTML = '<div class="ad"><section class="card narrow"><h1>Supabase ulanmagan</h1>'
    + '<p>app/src/hamroh-config.js ga Project URL va Publishable key yozilishi kerak (docs/SUPABASE_SETUP.md).</p></section></div>';
} else {
  let storage = null;
  try { storage = window.localStorage; } catch { storage = null; }
  const api = createSupabaseApi({ url: HAMROH_CONFIG.supabaseUrl, key: HAMROH_CONFIG.supabaseKey, storage });
  const app = createAdminApp({ root, api, crypto: window.crypto, print: () => window.print() });
  app.start();

  // Xaritadan mehmonxona joyini tanlash: bosilgan nuqta → lat/lng
  root.addEventListener('click', (e) => {
    const box = e.target.closest && e.target.closest('.pick-map');
    const svg = box && box.querySelector('svg');
    if (!svg || !svg.getScreenCTM) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const city = box.dataset.city;
    const ll = projection(MAPS[city]).toLatLng({ x: p.x, y: p.y });
    const lat = root.querySelector(`#${city}-lat`);
    const lng = root.querySelector(`#${city}-lng`);
    if (lat && lng) { lat.value = ll.lat.toFixed(6); lng.value = ll.lng.toFixed(6); }
  });
}

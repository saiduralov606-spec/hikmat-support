// «Ҳамроҳ» — telefon uchun kirish nuqtasi (/hamroh/). Offline: service worker.
// Supabase sozlangan bo'lsa — haqiqiy rejim (kirish kodi bilan); aks holda yoki «?demo» bilan — sinov rejimi
// (sinovchi paneli «МАШҚ» belgisini 3 marta bosganda ochiladi).
import { HAMROH_CONFIG, isConfigured } from '../hamroh-config.js';
import { bootHamroh } from './runtime.js';
import { bootReal } from './runtime-real.js';

const demo = /[?&]demo\b/.test(window.location.search);
if (isConfigured() && !demo) bootReal({ win: window, doc: document, config: HAMROH_CONFIG, serviceWorker: true });
else bootHamroh({ win: window, doc: document, facilitatorMode: 'sheet', serviceWorker: true });

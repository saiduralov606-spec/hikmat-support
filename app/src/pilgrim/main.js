// Ziyoratchi ilovasi — telefon uchun kirish nuqtasi (/hamroh/). Offline: service worker.
// Sinovchi paneli «МАШҚ» belgisini 3 marta bosganda ochiladi.
import { bootHamroh } from './runtime.js';

bootHamroh({ win: window, doc: document, facilitatorMode: 'sheet', serviceWorker: true });

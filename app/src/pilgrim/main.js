// Ziyoratchi ilovasi — telefon uchun kirish nuqtasi (/hamroh/). Offline: service worker.
// Sinovchi paneli «МАШҚ» belgisini 3 marta bosganda ochiladi.
import { bootPilgrim } from './runtime.js';

bootPilgrim({ win: window, doc: document, facilitatorMode: 'sheet', serviceWorker: true });

// Ziyoratchi ilovasi — prototip (bitta HTML fayl): telefon ramkasi va yonida sinovchi paneli.
import './map/embedded.js';
import { bootHamroh } from './runtime.js';

bootHamroh({ win: window, doc: document, facilitatorMode: 'panel', serviceWorker: false });

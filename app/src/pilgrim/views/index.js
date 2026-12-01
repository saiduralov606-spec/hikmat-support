// Ekranlar ro'yxati. Yangi ekran — yangi modul va shu yerga bitta qator (yadro o'zgarmaydi).
import { homeView } from './home.js';
import { countdownView, sosView, foundView } from './sos.js';
import { showView, medicalView, hotelView, meetingView } from './cards.js';
import { readyView } from './ready.js';

export const VIEWS = Object.freeze([homeView, countdownView, sosView, foundView, showView, medicalView, hotelView, meetingView, readyView]);

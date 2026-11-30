// Ekranlar ro'yxati. Yangi ekran qo'shish — shu yerga bitta qator (mavjud kod o'zgarmaydi).
import home from './home.js';
import catalog from './catalog.js';
import pkg from './package.js';
import inquiry from './inquiry.js';
import requests from './requests.js';
import profile from './profile.js';
import about from './about.js';
import support from './support.js';
import ai from './ai.js';
import states from './states.js';
import { adminScreen, leadsScreen, leadScreen } from './staff.js';
import { adminPackagesScreen, adminPackageScreen } from './admin-packages.js';

export const CUSTOMER_SCREENS = Object.freeze([home, catalog, pkg, inquiry, requests, profile, about, support, ai]);
export const STAFF_SCREENS = Object.freeze([adminScreen, leadsScreen, leadScreen, adminPackagesScreen, adminPackageScreen]);
export const DEMO_SCREENS = Object.freeze([states]);

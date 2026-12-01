// Xaritalarni ilova ichiga joylash (prototip — bitta fayl, admin panel, testlar). Telefon ilovasi buni import qilmaydi.
import makkah from './makkah.js';
import madinah from './madinah.js';
import { registerMap } from './render.js';

registerMap('makkah', makkah);
registerMap('madinah', madinah);

export { makkah, madinah };

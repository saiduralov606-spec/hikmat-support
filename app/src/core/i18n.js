import { esc } from './format.js';

/**
 * Lug'at (bot/texts.uz.json) asosida tarjima funksiyalari.
 * Matnlar ishonchli manba; {o'zgaruvchi} qiymatlari esa har doim escape qilinadi.
 */
export function createI18n(dict) {
  function t(key, vars) {
    const value = key.split('.').reduce((node, k) => (node == null ? node : node[k]), dict);
    if (typeof value !== 'string') return `[${key}]`;
    return value.replace(/\{([a-z0-9_]+)\}/g, (match, name) => (vars && vars[name] != null ? esc(vars[name]) : match));
  }
  /** labels.<group>.<value> uchun qisqa yo'l */
  const L = (group, value) => t(`labels.${group}.${value}`);
  /** HTML teglarisiz oddiy matn (toast, tugma, Telegram MainButton uchun) */
  const plain = (key, vars) => t(key, vars).replace(/<[^>]+>/g, '');
  return { t, L, plain };
}

#!/usr/bin/env node
/**
 * Mini App yig'uvchi. Bitta manbadan ikki natija:
 *   miniapp-prototype/index.html — ko'rib chiqish uchun prototip (Claude artifact)
 *   miniapp-demo/index.html      — Telegram ichida ochiladigan demo (statik hosting: Netlify va h.k.)
 *
 *   node tools/build_miniapp.js
 *
 * Manba: miniapp-prototype/src/{styles.css, app.js, prototype.html, demo.html} + bot/texts.uz.json
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const P = (...a) => path.join(ROOT, ...a);
const read = p => fs.readFileSync(P(p), 'utf8');

const texts = JSON.parse(read('bot/texts.uz.json'));
delete texts._meta;
const json = JSON.stringify(texts).replace(/</g, '\\u003c'); // </script> ichida yopilib qolmasin
const css = read('miniapp-prototype/src/styles.css');
const app = read('miniapp-prototype/src/app.js').replace('__TEXTS__', () => json);
if (app.includes('__TEXTS__')) throw new Error('__TEXTS__ almashtirilmadi');

const targets = [
  { shell: 'miniapp-prototype/src/prototype.html', out: 'miniapp-prototype/index.html', dir: 'miniapp-prototype' },
  { shell: 'miniapp-prototype/src/demo.html',      out: 'miniapp-demo/index.html',      dir: 'miniapp-demo' },
];
for (const t of targets) {
  // function bilan almashtirish: kod ichidagi "$&", "$'" kabi belgilar buzilmasin
  const html = read(t.shell).replace('__CSS__', () => css).replace('__APP__', () => app);
  if (/__(CSS|APP|TEXTS)__/.test(html)) throw new Error(t.shell + ': almashtirilmagan belgi qoldi');
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  // Barcha inline skriptlar bitta global muhitda ishlaydi — birga tekshiramiz
  new vm.Script(inline.join('\n;\n'), { filename: t.out });
  fs.mkdirSync(P(t.dir), { recursive: true });
  fs.writeFileSync(P(t.out), html, 'utf8');
  fs.copyFileSync(P('brand/logo_clean_192.png'), P(t.dir, 'logo.png'));
  console.log(`✅ ${t.out} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB, inline skriptlar: ${inline.length}, sintaksis OK)`);
}

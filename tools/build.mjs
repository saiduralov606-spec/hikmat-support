#!/usr/bin/env node
/**
 * HIKMAT TRAVEL yig'uvchi (esbuild-wasm — native binarsiz, istalgan muhitda ishlaydi).
 *
 *   node tools/build.mjs               → dist/web, dist/android, dist/prototype
 *   node tools/build.mjs --texts-only  → faqat app/src/generated/texts.js (testlar uchun)
 *
 * dist/web       — Vercel (Telegram Mini App + brauzer)
 * dist/android   — Capacitor (Telegram SDK'siz)
 * dist/prototype — bitta HTML fayl (dizaynni ko'rib chiqish uchun)
 */
import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...parts) => join(ROOT, ...parts);
const JS_TARGET = ['es2018', 'chrome64', 'safari12'];
const CSS_TARGET = ['chrome64', 'safari12'];

async function generateTexts() {
  const texts = JSON.parse(await readFile(P('bot/texts.uz.json'), 'utf8'));
  delete texts._meta;
  await mkdir(P('app/src/generated'), { recursive: true });
  await writeFile(P('app/src/generated/texts.js'), `// Avtomatik yaratilgan: bot/texts.uz.json. Qo'lda tahrirlamang.\nexport default ${JSON.stringify(texts)};\n`);
}

/**
 * Modullarni birlashtirish. esbuild-wasm'ning build() funksiyasi Windows'da ishchi papkani qabul qilmaydi,
 * shuning uchun fayl tizimiga tegmaydigan transform() ishlatiladi: har bir ES modul CommonJS'ga o'giriladi
 * (sintaksisni esbuild o'zgartiradi), so'ng kichik yuklovchi ularni bitta IIFE faylga birlashtiradi.
 * Loyihadagi barcha importlar nisbiy ('./x.js').
 */
async function bundleJs(esbuild, entry) {
  const ids = new Map();
  const defs = [];
  async function add(file) {
    if (ids.has(file)) return ids.get(file);
    const id = ids.size;
    ids.set(file, id);
    const source = await readFile(file, 'utf8');
    const { code } = await esbuild.transform(source, { loader: 'js', format: 'cjs', target: JS_TARGET, sourcefile: file });
    const map = {};
    for (const [, spec] of code.matchAll(/require\("([^"]+)"\)/g)) {
      if (!spec.startsWith('.')) throw new Error(`${file}: faqat nisbiy importlar qo'llab-quvvatlanadi (${spec})`);
      map[spec] = await add(join(dirname(file), spec));
    }
    defs[id] = `[function(require,module,exports){\n${code}\n},${JSON.stringify(map)}]`;
    return id;
  }
  const entryId = await add(P(entry));
  const runtime = `(function(defs){var cache={};function load(id){if(cache[id])return cache[id].exports;var m=cache[id]={exports:{}};var d=defs[id];`
    + `d[0](function(p){if(!(p in d[1]))throw new Error("Module not found: "+p);return load(d[1][p]);},m,m.exports);return m.exports;}`
    + `load(${entryId});})([${defs.join(',')}]);`;
  const { code } = await esbuild.transform(runtime, { loader: 'js', minify: true, target: JS_TARGET, charset: 'utf8', legalComments: 'none' });
  return code;
}

async function minifyCss(esbuild, files) {
  const source = (await Promise.all(files.map((f) => readFile(P(f), 'utf8')))).join('\n');
  const result = await esbuild.transform(source, { loader: 'css', minify: true, target: CSS_TARGET, charset: 'utf8' });
  return result.code;
}

async function writeOut(dir, files) {
  await rm(P(dir), { recursive: true, force: true });
  await mkdir(P(dir, 'assets'), { recursive: true });
  await Promise.all(Object.entries(files).map(([name, content]) => writeFile(P(dir, name), content)));
}

const ASSETS = [['brand/logo_clean_192.png', 'assets/logo.png'], ['brand/logo_clean_512.png', 'assets/icon-512.png']];

async function main() {
  await generateTexts();
  if (process.argv.includes('--texts-only')) return;

  const esbuild = await import('esbuild-wasm');
  const [appJs, protoJs, appCss, protoCss, indexHtml, protoHtml, manifest] = await Promise.all([
    bundleJs(esbuild, 'app/src/main.js'),
    bundleJs(esbuild, 'app/src/main-prototype.js'),
    minifyCss(esbuild, ['app/styles/app.css']),
    minifyCss(esbuild, ['app/styles/app.css', 'app/styles/prototype.css']),
    readFile(P('app/index.html'), 'utf8'),
    readFile(P('app/prototype.html'), 'utf8'),
    readFile(P('app/manifest.webmanifest'), 'utf8'),
  ]);

  // Web (Vercel): Telegram SDK bilan
  await writeOut('dist/web', { 'index.html': indexHtml, 'app.js': appJs, 'app.css': appCss, 'manifest.webmanifest': manifest });
  // Android (Capacitor): Telegram SDK'siz — internet bo'lmasa ham ilova darhol ochiladi
  const androidHtml = indexHtml.replace(/<!-- telegram-sdk -->[\s\S]*?<!-- \/telegram-sdk -->\n?/, '');
  if (androidHtml === indexHtml) throw new Error('index.html: telegram-sdk belgisi topilmadi');
  await writeOut('dist/android', { 'index.html': androidHtml, 'app.js': appJs, 'app.css': appCss, 'manifest.webmanifest': manifest });
  for (const dir of ['dist/web', 'dist/android']) {
    for (const [from, to] of ASSETS) await copyFile(P(from), P(dir, to));
  }

  // Prototip: bitta fayl (CSS va JS ichida). function bilan almashtirish — kod ichidagi "$&" buzilmasin.
  const safeJs = protoJs.replace(/<\/script/gi, '<\\/script');
  const prototype = protoHtml.replace('__CSS__', () => protoCss).replace('__JS__', () => safeJs);
  await rm(P('dist/prototype'), { recursive: true, force: true });
  await mkdir(P('dist/prototype'), { recursive: true });
  await writeFile(P('dist/prototype/index.html'), prototype);
  await copyFile(P('brand/logo_clean_192.png'), P('dist/prototype/logo.png'));

  if (typeof esbuild.stop === 'function') await esbuild.stop();
  const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`;
  console.log(`✅ dist/web       app.js ${kb(appJs)} · app.css ${kb(appCss)}`);
  console.log(`✅ dist/android   (Telegram SDK'siz)`);
  console.log(`✅ dist/prototype index.html ${kb(prototype)}`);
}

main().catch((error) => { console.error('❌', error.message); process.exit(1); });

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
 * dist/web/hamroh, dist/prototype-hamroh — «Ҳамроҳ» ziyoratchi ilovasi (buildPilgrim)
 */
import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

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

  const pilgrim = await buildPilgrim(esbuild);

  if (typeof esbuild.stop === 'function') await esbuild.stop();
  console.log(`✅ dist/web       app.js ${kb(appJs)} · app.css ${kb(appCss)}`);
  console.log(`✅ dist/android   (Telegram SDK'siz)`);
  console.log(`✅ dist/prototype index.html ${kb(prototype)}`);
  console.log(`✅ dist/web/hamroh app.js ${kb(pilgrim.js)} · app.css ${kb(pilgrim.css)} · sw ${pilgrim.version} · t/finder.js ${kb(pilgrim.finderJs)} · admin ${kb(pilgrim.adminJs)}`);
  console.log(`✅ dist/prototype-hamroh index.html ${kb(pilgrim.prototype)}`);
}

const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`;
const inline = (html, css, js) => html.replace('__CSS__', () => css).replace('__JS__', () => js.replace(/<\/script/gi, '<\\/script'));

/**
 * «Ҳамроҳ» — ziyoratchi ilovasi (PLAN 13, Phase 0 prototipi).
 * dist/web/hamroh          — telefon uchun (Vercel /hamroh/), service worker bilan offline
 * dist/prototype-hamroh    — bitta HTML fayl: telefon ramkasi + sinovchi paneli
 */
async function buildPilgrim(esbuild) {
  const [js, protoJs, css, protoCss, html, protoHtml, manifest, swTemplate, finderJs, finderHtml, adminJs, adminCss, adminHtml] = await Promise.all([
    bundleJs(esbuild, 'app/src/pilgrim/main.js'),
    bundleJs(esbuild, 'app/src/pilgrim/main-prototype.js'),
    minifyCss(esbuild, ['app/styles/pilgrim.css', 'app/styles/pilgrim-facilitator.css']),
    minifyCss(esbuild, ['app/styles/pilgrim.css', 'app/styles/pilgrim-facilitator.css', 'app/styles/pilgrim-prototype.css']),
    readFile(P('app/pilgrim.html'), 'utf8'),
    readFile(P('app/pilgrim-prototype.html'), 'utf8'),
    readFile(P('app/pilgrim.webmanifest'), 'utf8'),
    readFile(P('app/pilgrim-sw.js'), 'utf8'),
    bundleJs(esbuild, 'app/src/finder/main.js'),
    readFile(P('app/finder.html'), 'utf8'),
    bundleJs(esbuild, 'app/src/admin/main.js'),
    minifyCss(esbuild, ['app/styles/admin.css']),
    readFile(P('app/admin.html'), 'utf8'),
  ]);
  const dir = 'dist/web/hamroh';
  // Xaritalar alohida fayl: telefon ilovasi ularni kerak bo'lganda yuklaydi (service worker oldindan saqlaydi)
  const maps = {};
  for (const city of ['makkah', 'madinah']) maps[city] = JSON.stringify((await import(pathToFileURL(P(`app/src/pilgrim/map/${city}.js`)).href)).default);
  const icons = [];
  for (const [from, to] of ASSETS) icons.push([await readFile(P(from)), to]);
  // Versiya — fayllar mazmunidan: biror fayl o'zgarsa, telefonlar yangi to'plamni yuklaydi.
  const hash = createHash('sha256');
  for (const part of [html, js, css, manifest, ...Object.values(maps)]) hash.update(part);
  for (const [bytes] of icons) hash.update(bytes);
  const version = hash.digest('hex').slice(0, 12);
  const files = ['./', 'index.html', 'app.js', 'app.css', 'manifest.webmanifest', ...ASSETS.map(([, to]) => to), ...Object.keys(maps).map((c) => `maps/${c}.json`)];
  const swSource = swTemplate.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files));
  if (swSource.includes('__')) throw new Error('pilgrim-sw.js: to\'ldirilmagan belgi qoldi');
  const { code: sw } = await esbuild.transform(swSource, { loader: 'js', minify: true, target: JS_TARGET, charset: 'utf8', legalComments: 'none' });

  await writeOut(dir, { 'index.html': html, 'app.js': js, 'app.css': css, 'manifest.webmanifest': manifest, 'sw.js': sw });
  for (const [bytes, to] of icons) await writeFile(P(dir, to), bytes);
  await mkdir(P(dir, 'maps'), { recursive: true });
  for (const [city, json] of Object.entries(maps)) await writeFile(P(dir, `maps/${city}.json`), json);
  // QR topuvchi sahifasi: /hamroh/t/ (begona odam ochadi — service worker'ga kirmaydi)
  await mkdir(P(dir, 't'), { recursive: true });
  await writeFile(P(dir, 't/index.html'), finderHtml);
  await writeFile(P(dir, 't/finder.js'), finderJs);
  // Admin panel: /hamroh/admin/ (kompyuter uchun; service worker'ga kirmaydi)
  await mkdir(P(dir, 'admin'), { recursive: true });
  await writeFile(P(dir, 'admin/index.html'), adminHtml);
  await writeFile(P(dir, 'admin/admin.js'), adminJs);
  await writeFile(P(dir, 'admin/admin.css'), adminCss);

  const prototype = inline(protoHtml, protoCss, protoJs);
  // artifact.html — Claude Artifact uchun: <!doctype>/<html>/<head>/<body> o'ramasiz (ularni platforma qo'shadi).
  const start = prototype.indexOf('<!-- artifact:start -->');
  const end = prototype.indexOf('<!-- artifact:end -->');
  if (start < 0 || end < 0) throw new Error('pilgrim-prototype.html: artifact belgilari topilmadi');
  const artifact = prototype.slice(start + '<!-- artifact:start -->'.length, end).replace(/<\/head>\s*<body>\s*/i, '').trim() + '\n';
  if (/<\/?(html|head|body)\b/i.test(artifact)) throw new Error('artifact.html: o\'rama teglari qoldi');
  await rm(P('dist/prototype-hamroh'), { recursive: true, force: true });
  await mkdir(P('dist/prototype-hamroh'), { recursive: true });
  await writeFile(P('dist/prototype-hamroh/index.html'), prototype);
  await writeFile(P('dist/prototype-hamroh/artifact.html'), artifact);
  return { js, css, version, prototype, finderJs, adminJs };
}

main().catch((error) => { console.error('❌', error.message); process.exit(1); });

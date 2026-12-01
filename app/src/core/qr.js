// QR kod → SVG (bilakuzuk va karta uchun; PLAN 5). Kodlash: vendored qrcode-generator (MIT).
import qrcode from '../vendor/qrcode.js';

/** Bitta <path> bilan chiziladi; 'M' — 15% shikastga chidaydi (bilakuzuk ishqalanadi). */
export function qrSvg(text, { ecc = 'M', margin = 2, label = 'QR' } = {}) {
  const qr = qrcode(0, ecc);
  qr.addData(String(text));
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) if (qr.isDark(r, c)) d += `M${c + margin} ${r + margin}h1v1h-1z`;
  }
  const size = n + margin * 2;
  return `<svg class="qr" viewBox="0 0 ${size} ${size}" role="img" aria-label="${label}" shape-rendering="crispEdges">`
    + `<rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

export function qrModules(text, ecc = 'M') {
  const qr = qrcode(0, ecc);
  qr.addData(String(text));
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => qr.isDark(r, c)));
}

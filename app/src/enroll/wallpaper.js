// Ekran qulfi rasmi (PLAN 5): telefon qulflangan yoki ilova ochilmasa ham begona odam ko'radi.
// Yuqori ~40% bo'sh — u yerda soat turadi; pastki ~15% bo'sh — chiroq va kamera tugmalari.
import { CARDS, arabicDigits } from '../pilgrim/texts.js';

export const WALLPAPER_SIZE = Object.freeze({ w: 1170, h: 2532 });
const FONT = '-apple-system, "SF Pro Display", Roboto, "Noto Sans", "Segoe UI", Arial, sans-serif';
const FONT_AR = '"Geeza Pro", "SF Arabic", "Noto Naskh Arabic", "Noto Sans Arabic", Tahoma, sans-serif';

/** Rasmdagi qatorlar (sof funksiya — testlanadi). */
export function wallpaperLines({ person, hotel, hotline }) {
  const g = person.gender === 'f' ? 'f' : 'm';
  return [
    { text: g === 'f' ? 'إذا وجدتني تائهةً فاتصل' : 'إذا وجدتني تائهًا فاتصل', size: 70, color: '#D6A84F', ar: true, bold: true },
    { text: "If I'm lost, please call", size: 56, color: '#FFFFFF' },
    { text: hotline, size: 104, color: '#FFC93C', bold: true, gap: 30 },
    { text: `${CARDS.lost.ar[g][0]} ${CARDS.lost.ar[g][1]}`, size: 52, color: '#FFFFFF', ar: true, gap: 40 },
    { text: CARDS.speaks.en, size: 48, color: '#D3D7DD' },
    { rule: true, gap: 50 },
    { text: hotel.name.ar, size: 66, color: '#FFFFFF', ar: true, bold: true },
    { text: hotel.name.en, size: 54, color: '#FFFFFF', bold: true },
    { text: hotel.address.en, size: 44, color: '#D3D7DD' },
    { text: `Room ${hotel.room} · ${CARDS.hotel.room.ar} ${arabicDigits(hotel.room)}`, size: 50, color: '#FFFFFF', gap: 16 },
    { text: `ID ${person.id} · HIKMAT TRAVEL`, size: 38, color: '#9AA1AB', gap: 50 },
  ];
}

function wrap(ctx, text, max) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Canvas'ga chizadi va PNG (dataURL) qaytaradi; canvas bo'lmasa — null. */
export function drawWallpaper(doc, data) {
  const canvas = doc && typeof doc.createElement === 'function' ? doc.createElement('canvas') : null;
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  if (!ctx) return null;
  const { w, h } = WALLPAPER_SIZE;
  canvas.width = w;
  canvas.height = h;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  let y = Math.round(h * 0.4);
  for (const line of wallpaperLines(data)) {
    y += line.gap || 12;
    if (line.rule) {
      ctx.fillStyle = '#3B414A';
      ctx.fillRect(160, y, w - 320, 3);
      y += 3;
      continue;
    }
    ctx.font = `${line.bold ? '800' : '500'} ${line.size}px ${line.ar ? FONT_AR : FONT}`;
    ctx.fillStyle = line.color;
    for (const part of wrap(ctx, line.text, w - 160)) {
      ctx.fillText(part, w / 2, y);
      y += Math.round(line.size * 1.3);
    }
  }
  return canvas.toDataURL('image/png');
}

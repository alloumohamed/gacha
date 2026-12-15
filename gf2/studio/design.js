'use strict';

const path = require('node:path');
const { createCanvas, registerFont } = require('canvas');

const INK = '#101323', PAPER = '#f6f7ff', FADE = '#b0bdcf', LIME = '#dcfc62';
const colors = { 3: ['#65f0ec', '#146b9b'], 4: ['#dea2ff', '#7834d5'], 5: ['#ffda69', '#f46c25'] };
function fonts(dir) {
  registerFont(path.join(dir, 'barlow/BarlowCondensed-ExtraBoldItalic.ttf'), { family: 'RelayDisplay', weight: '800', style: 'italic' });
  registerFont(path.join(dir, 'jetbrains/JetBrainsMono-Bold.ttf'), { family: 'RelayCode', weight: '700' });
  registerFont(path.join(dir, 'readex/ReadexPro-Bold.ttf'), { family: 'RelaySans', weight: '700' });
}
function surface(w, h) {
  const ctx = createCanvas(w * 2, h * 2).getContext('2d');
  ctx.scale(2, 2);
  ctx.patternQuality = 'best';
  ctx.lineJoin = 'round';
  return ctx;
}
function gradient(ctx, x, y, dx, dy, ...colors) {
  const paint = ctx.createLinearGradient(x, y, dx, dy);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}
function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function shape(ctx, color, ...points) {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function text(ctx, value, x, y, size, width, color = PAPER, font = 'code', align = 'left') {
  ctx.font = font === 'display' ? `italic 800 ${size}px RelayDisplay` : `700 ${size}px ${font === 'code' ? 'RelayCode' : 'RelaySans'}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y, width);
}
function mark(ctx, x, y, size, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 44, size / 44);
  shape(ctx, c, 0, 8, 44, 0, 26, 37, 20, 23, 37, 6, 14, 19);
  shape(ctx, c, 7, 24, 17, 22, 10, 32, 0, 34);
  shape(ctx, c, 17, 32, 21, 41, 6, 44);
  ctx.restore();
}
function badge(ctx, group, x, y, radius, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(radius / 12, radius / 12);
  if (group === 'Vanguard') {
    shape(ctx, c, -11, 0, 0, -11, 11, 0, 6, 0, 0, -5, -6, 0);
    shape(ctx, c, -11, 9, 0, -2, 11, 9, 6, 9, 0, 4, -6, 9);
  } else if (group === 'Sentinel') {
    shape(ctx, c, -12, 0, -2, -10, -2, -5, -7, 0, -2, 5, -2, 10);
    shape(ctx, c, 12, 0, 2, -10, 2, -5, 7, 0, 2, 5, 2, 10);
    shape(ctx, c, -3, 0, 0, -3, 3, 0, 0, 3);
  } else if (group === 'Support') {
    shape(ctx, c, -11, -6, -4, -6, 0, -2, 4, -6, 11, -6, 7, 1, 0, 5, -7, 1);
    shape(ctx, c, -4, -11, 4, -11, 0, -6);
    shape(ctx, c, -4, 5, 0, 8, 4, 5, 4, 9, 0, 12, -4, 9);
  } else {
    shape(ctx, c, -10, -10, 10, -10, 10, -5, -10, -5);
    shape(ctx, c, -10, -2, -3, -2, -3, 9, -10, 4);
    shape(ctx, c, 10, -2, 3, -2, 3, 9, 10, 4);
  }
  ctx.restore();
}
function stars(ctx, x, y, r, count, color) {
  for (let i = 0; i < count; i++) {
    const pts = [];
    for (let j = 0; j < 10; j++) {
      const a = j * Math.PI / 5, d = j % 2 ? r * 0.5 : r;
      pts.push(x + i * r * 2.19 + Math.sin(a) * d, y - Math.cos(a) * d);
    }
    shape(ctx, color, ...pts);
  }
}
function lock(ctx, x, y, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 2, 4.4, Math.PI, 0); ctx.stroke();
  box(ctx, x - 7, y - 2, 14, 10, color);
  box(ctx, x - 1.1, y + 1, 2.2, 4, INK);
}
function stripes(ctx, x, y, count, h, color) {
  for (let i = 0; i < count; i++, x += 7) shape(ctx, color, x, y, x + 4, y, x - 1, y + h, x - 5, y + h);
}
function value(card) { return `¥${(card.worth / 100).toFixed(2)}`; }

const classAr = { Sentinel: 'حارسة', Vanguard: 'طليعة', Support: 'دعم', Bulwark: 'دفاع' };

function cardImage(card, portrait, owner, ar = false) {
  const ctx = surface(540, 720);
  const [bright, deep] = colors[card.stars];
  const foil = gradient(ctx, 0, 18, 455, 718, bright, PAPER, deep, bright, PAPER, deep, bright);
  box(ctx, 0, 0, 540, 720, INK);
  shape(ctx, foil, 11, 12, 502, 12, 529, 39, 529, 708, 35, 708, 11, 684);
  ctx.save();
  shape(ctx, INK, 15, 16, 500, 16, 525, 41, 525, 704, 37, 704, 15, 682);
  ctx.clip();
  ctx.drawImage(portrait, 15, 46, 510, 637.5);
  box(ctx, 15, 363, 510, 234, gradient(ctx, 0, 363, 0, 574, '#0a0e1b00', '#0a0e1b4d', '#0a0e1bed', '#0a0e1b'));
  shape(ctx, INK, 15, 16, 526, 16, 526, 68, 366, 68, 353, 55, 15, 55);
  mark(ctx, 32, 24, 24, bright);
  text(ctx, 'NIGHT RELAY', 64, 45, 25, 160, PAPER, 'display');
  stripes(ctx, 219, 32, 8, 10, deep);
  text(ctx, 'GF2', 343, 43, 15, 50, bright, 'code', 'right');
  badge(ctx, card.group, 386, 45, 14, bright);
  if (ar) text(ctx, classAr[card.group], 509, 51, 19, 103, PAPER, 'sans', 'right');
  else text(ctx, card.group.toUpperCase(), 406, 51, 16, 103);
  shape(ctx, bright, 15, 55, 170, 55, 157, 60, 15, 60);
  shape(ctx, bright, 491, 68, 525, 68, 525, 102);
  stripes(ctx, 506, 69, 3, 14, INK);
  // The colored edge and stars identify rarity even on a small preview.
  shape(ctx, bright, 15, 478, 24, 487, 24, 556, 15, 565);
  ctx.shadowColor = deep; ctx.shadowBlur = 16;
  stars(ctx, 52, 478, 14.5, card.stars, bright); ctx.shadowBlur = 0;
  text(ctx, card.name.toUpperCase(), 36, 555, 85, 323, PAPER, 'display');
  text(ctx, ar ? 'معرّف البطاقة' : 'PILOT ID', 498, 512, 15, 118, FADE, ar ? 'sans' : 'code', 'right');
  text(ctx, `#${card.id}`, 498, 549, 31, 135, bright, 'code', 'right');
  box(ctx, 15, 575, 510, 113, '#13182a');
  shape(ctx, foil, 15, 591, 175, 591, 191, 575, 525, 575, 525, 583, 197, 583, 181, 599, 15, 599);
  text(ctx, ar ? 'قيمة البطاقة' : 'CARD VALUE', 39, 630, 15, 131, FADE, ar ? 'sans' : 'code');
  text(ctx, value(card), 37, 665, 27, 150, bright, 'sans');
  box(ctx, 188, 618, 1, 50, '#41495d');
  text(ctx, ar ? 'المالك' : 'COLLECTOR', 211, 630, 15, 144, FADE, ar ? 'sans' : 'code');
  text(ctx, owner, 210, 663, 24, 180, PAPER, 'sans');
  if (card.count) {
    text(ctx, ar ? 'النسخ' : 'OWNED', 498, 630, 15, 77, FADE, ar ? 'sans' : 'code', 'right');
    text(ctx, `×${card.count}`, 498, 663, 26, 79, PAPER, 'code', 'right');
  } else {
    for (let i = 0; i < 26; i++) box(ctx, 415 + i * 3.25, 625, 1 + ((i * i + Number(card.id)) % 7) % 3, 36, FADE);
  }
  if (card.locked) lock(ctx, 413, 623, bright);
  box(ctx, 15, 688, 510, 16, '#242b40');
  stripes(ctx, 36, 689, 18, 14, bright);
  box(ctx, 171, 689, 354, 14, gradient(ctx, 171, 0, 525, 0, deep, bright));
  ctx.restore();
  return ctx.canvas;
}

function tile(ctx, card, portrait, slot, scale, left) {
  const [bright, deep] = colors[card.stars];
  ctx.save();
  ctx.translate(left + slot % 5 * 193 * scale, 99 + Math.floor(slot / 5) * 256);
  ctx.scale(scale, scale);
  shape(ctx, gradient(ctx, 0, 0, 110, 245, bright, deep, bright), 0, 0, 161, 0, 180, 19, 180, 244, 13, 244, 0, 231);
  shape(ctx, '#141929', 2, 2, 160, 2, 178, 20, 178, 241, 14, 241, 2, 229);
  ctx.clip();
  ctx.drawImage(portrait, 2, 2, 176, 176);
  box(ctx, 2, 133, 176, 47, gradient(ctx, 0, 133, 0, 179, '#10132000', '#101320e9', '#101320'));
  shape(ctx, INK, 1, 2, 43, 2, 33, 30, 1, 30);
  badge(ctx, card.group, 19, 15, 11, bright);
  if (card.count > 1) {
    shape(ctx, INK, 121, 2, 178, 2, 178, 33, 112, 33);
    text(ctx, `×${card.count}`, 144, 24, 17, 45, PAPER, 'code', 'center');
  }
  if (card.locked) {
    box(ctx, 3, 33, 28, 26, INK);
    lock(ctx, 16, 45, bright);
  }
  stars(ctx, 18, 163, 8.6, card.stars, bright);
  text(ctx, card.name.toUpperCase(), 10, 201, 32, 155, PAPER, 'display');
  box(ctx, 10, 208, 160, 1, '#364056');
  text(ctx, `#${card.id}`, 10, 231, 20, 73, bright);
  text(ctx, value(card), 170, 231, 19, 80, PAPER, 'code', 'right');
  ctx.restore();
}
function inventoryImage({ items, owner, page = 1, pages = 1, bulk, total, unique, size, worth, cost, pity, limit, ar }, portraits) {
  // Fill short pages with one larger, centered row. Keep the ten-slot grid for two rows.
  const columns = Math.min(items.length, 5);
  const scale = Math.min(2.1, 952 / (193 * columns - 13));
  const left = (1000 - (193 * columns - 13) * scale) / 2;
  const footer = items.length > 5 ? 614 : Math.round(113 + 244 * scale);
  const height = footer + 62;
  const ctx = surface(1000, height);
  box(ctx, 0, 0, 1000, height, gradient(ctx, 0, 60, 970, 600, '#20273b', '#0e1320', '#121625', '#28304c'));
  for (let i = 0; i < 49; i++) {
    box(ctx, i * 24, 0, 0.5, height, '#dae7ff13');
    box(ctx, 0, i * 24, 1000, .5, '#dae7ff13');
  }
  shape(ctx, '#a1b6ff09', 130, height, 545, 0, 730, 0, 315, height);
  shape(ctx, '#a1b6ff09', 337, height, 752, 0, 773, 0, 358, height);
  shape(ctx, '#0c101d', 0, 0, 1000, 0, 1000, 80, 366, 80, 352, 88, 0, 88);
  mark(ctx, 24, 19, 51, LIME);
  text(ctx, 'NIGHT RELAY  /  GF2', 90, 30, 14, 225, LIME);
  if (ar) text(ctx, bulk ? 'نتائج السحب' : 'المخزون', 88, 67, 32, 246, PAPER, 'sans');
  else text(ctx, bulk ? 'PULL RESULTS' : 'INVENTORY', 87, 69, 42, 246, PAPER, 'display');
  text(ctx, owner, 383, 54, 26, 315, PAPER, 'sans');
  shape(ctx, LIME, 798, 16, 977, 16, 977, 64, 783, 64);
  const label = bulk ? (ar ? `سحب ×${items.length}` : `PULL ×${items.length}`) : (ar ? `صفحة ${page}/${pages}` : `PAGE ${page}/${pages}`);
  text(ctx, label, 887, 49, 24, 155, INK, ar ? 'sans' : 'code', 'center');
  shape(ctx, LIME, 0, 84, 343, 84, 337, 88, 0, 88);
  stripes(ctx, 746, 29, 5, 22, '#61718d');
  if (items.length === 1) {
    const card = items[0], [color] = colors[card.stars];
    badge(ctx, card.group, 157, 327, 47, color);
    text(ctx, ar ? classAr[card.group] : card.group.toUpperCase(), 157, 424, 36, 228, PAPER, ar ? 'sans' : 'display', 'center');
    mark(ctx, 784, 275, 118, color);
    text(ctx, 'NIGHT RELAY', 843, 424, 36, 228, PAPER, 'display', 'center');
  }
  items.forEach((card, index) => tile(ctx, card, portraits.get(card.id), index, scale, left));
  ctx.translate(0, footer);
  box(ctx, 0, 0, 1000, 62, '#0c101d');
  box(ctx, 24, 0, 952, 1, '#424d64');
  const stats = bulk ? [[ar ? 'التكلفة' : 'COST', cost], [ar ? 'القيمة' : 'VALUE', worth], [ar ? '5★ ضمان' : '5★ PITY', `${pity}/${limit}`]] :
    [[ar ? 'البطاقات' : 'CARDS', String(total)], [ar ? 'الشخصيات' : 'PILOTS', `${unique}/${size}`], [ar ? 'القيمة' : 'VALUE', worth]];
  stats.forEach(([key, n], i) => {
    const x = 24 + i * 325;
    text(ctx, key, x, 38, 19, 86, FADE, ar ? 'sans' : 'code');
    text(ctx, typeof n === 'number' ? `¥${(n / 100).toFixed(2)}` : n, x + 102, 40, 24, 189, LIME, 'sans');
    if (i < 2) box(ctx, x + 298, 19, 1, 25, '#424d64');
  });
  return ctx.canvas;
}

module.exports = { fonts, cardImage, inventoryImage };

'use strict';

const path = require('node:path');
const { createCanvas, registerFont } = require('canvas');

const INK = '#10151b', PAPER = '#fafbf8', MUTED = '#bac4cb', ORANGE = '#ff8539';
const CREDIT = '© Sunborn Information Technology Co., Ltd. © HAOPLAY Limited All rights reserved.';
const palette = {
  3: ['#93e6ff', '#448ab2', '#18384d'],
  4: ['#e2b4ff', '#9668c1', '#48295d'],
  5: ['#ffca73', '#ea7136', '#793126']
};
const classAr = { Sentinel: 'حارسة', Vanguard: 'طليعة', Support: 'دعم', Bulwark: 'دفاع' };
const yen = cents => `¥${(cents / 100).toFixed(2)}`;

function fonts(dir) {
  registerFont(path.join(dir, 'barlow/BarlowCondensed-ExtraBoldItalic.ttf'), { family: 'GFDisplay', weight: '800', style: 'italic' });
  registerFont(path.join(dir, 'jetbrains/JetBrainsMono-Bold.ttf'), { family: 'GFCode', weight: '700' });
  registerFont(path.join(dir, 'readex/ReadexPro-Bold.ttf'), { family: 'GFSans', weight: '700' });
}
function surface(w, h) {
  const ctx = createCanvas(w * 2, h * 2).getContext('2d');
  ctx.scale(2, 2);
  ctx.patternQuality = 'best';
  return ctx;
}
function gradient(ctx, x, y, x2, y2, ...colors) {
  const paint = ctx.createLinearGradient(x, y, x2, y2);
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
  ctx.font = font === 'display' ? `italic 800 ${size}px GFDisplay` : `700 ${size}px ${font === 'code' ? 'GFCode' : 'GFSans'}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y, width);
}
function logo(ctx, image, x, y, w) {
  ctx.drawImage(image, 14, 12, 687, 217, x, y, w, w * 217 / 687);
}
function badge(ctx, group, x, y, radius, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(radius / 12, radius / 12);
  if (group === 'Vanguard') {
    for (const dy of [0, 9]) shape(ctx, color, -11, dy, 0, dy - 11, 11, dy, 6, dy, 0, dy - 5, -6, dy);
  } else if (group === 'Sentinel') {
    shape(ctx, color, -12, 0, -2, -10, -2, -5, -7, 0, -2, 5, -2, 10);
    shape(ctx, color, 12, 0, 2, -10, 2, -5, 7, 0, 2, 5, 2, 10);
    shape(ctx, color, -3, 0, 0, -3, 3, 0, 0, 3);
  } else if (group === 'Support') {
    shape(ctx, color, -11, -6, -4, -6, 0, -2, 4, -6, 11, -6, 7, 1, 0, 5, -7, 1);
    shape(ctx, color, -4, -11, 4, -11, 0, -6);
    shape(ctx, color, -4, 5, 0, 8, 4, 5, 4, 9, 0, 12, -4, 9);
  } else {
    shape(ctx, color, -10, -10, 10, -10, 10, -5, -10, -5);
    shape(ctx, color, -10, -2, -3, -2, -3, 9, -10, 4);
    shape(ctx, color, 10, -2, 3, -2, 3, 9, 10, 4);
  }
  ctx.restore();
}
function stars(ctx, x, y, r, count, color, vertical = false) {
  for (let i = 0; i < count; i++) {
    const pts = [];
    for (let j = 0; j < 10; j++) {
      const a = j * Math.PI / 5, d = j % 2 ? r * 0.48 : r;
      pts.push(x + Math.sin(a) * d, y - Math.cos(a) * d);
    }
    shape(ctx, color, ...pts);
    if (vertical) y += r * 2.23;
    else x += r * 2.18;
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
function field(ctx, w, h, colors, group) {
  const [light, mid, dark] = colors;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  box(ctx, 0, 0, w, h, gradient(ctx, 0, 0, w, h, dark, mid, light, mid, dark));
  shape(ctx, '#ffffff28', w * .23, h, w * .74, 0, w * .96, 0, w * .45, h);
  shape(ctx, '#ffffff45', w * .16, h, w * .67, 0, w * .69, 0, w * .18, h);
  badge(ctx, group, w * .68, h * .42, w * .46, '#ffffff33');
  const unit = w / 12;
  for (let x = 0; x < w; x += unit) box(ctx, x, 0, .6, h, '#ffffff25');
  for (let y = 0; y < h; y += unit) box(ctx, 0, y, w, .6, '#ffffff25');
  // Relief lines curve across the grid, behind the transparent artwork.
  ctx.lineWidth = w / 615;
  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = i % 5 ? '#18212a26' : '#18212a44';
    ctx.beginPath(); ctx.moveTo(-1, h * (.05 + .056 * i));
    ctx.bezierCurveTo(w * (.24 + i * .004), h * (.22 + i * .035), w * .4, h * (-.2 + i * .05), w * 1.1, h * (-.02 + i * .036));
    ctx.stroke();
  }
  ctx.restore();
}

function cardImage(card, art, portrait, brand, owner, ar = false) {
  const ctx = surface(540, 720), colors = palette[card.stars], [light, mid, dark] = colors;
  const label = ar ? 'sans' : 'code';
  field(ctx, 540, 665, colors, card.group);
  box(ctx, 0, 0, 540, 490, gradient(ctx, 5, 0, 245, 385, '#0c1118ed', '#15192032', '#ffffff00'));
  ctx.drawImage(art, 0, 0, 540, 660);
  box(ctx, 0, 0, 540, 107, gradient(ctx, 0, 0, 0, 107, '#0c111895', '#0c111800'));
  box(ctx, 0, 0, 212, 100, gradient(ctx, 0, 40, 0, 100, '#0c111852', '#0c111800'));
  logo(ctx, brand, 24, 12, 177);
  shape(ctx, '#0d131bec', 372, 24, 540, 24, 540, 62, 358, 62);
  box(ctx, 534, 24, 6, 38, light);
  badge(ctx, card.group, 393, 43, 14, light);
  text(ctx, ar ? classAr[card.group] : card.group.toUpperCase(), 518, 50, ar ? 21 : 18, 101, PAPER, label, 'right');
  box(ctx, 0, 342, 540, 260, gradient(ctx, 0, 342, 0, 600, '#0b0f1400', '#0b0f1428', '#0b0f14f2'));
  shape(ctx, gradient(ctx, 0, 0, 459, 0, '#0a0f16f8', '#0a0f16b8', '#0a0f1600'), 0, 449, 465, 396, 465, 543, 0, 592);
  shape(ctx, light, 0, 449, 175, 429, 157, 436, 0, 454);
  stars(ctx, 41, 478, 15, card.stars, light);
  text(ctx, card.name.toUpperCase(), 24, 562, 84, card.count ? 405 : 476, PAPER, 'display');
  shape(ctx, INK, 0, 590, 346, 590, 366, 575, 540, 575, 540, 720, 0, 720);
  shape(ctx, light, 0, 587, 345, 587, 365, 572, 540, 572, 540, 576, 367, 576, 347, 591, 0, 591);
  if (card.name.length < 12 || card.count) stripes(ctx, 454, 559, 12, 10, light);
  ctx.save();
  shape(ctx, gradient(ctx, 0, 668, 95, 590, dark, mid, light), 22, 593, 105, 593, 105, 667, 97, 675, 22, 675);
  ctx.clip(); ctx.drawImage(portrait, 22, 593, 83, 117); ctx.restore();
  box(ctx, 120, 596, 127, 79, gradient(ctx, 120, 0, 247, 0, `${mid}30`, `${mid}00`));
  text(ctx, ar ? 'المعرّف' : 'DOLL ID', 132, 620, 14, 106, MUTED, label);
  text(ctx, `#${card.id}`, 130, 659, 34, 114, light);
  text(ctx, ar ? 'القيمة' : 'VALUE', 261, 620, 14, 89, MUTED, label);
  text(ctx, yen(card.worth), 260, 655, 23, 101, PAPER, 'sans');
  box(ctx, 373, 606, 1, 56, '#465057');
  text(ctx, ar ? 'القائد' : 'COMMANDER', 391, 620, 14, 103, MUTED, label);
  text(ctx, owner, 390, 655, 22, 133, PAPER, 'sans');
  if (card.count) {
    shape(ctx, INK, 460, 503, 540, 503, 540, 541, 447, 541);
    text(ctx, `×${card.count}`, 522, 530, 21, 64, light, 'code', 'right');
    if (card.locked) lock(ctx, 516, 612, light);
  }
  box(ctx, 0, 684, 540, 36, '#222933');
  text(ctx, CREDIT, 270, 707, 10.8, 505, '#d0d6d9', 'sans', 'center');
  return ctx.canvas;
}

function tile(ctx, card, portrait, x, y, scale) {
  const colors = palette[card.stars], [light, mid] = colors;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  shape(ctx, INK, 0, 0, 180, 0, 180, 270, 168, 282, 0, 282);
  ctx.clip(); ctx.translate(2, 2);
  field(ctx, 176, 231, colors, card.group);
  ctx.drawImage(portrait, 0, 0, 176, 248);
  box(ctx, 0, 173, 176, 60, gradient(ctx, 0, 173, 0, 233, '#0e141b00', '#0e141be3'));
  if (card.count) {
    const w = Math.min(72, 23 + 11 * String(card.count).length);
    shape(ctx, '#0d131be0', 0, 0, w + 6, 0, w, 26, 0, 26);
    text(ctx, `×${card.count}`, 5, 19, 16, w - 6);
    if (card.locked) {
      box(ctx, 0, 29, 27, 25, '#0d131be0');
      lock(ctx, 13, 41, light);
    }
  }
  shape(ctx, '#0e1219bf', 149, 0, 177, 0, 177, 117, 163, 126, 149, 117);
  box(ctx, 149, 0, 28, 3, light);
  stars(ctx, 163, 17, 10, card.stars, PAPER, true);
  shape(ctx, '#10151bf5', -2, 210, 104, 210, 114, 202, 178, 202, 178, 280, -2, 280);
  shape(ctx, light, -2, 207, 103, 207, 113, 199, 177, 199, 177, 202, 114, 202, 104, 210, -2, 210);
  badge(ctx, card.group, 146, 239, 57, `${mid}32`);
  text(ctx, card.name.toUpperCase(), 8, 240, 30, 154, PAPER, 'display');
  text(ctx, `#${card.id}`, 9, 268, 20, 74, light);
  text(ctx, yen(card.worth), 164, 268, 17, 76, PAPER, 'sans', 'right');
  ctx.restore();
}
function inventoryImage(data, portraits, brand) {
  const { items, owner, page, pages, bulk, total, unique, size, worth, cost, pity, limit, ar } = data;
  const columns = Math.min(items.length, 5), pitch = 194;
  const scale = Math.min(2.05, 956 / (pitch * columns - 14));
  const left = (1000 - (pitch * columns - 14) * scale) / 2;
  const footer = Math.round(116 + (items.length > 5 ? 578 : 282 * scale));
  const ctx = surface(1000, footer + 46), label = ar ? 'sans' : 'code';
  box(ctx, 0, 0, 1000, footer, gradient(ctx, 0, 115, 950, footer, '#909da6', '#d5dce0', '#9faab0'));
  for (let i = 0; i < 36; i++) {
    box(ctx, i * 30, 0, .65, footer, '#18263227'); box(ctx, 0, i * 30, 1000, .65, '#18263227');
  }
  shape(ctx, '#ffffff29', 0, 524, 404, 0, 636, 0, 0, 824);
  box(ctx, 0, 0, 1000, 83, INK);
  shape(ctx, ORANGE, 0, 80, 330, 80, 322, 87, 0, 87);
  logo(ctx, brand, 21, 10, 173);
  box(ctx, 212, 19, 1, 46, '#525960');
  const title = bulk ? (ar ? 'نتائج السحب' : 'PULL RESULTS') : (ar ? 'المخزون' : 'DOLL INVENTORY');
  text(ctx, title, 231, 44, ar ? 27 : 35, 228, PAPER, ar ? 'sans' : 'display');
  text(ctx, owner, 233, 67, 17, 224, MUTED, 'sans');
  const stats = bulk ? [[ar ? 'التكلفة' : 'COST', yen(cost)], [ar ? 'القيمة' : 'VALUE', yen(worth)], [ar ? 'ضمان 5★' : '5★ PITY', `${pity}/${limit}`]] :
    [[ar ? 'الشخصيات' : 'DOLLS', `${unique}/${size}`], [ar ? 'القيمة' : 'TOTAL VALUE', yen(worth)], [ar ? 'الصفحة' : 'PAGE', `${page}/${pages}`]];
  stats.forEach(([name, value], i) => {
    const x = [554, 752, 922][i], w = [132, 200, 108][i];
    text(ctx, name, x, 29, 15, w, MUTED, label, 'center');
    text(ctx, value, x, 63, 26, w, i === 2 ? ORANGE : PAPER, 'code', 'center');
    box(ctx, x - w / 2 - 16, 21, 1, 44, '#525960');
  });
  if (items.length === 1) {
    const { group } = items[0];
    badge(ctx, group, 166, 387, 78, '#19212c80');
    badge(ctx, group, 834, 387, 78, '#19212c80');
  }
  items.forEach((card, i) => tile(ctx, card, portraits.get(card.id), left + i % 5 * pitch * scale, 99 + Math.floor(i / 5) * 296, scale));
  box(ctx, 0, footer, 1000, 46, INK);
  stripes(ctx, 28, footer + 15, 6, 15, ORANGE);
  text(ctx, CREDIT, 82, footer + 29, 14, 682, MUTED, 'sans');
  const count = bulk ? items.length : total;
  text(ctx, ar ? `${count} بطاقة` : `${count} ${count === 1 ? 'CARD' : 'CARDS'}`, 977, footer + 30, 19, 184, PAPER, label, 'right');
  return ctx.canvas;
}

function storeImage({ ar, owner, balance, price, pity, fourPity, limit, fourLimit, pn, featured }, art, brand) {
  const ctx = surface(800, 560), label = ar ? 'sans' : 'code';
  field(ctx, 800, 523, palette[featured.stars], featured.group);
  ctx.drawImage(art, 297, -21, 510, 623);
  box(ctx, 0, 0, 800, 523, gradient(ctx, 0, 0, 527, 62, INK, '#10151bfa', '#10151bef', '#10151bc9', '#10151b00'));
  box(ctx, 0, 324, 800, 200, gradient(ctx, 0, 324, 0, 521, '#10151b00', '#10151bef', INK));
  logo(ctx, brand, 29, 14, 184);
  text(ctx, ar ? 'متجر السحب' : 'RECRUITMENT', 27, 143, ar ? 47 : 73, 365, PAPER, ar ? 'sans' : 'display');
  box(ctx, 31, 159, 76, 5, ORANGE);
  text(ctx, owner, 32, 203, 23, 157, PAPER, 'sans');
  text(ctx, yen(balance), 377, 203, 24, 174, '#ffbe87', 'code', 'right');
  const meter = (tier, current, max, y) => {
    const color = palette[tier][0];
    stars(ctx, 42, y, 10, tier, color);
    if (tier === 4) text(ctx, '+', 122, y + 6, 21, 22, color);
    text(ctx, ar ? 'الضمان' : 'PITY', 166, y + 7, 18, 92, PAPER, label);
    text(ctx, `${current}/${max}`, 376, y + 8, 22, 100, PAPER, 'code', 'right');
    box(ctx, 33, y + 18, 342, 5, '#59616a');
    box(ctx, 33, y + 18, 342 * current / max, 5, color);
  };
  meter(4, fourPity, fourLimit, 246);
  meter(5, pity, limit, 306);
  shape(ctx, '#0e141ccf', 579, 342, 800, 342, 800, 388, 562, 388);
  badge(ctx, featured.group, 605, 365, 15, ORANGE);
  text(ctx, featured.name.toUpperCase(), 768, 376, 32, 134, PAPER, 'display', 'right');
  text(ctx, ar ? 'الاحتمالات' : 'BASE RATES', 32, 378, 16, 107, MUTED, label);
  for (const [i, rate] of [80, 17, 3].entries()) {
    const x = 156 + 102 * i;
    text(ctx, i + 3, x, 378, 19, 12, palette[i + 3][0]);
    stars(ctx, x + 23, 371, 9, 1, palette[i + 3][0]);
    text(ctx, `${rate}%`, x + 39, 378, 19, 48);
  }
  for (const i of [0, 1]) {
    const x = 30 + i * 377, fill = i ? ORANGE : PAPER;
    shape(ctx, fill, x + 14, 409, x + 361, 409, x + 347, 493, x, 493);
    text(ctx, i ? `${pn} bulk 10` : `${pn} pull`, x + 28, 461, 23, 182, INK);
    text(ctx, yen(price * (i ? 10 : 1)), x + 329, 461, 25, 111, INK, 'sans', 'right');
  }
  box(ctx, 0, 516, 800, 44, '#222933');
  text(ctx, CREDIT, 400, 544, 14, 744, '#d0d6d9', 'sans', 'center');
  return ctx.canvas;
}

module.exports = { fonts, cardImage, inventoryImage, storeImage };

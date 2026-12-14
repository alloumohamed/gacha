'use strict';

const path = require('node:path');
const { createCanvas, registerFont } = require('canvas');

// Coordinates use the 512 × 712 and 640 × 400 chat previews.
const THEMES = {
  1: ['#42baff', '#adf1ff', '#87e3ff', '#459edb'],
  2: ['#f1c925', '#e3db6b', '#ffe648', '#b79514'],
  3: ['#bf71fa', '#e5b4f5', '#e29dff', '#ac60d8'],
  4: ['#07bfac', '#9ffff3', '#62ffee', '#038e96'],
  5: ['#ed4379', '#ffc1aa', '#ff98bd', '#ca365b'],
  6: ['#5348dc', '#f6b8ff', '#fff2a3', '#493499']
};

function fonts(directory) {
  registerFont(path.join(directory, 'BeVietnamPro-Bold.ttf'), { family: 'BAName', weight: '700' });
  registerFont(path.join(directory, 'readex/ReadexPro-Medium.ttf'), { family: 'BAType', weight: '500' });
  registerFont(path.join(directory, 'readex/ReadexPro-Bold.ttf'), { family: 'BAType', weight: '700' });
  registerFont(path.join(directory, 'jetbrains/JetBrainsMono-Bold.ttf'), { family: 'BACode', weight: '700' });
}

function surface(w, h, scale) {
  const ctx = createCanvas(w * scale, h * scale).getContext('2d');
  ctx.scale(scale, scale);
  ctx.patternQuality = 'best';
  ctx.lineJoin = 'round';
  return ctx;
}
function gradient(ctx, x, y, dx, dy, colors) {
  const fill = ctx.createLinearGradient(x, y, dx, dy);
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
  return fill;
}
function text(ctx, content, x, y, size, color, width, align = 'left', family = 'BAType', weight = 700) {
  ctx.font = `${weight} ${size}px ${family}, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(content, x, y, width);
}
function box(ctx, x, y, width, height, radius, color) {
  ctx.beginPath(); ctx.roundRect(x, y, width, height, radius);
  if (color) { ctx.fillStyle = color; ctx.fill(); }
}
function star(ctx, x, y, radius, rays = 5) {
  ctx.beginPath();
  for (let i = 0; i < rays * 2; i++) {
    const angle = i * Math.PI / rays, r = i % 2 ? radius * (rays === 5 ? 0.53 : 0.25) : radius;
    ctx.lineTo(x + Math.sin(angle) * r, y - Math.cos(angle) * r);
  }
  ctx.closePath(); ctx.fill();
}
function givenName(card) {
  return card.name.startsWith(`${card.familyName} `) ? card.name.slice(card.familyName.length + 1) : card.name;
}

// Sloped lettering and orbit, kept in vectors for both sizes of the card.
function title(ctx) {
  ctx.save(); ctx.translate(19, 54); ctx.transform(0.966, 0, -0.42, 1, 0, 0);
  ctx.lineWidth = 3.9; ctx.lineCap = 'square'; ctx.lineJoin = 'round';
  ctx.shadowColor = '#ffffffbb'; ctx.shadowBlur = 8;
  ctx.strokeStyle = '#1684cb'; ctx.beginPath();
  ctx.moveTo(4, -2); ctx.lineTo(4, -18); ctx.lineTo(15, -18); ctx.bezierCurveTo(21, -18, 21, -10, 15, -10);
  ctx.lineTo(5, -10); ctx.lineTo(15, -10); ctx.bezierCurveTo(21, -10, 21, -2, 15, -2); ctx.lineTo(4, -2);
  ctx.moveTo(25, -18); ctx.lineTo(25, -2); ctx.moveTo(31, -13); ctx.lineTo(31, -3); ctx.lineTo(32, -2);
  ctx.lineTo(41, -2); ctx.lineTo(41, -13); ctx.moveTo(47, -7); ctx.lineTo(57, -7); ctx.lineTo(57, -11);
  ctx.lineTo(55, -13); ctx.lineTo(48, -13); ctx.lineTo(46, -11); ctx.lineTo(46, -4); ctx.lineTo(48, -2); ctx.lineTo(57, -2); ctx.stroke();
  ctx.strokeStyle = '#1f1e28'; ctx.beginPath();
  ctx.moveTo(74, -14); ctx.lineTo(80, -2); ctx.moveTo(71, -7); ctx.lineTo(77, -7);
  ctx.moveTo(86, -2); ctx.lineTo(86, -11); ctx.lineTo(88, -13); ctx.lineTo(94, -13);
  ctx.moveTo(108, -13); ctx.lineTo(99, -13); ctx.lineTo(97, -11); ctx.lineTo(97, -4); ctx.lineTo(99, -2); ctx.lineTo(108, -2);
  ctx.moveTo(114, -18); ctx.lineTo(114, -2); ctx.moveTo(114, -13); ctx.lineTo(122, -13); ctx.lineTo(124, -11); ctx.lineTo(124, -2);
  ctx.moveTo(130, -13); ctx.lineTo(130, -2); ctx.moveTo(130, -18); ctx.lineTo(130, -17.8);
  ctx.moveTo(136, -13); ctx.lineTo(140, -2); ctx.lineTo(142, -2); ctx.lineTo(146, -13);
  ctx.moveTo(151, -7); ctx.lineTo(161, -7); ctx.lineTo(161, -11); ctx.lineTo(159, -13); ctx.lineTo(152, -13);
  ctx.lineTo(150, -11); ctx.lineTo(150, -4); ctx.lineTo(152, -2); ctx.lineTo(161, -2); ctx.stroke();
  ctx.restore(); ctx.save();
  ctx.strokeStyle = '#232533'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(97, 27, 23, 6, 0.39, 0.04, 4.35); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(97, 27, 23, 6, 0.39, 4.68, 6.24); ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = '#0b88bf';
  ctx.beginPath(); ctx.moveTo(68, 13); ctx.lineTo(111, 33); ctx.moveTo(108, 8); ctx.lineTo(79, 59); ctx.stroke();
  ctx.lineWidth = 1.7; ctx.strokeStyle = '#172335'; ctx.beginPath(); ctx.moveTo(103, 17); ctx.lineTo(79, 53); ctx.stroke();
  ctx.restore();
}

function foil(ctx, width, height, stars) {
  if (stars < 4) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = gradient(ctx, 0, height, width, 0, stars === 6
    ? ['#70e9ff77', '#ffc52a22', '#ef5bf878', '#fff2a880', '#4de9f499', '#ffaa7744', '#f27ddd99']
    : ['#fff0', '#fff1', '#ffffff52', '#fff1', '#ffffff44', '#fff0']);
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#ffffffbd';
  for (let i = 0; i < 9 * stars; i++) star(ctx, (i * 179 % 503) / 503 * width, (i * 73 % 379) / 379 * height, (i % 5 + 1) * width / 300, 4);
  ctx.restore();
}

function backdrop(ctx, card, art) {
  const [top, bottom] = THEMES[card.stars];
  ctx.fillStyle = gradient(ctx, 0, 0, 105, 702, [top, bottom]); ctx.fillRect(0, 0, 512, 694);
  // Tint a larger print of the same pose behind the foreground illustration.
  ctx.save(); ctx.globalCompositeOperation = 'luminosity'; ctx.globalAlpha = 0.24;
  ctx.drawImage(art, -254, -108, 757, 1025); ctx.restore();
  ctx.save(); ctx.fillStyle = gradient(ctx, 0, 260, 448, 20, ['#ffffff00', '#ffffff09', '#ffffff5e']);
  ctx.beginPath();
  for (let x = 13; x < 512; x += 18.7) for (let y = 11; y < 650; y += 18.7) {
    ctx.moveTo(x + 5.4, y); ctx.arc(x, y, 5.4, 0, Math.PI * 2);
  }
  ctx.fill(); ctx.restore();
  foil(ctx, 512, 694, card.stars);
  ctx.save(); ctx.translate(40, 521); ctx.rotate(-Math.PI / 4);
  ctx.strokeStyle = '#faf9fb'; ctx.lineWidth = 18;
  box(ctx, 0, 0, 755, 379, 4); ctx.stroke();
  ctx.strokeStyle = '#ffffffad'; ctx.lineWidth = 0.9;
  box(ctx, 21, 21, 717, 336, 3); ctx.stroke();
  box(ctx, 293, 3, 465, 382, 4, '#f8f7f8');
  text(ctx, 'SCHALE  /   STUDENT ARCHIVE', 27, -14, 48, '#ffffff61', 630, 'left', 'BAName');
  const lines = [
    `${card.familyName} ${givenName(card)}  •  ${card.school} School`,
    `Student record ${card.id}     /     ${card.school} Academy`,
    'Schale student registration and enrollment',
    'General Student Council    •    Kivotos',
    'Federal Investigation Club   /   Schale',
    `Student file   ${card.number}     ${card.school} Campus`,
    'Registration complete    /    Blue Archive'
  ];
  lines.forEach((s, i) => text(ctx, s, 307, 86 + 17 * i, 12.5, '#35214516', 304, 'left', 'BAType', 500));
  ctx.restore();
}

function nameplate(ctx, card, thumb) {
  const ink = card.stars >= 4 ? THEMES[card.stars][2] : '#5698f0';
  ctx.save(); ctx.transform(1, 0, -0.147, 1, 406, 523);
  ctx.fillStyle = gradient(ctx, -277, 0, -6, 0, ['#00000000', '#0000004a', '#000000ce']);
  ctx.fillRect(-292, 12, 296, 77);
  ctx.strokeStyle = gradient(ctx, -250, 0, 0, 0, ['#ffffff00', '#ffffffff']); ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(-278, 12); ctx.lineTo(0, 12); ctx.moveTo(-278, 89); ctx.lineTo(0, 89); ctx.stroke();
  ctx.shadowColor = '#080c24b0'; ctx.shadowBlur = 5;
  text(ctx, givenName(card), -10, 40, 24, ink, 217, 'right', 'BAName');
  text(ctx, card.familyName || card.school, -10, 62, 22.5, '#fff', 221, 'right', 'BAName');
  text(ctx, card.id, -10, 80, 15, '#ffe479', 68, 'right', 'BAName');
  const width = ctx.measureText(card.id).width;
  text(ctx, 'Student', -16 - width, 80, 15, '#f6f6f8', 98, 'right', 'BAName');
  if (card.stars >= 4) {
    box(ctx, -106, -8, 105, 19.5, 2, '#111831ed');
    text(ctx, `BOND   ${['IV', 'V', 'VI'][card.stars - 4]}`, -53, 6.5, 13.5, ink, 96, 'center', 'BACode');
  }
  ctx.shadowBlur = 0; ctx.save();
  box(ctx, 0, 0, 82, 108, 2, '#fff'); ctx.clip(); ctx.drawImage(thumb, -7, -4, 96, 108.6);
  ctx.fillStyle = '#392f40ee'; ctx.fillRect(0, 88.5, 82, 20);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 87.6, 82, 1.6);
  ctx.shadowColor = '#ffb900'; ctx.shadowBlur = 6; ctx.fillStyle = '#ffd728';
  const step = Math.min(14.3, 76 / card.stars);
  for (let i = 0; i < card.stars; i++) star(ctx, 41 + (i - (card.stars - 1) / 2) * step, 98, 5.9);
  ctx.restore();
  ctx.shadowBlur = 12; ctx.shadowColor = '#ffffffef'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.9;
  box(ctx, 0, 0, 82, 108, 2); ctx.stroke(); ctx.restore();
}

function renderCard(card, art, thumb, sensei) {
  const ctx = surface(512, 712, 2);
  backdrop(ctx, card, art);
  // Canvas shadows use device pixels. Draw the mask at native resolution so
  // differently sized source crops cast the same small shadow along the edge.
  const pose = surface(512, 694, 2);
  pose.drawImage(art, 0, 0, 512, 694);
  ctx.save(); ctx.resetTransform(); ctx.shadowBlur = 23; ctx.shadowColor = '#261f3988'; ctx.shadowOffsetX = 3;
  ctx.drawImage(pose.canvas, 0, 0); ctx.restore();
  title(ctx); nameplate(ctx, card, thumb);
  ctx.fillStyle = '#eaf0f7'; ctx.fillRect(0, 692, 512, 20);
  ctx.fillStyle = '#528cc2'; ctx.fillRect(0, 692, 512, 2);
  ctx.save(); ctx.transform(1, 0, -0.34, 1, 0, 694);
  for (const [x, w, color] of [[-1, 18, '#36a3ff'], [18, 9, '#f2c320'], [28, 8, '#c257f2']]) {
    ctx.fillStyle = color; ctx.fillRect(x, 0, w, 19);
  }
  ctx.restore();
  text(ctx, 'ENROLLED BY SENSEI', 43, 708, 12, '#20232e', 126, 'left', 'BACode');
  text(ctx, `#${String(sensei).padStart(4, '0')}`, 176, 708, 12, '#2674b8', 105, 'left', 'BACode');
  const value = `${card.worth / 100}¥`;
  text(ctx, value, 503, 708, 12, '#2674b8', 54, 'right', 'BACode');
  text(ctx, 'RECORDED CARD WORTH', 496 - ctx.measureText(value).width, 708, 12, '#20232e', 138, 'right', 'BACode');
  return ctx.canvas;
}

let studio;
function inventoryBackground() {
  if (studio) return studio;
  // Broad bands of cyan light across the top fade to plum at the lower edge.
  const ctx = createCanvas(640, 400).getContext('2d');
  const rows = [
    [0, ['#037aac', '#049cbb', '#3aa9c3', '#3fa4bf', '#158aad', '#07598a', '#173469', '#172250', '#191f41']],
    [54, ['#0165a3', '#0385b9', '#2199c3', '#299bc3', '#0088b4', '#005d91', '#183771', '#192359', '#171e49']],
    [152, ['#1a357e', '#3a52a2', '#5463b4', '#576aba', '#3b66aa', '#1f4886', '#273675', '#202668', '#1d235d']],
    [230, ['#1f2e7d', '#3747a1', '#545ead', '#6165aa', '#435a93', '#30487f', '#2a3771', '#232c6e', '#202873']],
    [315, ['#253579', '#404d9b', '#6260aa', '#6b639c', '#59537c', '#424164', '#363762', '#292e6b', '#21286c']],
    [400, ['#2d3463', '#474b7d', '#635d90', '#6f608b', '#60516e', '#4a4258', '#383250', '#292753', '#21205a']]
  ];
  const strip = createCanvas(640, rows.length).getContext('2d');
  rows.forEach(([, colors], i) => {
    strip.fillStyle = gradient(strip, 0, 0, 640, 0, colors); strip.fillRect(0, i, 640, 1);
  });
  for (let x = 0; x < 640; x++) {
    const colors = strip.getImageData(x, 0, 1, rows.length).data;
    const paint = ctx.createLinearGradient(0, 0, 0, 400);
    rows.forEach(([y], i) => paint.addColorStop(y / 400, `rgb(${colors.slice(i * 4, i * 4 + 3)})`));
    ctx.fillStyle = paint; ctx.fillRect(x, 0, 1, 400);
  }
  studio = ctx.canvas;
  return studio;
}
function inventoryHeader(ctx, owner, page, pages, bulk) {
  ctx.save(); ctx.translate(41, 34);
  box(ctx, 2, -8, 14, 19, 1.6, '#ffffff66');
  ctx.rotate(-0.54); box(ctx, -9, -9.5, 16, 19, 1.7, '#fff');
  ctx.fillStyle = '#135074'; ctx.beginPath(); ctx.moveTo(-1, -5);
  ctx.bezierCurveTo(-9, 0, -4, 4, -1, 2); ctx.bezierCurveTo(2, 4, 7, 0, -1, -5); ctx.fill();
  ctx.fillRect(-2.5, 2, 3, 2.5); ctx.restore();
  text(ctx, bulk ? 'Recruitment Results' : 'User Inventory', 66, 33, 13.8, '#fff', 344, 'left', 'BAName');
  text(ctx, `${owner}’s Blue Archive ${bulk ? 'Recruitment' : 'Inventory'}`, 66, 44.3, 9.3, '#f0feff', 395, 'left', 'BAType', 500);
  text(ctx, `Page ${page} of ${pages}`, 610, 38.5, 10.2, '#fff', 130, 'right', 'BAName');
}

function tile(ctx, card, image, index) {
  const [, bottom, edge, dark] = THEMES[card.stars];
  ctx.save(); ctx.transform(1, 0, -0.034, 1, 32.5 + 117.6 * (index % 5), 66.5 + 161 * Math.floor(index / 5));
  box(ctx, 2, 142, 102.5, 12.2, 1.5, gradient(ctx, 1, 0, 104, 0, ['#07091700', '#060711d7']));
  text(ctx, `# ${card.id}`, 100.5, 151.7, 9.4, '#fff', 77, 'right', 'BACode');
  ctx.shadowBlur = 18; ctx.shadowColor = `${edge}c9`;
  box(ctx, 0, 0, 108.7, 143, 4.6, gradient(ctx, 56, 0, 45, 143, [edge, bottom, edge]));
  ctx.shadowBlur = 0;
  box(ctx, 3.1, 3, 102.5, 136.7, 2.7, gradient(ctx, 72, 0, 41, 142, [dark, bottom])); ctx.clip();
  foil(ctx, 109, 143, card.stars);
  ctx.drawImage(image, 3, 3, 102.7, 137);
  ctx.fillStyle = gradient(ctx, 3, 0, 39, 0, ['#100918f2', '#170c2785', '#18082200']); ctx.fillRect(3, 3, 37, 11);
  ctx.shadowColor = '#ffe854'; ctx.shadowBlur = 7;
  text(ctx, '¥', 7, 11.6, 7.7, '#ffe474', 7, 'left', 'BAName'); ctx.shadowBlur = 0;
  text(ctx, card.worth / 100, 14.6, 11.6, 6.9, '#fff', 23, 'left', 'BAName');
  const end = card.stars * 12.6 + 10;
  ctx.fillStyle = gradient(ctx, 0, 3, 0, end, ['#160e20ff', '#100c19bc', '#190d2500']);
  ctx.fillRect(93.1, 3, 13, end);
  ctx.fillStyle = '#ffda58'; ctx.shadowColor = '#ffb620'; ctx.shadowBlur = 4;
  for (let i = 0; i < card.stars; i++) star(ctx, 99.2, 10.9 + i * 12.6, 4.25);
  ctx.shadowBlur = 0; ctx.fillStyle = '#050409d4'; ctx.fillRect(3, 126.7, 103, 14);
  text(ctx, `${card.familyName} ${givenName(card)}`.trim(), 54.5, 136.5, 8.3, '#fff', 98, 'center', 'BAType', 500);
  if (card.locked) {
    box(ctx, 5, 108, 15, 16, 3, '#121325db'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4;
    box(ctx, 10, 111, 5, 8, 2.5); ctx.stroke(); box(ctx, 8, 115, 9, 6, 1.3, '#fff');
  }
  ctx.restore();
}

function renderInventory({ items, page = 1, pages = 1, owner, bulk }, images) {
  const ctx = surface(640, 400, 3);
  ctx.drawImage(inventoryBackground(), 0, 0);
  inventoryHeader(ctx, owner, page, pages, bulk);
  items.forEach((card, i) => tile(ctx, card, images.get(card.number), i));
  return ctx.canvas;
}

module.exports = { fonts, renderCard, renderInventory };

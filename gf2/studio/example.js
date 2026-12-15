'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { loadImage, createCanvas } = require('canvas');
const design = require('./design');
const roster = require('../dolls.json');
const root = path.resolve(__dirname, '..');
const read = file => loadImage(path.join(root, file));
const save = (file, canvas) => fs.writeFileSync(path.join(root, 'previews', file + '.jpg'),
  canvas.toBuffer('image/jpeg', { quality: .94, chromaSubsampling: false }));
const prices = { 3: 880, 4: 1500, 5: 4500 };
const dolls = new Map(roster.map(d => [d.id, { ...d, worth: prices[d.stars] }]));
const layer = d => read(`cards/${d.id}.png`);
const value = items => items.reduce((sum, d) => sum + d.worth * (d.count || 1), 0);

async function render() {
  fs.mkdirSync(path.join(root, 'previews'), { recursive: true });
  design.fonts(path.join(__dirname, 'fonts'));
  const brand = await read('images/logo/gfl2-exilium-logo.png');
  const portraits = new Map(await Promise.all(roster.map(async d => [d.id, await read(d.portrait)])));
  const collection = [1017, 1039, 1052, 1001, 1034, 1047, 1075, 1008, 1009, 1015, 1022, 1023, 1027, 1033]
    .map((id, i) => ({ ...dolls.get(String(id)), count: [2, 1, 1, 3, 1, 1, 1, 6, 4, 1, 2, 1, 1, 3][i], locked: i === 0 || i === 5 }));
  const page = { owner: 'Nova', total: collection.reduce((n, d) => n + d.count, 0), unique: collection.length,
    size: roster.length, worth: value(collection), pages: 2 };
  const grid = data => design.inventoryImage(data, portraits, brand);
  save('inventory', grid({ ...page, page: 1, items: collection.slice(0, 10) }));
  save('short-page', grid({ ...page, page: 2, items: collection.slice(10), ar: true, owner: 'نور' }));
  const items = [1009, 1023, 1037, 1008, 1034, 1052, 1015, 1022, 1009, 1041].map(id => dolls.get(String(id)));
  save('bulk', grid({ owner: 'Nova', bulk: true, items, cost: 12800, worth: value(items), pity: 4, limit: 60 }));
  const store = { balance: 45780, price: 1280, pity: 36, fourPity: 6, limit: 60, fourLimit: 10, pn: '/gfl' };
  for (const ar of [false, true]) {
    const owner = ar ? 'نور' : 'Nova', suffix = ar ? '-ar' : '';
    const featured = dolls.get(ar ? '1039' : '1017');
    save('store' + suffix, design.storeImage({ ...store, owner, featured, ar }, await layer(featured), brand));
    const d = ar ? { ...collection[6], locked: true } : dolls.get('1001');
    save('pull' + suffix, design.cardImage(d, await layer(d), portraits.get(d.id), brand, owner, ar));
  }
  const sheet = createCanvas(7 * 300, 9 * 400), ctx = sheet.getContext('2d');
  ctx.patternQuality = 'best';
  let n = 0;
  for (const d of dolls.values()) {
    const card = design.cardImage(d, await layer(d), portraits.get(d.id), brand, 'Nova');
    ctx.drawImage(card, n % 7 * 300, Math.floor(n / 7) * 400, 300, 400);
    n++;
  }
  save('roster', sheet);
}
render().catch(error => { console.error(error); process.exitCode = 1; });

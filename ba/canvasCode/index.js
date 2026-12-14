'use strict';

const path = require('node:path');
const { loadImage } = require('canvas');
const design = require('./design');
const students = new Map(require('../students.json').map(s => [s.number, s]));
const editions = require('./editions.json');
design.fonts(path.join(__dirname, 'fonts'));

function cardFor(id) {
  const key = String(id).toUpperCase().replace(/^#/, '');
  if (!Object.hasOwn(editions, key)) throw new RangeError(`Unknown card ${id}`);
  const [stars, worth] = editions[key];
  return { ...students.get(key.slice(0, 3)), id: key, stars, worth };
}

function image(folder, number) {
  const extension = folder === 'thumbs' ? 'jpg' : 'png';
  return loadImage(path.join(__dirname, '..', folder, `${number}.${extension}`));
}

async function pull(id, sensei = 1) {
  const card = cardFor(id);
  const [art, thumb] = await Promise.all([image('cards', card.number), image('thumbs', card.number)]);
  return design.renderCard(card, art, thumb, sensei);
}

async function inventory(ids, { owner = 'Nova', page = 1, pages = 1, locked = [], bulk = false } = {}) {
  if (ids.length > 10) throw new RangeError('A page holds up to ten cards');
  const items = ids.map(cardFor);
  for (const card of items) card.locked = locked.includes(card.id);
  const numbers = [...new Set(items.map(card => card.number))];
  const images = new Map(await Promise.all(numbers.map(async n => [n, await image('portraits', n)])));
  return design.renderInventory({ owner, items, page, pages, bulk }, images);
}

module.exports = { pull, inventory };

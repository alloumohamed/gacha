'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { loadImage, createCanvas } = require('canvas');
const design = require('./design');
const roster = require('../pilots.json');
design.fonts(path.join(__dirname, 'fonts'));
const get = id => {
  const card = roster.find(pilot => pilot.id === String(id));
  if (!card) throw new Error(`Unknown ID ${id}`);
  return { ...card, worth: {3:880,4:1500,5:4500}[card.stars] };
};
const image = (folder, card) => loadImage(path.resolve(__dirname, '..', folder, card.id + '.jpg'));
async function pull(id, owner = 'Nova', ar = false) {
  const card = get(id);
  return design.cardImage(card, await image('cards', card), owner, ar);
}
async function inventory(ids, owner = 'Nova', bulk = false, ar = false) {
  if (ids.length < 1 || ids.length > 10) throw new RangeError('Use 1 to 10 IDs');
  const items = ids.map(get).map((card,i) => bulk ? card : { ...card, count:i%3===1?3:1, locked:i===0 });
  const portraits = new Map(await Promise.all(items.map(async card => [card.id, await image('portraits',card)])));
  const total = items.reduce((n,item)=>n+(item.count||1),0);
  const worth = items.reduce((n,item)=>n+item.worth*(item.count||1),0);
  return design.inventoryImage({items,owner,bulk,total,unique:items.length,size:roster.length,worth,cost:total*1280,pity:4,limit:60,ar},portraits);
}
async function examples() {
  const save=(canvas,name,w)=>{
    const ctx=createCanvas(w,Math.round(canvas.height*w/canvas.width)).getContext('2d');
    ctx.patternQuality='best';ctx.drawImage(canvas,0,0,ctx.canvas.width,ctx.canvas.height);
    fs.writeFileSync(path.resolve(__dirname,'../previews/'+name+'.jpg'),ctx.canvas.toBuffer('image/jpeg',{quality:.94,chromaSubsampling:false}));
  };
  save(await pull(1017),'pull',810);
  save(await inventory([1017,1039,1074,1001,1013,1024,1061,1008,1015,1064]),'inventory',1500);
  save(await inventory([1015,1008,1044,1021,1058,1039,1067,1070,1027,1076],'نور',true,true),'bulk',1500);
  save(await inventory([1017,1040,1058],'نور',false,true),'short-page',1100);
}
if(require.main===module)examples().catch(err=>{console.error(err);process.exitCode=1;});
module.exports = { pull, inventory };

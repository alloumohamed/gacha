'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pull, inventory } = require('./index');

async function main() {
  const output = path.join(__dirname, 'output');
  fs.mkdirSync(output, { recursive: true });
  function save(file, canvas) {
    fs.writeFileSync(path.join(output, `${file}.png`), canvas.toBuffer('image/png'));
  }
  for (const id of ['174', '165', '165U1', '165U2', '165U3']) save(id, await pull(id, id === '174' ? 6845 : 324));
  save('inventory', await inventory(['034U1', '043U1', '126', '126', '126', '174', '174', '174', '034']));
  save('short-page', await inventory(['176', '163', '046', '012', '130']));
  save('bonds', await inventory(['165U3', '165U2', '165U1', '165', '174', '034U4', '043U3', '126U2', '174U1', '005']));
}

main().catch(error => { console.error(error); process.exitCode = 1; });

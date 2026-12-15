'use strict';

// Extract only reference metadata from a saved copy of the directory.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const classes = ['Sentinel', 'Vanguard', 'Support', 'Bulwark'];
const html = fs.readFileSync(process.argv[2], 'utf8');
const directory = [];
for (const [, role, row] of html.matchAll(/<a [^>]*href="\.\/\?role=(\d+)"[^>]*>([\s\S]*?)<\/a>/g)) {
  const [, id] = row.match(/allroles-roles-(\d{4})\.png/);
  const [, column] = row.match(/name-class(\d+)\.png/);
  const [, name] = row.match(/class="allroles-roles-name-name-div">\s*([^<]+?)\s*</);
  directory.push({ id, name, role: Number(role), group: classes[column - 1] });
}
assert.equal(directory.length, 63);
for (const key of ['id', 'role', 'name']) assert.equal(new Set(directory.map(row => row[key])).size, directory.length);
assert.deepEqual(classes.map(group => directory.filter(row => row.group === group).length), [26, 11, 20, 6]);
const json = '[\n' + directory.map(row => '  ' + JSON.stringify(row)).join(',\n') + '\n]\n';
fs.writeFileSync(path.resolve(__dirname, '../directory.json'), json);

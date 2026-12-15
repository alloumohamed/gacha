'use strict';

// Keep the reference index separate from the playable roster. Join by the
// four-digit directory number so a change of page order is harmless.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const callsigns = `
1001 Kestrel 4     1008 Alta 3     1009 Saffron 3   1013 Lyric 4     1015 Neon 3
1017 Vesper 5      1021 Indigo 4   1022 Mio 3       1023 Tilly 3     1024 Cascade 4
1025 Meridian 5    1026 Eira 3     1027 Clover 3    1028 Farah 3     1029 Alba 4
1032 Luxe 5        1033 Nyx 3      1034 Vela 4      1035 April 3     1036 Monday 3
1037 Crux 3        1038 Pax 3      1039 Solene 5    1040 Rivet 4     1041 Inari 3
1042 Wren 3        1043 Tetra 4    1044 Mirai 3     1045 Alto 3      1047 Prism 4
1048 Oriole 4      1049 Nimbus 5   1050 Sel 3       1051 Iona 3      1052 Rook 5
1053 North 3       1054 Jazz 4     1055 Echo 3      1056 Cinder 4    1057 Breeze 3
1058 Rumi 3        1059 Polaris 5  1060 Dune 3      1061 Opal 4      1062 Lark 3
1063 Sable 4       1064 Vega 3     1065 Haven 5     1066 Marin 4     1067 Lotus 3
1068 Finch 3       1069 Coral 3    1070 Tempest 4   1071 Brisa 3     1072 Pepper 3
1073 Iris 4        1074 Vanta 5    1075 Halley 4    1076 Nori 3      1077 Citrine 3
1078 Zephyr 5      1079 Rune 4     1080 Siren 5`;
const classes = ['Sentinel', 'Vanguard', 'Support', 'Bulwark'];
const html = fs.readFileSync(process.argv[2], 'utf8');
const entries = new Map();
const directory = [];
for (const [, role, row] of html.matchAll(/<a [^>]*href="\.\/\?role=(\d+)"[^>]*>([\s\S]*?)<\/a>/g)) {
  const [, id] = row.match(/allroles-roles-(\d+)\.png/);
  const [, column] = row.match(/name-class(\d+)\.png/);
  const [, name] = row.match(/class="allroles-roles-name-name-div">\s*([^<]+?)\s*</);
  assert(!entries.has(id) && classes[column - 1]);
  entries.set(id, { role: Number(role), group: classes[column - 1] });
  directory.push({ id, name, ...entries.get(id) });
}
const pilots = Array.from(callsigns.matchAll(/(\d{4}) (\w+) ([345])/g), ([, id, name, stars]) => {
  assert(entries.has(id), `Missing directory ID ${id}`);
  return { id, name, stars: Number(stars), ...entries.get(id) };
});
assert.equal(entries.size, 63);
assert.equal(pilots.length, entries.size);
for (const k of ['name', 'id', 'role']) assert.equal(new Set(pilots.map(p => p[k])).size, 63);
assert.deepEqual(classes.map(group => pilots.filter(p => p.group === group).length), [26, 11, 20, 6]);
for (const [file, rows] of [['directory', directory], ['pilots', pilots]]) {
  const json = '[\n' + rows.map(p => '  ' + JSON.stringify(p)).join(',\n') + '\n]\n';
  fs.writeFileSync(path.resolve(__dirname, `../${file}.json`), json);
}

"use strict";

const { writeFile } = require("node:fs/promises");
const path = require("node:path");
const createPullCard = require("./pull");
const createInventory = require("./inv");

// Fictional player and collection. Change an ID to use another operator from ../arkn.json.
const player = { name: "Nova", number: 42 };
const items = [
  { id: "E3ZL", count: 3, worth: 120, locked: true },
  { id: "D4LC", count: 1, worth: 110 },
  { id: "7JFA", count: 6, worth: 65 },
  { id: "Q7KJ", count: 4, worth: 55, locked: true },
  { id: "WM8I", count: 2, worth: 50 },
  { id: "LX9J", count: 8, worth: 30 },
  { id: "2GQR", count: 3, worth: 25, locked: true },
  { id: "FU2I", count: 5, worth: 15 },
  { id: "6ADQ", count: 9, worth: 10 },
  { id: "L5IC", count: 1, worth: 5 },
];

async function main() {
  const pull = await createPullCard({ player, ...items[0] });
  const inv = await createInventory({ player, items, totalWorth: 1665, page: 1, totalPages: 1 });
  await writeFile(path.join(__dirname, "pull.png"), pull.toBuffer("image/png"));
  await writeFile(path.join(__dirname, "inv.png"), inv.toBuffer("image/png"));
  console.log("Saved pull.png and inv.png");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

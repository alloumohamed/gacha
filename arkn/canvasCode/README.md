# Arknights Canvas designs

[pull.js](pull.js) draws a 1152 × 1531 operator card. [inv.js](inv.js) draws a 1920-pixel-wide inventory with five columns and up to two rows. Both functions return a [node-canvas](https://github.com/Automattic/node-canvas) canvas.

[card-design.js](card-design.js) draws the warm grid, opposing triangles, contour lines and rarity colors. The [card settings](../card-crops.json) control each operator’s framing, thumbnail and name ribbon. [Preview Durin and Virtuosa](../card-preview.jpg).

## Run the example

Keep `canvasCode` inside `arkn` so the renderers can read the local artwork and crop settings. From the repository root, run these commands with Node.js 20.9+ and npm.

```sh
cd arkn/canvasCode
npm ci
npm start
```

This saves `pull.png` and `inv.png` next to [example.js](example.js). Edit the fictional player and items in that file to try a different collection. The first item supplies the pull card. Choose any ID from the [roster](../arkn.json).

## Use the functions

```js
const createPullCard = require("./pull");
const createInventory = require("./inv");

async function render() {
  const player = { name: "Nova", number: 42 };
  const items = [
    { id: "E3ZL", count: 2, worth: 120, locked: true },
    { id: "6ADQ", count: 3, worth: 10 }
  ];
  const card = await createPullCard({ player, id: "E3ZL", worth: 120 });
  const inventory = await createInventory({ player, items, totalWorth: 270 });
  return [card.toBuffer("image/png"), inventory.toBuffer("image/png")];
}
```

`worth` is the price shown for one copy. `totalWorth`, `page` and `totalPages` are display values supplied by the caller. Pass up to ten items in the order you want them drawn. For a custom avatar, set `player.avatar` to an image buffer or local file path.

The example runs offline after installation. It uses the [repository artwork](../README.md#credits) and the bundled Be Vietnam Pro and Kanit [fonts](fonts/OFL.txt).

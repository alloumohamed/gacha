# Arknights Canvas designs

[pull.js](pull.js) draws a 1152 × 1531 operator card. [inv.js](inv.js) draws a 1920 × 1341 inventory with five columns and two rows. Both functions return a [node-canvas](https://github.com/Automattic/node-canvas) canvas.

[inventory-style.js](inventory-style.js) draws the header, grid, portraits, faction emblems, six star positions and designation plates. The first operator’s rarity sets the current page color. See a [full page](../inventory-preview.jpg) and a [four-operator page](../inventory-page-2.jpg) from the same fictional collection.

[card-design.js](card-design.js) draws the warm grid, opposing triangles, contour lines and rarity colors. The [card settings](../card-crops.json) control each operator’s framing, thumbnail and name ribbon. [Preview Durin and Virtuosa](../card-preview.jpg). Elite 2 forms use their own illustrated scenery instead of the generated faction panel, and carry an Elite 2 label.

## Run the example

Keep `canvasCode` inside `arkn` so the renderers can read the local artwork and crop settings. From the repository root, run these commands with Node.js 20.9+ and npm.

```sh
cd arkn/canvasCode
npm ci
npm start
```

This saves `pull.png` and `inv.png` next to [example.js](example.js). Edit the fictional player and items in that file to try a different collection. The first item supplies the pull card. Choose an ID from the [base roster](../arkn.json) or the [Elite 2 roster](../elite.json). Elite IDs end in `E2`.

## Use the functions

```js
const createPullCard = require("./pull");
const createInventory = require("./inv");

async function render() {
  const player = { name: "Nova", number: 42 };
  const items = [
    { id: "E3ZLE2", count: 2, worth: 300, locked: true },
    { id: "6ADQ", count: 3, worth: 10 }
  ];
  const card = await createPullCard({ player, id: "E3ZLE2", worth: 300 });
  const inventory = await createInventory({ player, items, totalWorth: 630 });
  return [card.toBuffer("image/png"), inventory.toBuffer("image/png")];
}
```

`worth` is the price shown for one copy. Pass up to ten items in display order and supply the whole collection’s `totalWorth` on each page. The header shows `totalPages` first and highlights `page` on the right. Set `locked` to `true` or a positive count to show the lock. For a custom avatar, set `player.avatar` to an image buffer or local file path.

The example runs offline after installation. It uses the [repository artwork](../README.md#credits), [Be Vietnam Pro and Kanit](fonts/OFL.txt) for the pull card, and [Readex Pro](fonts/readex/OFL.txt) for inventory text. The bundled Medium and Bold files are the 500 and 700 weight instances of [Readex Pro](https://github.com/google/fonts/tree/main/ofl/readexpro).

"use strict";

const path = require("node:path");
const { loadImage, registerFont } = require("canvas");
const { cards: frames } = require("../card-crops.json");
const drawing = require("./drawing");
const renderInventory = require("./inventory-style");

const INVENTORY_FONT = "ArknInventory";
registerFont(path.join(__dirname, "fonts/readex/ReadexPro-Medium.ttf"), { family: INVENTORY_FONT, weight: "500" });
registerFont(path.join(__dirname, "fonts/readex/ReadexPro-Bold.ttf"), { family: INVENTORY_FONT, weight: "700" });

/** Draw a complete 1920 × 1341 page with up to ten entries in the given order. */
async function createInventory({ player, items, totalWorth = 0, page = 1, totalPages = 1 }) {
  if (items.length > 10) throw new RangeError("An inventory page holds up to 10 items.");
  const { operatorById, loadAsset, playerTag } = drawing;
  const [logo, avatar, cards] = await Promise.all([
    loadAsset("ui/release-logo.png"),
    player.avatar ? loadImage(player.avatar) : loadAsset("ui/default-avatar.png"),
    Promise.all(items.map(async ({ id, count = 1, locked = false, worth = 0 }) => {
      const ch = operatorById(id), frame = frames[ch.id];
      const placement = frame?.inventoryPlacement;
      const [portrait, faction] = await Promise.all([
        loadAsset(placement ? frame.file : ch.portrait), loadAsset(ch.factionIcon),
      ]);
      return { ch, portrait, placement, faction, count, locked, worth };
    })),
  ]);
  return renderInventory({
    logo, avatar, cards, name: player.name, tag: playerTag(player.number), totalWorth, page, totalPages,
  }, { INVENTORY_FONT, traceCardStar: drawing.traceCardStar, fitCanvasText: drawing.fitCanvasText });
}

module.exports = createInventory;

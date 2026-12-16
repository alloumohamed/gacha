"use strict";

const { cards } = require("../card-crops.json");
const drawing = require("./drawing");
const renderCard = require("./card-design");

/** Render a single 1152 × 1531 pull card using the local artwork. */
async function createPullCard({ id, player, worth = 0 }) {
  const character = drawing.operatorById(id);
  const frame = character.elite === 2
    ? { file: character.card, nativeBackground: true, portraitThumbnail: [0, 0, 400] }
    : cards[character.id];
  const [art, faction, logo, footer, portrait] = await Promise.all([
    drawing.loadAsset(frame.file),
    drawing.loadAsset(character.factionIcon),
    drawing.loadWhiteLogo(),
    drawing.loadAsset("ui/design-footer.png"),
    frame.portraitThumbnail ? drawing.loadAsset(character.portrait).catch(() => null) : null,
  ]);

  return renderCard({
    character, frame, art, faction, logo, footer, portrait,
    yen: `¥${Number(worth).toFixed(2)}`,
    author: `${player.name} ${drawing.playerTag(player.number)}`,
  }, drawing);
}

module.exports = createPullCard;

"use strict";

const path = require("node:path");
const { createCanvas, loadImage, registerFont } = require("canvas");
const bases = require("../arkn.json");
const elite = require("../elite.json");
const byId = new Map(bases.map(operator => [operator.id, operator]));
const roster = [...bases, ...elite.map(variant => ({ ...byId.get(variant.baseId), ...variant }))];

const DESIGN_FONT = "ArknDesign";
const CARD_NAME_FONT = "ArknOperatorName";
const fonts = path.join(__dirname, "fonts");
registerFont(path.join(fonts, "BeVietnamPro-Regular.ttf"), { family: DESIGN_FONT, weight: "400" });
registerFont(path.join(fonts, "BeVietnamPro-Bold.ttf"), { family: DESIGN_FONT, weight: "700" });
registerFont(path.join(fonts, "Kanit-SemiBoldItalic.ttf"), {
  family: CARD_NAME_FONT,
  weight: "600",
  style: "italic",
});

function operatorById(id) {
  const key = String(id).toUpperCase();
  const operator = roster.find((entry) => entry.id === key);
  if (!operator) throw new RangeError(`Unknown operator ID ${key}. Check arkn.json and elite.json.`);
  return operator;
}

function loadAsset(file) {
  return loadImage(path.join(__dirname, "..", file));
}

async function loadWhiteLogo() {
  const logo = await loadAsset("ui/release-logo.png");
  const mask = createCanvas(logo.width, logo.height);
  const ctx = mask.getContext("2d");
  ctx.drawImage(logo, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, logo.width, logo.height);
  return mask;
}

function playerTag(number) {
  return `#${String(number).padStart(5, "0")}`;
}

function traceCardStar(ctx, x, y, radius) {
  ctx.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + (point * Math.PI) / 5;
    const length = radius * (point % 2 === 0 ? 1 : 0.43);
    const px = x + Math.cos(angle) * length;
    const py = y + Math.sin(angle) * length;
    if (point === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function fitCanvasText(ctx, value, maxWidth, startSize, minSize, weight, family = "Arial") {
  const text = String(value ?? "");
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    ctx.font = `${weight} ${--size}px ${family}`;
  }
  if (ctx.measureText(text).width <= maxWidth) return { text, size };
  const characters = Array.from(text);
  let low = 0,
    high = characters.length;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (ctx.measureText(characters.slice(0, middle).join("") + "…").width <= maxWidth) low = middle;
    else high = middle - 1;
  }
  return { text: characters.slice(0, low).join("") + "…", size };
}

module.exports = {
  DESIGN_FONT,
  CARD_NAME_FONT,
  operatorById,
  loadAsset,
  loadWhiteLogo,
  playerTag,
  traceCardStar,
  fitCanvasText,
};

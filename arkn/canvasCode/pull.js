"use strict";

const Canvas = require("canvas");
const { cards } = require("../card-crops.json");
const {
  DESIGN_FONT,
  CARD_NAME_FONT,
  operatorById,
  loadAsset,
  loadWhiteLogo,
  playerTag,
  traceCardStar,
  fitCanvasText,
} = require("./drawing");

const COLORS = {
  1: { primary: "#96FFF3", secondary: "#D0FFF9", dark: "#0A2825" },
  2: { primary: "#ABABAB", secondary: "#E0E0E0", dark: "#1A1A1A" },
  3: { primary: "#4CA6CB", secondary: "#A8D8EA", dark: "#082233" },
  4: { primary: "#9D792F", secondary: "#E2C97E", dark: "#231508" },
  5: { primary: "#E54B50", secondary: "#F17E83", dark: "#250808" },
  6: { primary: "#8847BD", secondary: "#BF91E0", dark: "#15052A" },
};

function hexToRgba(hex, alpha) {
  const rgb = parseInt(hex.slice(1), 16);
  return `rgba(${rgb >> 16},${(rgb >> 8) & 255},${rgb & 255},${alpha})`;
}

/** Render a single 1152 × 1531 pull card. */
async function createPullCard({ id, player, worth = 0 }) {
  const character = operatorById(id);
  const frame = cards[character.id];
  const starsCount = parseInt(character.rarity, 10);
  const colors = COLORS[starsCount];
  const [bg, faction, logo, footer] = await Promise.all([
    loadAsset(frame.file),
    loadAsset(character.factionIcon),
    loadWhiteLogo(),
    loadAsset("ui/design-footer.png"),
  ]);

  // Layout coordinates follow the 720 × 956 single-card references.
  const CH = 956,
    CW = 720,
    artHeight = 884;

  function heavyBlur(source) {
    const w = source.width,
      h = source.height;
    const small = Canvas.createCanvas(Math.max(4, Math.round(w / 32)), Math.max(4, Math.round(h / 32)));
    const sc = small.getContext("2d");
    sc.imageSmoothingEnabled = true;
    sc.imageSmoothingQuality = "high";
    sc.drawImage(source, 0, 0, small.width, small.height);
    const blurred = Canvas.createCanvas(w, h);
    const bc = blurred.getContext("2d");
    bc.imageSmoothingEnabled = true;
    bc.imageSmoothingQuality = "high";
    bc.drawImage(small, 0, 0, w, h);
    return blurred;
  }

  const card = Canvas.createCanvas(1152, 1531);
  const ctx = card.getContext("2d");
  ctx.scale(card.width / CW, card.height / CH);
  ctx.antialias = "subpixel";
  ctx.patternQuality = "best";
  ctx.quality = "best";
  ctx.textDrawingMode = "glyph";

  ctx.fillStyle = "#32303A";
  ctx.fillRect(0, 0, CW, CH);

  const temp = Canvas.createCanvas(CW, artHeight);
  const tctx = temp.getContext("2d");
  const backgroundScale = 1.92 * Math.max(CW / bg.width, artHeight / bg.height);
  tctx.drawImage(
    bg,
    (CW - bg.width * backgroundScale) / 2,
    (artHeight - bg.height * backgroundScale) * 0.35,
    bg.width * backgroundScale,
    bg.height * backgroundScale
  );
  const blurred = heavyBlur(temp);
  ctx.drawImage(blurred, -20, -20, CW + 40, artHeight + 40);
  const shade = ctx.createLinearGradient(0, 0, 0, artHeight);
  shade.addColorStop(0, "rgba(225,230,252,0.10)");
  shade.addColorStop(0.5, "rgba(18,15,26,0.12)");
  shade.addColorStop(1, "rgba(8,13,24,0.60)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, CW, artHeight);

  const cellSize = 55;
  const gridCols = Math.ceil(CW / cellSize);
  const gridRows = Math.ceil(CH / cellSize);
  ctx.strokeStyle = "rgba(205,210,228,0.12)";
  ctx.lineWidth = 1;
  for (let row = 0; row < gridRows; row++) {
    for (let col = 0; col < gridCols; col++) {
      const gx = col * cellSize,
        gy = row * cellSize;
      ctx.strokeRect(gx + 0.5, gy + 0.5, cellSize, cellSize);
      ctx.beginPath();
      ctx.moveTo(gx + 0.5, gy + 0.5);
      ctx.lineTo(gx + cellSize + 0.5, gy + cellSize + 0.5);
      ctx.stroke();
    }
  }

  const rectXF = 400,
    rectYF = 0,
    rectWF = 236,
    rectHF = artHeight;
  const gradientF = ctx.createLinearGradient(0, 0, 0, CH);
  gradientF.addColorStop(0, "rgba(0,0,0,0.77)");
  gradientF.addColorStop(0.3, "rgba(0,0,0,0.40)");
  gradientF.addColorStop(0.6, "rgba(0,0,0,0.20)");
  gradientF.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradientF;
  ctx.fillRect(rectXF, rectYF, rectWF, rectHF);

  const scaleF = Math.max(rectWF / faction.width, (rectHF * 0.48) / faction.height);
  const drawWF = faction.width * scaleF,
    drawHF = faction.height * scaleF;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rectXF, rectYF, rectWF, rectHF);
  ctx.clip();
  ctx.globalAlpha = 0.8;
  ctx.drawImage(faction, rectXF + (rectWF - drawWF) / 2, 25, drawWF, drawHF);
  ctx.restore();

  const textS = "YUKI CONTRIBUTORS ";
  const textB = "ARKNIGHTS ";
  const stripX = 665;
  ctx.save();
  ctx.translate(stripX, 0);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(24,28,34,0.52)";
  ctx.font = "100 22px Arial";
  const textSW = ctx.measureText(textS).width;
  ctx.font = "700 22px Arial";
  const textBW = ctx.measureText(textB).width;
  const stripGap = textSW + textBW + 14;
  let sx = 0;
  while (sx < CH + textSW + textBW) {
    ctx.font = "100 22px Arial";
    ctx.fillText(textS, sx, 0);
    ctx.font = "700 22px Arial";
    ctx.fillText(textB, sx + textSW, 0);
    sx += stripGap;
  }
  ctx.restore();

  const logoX = 28,
    logoY = 30,
    logoWidth = 338;
  const logoHeight = (logoWidth * logo.height) / logo.width;
  ctx.drawImage(bg, 0, 0, CW, artHeight);
  // Invert the lettering so it stays visible on both dark and light artwork.
  ctx.save();
  ctx.globalCompositeOperation = "difference";
  ctx.drawImage(logo, logoX, logoY, logoWidth, logoHeight);
  ctx.restore();

  // The crop file positions the name and stars clear of each operator's face.
  const bannerWidth = 360;
  const ribbonRight = frame.ribbonRight;
  ctx.save();
  ctx.translate(ribbonRight ? CW - bannerWidth : 0, frame.ribbonOffset || 0);
  ctx.save();
  if (ribbonRight) {
    ctx.translate(bannerWidth, 0);
    ctx.scale(-1, 1);
  }
  ctx.beginPath();
  ctx.moveTo(0, 315);
  ctx.lineTo(bannerWidth, 329);
  ctx.lineTo(bannerWidth, 414);
  ctx.lineTo(0, 456);
  ctx.closePath();
  ctx.clip();
  const ribbon = ctx.createLinearGradient(0, 0, bannerWidth, 0);
  ribbon.addColorStop(0, "rgba(0,0,0,0.93)");
  ribbon.addColorStop(0.45, "rgba(0,0,0,0.82)");
  ribbon.addColorStop(0.75, "rgba(0,0,0,0.35)");
  ribbon.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = ribbon;
  ctx.fillRect(0, 315, bannerWidth, 141);
  ctx.save();
  ctx.translate(50, 393);
  ctx.rotate(-0.12);
  ctx.fillStyle = "rgba(218,224,229,0.16)";
  traceCardStar(ctx, 0, 0, 74);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  // Keep lettering opaque and readable over the ribbon's transparent end.
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  const fittedName = fitCanvasText(
    ctx,
    character.name,
    bannerWidth - 54,
    42,
    20,
    "italic 600",
    CARD_NAME_FONT
  );
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = ribbonRight ? "right" : "left";
  ctx.font = `italic 600 ${fittedName.size}px ${CARD_NAME_FONT}`;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(fittedName.text, ribbonRight ? bannerWidth - 30 : 30, 378);
  ctx.lineWidth = 0.65;
  ctx.lineJoin = "miter";
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  for (let index = 0; index < starsCount; index++) {
    const x = ribbonRight ? bannerWidth - 48 - index * 38 : 48 + index * 38;
    const y = 409 - index * 3.6,
      radius = 17 - index;
    const shine = ctx.createLinearGradient(x, y - radius, x, y + radius);
    shine.addColorStop(0, "#FFFFFF");
    shine.addColorStop(0.55, "#F7FAFF");
    shine.addColorStop(1, "#C6D0DF");
    ctx.fillStyle = shine;
    traceCardStar(ctx, x, y, radius);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  function drawIdSquare(ctx, { x, y, size }) {
    const centerX = x + size / 2;
    const panelHeight = artHeight - y;
    const glow = ctx.createLinearGradient(0, y, 0, y + panelHeight);
    glow.addColorStop(0, "rgba(6,9,14,0.52)");
    glow.addColorStop(0.86, hexToRgba(colors.dark, 0.87));
    glow.addColorStop(1, hexToRgba(colors.primary, 0.88));
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, size, panelHeight);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(0,0,0,0.60)";
    ctx.fillRect(x + 26, y + 3, size - 52, 24);
    ctx.font = "500 11px Arial";
    ctx.fillStyle = colors.secondary;
    ctx.fillText("C O N T R A C T  S I G N E D", centerX, y + 15, size - 60);
    ctx.fillStyle = "rgba(255,255,255,0.90)";
    ctx.font = "700 20px Arial";
    ctx.fillText("ASSIGNED", centerX, y + 61);
    const identifier = fitCanvasText(ctx, character.id, size - 24, 49, 28, 700, DESIGN_FONT);
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${identifier.size}px ${DESIGN_FONT}`;
    ctx.fillText(identifier.text, centerX, y + 94);
    ctx.fillStyle = "rgba(255,255,255,0.90)";
    ctx.font = "500 21px Arial";
    ctx.fillText("IDENTIFIER", centerX, y + 127);
  }

  drawIdSquare(ctx, { x: 56, y: 718, size: 197 });

  function drawInfoSideCard(ctx, { x, y, w, h, icon, yen, author }) {
    const gradient = ctx.createLinearGradient(x, 0, x + w, 0);
    gradient.addColorStop(0, "rgba(0,0,0,0.97)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);
    const pad = 7,
      iconSize = h - pad * 2;
    const iconX = x + pad,
      iconY = y + pad;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.strokeRect(iconX - 2, iconY - 2, iconSize + 4, iconSize + 4);
    const [left, top, size] = frame.thumbnail;
    const sx = icon.width / CW,
      sy = icon.height / artHeight;
    ctx.drawImage(icon, left * sx, top * sy, size * sx, size * sy, iconX, iconY, iconSize, iconSize);

    const textX = iconX + iconSize + 15;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "700 13px Arial";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("YEN WORTH", textX, y + 29);
    ctx.font = "400 14px Arial";
    ctx.fillText(yen, textX, y + 49);
    ctx.font = "700 13px Arial";
    ctx.fillText("AUTHORIZED BY", textX, y + 71);
    const owner = fitCanvasText(ctx, author, x + w - textX - 22, 14, 10, 400);
    ctx.font = `400 ${owner.size}px Arial`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(owner.text, textX, y + 91);
  }

  drawInfoSideCard(ctx, {
    x: 253,
    y: 765,
    w: 467,
    h: 119,
    icon: bg,
    yen: `¥${Number(worth).toFixed(2)}`,
    author: `${player.name} ${playerTag(player.number)}`,
  });

  ctx.drawImage(footer, 0, artHeight, CW, CH - artHeight);
  return card;
}

module.exports = createPullCard;

"use strict";

const Canvas = require("canvas");
const {
  DESIGN_FONT,
  operatorById,
  loadAsset,
  loadWhiteLogo,
  playerTag,
  traceCardStar,
  fitCanvasText,
} = require("./drawing");

const COLS = 5;
const ROWS = 2;
const THEMES = {
  6: { accent: "#BF91E0", highlight: "#EAD8FF", background: "#20152F" },
  5: { accent: "#F17E83", highlight: "#FFD3CD", background: "#2C1720" },
  4: { accent: "#E2C97E", highlight: "#FFF0BC", background: "#282418" },
  3: { accent: "#A8D8EA", highlight: "#E1F6FF", background: "#142631" },
  2: { accent: "#E0E0E0", highlight: "#FFFFFF", background: "#202630" },
  1: { accent: "#96FFF3", highlight: "#D7FFF9", background: "#142A2B" },
};

// The inventory PNGs already contain the hand-framed portraits. Preserve the
// top edge for operators and center the player's avatar when requested.
function drawPortrait(context, image, x, y, width, height, alignY = 0) {
  const scale = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / scale,
    sourceHeight = height / scale;
  context.drawImage(
    image,
    (image.width - sourceWidth) / 2,
    (image.height - sourceHeight) * alignY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height
  );
}

// Operator inventory: dark header (logo, owner, total worth, page) over a light studio backdrop,
// 5 × 2 cards with framed portraits, a star rail on the right and a designation plate at the bottom.
const INV_BRAND = "YUKI V~@ALLOU";

function invRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Small caps with letter spacing. Returns the width. */
function invSpaced(ctx, text, x, y, size, color, spacing = 1.6, weight = 700, align = "left") {
  ctx.save();
  ctx.font = `${weight} ${size}px ${DESIGN_FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const letters = Array.from(String(text)),
    widths = letters.map((letter) => ctx.measureText(letter).width);
  const width = widths.reduce((sum, w) => sum + w, 0) + spacing * Math.max(0, letters.length - 1);
  let cursor = align === "right" ? x - width : align === "center" ? x - width / 2 : x;
  letters.forEach((letter, i) => {
    ctx.fillText(letter, cursor, y);
    cursor += widths[i] + spacing;
  });
  ctx.restore();
  return width;
}

function invLock(ctx, cx, cy, size, color) {
  const w = size * 0.74,
    h = size * 0.52,
    x = cx - w / 2,
    y = cy - h / 2 + size * 0.14;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, size * 0.12);
  ctx.lineJoin = "round";
  invRoundRect(ctx, x, y, w, h, size * 0.08);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, y, w * 0.3, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, y + h * 0.35);
  ctx.lineTo(cx, y + h * 0.65);
  ctx.stroke();
  ctx.restore();
}

/** Render one inventory page with up to ten entries in the given order. */
async function createInventory({ player, items, totalWorth = 0, page = 1, totalPages = 1 }) {
  if (items.length > COLS * ROWS) throw new RangeError("An inventory page holds up to 10 items.");
  const SCALE = 2;
  const rows = Math.max(1, Math.ceil(items.length / COLS));
  const W = 960,
    headerH = 66,
    margin = 19,
    gap = 13;
  const cardW = (W - margin * 2 - gap * (COLS - 1)) / COLS,
    cardH = 282;
  const H = headerH + margin + rows * cardH + (rows - 1) * gap + margin;
  const INV = Canvas.createCanvas(W * SCALE, Math.round(H * SCALE));
  const ctx = INV.getContext("2d");
  ctx.scale(SCALE, SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.textDrawingMode = "glyph";

  const [logo, pfp, cards] = await Promise.all([
    loadWhiteLogo(),
    player.avatar ? Canvas.loadImage(player.avatar) : loadAsset("ui/default-avatar.png"),
    Promise.all(
      items.map(async ({ id, count = 1, locked = false, worth = 0 }) => {
        const ch = operatorById(id);
        const [portrait, faction] = await Promise.all([loadAsset(ch.portrait), loadAsset(ch.factionIcon)]);
        return { ch, portrait, faction, count, locked, worth };
      })
    ),
  ]);
  const lead = THEMES[parseInt(cards[0]?.ch.rarity, 10) || 6].accent;

  // ---- backdrop: soft studio grey ----
  const studio = ctx.createRadialGradient(W * 0.32, headerH + 40, 40, W * 0.55, H * 0.7, W * 0.9);
  studio.addColorStop(0, "#e9eaed");
  studio.addColorStop(0.55, "#c5c7cc");
  studio.addColorStop(1, "#8f9298");
  ctx.fillStyle = studio;
  ctx.fillRect(0, headerH, W, H - headerH);

  // ---- header ----
  const bar = ctx.createLinearGradient(0, 0, W, 0);
  bar.addColorStop(0, "#0a111b");
  bar.addColorStop(1, "#141c28");
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fillRect(0, headerH - 1, W, 1);
  const lw = 150,
    lh = (lw * logo.height) / logo.width;
  ctx.drawImage(logo, 24, (headerH - lh) / 2, lw, lh);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(198, 16, 1, headerH - 32);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 21px ${DESIGN_FONT}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Operator Inventory", 220, 32);
  ctx.fillStyle = lead;
  ctx.fillRect(220, 41, 26, 2);
  invSpaced(ctx, INV_BRAND, 252, 46, 9, "rgba(255,255,255,0.55)", 1.5);

  // owner
  const ownerX = 452,
    pfpSize = 34,
    pfpY = (headerH - pfpSize) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ownerX + pfpSize / 2, pfpY + pfpSize / 2, pfpSize / 2, 0, Math.PI * 2);
  ctx.clip();
  drawPortrait(ctx, pfp, ownerX, pfpY, pfpSize, pfpSize, 0.5);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(ownerX + pfpSize / 2, pfpY + pfpSize / 2, pfpSize / 2, 0, Math.PI * 2);
  ctx.stroke();
  const tag = playerTag(player.number);
  const nameX = ownerX + pfpSize + 11;
  ctx.font = `400 11px ${DESIGN_FONT}`;
  const tagW = ctx.measureText(tag).width;
  const owner = fitCanvasText(ctx, player.name, 700 - nameX - tagW - 10, 16, 12, 700, DESIGN_FONT);
  ctx.font = `700 ${owner.size}px ${DESIGN_FONT}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(owner.text, nameX, 33);
  const ownerW = ctx.measureText(owner.text).width;
  ctx.font = `400 11px ${DESIGN_FONT}`;
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText(tag, nameX + ownerW + 7, 33);
  invSpaced(ctx, "AUTHORIZED PERSONNEL", nameX, 48, 7.5, "rgba(255,255,255,0.45)", 1.2);

  // worth and page
  const right = W - 24;
  const pageCur = String(page).padStart(2, "0"),
    pageAll = String(totalPages).padStart(2, "0");
  ctx.textAlign = "right";
  ctx.font = `700 24px ${DESIGN_FONT}`;
  ctx.fillStyle = lead;
  ctx.fillText(pageAll, right, 36);
  const allW = ctx.measureText(pageAll).width;
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillText("/", right - allW - 2, 36);
  const slashW = ctx.measureText("/").width;
  ctx.fillText(pageCur, right - allW - slashW - 4, 36);
  const pageW = allW + slashW + 4 + ctx.measureText(pageCur).width;
  invSpaced(ctx, "PAGE", right, 52, 8, "rgba(255,255,255,0.45)", 1.6, 700, "right");
  const divX = right - Math.max(pageW, 40) - 18;
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(divX, 16, 1, headerH - 32);
  const worthText = Number(totalWorth).toLocaleString("en-US", { maximumFractionDigits: 2 });
  ctx.textAlign = "right";
  ctx.font = `700 25px ${DESIGN_FONT}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(worthText, divX - 18, 36);
  const worthW = ctx.measureText(worthText).width;
  ctx.font = `700 11px ${DESIGN_FONT}`;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText("¥", divX - 22 - worthW, 24);
  invSpaced(ctx, "TOTAL WORTH", divX - 18, 52, 8, "rgba(255,255,255,0.45)", 1.6, 700, "right");
  ctx.textAlign = "left";

  // ---- cards ----
  const railW = 23,
    infoH = 74;
  cards.forEach(({ ch, portrait, faction, count: copies, locked, worth: value }, i) => {
    const stars = parseInt(ch.rarity, 10);
    const theme = THEMES[stars];
    const x = margin + (i % COLS) * (cardW + gap),
      y = headerH + margin + Math.floor(i / COLS) * (cardH + gap);
    const ix = x + 2,
      iy = y + 2,
      iw = cardW - 4,
      ih = cardH - 4;

    // frame and drop shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#0c0e12";
    ctx.fillRect(x, y, cardW, cardH);
    ctx.restore();

    // artwork over a blurred copy of itself
    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, iw, ih);
    ctx.clip();
    const base = ctx.createLinearGradient(ix, iy, ix, iy + ih);
    base.addColorStop(0, theme.background);
    base.addColorStop(1, "#0b0d12");
    ctx.fillStyle = base;
    ctx.fillRect(ix, iy, iw, ih);
    const blur = Canvas.createCanvas(10, 14),
      bc = blur.getContext("2d");
    drawPortrait(bc, portrait, 0, 0, 10, 14);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(blur, ix - 10, iy - 10, iw + 20, ih + 20);
    ctx.globalAlpha = 1;
    drawPortrait(ctx, portrait, ix, iy, iw, ih - infoH + 8);
    // soft light from the top
    const sheen = ctx.createLinearGradient(ix, iy, ix, iy + ih * 0.5);
    sheen.addColorStop(0, "rgba(255,255,255,0.06)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(ix, iy, iw, ih * 0.5);

    // star rail
    const railX = ix + iw - railW,
      railH = ih - infoH;
    const rail = ctx.createLinearGradient(railX, 0, railX + railW, 0);
    rail.addColorStop(0, "rgba(14,17,23,0.5)");
    rail.addColorStop(1, "rgba(14,17,23,0.72)");
    ctx.fillStyle = rail;
    ctx.fillRect(railX, iy, railW, railH);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(railX, iy, 0.8, railH);
    for (let s = 0; s < stars; s++) {
      const sy = iy + 13 + s * 17;
      ctx.save();
      ctx.shadowColor = stars >= 5 ? theme.highlight : "rgba(255,255,255,0.5)";
      ctx.shadowBlur = stars >= 5 ? 6 : 3;
      traceCardStar(ctx, railX + railW / 2, sy, 6.3);
      ctx.fillStyle = stars >= 6 ? "#fffaf0" : "#ffffff";
      ctx.fill();
      ctx.restore();
    }

    // count and lock badges
    const bx = ix + 5,
      by = iy + 5,
      bh = 17;
    ctx.font = `700 11px ${DESIGN_FONT}`;
    const count = Number(copies).toLocaleString("en-US");
    const countW = ctx.measureText(count).width;
    ctx.font = `400 8px ${DESIGN_FONT}`;
    const xW = ctx.measureText("×").width;
    const bw = countW + xW + 13;
    ctx.fillStyle = "rgba(10,12,16,0.85)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 0.6;
    ctx.strokeRect(bx + 0.3, by + 0.3, bw - 0.6, bh - 0.6);
    ctx.font = `700 11px ${DESIGN_FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.fillText(count, bx + 5, by + 12.5);
    ctx.font = `400 8px ${DESIGN_FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillText("×", bx + 7 + countW, by + 12);
    if (locked) {
      const lx = bx + bw + 3;
      ctx.fillStyle = "rgba(10,12,16,0.85)";
      ctx.fillRect(lx, by, bh, bh);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.strokeRect(lx + 0.3, by + 0.3, bh - 0.6, bh - 0.6);
      invLock(ctx, lx + bh / 2, by + bh / 2, 11, "#ff5a5f");
    }

    // designation plate
    const py = iy + ih - infoH;
    const plate = ctx.createLinearGradient(0, py - 26, 0, iy + ih);
    plate.addColorStop(0, "rgba(9,11,15,0)");
    plate.addColorStop(0.3, "rgba(9,11,15,0.86)");
    plate.addColorStop(1, "rgba(9,11,15,0.97)");
    ctx.fillStyle = plate;
    ctx.fillRect(ix, py - 26, iw, infoH + 26);
    const fw = iw * 0.62,
      fh = (fw * faction.height) / faction.width;
    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.drawImage(faction, ix + iw - fw * 0.78, py - 6, fw, fh);
    ctx.restore();
    invSpaced(ctx, "DESIGNATION", ix + 9, py + 10, 6.5, `${theme.accent}cc`, 1.3);
    ctx.font = `700 23px ${DESIGN_FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.fillText(ch.id, ix + 8, py + 35);
    const line = ctx.createLinearGradient(ix + 9, 0, ix + iw * 0.75, 0);
    line.addColorStop(0, theme.accent);
    line.addColorStop(1, `${theme.accent}00`);
    ctx.fillStyle = line;
    ctx.fillRect(ix + 9, py + 42, iw * 0.66, 1.6);
    ctx.font = `400 8px ${DESIGN_FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillText("¥", ix + 9, py + 61);
    ctx.font = `700 11px ${DESIGN_FONT}`;
    ctx.fillStyle = "#ffffff";
    const worth = String(value);
    ctx.fillText(worth, ix + 17, py + 61);
    const worthWidth = ctx.measureText(worth).width;
    const name = fitCanvasText(ctx, ch.name || "Unknown", iw - 34 - worthWidth, 12.5, 9, 600, DESIGN_FONT);
    ctx.font = `600 ${name.size}px ${DESIGN_FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText(name.text, ix + iw - 8, py + 61);
    ctx.textAlign = "left";
    // rarity hairline at the very top of the card
    ctx.fillStyle = `${theme.accent}${stars >= 5 ? "ff" : "99"}`;
    ctx.fillRect(ix, iy, iw - railW, stars >= 5 ? 2 : 1.2);
    ctx.restore();
  });

  return INV;
}

module.exports = createInventory;

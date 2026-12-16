const labelID = en => en;
"use strict";

const { createCanvas } = require("canvas");

// All artwork, ribbon offsets and crops use the same logical coordinate system.
const CW = 720, CH = 956, ART_HEIGHT = 884;
const PANEL_X = 400, PANEL_WIDTH = 236, MAP_HEIGHT = 540;

// Each pair gives the strength of the left and right triangles on a vertical edge.
// Staggered columns make diamonds and hourglasses with a narrow gap between faces.
const FACETS = [
  "21 00 00 33 31 00 14 41",
  "21 00 11 01 10 01 01 11",
  "11 44 02 32 23 41 01 00",
  "11 40 00 00 14 00 01 12",
  "20 22 42 10 00 01 00 01",
  "01 24 11 00 00 23 31 00",
  "01 00 00 10 01 11 00 01",
  "44 00 00 14 40 00 01 00",
  "01 00 01 10 14 01 10 01",
  "00 00 13 31 01 21 00 00",
  "14 01 00 01 04 14 41 14",
  "00 11 20 02 00 01 00 11",
  "12 20 11 00 01 10 04 40",
].map(row => row.split(" "));

function drawFacets(ctx, x, y, width, height, opacity, step = 16.54) {
  const pitch = step * 2 / Math.sqrt(3);
  const ink = [0, 0.18, 0.36, 0.64, 1].map(level => `rgba(248,243,232,${level * opacity})`);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, width, height); ctx.clip();
  ctx.translate(x + step * 0.65, y + pitch * 0.58);
  for (let col = -1; col <= Math.ceil(width / step); col++) {
    const cx = col * step;
    for (let row = -1; row <= Math.ceil(height / pitch); row++) {
      const cy = (row + (col & 1) / 2) * pitch;
      const band = FACETS[(row + FACETS.length) % FACETS.length];
      const pair = band[(col + band.length) % band.length];
      for (let side = 0; side < 2; side++) {
        if (pair[side] === "0") continue;
        const direction = side ? 1 : -1;
        const edge = cx + direction * 0.55;
        ctx.beginPath();
        ctx.moveTo(edge, cy - pitch / 2 + 0.95);
        ctx.lineTo(cx + direction * (step - 1.1), cy);
        ctx.lineTo(edge, cy + pitch / 2 - 0.95);
        ctx.closePath();
        ctx.fillStyle = ink[pair[side]];
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

// Contour lines are the integer elevations of a single warped surface. Rasterize
// at 2x once, then reuse the transparent ink over every faction's artwork.
let contours;
function contourMap() {
  if (contours) return contours;
  const map = createCanvas(PANEL_WIDTH * 2, MAP_HEIGHT * 2);
  const ctx = map.getContext("2d");
  const pixels = ctx.createImageData(map.width, map.height);
  const previous = new Float32Array(map.width);
  let grain = 1729;
  for (let j = 0; j < map.height; j++) {
    const y = j / 2;
    const fade = Math.min(1, (MAP_HEIGHT - y) / 95);
    let left = 0;
    for (let i = 0; i < map.width; i++) {
      const x = i / 2;
      const u = x + 18 * Math.sin(y / 30) - 8 * Math.cos((x + y) / 25);
      const v = y + 13 * Math.sin(x / 24) + 7 * Math.cos((x - y) / 20);
      const h = 3.2 * Math.cos((u - 122) / 31) + 2.7 * Math.cos((v - 77) / 41)
        + Math.sin((x + y) / 23) + 0.8 * Math.cos((2 * x - y) / 39);
      // Express the distance to a contour in pixels so steep slopes have finer spacing.
      const slope = Math.hypot(h - left, h - previous[i]);
      const distance = Math.abs(h - Math.round(h)) / Math.max(0.001, slope);
      // A fixed seed keeps the faint grain identical across successive renders.
      grain = (Math.imul(1664525, grain) + 1013904223) >>> 0;
      const ink = i && j ? 34 * Math.max(0, 1 - distance) : 0;
      pixels.data[(j * map.width + i) * 4 + 3] = fade * (ink + 11 * grain / 2 ** 32);
      previous[i] = left = h;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  contours = map;
  return map;
}

function drawBackdrop(ctx, art, faction, backdrop = "#302A35") {
  const width = CW, height = ART_HEIGHT;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, width, height); ctx.clip();
  // Sample the middle of the pose independently of the full-width foreground.
  // Two small resampling passes keep the blur soft without a full-size filter.
  const sample = createCanvas(26, 32);
  const sc = sample.getContext("2d");
  sc.patternQuality = "best";
  sc.fillStyle = backdrop; sc.fillRect(0, 0, sample.width, sample.height);
  sc.drawImage(art, art.width * 0.245, art.height * 0.438, art.width * 0.45, art.height * 0.43,
    0, 0, sample.width, sample.height);
  const soft = createCanvas(72, 88);
  soft.getContext("2d").drawImage(sample, 0, 0, soft.width, soft.height);
  ctx.patternQuality = "bilinear";
  ctx.drawImage(soft, -56, -46, width + 112, height + 92);
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "rgba(248,243,232,0.035)");
  shade.addColorStop(0.31, "rgba(248,243,232,0)");
  shade.addColorStop(0.68, "rgba(2,8,19,0)");
  shade.addColorStop(1, "rgba(2,8,19,0.65)");
  ctx.fillStyle = shade; ctx.fillRect(0, 0, width, height);

  // Stroke shared edges only once. Diagonals pass through the grid intersections.
  const cell = 57;
  ctx.beginPath();
  for (let x = 29; x < width; x += cell) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
  for (let y = 29; y < height; y += cell) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
  ctx.strokeStyle = "rgba(199,194,183,0.22)"; ctx.lineWidth = 0.72; ctx.stroke();
  ctx.beginPath();
  for (let x = -Math.floor(height / cell) * cell; x < width; x += cell) {
    ctx.moveTo(x, 0); ctx.lineTo(x + height, height);
  }
  ctx.strokeStyle = "rgba(199,194,183,0.17)"; ctx.lineWidth = 0.5; ctx.stroke();
  ctx.restore();

  const x = PANEL_X, w = PANEL_WIDTH;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, 0, w, height); ctx.clip();
  const panel = ctx.createLinearGradient(0, 0, 0, height);
  panel.addColorStop(0, "rgba(11,11,11,0.99)");
  panel.addColorStop(0.22, "rgba(26,26,26,0.96)");
  panel.addColorStop(0.42, "rgba(29,29,29,0.85)");
  panel.addColorStop(0.6, "rgba(45,45,45,0.42)");
  panel.addColorStop(1, "rgba(49,49,49,0)");
  ctx.fillStyle = panel; ctx.fillRect(x, 0, w, height);
  drawFacets(ctx, x, 0, w, height, 0.088);
  if (faction) {
    const size = 519;
    ctx.globalAlpha = 0.868;
    ctx.drawImage(faction, x + (w - size) / 2 - 0.5, -0.7, size, size * faction.height / faction.width);
    ctx.globalAlpha = 1;
  }
  ctx.drawImage(contourMap(), x, 0, w, MAP_HEIGHT);
  ctx.restore();
}

function drawRibbon(ctx, width, nameWidth, stars, traceStar) {
  ctx.save();
  ctx.beginPath(); ctx.moveTo(0, 315); ctx.lineTo(width, 332);
  ctx.lineTo(width, 395); ctx.lineTo(0, 456); ctx.closePath(); ctx.clip();
  const ribbon = ctx.createLinearGradient(0, 0, width, 0);
  // Extend the dark section under longer names, even against pale artwork.
  const extension = Math.max(0, Math.min(1, (nameWidth - 180) / 124));
  ribbon.addColorStop(0, "rgba(0,0,0,0.98)");
  ribbon.addColorStop(0.45 + 0.39 * extension, "rgba(0,0,0,0.78)");
  ribbon.addColorStop(0.75 + 0.21 * extension, "rgba(0,0,0,0.33)");
  ribbon.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = ribbon; ctx.fillRect(0, 315, width, 141);
  drawFacets(ctx, 0, 315, width * 0.72, 141, 0.052, 14.5);
  // Swept, translucent points behind the name and first star.
  ctx.beginPath();
  ctx.moveTo(-8, 360); ctx.lineTo(45, 383); ctx.lineTo(132, 334);
  ctx.lineTo(106, 369); ctx.lineTo(64, 392); ctx.lineTo(76, 396);
  ctx.lineTo(88, 420); ctx.lineTo(42, 403); ctx.lineTo(-2, 433);
  ctx.lineTo(13, 403); ctx.lineTo(28, 394); ctx.lineTo(-8, 380); ctx.closePath();
  ctx.fillStyle = "rgba(248,243,232,0.29)"; ctx.fill();
  ctx.restore();

  // The stars recede towards the narrow end of the ribbon.
  ctx.save();
  ctx.shadowColor = "rgba(255,255,255,0.45)"; ctx.shadowBlur = 7;
  ctx.fillStyle = "#FFFFFF";
  let x = 52;
  for (let i = 0; i < stars; i++) {
    const scale = 0.85 ** i;
    ctx.save();
    ctx.translate(x, 401 - (x - 52) * 0.095);
    ctx.transform(1.18, 0, -0.16, 0.94, 0, 0); ctx.rotate(0.45);
    traceStar(ctx, 0, 0, 17 * scale + 1); ctx.fill();
    ctx.restore();
    x += 49 * scale;
  }
  ctx.restore();
}

const COLORS = {
  1: { primary: "#64CFC3", secondary: "#D0FFF9", accent: "#15645D", dark: "#0A2825" },
  2: { primary: "#707070", secondary: "#E0E0E0", accent: "#444444", dark: "#1A1A1A" },
  3: { primary: "#4CA6CB", secondary: "#A8D8EA", accent: "#165471", dark: "#082233" },
  4: { primary: "#B58C36", secondary: "#FFE095", accent: "#694813", dark: "#231508" },
  5: { primary: "#E54B50", secondary: "#FFABA9", accent: "#8A1526", dark: "#250808" },
  6: { primary: "#8847BD", secondary: "#D3A2FF", accent: "#601D97", dark: "#15052A" },
};

function drawIdentifierPanel(ctx, x, y, width, height, stars) {
  const colors = COLORS[stars] || COLORS[1];
  const base = ctx.createLinearGradient(0, y, 0, y + height);
  base.addColorStop(0, `${colors.dark}26`);
  base.addColorStop(0.44, `${colors.accent}a0`);
  base.addColorStop(0.78, colors.accent);
  base.addColorStop(0.84, colors.accent);
  base.addColorStop(1, colors.primary);
  ctx.fillStyle = base; ctx.fillRect(x, y, width, height);
  drawFacets(ctx, x, y, width, height, 0.046);
  const cx = x + width / 2, bottom = y + height;
  ctx.save();
  ctx.translate(cx, bottom); ctx.scale(1, 0.2);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.55);
  glow.addColorStop(0, `${colors.secondary}98`);
  glow.addColorStop(1, `${colors.secondary}00`);
  ctx.fillStyle = glow; ctx.fillRect(-width / 2, -width, width, width);
  ctx.restore();
  return colors.secondary;
}

function drawContributors(ctx) {
  ctx.save();
  ctx.translate(665, 0); ctx.rotate(Math.PI / 2);
  ctx.textAlign = "left"; ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(4,5,9,0.56)";
  const label = labelID("YUKI CONTRIBUTORS ", "KONTRIBUTOR YUKI "), title = "ARKNIGHTS ";
  ctx.font = "100 22px Arial";
  const labelWidth = ctx.measureText(label).width;
  ctx.font = "700 22px Arial";
  const repeat = labelWidth + ctx.measureText(title).width + 14;
  for (let x = 0; x < ART_HEIGHT; x += repeat) {
    ctx.font = "100 22px Arial"; ctx.fillText(label, x, 0);
    ctx.font = "700 22px Arial"; ctx.fillText(title, x + labelWidth, 0);
  }
  ctx.restore();
}

function drawName(ctx, name, frame, stars, { traceCardStar, fitCanvasText, CARD_NAME_FONT }) {
  const width = 360, right = frame?.ribbonRight;
  ctx.save();
  const fitted = fitCanvasText(ctx, name, width - 56, 41, 20, "italic 600", CARD_NAME_FONT);
  ctx.font = `italic 600 ${fitted.size}px ${CARD_NAME_FONT}`;
  ctx.translate(right ? CW - width : 0, frame?.ribbonOffset || 0);
  ctx.save();
  if (right) { ctx.translate(width, 0); ctx.scale(-1, 1); }
  drawRibbon(ctx, width, ctx.measureText(fitted.text).width, stars, traceCardStar);
  ctx.restore();

  // Mirror the ribbon, then typeset the name normally, including long names.
  ctx.shadowColor = "rgba(0,0,0,0.85)"; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
  ctx.textBaseline = "alphabetic"; ctx.textAlign = right ? "right" : "left";
  ctx.fillStyle = "#FFFFFF";
  ctx.translate(right ? width - 30 : 33, 377);
  ctx.transform(1, right ? 0.04 : -0.04, 0.22, 1, 0, 0);
  ctx.fillText(fitted.text, 0, 0);
  ctx.restore();
}

function drawIdentifier(ctx, id, stars, { fitCanvasText, DESIGN_FONT }) {
  const x = 56, y = 718, width = 197, center = x + width / 2;
  ctx.save();
  const ink = drawIdentifierPanel(ctx, x, y, width, ART_HEIGHT - y, stars);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(0,0,0,0.70)"; ctx.fillRect(x + 26, y + 2, width - 52, 24);
  ctx.font = `400 11px ${DESIGN_FONT}`; ctx.fillStyle = ink;
  ctx.fillText(labelID("C O N T R A C T  S I G N E D", "K O N T R A K  D I T A N D A T A N G A N I"), center, y + 14, width - 74);
  ctx.shadowColor = "rgba(0,0,0,0.9)"; ctx.shadowBlur = 6;
  ctx.font = `400 21px ${DESIGN_FONT}`; ctx.fillText(labelID("ASSIGNED", "KODE"), center, y + 60);
  const fitted = fitCanvasText(ctx, String(id).toUpperCase(), width - 24, 49, 28, 700, DESIGN_FONT);
  ctx.font = `700 ${fitted.size}px ${DESIGN_FONT}`; ctx.fillText(fitted.text, center, y + 92);
  ctx.font = `400 22px ${DESIGN_FONT}`; ctx.fillText(labelID("IDENTIFIER", "OPERATOR"), center, y + 125);
  ctx.restore();
}

function drawDetails(ctx, { frame, art, portrait, yen, author }, { fitCanvasText, DESIGN_FONT, drawPortrait }) {
  const x = 253, y = 765, side = 105, iconX = x + 7, iconY = y + 7;
  ctx.save();
  const gradient = ctx.createLinearGradient(x, 0, CW, 0);
  gradient.addColorStop(0, "#000000"); gradient.addColorStop(0.44, "rgba(0,0,0,0.8)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient; ctx.fillRect(x, y, CW - x, ART_HEIGHT - y);
  ctx.fillStyle = "#050505"; ctx.fillRect(iconX, iconY, side, side);
  drawFacets(ctx, iconX, iconY, side, side, 0.085, 11.8);
  ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1;
  ctx.strokeRect(iconX - 2, iconY - 2, side + 4, side + 4);
  if (portrait && frame?.portraitThumbnail) {
    const [left, top, size] = frame.portraitThumbnail;
    ctx.drawImage(portrait, left, top, size, size, iconX, iconY, side, side);
  } else if (frame?.thumbnail) {
    const [left, top, size] = frame.thumbnail;
    const sx = art.width / CW, sy = art.height / ART_HEIGHT;
    ctx.drawImage(art, left * sx, top * sy, size * sx, size * sy, iconX, iconY, side, side);
  } else drawPortrait(ctx, art, iconX, iconY, side, side);

  const textX = iconX + side + 12;
  ctx.shadowColor = "rgba(0,0,0,0.9)"; ctx.shadowBlur = 4;
  ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 14px ${DESIGN_FONT}`; ctx.fillText(labelID("YEN WORTH", "NILAI YEN"), textX, y + 29);
  ctx.font = `400 14px ${DESIGN_FONT}`; ctx.fillText(yen, textX, y + 49);
  ctx.font = `700 14px ${DESIGN_FONT}`; ctx.fillText(labelID("AUTHORIZED BY", "DISAHKAN OLEH"), textX, y + 71);
  const owner = fitCanvasText(ctx, author, CW - textX - 22, 14, 10, 400, DESIGN_FONT);
  ctx.font = `400 ${owner.size}px ${DESIGN_FONT}`; ctx.fillText(owner.text, textX, y + 91);
  ctx.restore();
}

// The caller supplies the images and display strings. All layers are drawn offline.
function renderCard(data, drawing) {
  const { character, frame, art, faction, logo, footer } = data;
  const card = createCanvas(1152, 1531);
  const ctx = card.getContext("2d");
  ctx.scale(card.width / CW, card.height / CH);
  ctx.antialias = "subpixel"; ctx.patternQuality = "best"; ctx.quality = "best";
  ctx.textDrawingMode = "glyph";
  ctx.fillStyle = "#32303A"; ctx.fillRect(0, 0, CW, CH);
  if (!frame?.nativeBackground) {
    drawBackdrop(ctx, art, faction, frame?.backdrop);
    drawContributors(ctx);
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, CW, ART_HEIGHT); ctx.clip();
  if (frame) ctx.drawImage(art, ...(frame.placement || [0, 0, CW, ART_HEIGHT]));
  else drawing.drawPortrait(ctx, art, 0, 0, CW, ART_HEIGHT);
  ctx.restore();

  // Invert the lettering against both light and dark artwork.
  ctx.save();
  ctx.globalCompositeOperation = "difference";
  ctx.drawImage(logo, 28, 30, 338, 338 * logo.height / logo.width);
  ctx.restore();
  const stars = Math.max(0, Math.min(6, parseInt(character.rarity, 10) || 0));
  drawName(ctx, character.operatorName || character.name, frame, stars, drawing);
  if (character.elite === 2) {
    ctx.save();
    ctx.fillStyle = "rgba(8,10,16,0.86)"; ctx.fillRect(CW - 145, 28, 119, 29);
    ctx.font = `700 15px ${drawing.DESIGN_FONT}`; ctx.textAlign = "center";
    ctx.textBaseline = "middle"; ctx.fillStyle = "#FFFFFF";
    ctx.fillText("ELITE 2", CW - 85.5, 42.5);
    ctx.restore();
  }
  drawIdentifier(ctx, character.id, stars, drawing);
  drawDetails(ctx, data, drawing);
  ctx.drawImage(footer, 0, ART_HEIGHT, CW, CH - ART_HEIGHT);
  return card;
}

module.exports = renderCard;

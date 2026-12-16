const labelID = en => en;
"use strict";

const { createCanvas } = require("canvas");

// All measurements are in the 640 × 447 preview. Even a short page has two rows.
const W = 640, H = 447, SCALE = 3;
const TILE_W = 115, TILE_H = 188 + 2 / 3, PLATE_Y = 144 + 1 / 3;
const BORDER = 4 / 3;
const THEMES = {
  6: { accent: "#B679F7", ink: "#F0DEFF", colors: ["#C5A2DD", "#A06AD1", "#8D52BC", "#492270"] },
  5: { accent: "#ED525B", ink: "#FFCFD0", colors: ["#D08A8A", "#C75B60", "#BC454B", "#832E33"] },
  4: { accent: "#DFC05A", ink: "#FFE697", colors: ["#C9B363", "#B99E47", "#AD8F35", "#816428"] },
  3: { accent: "#82D9FB", ink: "#D4F5FF", colors: ["#9CBED4", "#639FBE", "#4789AC", "#285775"] },
  2: { accent: "#DCDDE1", ink: "#F2F2F5", colors: ["#B8BEC2", "#94989F", "#80858D", "#515660"] },
  1: { accent: "#79ECD8", ink: "#C9FFF9", colors: ["#9BCDBE", "#5EAEA0", "#409586", "#226358"] },
};

function starsFor(ch) {
  return Math.min(6, Math.max(1, parseInt(ch?.rarity, 10) || 1));
}

function gradient(ctx, x, y, x2, y2, stops) {
  const fill = ctx.createLinearGradient(x, y, x2, y2);
  for (const [offset, color] of stops) fill.addColorStop(offset, color);
  return fill;
}

function drawStudio(ctx) {
  ctx.save();
  ctx.translate(W / 2, 201);
  ctx.scale(1, 0.785);
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 400);
  light.addColorStop(0, "#E7E7E7"); light.addColorStop(0.2, "#DEDEDE");
  light.addColorStop(0.32, "#D5D5D5"); light.addColorStop(0.48, "#C0C1C3");
  light.addColorStop(0.6, "#ADAEB1"); light.addColorStop(0.8, "#88898E");
  light.addColorStop(1, "#63646A");
  ctx.fillStyle = light; ctx.fillRect(-W / 2, -270, W, 600);
  ctx.restore();

  const step = 27;
  ctx.beginPath();
  for (let x = step / 2; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = step / 2; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.strokeStyle = "rgba(24,27,39,0.045)"; ctx.lineWidth = 0.32; ctx.stroke();
  ctx.beginPath();
  for (let x = -Math.floor(H / step) * step; x < W; x += step) {
    ctx.moveTo(x, 0); ctx.lineTo(x + H, H);
  }
  ctx.strokeStyle = "rgba(24,27,39,0.022)"; ctx.lineWidth = 0.27; ctx.stroke();
  ctx.fillStyle = "rgba(24,27,39,0.12)";
  for (let x = step / 2; x < W; x += step) {
    for (let y = step / 2; y < H; y += step) ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
  }
}

function smallCaps(ctx, font, text, x, baseline, size, width, color) {
  ctx.save();
  ctx.font = `700 ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = "left";
  const widths = Array.from(text, c => ctx.measureText(c).width);
  const gap = (width - widths.reduce((a, b) => a + b, 0)) / (widths.length - 1);
  for (const [i, letter] of Array.from(text).entries()) {
    ctx.fillText(letter, x, baseline);
    x += widths[i] + gap;
  }
  ctx.restore();
}

function drawHeader(ctx, { logo, avatar, name, tag, page, totalPages, totalWorth }, accent, drawing) {
  const { INVENTORY_FONT: font, fitCanvasText } = drawing;
  ctx.save();
  ctx.fillStyle = gradient(ctx, 0, 0, W, 0, [[0, "#0E1015"], [0.5, "#11141F"], [1, "#0E1015"]]);
  ctx.fillRect(0, 0, W, 45 + 2 / 3);
  ctx.fillStyle = gradient(ctx, 0, 0, W, 0, [[0, `${accent}00`], [0.5, `${accent}85`], [1, `${accent}00`]]);
  ctx.fillRect(0, 45, W, 2 / 3);
  if (logo) {
    const mask = createCanvas(285, 81), brush = mask.getContext("2d");
    brush.patternQuality = "best";
    brush.drawImage(logo, 0, 0, mask.width, mask.height);
    brush.globalCompositeOperation = "source-in"; brush.fillStyle = "#CBCFD5";
    brush.fillRect(0, 0, mask.width, mask.height);
    ctx.drawImage(mask, 33, 9.67, 95, 27);
  }
  ctx.fillStyle = "#EFF2F6"; ctx.font = `700 12.2px ${font}`;
  ctx.fillText(labelID("Operator Inventory", "Koleksi Operator"), 155.5, 22.67);
  ctx.fillStyle = `${accent}99`; ctx.fillRect(156, 29.1, 16, 1);
  smallCaps(ctx, font, "YUKI V~@ALLOU", 176, 31.3, 4.6, 62, "#8D919C");

  if (avatar) {
    const edge = Math.min(avatar.width, avatar.height);
    ctx.save();
    ctx.beginPath(); ctx.arc(304, 23, 10.3, 0, 2 * Math.PI); ctx.clip();
    ctx.drawImage(avatar, (avatar.width - edge) / 2, (avatar.height - edge) / 2, edge, edge,
      293.7, 12.7, 20.6, 20.6);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 0.5; ctx.stroke();
  }
  ctx.font = `500 5.5px ${font}`;
  const owner = fitCanvasText(ctx, name || labelID("Player", "Pemain"), 146 - ctx.measureText(tag).width, 10, 7, 500, font);
  ctx.font = `500 ${owner.size}px ${font}`; ctx.fillStyle = "#E5E9F0";
  ctx.fillText(owner.text, 321.3, 22.8);
  const tagX = 325.3 + ctx.measureText(owner.text).width;
  ctx.font = `500 5.5px ${font}`; ctx.fillStyle = "#777C89"; ctx.fillText(tag, tagX, 22.5);
  smallCaps(ctx, font, labelID("AUTHORIZED PERSONNEL", "PERSONEL RESMI"), 321.3, 30, 3.9, 63, "#8B909B");

  ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(576, 16, 0.67, 16);
  ctx.textAlign = "right";
  const worth = Number(totalWorth || 0).toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 2 });
  ctx.font = `700 13px ${font}`; ctx.fillStyle = "#F7F8FA";
  ctx.fillText(worth, 564.3, 23.33, 82);
  const worthWidth = Math.min(82, ctx.measureText(worth).width);
  ctx.font = `500 6px ${font}`; ctx.fillStyle = "#686D79"; ctx.fillText("¥", 562.7 - worthWidth, 23.4);
  smallCaps(ctx, font, labelID("TOTAL WORTH", "NILAI TOTAL"), 529, 34.6, 3.9, 35, "#888D98");

  // The muted total comes first. The bright number is the current page.
  ctx.font = `500 13px ${font}`; ctx.fillStyle = "#5F6169";
  ctx.fillText(String(totalPages).padStart(2, "0"), 604.7, 23.33, 22);
  ctx.fillStyle = "#2A2C34"; ctx.fillRect(607.3, 13.6, 0.6, 10);
  ctx.textAlign = "left"; ctx.font = `700 13.1px ${font}`; ctx.fillStyle = accent;
  ctx.shadowColor = `${accent}78`; ctx.shadowBlur = 4 * SCALE;
  ctx.fillText(String(page).padStart(2, "0"), 610.33, 23.33, 22);
  ctx.shadowBlur = 0; ctx.shadowColor = "transparent";
  smallCaps(ctx, font, "PAGE", 613, 34.6, 3.9, 13.4, "#888D98");
  ctx.restore();
}

// Cache the thin elevation lines once. Each copy is clipped behind the portrait.
let contours;
function contourMap() {
  if (contours) return contours;
  const map = createCanvas(TILE_W * SCALE, Math.ceil(PLATE_Y * SCALE));
  const ctx = map.getContext("2d"), pixels = ctx.createImageData(map.width, map.height);
  const previous = new Float32Array(map.width);
  for (let j = 0; j < map.height; j++) {
    let left = 0;
    const y = j / SCALE;
    for (let i = 0; i < map.width; i++) {
      const x = i / SCALE;
      const u = x + 6 * Math.sin(y / 11) + 3 * Math.cos((x + y) / 8);
      const v = y + 4 * Math.sin(x / 9) - 4 * Math.cos((x - y) / 11);
      const h = 2.4 * Math.cos(u / 16) + 2.2 * Math.cos(v / 13) + Math.sin((x + y) / 10);
      const slope = Math.hypot(h - left, h - previous[i]);
      const distance = Math.abs(h - Math.round(h)) / Math.max(0.001, slope);
      pixels.data[(j * map.width + i) * 4 + 3] = i && j ? 19 * Math.max(0, 1 - distance) : 0;
      previous[i] = left = h;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  contours = map;
  return map;
}

function drawArtwork(ctx, { ch, portrait, faction, placement }, { colors }) {
  if (ch.elite === 2 && portrait) {
    ctx.drawImage(portrait, BORDER, BORDER, TILE_W - 2 * BORDER,
      (TILE_W - 2 * BORDER) * portrait.height / portrait.width);
    return;
  }
  ctx.fillStyle = gradient(ctx, 0, 1, 0, PLATE_Y, [
    [0, colors[0]], [0.4, colors[1]], [0.64, colors[2]], [1, colors[3]],
  ]);
  ctx.fillRect(0, 0, TILE_W, TILE_H);
  if (faction) {
    ctx.globalAlpha = 0.31;
    ctx.drawImage(faction, -26.3, -29.5, 248, 248);
    ctx.globalAlpha = 1;
  }
  ctx.drawImage(contourMap(), 0, 0, TILE_W, PLATE_Y);
  if (!portrait) return;
  const [x, y, width] = placement || [-2, BORDER, TILE_W + 4];
  ctx.drawImage(portrait, x, y, width, width * portrait.height / portrait.width);
}

function drawRail(ctx, stars, theme, traceCardStar) {
  const cx = 102.17, width = 17.67;
  ctx.save();
  ctx.fillStyle = gradient(ctx, 0, 0, 0, PLATE_Y, [
    [0, "rgba(6,6,6,0.56)"], [0.45, "rgba(6,6,6,0.56)"], [0.65, "rgba(6,6,6,0.39)"], [1, "rgba(6,6,6,0)"],
  ]);
  ctx.fillRect(cx - width / 2, 0, width, PLATE_Y);
  for (let i = 0; i < 6; i++) {
    traceCardStar(ctx, cx, 12.67 + i * 12, 4.1);
    ctx.fillStyle = i < stars ? "#FFFFFF" : "rgba(255,255,255,0.1)";
    ctx.shadowColor = i < stars ? `${theme.accent}A0` : "transparent";
    ctx.shadowBlur = 2.3 * SCALE; ctx.fill();
  }
  ctx.shadowColor = "transparent";
  for (let i = 0; i < 4; i++) {
    const y = 90 + i * 9.5;
    ctx.fillStyle = `rgba(255,255,255,${0.065 - i * 0.014})`;
    for (const side of [-1, 1]) {
      const x = cx + (i % 2 ? 8.5 : 0.35) * side;
      ctx.beginPath(); ctx.moveTo(x, y - 4.5); ctx.lineTo(cx + (i % 2 ? 0.6 : 8.4) * side, y);
      ctx.lineTo(x, y + 4.5); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBadges(ctx, copies, locked, font) {
  const count = Number(copies || 1).toLocaleString("en-US");
  ctx.save();
  ctx.font = `700 8.2px ${font}`;
  const textWidth = Math.min(54, ctx.measureText(count).width);
  const width = Math.max(21, textWidth + 16);
  ctx.fillStyle = gradient(ctx, 3, 0, width + 3, 0, [[0, "rgba(0,0,0,0.73)"], [1, "rgba(0,0,0,0.59)"]]);
  ctx.fillRect(3, 2.67, width, 14);
  ctx.fillStyle = "#FFFFFF"; ctx.fillText(count, 8.33, 12.67, 54);
  ctx.font = `500 5.4px ${font}`; ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.fillText("X", 9.9 + textWidth, 11.5);
  if (locked > 0) {
    const x = width + 6;
    ctx.fillStyle = "rgba(0,0,0,0.71)"; ctx.fillRect(x, 3, 13, 13.33);
    ctx.strokeStyle = "#CC4D56"; ctx.lineWidth = 0.72; ctx.lineJoin = "round";
    ctx.strokeRect(x + 4, 9.4, 5, 3.3);
    ctx.beginPath(); ctx.arc(x + 6.5, 9.4, 1.6, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
}

function drawOperatorName(ctx, name, font) {
  const width = 57;
  ctx.textAlign = "right"; ctx.fillStyle = "#FAFAFA"; ctx.font = `500 7.45px ${font}`;
  const text = String(name || labelID("Unknown", "Tidak dikenal")).trim();
  const words = text.split(/\s+/);
  let first = words.shift();
  while (words.length && ctx.measureText(`${first} ${words[0]}`).width <= width) first += ` ${words.shift()}`;
  if (words.length) {
    ctx.fillText(first, 107.33, 172.3, width);
    ctx.fillText(words.join(" "), 107.33, 180.3, width);
  } else ctx.fillText(first, 107.33, 180.3, width);
}

function drawPlate(ctx, { ch, faction, worth }, theme, font) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, PLATE_Y, TILE_W, TILE_H - PLATE_Y); ctx.clip();
  // Let a little artwork through at the top left of the designation strip.
  ctx.fillStyle = gradient(ctx, 0, PLATE_Y, 4, PLATE_Y + 24, [
    [0, "rgba(6,6,6,0)"], [0.24, "rgba(6,6,6,0.55)"], [0.5, "rgba(6,6,6,0.85)"],
    [0.8, "rgba(6,6,6,0.95)"], [1, "#060606"],
  ]);
  ctx.fillRect(0, PLATE_Y, TILE_W, TILE_H - PLATE_Y);
  if (faction) {
    ctx.globalAlpha = 0.2; ctx.drawImage(faction, 60, 98, 107, 107); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  for (let y = PLATE_Y + 1 / SCALE; y < TILE_H; y += 2) ctx.fillRect(0, y, TILE_W, 1 / SCALE);
  smallCaps(ctx, font, ch.elite === 2 ? "ELITE 2" : "DESIGNATION", 8, 154, 3.8, 34, `${theme.ink}A0`);
  ctx.fillStyle = gradient(ctx, 0, 158.5, 0, 168, [[0, "#FFFFFF"], [1, theme.ink]]);
  ctx.font = `700 11.6px ${font}`;
  ctx.fillText(String(ch.id || "----").toUpperCase(), 8, 167.7, ch.elite === 2 ? 42 : 65);
  ctx.fillStyle = gradient(ctx, 8, 0, 44, 0, [[0, `${theme.accent}8C`], [1, `${theme.accent}00`]]);
  ctx.fillRect(8, 171, 36, 1.33);
  ctx.font = `500 4.6px ${font}`; ctx.fillStyle = "#BEBEBE"; ctx.fillText("¥", 8, 183.3);
  ctx.font = `700 6.8px ${font}`; ctx.fillStyle = "white"; ctx.fillText(String(worth), 12, 183.3, 34);
  drawOperatorName(ctx, ch.operatorName || ch.name, font);
  ctx.restore();
}

function renderInventory(data, drawing) {
  const canvas = createCanvas(W * SCALE, H * SCALE), ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE); ctx.patternQuality = "best"; ctx.textDrawingMode = "glyph";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  drawStudio(ctx);
  const lead = data.cards.length ? starsFor(data.cards[0].ch) : 6;
  drawHeader(ctx, data, THEMES[lead].accent, drawing);
  data.cards.forEach((card, index) => {
    const stars = starsFor(card.ch), theme = THEMES[stars];
    const x = 12 + Math.round((index % 5) * 125.1 * SCALE) / SCALE;
    const y = index < 5 ? 52 + 1 / 3 : 251;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#070707"; ctx.fillRect(0, 0, TILE_W, TILE_H);
    ctx.save();
    ctx.beginPath(); ctx.rect(BORDER, BORDER, TILE_W - 2 * BORDER, TILE_H - 2 * BORDER); ctx.clip();
    drawArtwork(ctx, card, theme);
    drawRail(ctx, stars, theme, drawing.traceCardStar);
    drawBadges(ctx, card.count, card.locked, drawing.INVENTORY_FONT);
    ctx.restore();
    drawPlate(ctx, card, theme, drawing.INVENTORY_FONT);
    ctx.restore();
  });
  return canvas;
}

module.exports = renderInventory;

// Lore objects: the room's memory. A radio that only finds static, the
// keeper's ship log, labelled shells, a photograph, a falling barometer,
// unsent letters, a fallen chair with a rag on it, and a dark alcove
// that only a lit candle can read. Each is clickable and tells a piece
// of the story; two of them feed the item-combining chain.

import {
  PALETTE, fillRounded, strokeRounded, verticalGradient, radialGlow,
  drawText, drawKeeperSymbol,
} from "./drawing-helpers.js";

function hoverOutline(ctx, rect, hoverId, id) {
  if (hoverId === id) {
    strokeRounded(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 8, "rgba(232,200,126,0.8)", 2.5);
  }
}

export function drawLoreObjects(ctx, state, timeMs, hoverId) {
  drawOldRadio(ctx, timeMs, hoverId);
  drawShipLogOnDesk(ctx, hoverId);
  drawShellCollectionCrate(ctx, hoverId);
  drawOldPhotograph(ctx, hoverId);
  drawFallingBarometer(ctx, timeMs, hoverId);
  drawDarkAlcove(ctx, state, timeMs, hoverId);
  drawRagOnFallenChair(ctx, state, hoverId);
}

// A valve radio on the top shelf. The dial needle trembles; the speaker
// cloth breathes static even when the room is silent.
function drawOldRadio(ctx, timeMs, hoverId) {
  const rect = { x: 66, y: 138, w: 80, h: 46 };
  fillRounded(ctx, rect.x, rect.y, rect.w, rect.h, 7, verticalGradient(ctx, rect.x, rect.y, rect.w, rect.h, [
    [0, "#5a3d26"], [1, "#38240f"],
  ]));
  strokeRounded(ctx, rect.x, rect.y, rect.w, rect.h, 7, "#1c1006", 2.5);
  // Speaker grille.
  ctx.fillStyle = "#241407";
  ctx.beginPath();
  ctx.arc(rect.x + 22, rect.y + 23, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(201,164,92,0.7)";
  ctx.lineWidth = 1.4;
  for (const r of [5, 9, 13]) {
    ctx.beginPath();
    ctx.arc(rect.x + 22, rect.y + 23, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Tuning dial with a trembling needle.
  fillRounded(ctx, rect.x + 44, rect.y + 8, 30, 16, 3, "#e8d9b0");
  const needle = 0.5 + Math.sin(timeMs / 700) * 0.16 + Math.sin(timeMs / 173) * 0.05;
  ctx.strokeStyle = "#a33b2e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rect.x + 44 + needle * 30, rect.y + 9);
  ctx.lineTo(rect.x + 44 + needle * 30, rect.y + 23);
  ctx.stroke();
  for (const dx of [50, 66]) {
    ctx.beginPath();
    ctx.arc(rect.x + dx, rect.y + 35, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brass;
    ctx.fill();
  }
  // Aerial, bent at the tip.
  ctx.strokeStyle = "rgba(200,215,210,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rect.x + 70, rect.y);
  ctx.lineTo(rect.x + 96, rect.y - 34);
  ctx.lineTo(rect.x + 104, rect.y - 30);
  ctx.stroke();
  hoverOutline(ctx, rect, hoverId, "radio");
}

// The keeper's ship log, left open on the desk beside the lamp.
function drawShipLogOnDesk(ctx, hoverId) {
  const rect = { x: 400, y: 334, w: 76, h: 38 };
  ctx.save();
  ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.rotate(0.04);
  fillRounded(ctx, -38, -19, 76, 38, 4, "#4a2c1a");
  fillRounded(ctx, -34, -15, 32, 30, 2, PALETTE.parchment);
  fillRounded(ctx, 2, -15, 32, 30, 2, "#e2d2ac");
  ctx.fillStyle = "rgba(90,70,40,0.8)";
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(-29, -9 + i * 7, 22 - (i % 2) * 5, 2);
    ctx.fillRect(7, -9 + i * 7, 22 - ((i + 1) % 2) * 6, 2);
  }
  drawKeeperSymbol(ctx, "wave", 0, 0, 7, "#8a6c34");
  ctx.restore();
  drawText(ctx, "SHIP LOG", rect.x + rect.w / 2, rect.y - 6, {
    font: "bold 10px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
  });
  hoverOutline(ctx, rect, hoverId, "shipLog");
}

// A crate of labelled shells under the safe — the keeper catalogued
// everything the tide brought in, including, once, a brass key.
function drawShellCollectionCrate(ctx, hoverId) {
  const rect = { x: 1046, y: 504, w: 168, h: 56 };
  fillRounded(ctx, rect.x, rect.y + 18, rect.w, rect.h - 18, 5, verticalGradient(ctx, rect.x, rect.y, rect.w, rect.h, [
    [0, "#5a3d26"], [1, "#38240f"],
  ]));
  strokeRounded(ctx, rect.x, rect.y + 18, rect.w, rect.h - 18, 5, "#1c1006", 2.5);
  ctx.strokeStyle = "rgba(20,10,2,0.6)";
  ctx.lineWidth = 2;
  for (const dx of [42, 84, 126]) {
    ctx.beginPath();
    ctx.moveTo(rect.x + dx, rect.y + 20);
    ctx.lineTo(rect.x + dx, rect.y + rect.h - 2);
    ctx.stroke();
  }
  const shellColors = ["#f2d8c9", "#e8b4a0", "#f6ead2", "#d9a0b8", "#efe0c0", "#e5c39a"];
  shellColors.forEach((color, i) => {
    drawKeeperSymbol(ctx, "shell", rect.x + 22 + i * 25, rect.y + 14 - (i % 2) * 4, 13, color);
  });
  drawText(ctx, "SHELLS · LABELLED BY YEAR", rect.x + rect.w / 2, rect.y + 44, {
    font: "bold 10.5px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
  });
  hoverOutline(ctx, rect, hoverId, "shellCollection");
}

// A sepia photograph: two keepers before the vault door, one face
// scratched out with a pin.
function drawOldPhotograph(ctx, hoverId) {
  const rect = { x: 262, y: 150, w: 58, h: 74 };
  fillRounded(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 3, "#2c1c10");
  strokeRounded(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 3, "rgba(201,164,92,0.6)", 1.8);
  fillRounded(ctx, rect.x, rect.y, rect.w, rect.h, 2, verticalGradient(ctx, rect.x, rect.y, rect.w, rect.h, [
    [0, "#c9b18a"], [1, "#9a7c54"],
  ]));
  // The vault door behind them, a pale arch.
  ctx.fillStyle = "rgba(70,52,30,0.65)";
  ctx.beginPath();
  ctx.ellipse(rect.x + 29, rect.y + 74, 20, 34, 0, Math.PI, 0);
  ctx.fill();
  for (const [dx, scratched] of [[18, false], [40, true]]) {
    ctx.fillStyle = "#3a2c1a";
    ctx.beginPath();
    ctx.ellipse(rect.x + dx, rect.y + 66, 9, 16, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rect.x + dx, rect.y + 40, 7, 0, Math.PI * 2);
    ctx.fillStyle = scratched ? "#8a6c48" : "#d8c49c";
    ctx.fill();
    if (scratched) {
      ctx.strokeStyle = "rgba(240,230,205,0.9)";
      ctx.lineWidth = 1.3;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(rect.x + dx - 6, rect.y + 40 + i * 2.6);
        ctx.lineTo(rect.x + dx + 6, rect.y + 37 + i * 2.6);
        ctx.stroke();
      }
    }
  }
  drawText(ctx, "1909", rect.x + 29, rect.y + rect.h + 15, {
    font: "10px Georgia, serif", color: "rgba(216,200,170,0.55)", align: "center",
  });
  hoverOutline(ctx, rect, hoverId, "oldPhoto");
}

// The barometer: needle fallen past STORM, tapping the glass by itself.
function drawFallingBarometer(ctx, timeMs, hoverId) {
  const rect = { x: 262, y: 246, w: 58, h: 64 };
  const cx = rect.x + 29;
  const cy = rect.y + 30;
  ctx.beginPath();
  ctx.arc(cx, cy, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#3d2817";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fillStyle = verticalGradient(ctx, cx, cy - 22, 44, 44, [[0, "#f0e4c8"], [1, "#d8c49c"]]);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  drawText(ctx, "STORM", cx - 11, cy + 13, { font: "bold 7.5px Georgia, serif", color: "#a33b2e", align: "center" });
  drawText(ctx, "FAIR", cx + 12, cy + 13, { font: "bold 7.5px Georgia, serif", color: "#4a6b4a", align: "center" });
  const tap = Math.sin(timeMs / 480) > 0.93 ? 0.05 : 0;
  const angle = Math.PI * 0.78 + tap;
  ctx.strokeStyle = "#2a1d08";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(angle) * 17, cy + Math.sin(angle) * 17);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fill();
  drawText(ctx, "falling", cx, rect.y + rect.h + 8, {
    font: "italic 10px Georgia, serif", color: "rgba(216,200,170,0.55)", align: "center",
  });
  hoverOutline(ctx, rect, hoverId, "barometer");
}

// An arched alcove in the bookshelf's lowest shelf, too dark to read — until a lit
// candle is carried to it and the keeper's last log page shows.
function drawDarkAlcove(ctx, state, timeMs, hoverId) {
  const rect = { x: 146, y: 424, w: 84, h: 64 };
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(rect.x, rect.y + rect.h);
  ctx.lineTo(rect.x, rect.y + 26);
  ctx.ellipse(rect.x + rect.w / 2, rect.y + 26, rect.w / 2, 26, 0, Math.PI, 0);
  ctx.lineTo(rect.x + rect.w, rect.y + rect.h);
  ctx.closePath();
  ctx.fillStyle = state.alcoveLit ? "#2a2013" : "#060d11";
  ctx.fill();
  ctx.strokeStyle = "rgba(201,164,92,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();
  if (state.alcoveLit) {
    radialGlow(ctx, rect.x + rect.w / 2, rect.y + 34, 62, "rgba(255,190,110,0.95)",
      0.55 + Math.sin(timeMs / 210) * 0.07);
    // The last log page, pinned inside.
    ctx.save();
    ctx.translate(rect.x + rect.w / 2, rect.y + 34);
    ctx.rotate(-0.03);
    fillRounded(ctx, -17, -14, 34, 30, 2, PALETTE.parchment);
    ctx.fillStyle = "rgba(90,70,40,0.85)";
    for (let i = 0; i < 4; i += 1) ctx.fillRect(-12, -8 + i * 6.5, 24 - (i % 2) * 6, 2);
    ctx.restore();
  } else {
    // Two faint points in the dark that might be nail heads. Might be.
    ctx.fillStyle = "rgba(190,224,228,0.35)";
    for (const dx of [-7, 7]) {
      ctx.beginPath();
      ctx.arc(rect.x + rect.w / 2 + dx, rect.y + 30, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  drawText(ctx, state.alcoveLit ? "the last page" : "too dark", rect.x + rect.w / 2, rect.y + rect.h + 12, {
    font: "italic 10.5px Georgia, serif",
    color: state.alcoveLit ? PALETTE.brassBright : "rgba(216,200,170,0.5)", align: "center",
  });
  hoverOutline(ctx, rect, hoverId, "darkAlcove");
}

// A clean-ish rag draped over the fallen chair: half of the oily-rag
// combination, waiting for the oil can.
function drawRagOnFallenChair(ctx, state, hoverId) {
  if (!state.tookRag) {
    ctx.save();
    ctx.translate(288, 538);
    ctx.rotate(0.5);
    fillRounded(ctx, -20, -12, 40, 26, 6, "#b9c4bb");
    ctx.strokeStyle = "rgba(70,90,80,0.7)";
    ctx.lineWidth = 1.6;
    for (const dy of [-4, 3]) {
      ctx.beginPath();
      ctx.moveTo(-17, dy);
      ctx.quadraticCurveTo(0, dy + 5, 17, dy);
      ctx.stroke();
    }
    ctx.restore();
  }
  hoverOutline(ctx, { x: 258, y: 516, w: 92, h: 84 }, hoverId, "fallenChair");
}

// Heads-up display: title and objective banner, timer, hint/sound/restart
// buttons, the feedback toast line, hover labels and the inventory bar.

import { TOP_BAR, INVENTORY_BAR, TOP_BUTTONS, inventorySlotRect, INVENTORY_SLOTS } from "./layout-and-hotspots.js";
import {
  PALETTE, fillRounded, strokeRounded, verticalGradient, drawText,
  drawKeeperSymbol, drawKeyIcon, drawPadlockIcon,
  drawBrushedMetal, drawRivets, radialGlow,
} from "./drawing-helpers.js";
import { GAME_TITLE, ITEM_CATALOG, objectiveForState, lockProgress } from "./story-and-clues.js";
import { formatElapsed, hintIsAvailable } from "./game-state.js";
import { achievementCount, ACHIEVEMENTS } from "./achievements.js";
import { drawOilCanShape, drawWheelHandleShape } from "./room-renderer.js";

export function drawTopBar(ctx, state, anim) {
  ctx.fillStyle = verticalGradient(ctx, 0, 0, TOP_BAR.w, TOP_BAR.h, [[0, "#12262f"], [1, "#0a1a22"]]);
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  drawBrushedMetal(ctx, 0, 0, TOP_BAR.w, TOP_BAR.h, 0, 0.05);
  ctx.fillStyle = "rgba(201,164,92,0.65)";
  ctx.fillRect(0, TOP_BAR.h - 2, TOP_BAR.w, 2);
  drawRivets(ctx, [[14, 14], [1266, 14]], 3.4);

  drawKeeperSymbol(ctx, "moon", 34, 29, 15, PALETTE.brassBright);
  drawText(ctx, GAME_TITLE, 58, 29, { font: "bold 21px Georgia, serif", color: PALETTE.parchment });
  drawText(ctx, objectiveForState(state), 372, 29, { font: "italic 15.5px Georgia, serif", color: "#a8cdc4" });

  drawText(ctx, formatElapsed(anim.elapsedMs), 928, 29, {
    font: "bold 17px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
  });

  for (const button of TOP_BUTTONS) {
    const r = button.rect;
    const isHint = button.id === "hint";
    const hintReady = isHint && hintIsAvailable(state);
    const label = button.id === "mute" ? (state.muted ? "MUTED" : "SOUND") : button.label;
    fillRounded(ctx, r.x, r.y, r.w, r.h, 8, verticalGradient(ctx, r.x, r.y, r.w, r.h, hintReady
      ? [[0, "#dcba72"], [1, "#a8843f"]] : [[0, "#27444f"], [1, "#162b34"]]));
    drawBrushedMetal(ctx, r.x, r.y, r.w, r.h, 8, 0.09);
    strokeRounded(ctx, r.x, r.y, r.w, r.h, 8, hintReady ? PALETTE.brassBright : "rgba(160,210,205,0.45)", 1.8);
    drawText(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 0.5, {
      font: "bold 13px Georgia, serif",
      color: hintReady ? "#2a1d08" : isHint && !hintReady ? "#6f8f8a" : PALETTE.parchment,
      align: "center",
    });
  }
}

export function drawToast(ctx, state, timeMs) {
  const age = timeMs - state.toastAt;
  const alpha = age > 9000 ? Math.max(0.55, 1 - (age - 9000) / 6000) : 1;
  const y = 606;
  ctx.save();
  ctx.globalAlpha = alpha;
  const width = Math.min(980, 64 + state.toast.length * 9.2);
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  fillRounded(ctx, 640 - width / 2, y - 19, width, 38, 19, "rgba(8,22,29,0.9)");
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  strokeRounded(ctx, 640 - width / 2, y - 19, width, 38, 19, "rgba(201,164,92,0.6)", 1.6);
  drawText(ctx, state.toast, 640, y + 0.5, {
    font: "italic 17.5px Georgia, serif", color: PALETTE.parchment, align: "center",
  });
  ctx.restore();
}

// Achievement banner: slides in under the top bar when a milestone
// lands, naming what was earned and the state that earned it.
export function drawAchievementBanner(ctx, state, timeMs) {
  const banner = state.achievementBanner;
  if (!banner) return;
  const age = timeMs - banner.at;
  if (age > 7000) return;
  const slide = Math.min(1, age / 350);
  const fade = age > 5800 ? Math.max(0, 1 - (age - 5800) / 1200) : 1;
  const y = 66 + slide * 8;
  const label = `★ ACHIEVEMENT — ${banner.title}: ${banner.detail}`;
  const width = Math.min(860, 70 + label.length * 8.6);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  fillRounded(ctx, 640 - width / 2, y, width, 40, 20, verticalGradient(ctx, 640, y, width, 40, [[0, "#2c2410"], [1, "#171106"]]));
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  strokeRounded(ctx, 640 - width / 2, y, width, 40, 20, PALETTE.brassBright, 2);
  drawText(ctx, label, 640, y + 20.5, {
    font: "bold 16.5px Georgia, serif", color: "#f4d98c", align: "center",
  });
  ctx.restore();
}

export function drawHoverLabel(ctx, hoverSpot, mouse) {
  if (!hoverSpot) return;
  const label = hoverSpot.label;
  const width = 34 + label.length * 7.6;
  const x = Math.min(Math.max(mouse.x - width / 2, 8), 1280 - width - 8);
  const y = Math.max(mouse.y - 46, 66);
  fillRounded(ctx, x, y, width, 28, 14, "rgba(8,22,29,0.9)");
  strokeRounded(ctx, x, y, width, 28, 14, "rgba(232,200,126,0.7)", 1.5);
  drawText(ctx, label, x + width / 2, y + 14.5, {
    font: "14px Georgia, serif", color: PALETTE.parchment, align: "center",
  });
}

export function drawInventoryBar(ctx, state, hoverItemIndex) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = verticalGradient(ctx, 0, bar.y, bar.w, bar.h, [[0, "#12262f"], [1, "#08161e"]]);
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  drawBrushedMetal(ctx, 0, bar.y, bar.w, bar.h, 0, 0.05);
  ctx.fillStyle = "rgba(201,164,92,0.65)";
  ctx.fillRect(0, bar.y, bar.w, 2);
  drawRivets(ctx, [[14, bar.y + 14], [1266, bar.y + 14], [14, bar.y + bar.h - 14], [1266, bar.y + bar.h - 14]], 3.4);

  drawText(ctx, "INVENTORY", 28, bar.y + 30, { font: "bold 16px Georgia, serif", color: PALETTE.brassBright });
  drawText(ctx, "click two items to combine", 28, bar.y + 52, { font: "italic 12.5px Georgia, serif", color: "#8fb3ad" });
  // Sea-glass collection: five diamonds, filled as shards are found.
  drawText(ctx, "SEA GLASS", 28, bar.y + 80, { font: "bold 11px Georgia, serif", color: "#57e6c8" });
  for (let i = 0; i < 5; i += 1) {
    const dx = 108 + i * 17;
    const dy = bar.y + 79;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = state.seaGlass.includes(i) ? ["#57e6c8", "#7ec8ff", "#a8e87e", "#ffc46b", "#ff9ecb"][i] : "rgba(120,160,155,0.28)";
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  // Achievement tally beside the shards: real milestones, counted live.
  drawText(ctx, `★ ${achievementCount(state)}/${ACHIEVEMENTS.length}`, 148, bar.y + 30, {
    font: "bold 14px Georgia, serif", color: PALETTE.brassBright,
  });

  for (let index = 0; index < INVENTORY_SLOTS; index += 1) {
    const slot = inventorySlotRect(index);
    const itemId = state.inventory[index];
    const selected = itemId && state.selectedItem === itemId;
    fillRounded(ctx, slot.x, slot.y, slot.w, slot.h, 10, verticalGradient(ctx, slot.x, slot.y, slot.w, slot.h, selected
      ? [[0, "#35573f"], [1, "#223d2b"]] : [[0, "#1d3641"], [1, "#101f27"]]));
    // Recessed slot: inner top shade, bottom lip of light.
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(slot.x + 5, slot.y + 3, slot.w - 10, 3);
    ctx.fillStyle = "rgba(255,240,200,0.10)";
    ctx.fillRect(slot.x + 5, slot.y + slot.h - 5, slot.w - 10, 2);
    strokeRounded(ctx, slot.x, slot.y, slot.w, slot.h, 10,
      selected ? PALETTE.okGreen : hoverItemIndex === index && itemId ? PALETTE.brassBright : "rgba(140,180,175,0.4)",
      selected || (hoverItemIndex === index && itemId) ? 2.6 : 1.6);
    if (itemId) {
      drawInventoryItemIcon(ctx, itemId, slot.x + slot.w / 2, slot.y + 27);
      drawText(ctx, ITEM_CATALOG[itemId].shortName, slot.x + slot.w / 2, slot.y + 58, {
        font: "bold 12.5px Georgia, serif", color: PALETTE.parchment, align: "center",
      });
    } else {
      drawText(ctx, "·", slot.x + slot.w / 2, slot.y + 36, {
        font: "22px Georgia, serif", color: "rgba(143,179,173,0.4)", align: "center",
      });
    }
  }

  // Lock progress at the right end: three padlocks, green as they open.
  const progress = lockProgress(state);
  drawText(ctx, "DOOR LOCKS", 1128, bar.y + 24, {
    font: "bold 12.5px Georgia, serif", color: PALETTE.brassBright, align: "center",
  });
  progress.parts.forEach((part, index) => {
    const cx = 1072 + index * 56;
    drawPadlockIcon(ctx, cx, bar.y + 56, 19, part.open, part.open ? PALETTE.okGreen : PALETTE.brass);
    drawText(ctx, ["I", "II", "III"][index], cx, bar.y + 84, {
      font: "bold 11px Georgia, serif", color: part.open ? PALETTE.okGreen : PALETTE.parchmentDim, align: "center",
    });
  });
}

export function drawInventoryItemIcon(ctx, itemId, cx, cy) {
  if (itemId === "cabinetKey") drawKeyIcon(ctx, cx, cy, 24, "#b8c4c9");
  else if (itemId === "brassKey") drawKeyIcon(ctx, cx, cy, 26, PALETTE.brassBright);
  else if (itemId === "oilCan") drawOilCanShape(ctx, cx, cy + 20, 0.62);
  else if (itemId === "wheelHandle") drawWheelHandleShape(ctx, cx, cy + 4, 0.78, PALETTE.brassBright);
  else if (itemId === "rag" || itemId === "oilyRag") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.35);
    fillRounded(ctx, -22, -14, 44, 28, 7, itemId === "oilyRag" ? "#8a7a52" : "#b9c4bb");
    ctx.strokeStyle = itemId === "oilyRag" ? "rgba(60,45,15,0.8)" : "rgba(70,90,80,0.7)";
    ctx.lineWidth = 1.8;
    for (const dy of [-5, 3]) {
      ctx.beginPath();
      ctx.moveTo(-18, dy);
      ctx.quadraticCurveTo(0, dy + 6, 18, dy);
      ctx.stroke();
    }
    if (itemId === "oilyRag") drawKeeperSymbol(ctx, "wave", 8, -4, 7, "#fff2d8");
    ctx.restore();
  } else if (itemId === "matches") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.12);
    fillRounded(ctx, -24, -13, 48, 26, 4, "#7a3b2e");
    fillRounded(ctx, -24, -13, 48, 9, 4, "#a8543f");
    drawText(ctx, "MATCHES", 0, 6, { font: "bold 9px Georgia, serif", color: "#f2d8c9", align: "center" });
    ctx.restore();
  } else if (itemId === "candle" || itemId === "litCandle") {
    ctx.save();
    ctx.translate(cx, cy);
    fillRounded(ctx, -9, -8, 18, 30, 4, "#efe3c6");
    ctx.fillStyle = "#d8c096";
    ctx.beginPath();
    ctx.ellipse(0, -8, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a2a14";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(0, -14);
    ctx.stroke();
    if (itemId === "litCandle") {
      radialGlow(ctx, 0, -20, 26, "rgba(255,190,110,0.95)", 0.8);
      ctx.beginPath();
      ctx.ellipse(0, -20, 5.5, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffc46b";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -17, 2.6, 5.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#fff2d8";
      ctx.fill();
    }
    ctx.restore();
  } else if (itemId === "tornNote") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.08);
    fillRounded(ctx, -17, -20, 34, 40, 3, PALETTE.parchment);
    ctx.fillStyle = "rgba(90,70,40,0.75)";
    for (let i = 0; i < 3; i += 1) ctx.fillRect(-11, -11 + i * 9, 22 - i * 4, 2.6);
    drawKeeperSymbol(ctx, "moon", 8, 13, 6.5, "#8a6c34");
    ctx.restore();
  }
}

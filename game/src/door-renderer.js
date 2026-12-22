// The vault door and its three locks, plus the brass mural above it that
// states the keypad's speaking order: MOON, WAVE, STAR, SHELL.

import { ROOM } from "./layout-and-hotspots.js";
import {
  PALETTE, fillRounded, strokeRounded, verticalGradient, radialGlow,
  drawText, drawBrassPlaque, drawKeeperSymbol, drawPadlockIcon, drawKeyIcon,
} from "./drawing-helpers.js";
import { drawWheelHandleShape } from "./room-renderer.js";

export const MURAL_ORDER = ["moon", "wave", "star", "shell"];

export function drawMural(ctx, state, hoverId) {
  const mural = ROOM.mural;
  fillRounded(ctx, mural.x - 6, mural.y, mural.w + 12, mural.h, 8, verticalGradient(ctx, mural.x, mural.y, mural.w, mural.h, [
    [0, "#2c424e"], [1, "#182b34"],
  ]));
  strokeRounded(ctx, mural.x - 6, mural.y, mural.w + 12, mural.h, 8, PALETTE.brassDark, 2.5);
  MURAL_ORDER.forEach((symbol, index) => {
    const cx = mural.x + 34 + index * 52;
    drawKeeperSymbol(ctx, symbol, cx, mural.y + 17, 13, PALETTE.brassBright);
    drawText(ctx, symbol.toUpperCase(), cx, mural.y + 35, {
      font: "bold 9px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
    });
    if (index < 3) drawText(ctx, "›", cx + 26, mural.y + 17, {
      font: "bold 17px Georgia, serif", color: "rgba(201,164,92,0.8)", align: "center",
    });
  });
  if (hoverId === "mural") strokeRounded(ctx, mural.x - 9, mural.y - 3, mural.w + 18, mural.h + 6, 10, "rgba(232,200,126,0.85)", 2.5);
}

export function drawVaultDoor(ctx, state, anim, hoverId) {
  const door = ROOM.door;
  const openProgress = anim.doorOpenProgress;

  // Dawn light behind the door, revealed as it swings.
  if (openProgress > 0.01) {
    const glow = ctx.createLinearGradient(door.x, door.y, door.x + door.w, door.y);
    glow.addColorStop(0, "rgba(255,214,150,0.98)");
    glow.addColorStop(0.6, "rgba(255,190,120,0.9)");
    glow.addColorStop(1, "rgba(150,200,200,0.85)");
    ctx.fillStyle = glow;
    ctx.fillRect(door.x, door.y, door.w, door.h);
    radialGlow(ctx, door.x + door.w / 2, door.y + 130, 190, "rgba(255,220,160,0.95)", 0.75 * openProgress);
    drawText(ctx, "DAWN", door.x + door.w / 2, door.y + 74, {
      font: "bold 26px Georgia, serif", color: "rgba(90,60,20,0.85)", align: "center", alpha: openProgress,
    });
  }

  // The door slab itself, narrowing as it swings toward the viewer-left.
  const slabW = door.w * (1 - openProgress * 0.82);
  const slabX = door.x;
  fillRounded(ctx, slabX, door.y, slabW, door.h, 12, verticalGradient(ctx, slabX, door.y, slabW, door.h, [
    [0, "#33525e"], [0.5, "#24404c"], [1, "#162b34"],
  ]));
  strokeRounded(ctx, slabX, door.y, slabW, door.h, 12, "#0a1a22", 4);
  if (openProgress < 0.6) {
    // Riveted iron bands.
    ctx.save();
    ctx.beginPath();
    ctx.rect(slabX, door.y, slabW, door.h);
    ctx.clip();
    for (const bandY of [door.y + 46, door.y + 196, door.y + 346]) {
      ctx.fillStyle = "rgba(10,26,34,0.55)";
      ctx.fillRect(slabX, bandY, slabW, 17);
      ctx.fillStyle = "rgba(201,164,92,0.28)";
      ctx.fillRect(slabX, bandY, slabW, 2.5);
    }
    for (let i = 0; i < 9; i += 1) {
      const rx = slabX + 16 + i * ((slabW - 32) / 8);
      for (const ry of [door.y + 20, door.y + door.h - 20]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.brassDark;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Frame and threshold.
  strokeRounded(ctx, door.x - 9, door.y - 9, door.w + 18, door.h + 9, 14, PALETTE.brassDark, 5);
  ctx.fillStyle = "#0e212b";
  ctx.fillRect(door.x - 16, door.y + door.h, door.w + 32, 12);

  if (openProgress > 0.55) return;

  drawTideWheelLock(ctx, state, anim, hoverId);
  drawBrassKeyholeLock(ctx, state, hoverId);
  drawDoorKeypadLock(ctx, state, anim, hoverId);

  const locksOpen = [state.brassKeyUsed, state.keypadSolved, state.wheelTurned].filter(Boolean).length;
  drawBrassPlaque(ctx, door.x + 38, door.y + door.h - 42, door.w - 76, 24,
    locksOpen === 3 ? "ALL OPEN — CLICK DOOR" : `${locksOpen} OF 3 LOCKS OPEN`,
    { fontSize: locksOpen === 3 ? 11.5 : 12.5, lit: locksOpen === 3 });
}

function drawTideWheelLock(ctx, state, anim, hoverId) {
  const { cx, cy, r } = ROOM.tideWheel;
  radialGlow(ctx, cx, cy, r + 34, "rgba(87,200,189,0.6)", state.wheelTurned ? 0.5 : 0.22);
  // A ring of keeper symbols around the wheel, lighting teal as locks open.
  const locksOpen = [state.brassKeyUsed, state.keypadSolved, state.wheelTurned].filter(Boolean).length;
  MURAL_ORDER.concat(MURAL_ORDER).forEach((symbol, index) => {
    const angle = (index / 8) * Math.PI * 2 - Math.PI / 2;
    const lit = index % 4 < locksOpen + (state.wheelTurned ? 1 : 0);
    drawKeeperSymbol(ctx, symbol, cx + Math.cos(angle) * (r + 15), cy + Math.sin(angle) * (r + 15), 8.5,
      lit ? "#57e6c8" : "rgba(201,164,92,0.55)");
  });
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(anim.wheelAngle);
  ctx.strokeStyle = verticalGradient(ctx, -r, -r, r * 2, r * 2, [[0, "#e8c87e"], [1, "#8a6c34"]]);
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 9;
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 14, Math.sin(angle) * 14);
    ctx.lineTo(Math.cos(angle) * (r - 4), Math.sin(angle) * (r - 4));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r, 8, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brass;
    ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.fillStyle = "#22343e";
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.wheelHandleFitted || state.wheelTurned) {
    drawWheelHandleShape(ctx, cx + 6, cy - 4, 0.82, PALETTE.brassBright);
  } else {
    ctx.fillStyle = "#0a161c";
    ctx.fillRect(cx - 8, cy - 8, 16, 16);
    fillRounded(ctx, cx - 38, cy + 26, 76, 19, 9, "rgba(8,22,29,0.82)");
    drawText(ctx, "no handle", cx, cy + 36, {
      font: "italic 12px Georgia, serif", color: PALETTE.parchment, align: "center",
    });
  }
  drawPadlockIcon(ctx, cx + r + 16, cy - r - 22, 15, state.wheelTurned, state.wheelTurned ? PALETTE.okGreen : PALETTE.brassBright);
  drawBrassPlaque(ctx, cx - 72, cy - r - 34, 144, 22, "LOCK III · TIDE WHEEL", { fontSize: 11.5, lit: state.wheelTurned });
  if (hoverId === "tideWheel") {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(232,200,126,0.85)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function drawBrassKeyholeLock(ctx, state, hoverId) {
  const plate = ROOM.keyholePlate;
  fillRounded(ctx, plate.x, plate.y, plate.w, plate.h, 9, verticalGradient(ctx, plate.x, plate.y, plate.w, plate.h, [
    [0, "#e8c87e"], [0.5, "#c9a45c"], [1, "#8a6c34"],
  ]));
  strokeRounded(ctx, plate.x, plate.y, plate.w, plate.h, 9, "#4a3512", 2.5);
  const cx = plate.x + plate.w / 2;
  if (state.brassKeyUsed) {
    drawKeyIcon(ctx, cx, plate.y + 34, 19, "#2a1d08");
    drawText(ctx, "OPEN", cx, plate.y + 64, { font: "bold 13px Georgia, serif", color: "#2a5a34", align: "center" });
  } else {
    ctx.beginPath();
    ctx.arc(cx, plate.y + 30, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#170d04";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 6, plate.y + 34);
    ctx.lineTo(cx + 6, plate.y + 34);
    ctx.lineTo(cx + 9, plate.y + 58);
    ctx.lineTo(cx - 9, plate.y + 58);
    ctx.closePath();
    ctx.fill();
    drawText(ctx, "KEY", cx, plate.y + 72, { font: "bold 12px Georgia, serif", color: "#2a1d08", align: "center" });
  }
  drawPadlockIcon(ctx, plate.x + plate.w - 2, plate.y - 4, 14, state.brassKeyUsed, state.brassKeyUsed ? PALETTE.okGreen : "#2a1d08");
  drawBrassPlaque(ctx, plate.x - 24, plate.y - 32, 100, 21, "LOCK I · KEY", { fontSize: 11, lit: state.brassKeyUsed });
  if (hoverId === "keyhole") strokeRounded(ctx, plate.x - 4, plate.y - 4, plate.w + 8, plate.h + 8, 11, "rgba(232,200,126,0.9)", 2.5);
}

function drawDoorKeypadLock(ctx, state, anim, hoverId) {
  const pad = ROOM.doorKeypad;
  fillRounded(ctx, pad.x, pad.y, pad.w, pad.h, 9, verticalGradient(ctx, pad.x, pad.y, pad.w, pad.h, [
    [0, "#2c424e"], [1, "#16242c"],
  ]));
  strokeRounded(ctx, pad.x, pad.y, pad.w, pad.h, 9, PALETTE.brassDark, 2.5);
  // Display strip: dots for digits entered, green when solved.
  fillRounded(ctx, pad.x + 7, pad.y + 7, pad.w - 14, 20, 4, state.keypadSolved ? "#1d4a2e" : "#0a2e2a");
  const shown = state.keypadSolved ? "2 7 4 9" : anim.keypadEntry.split("").join(" ") || "· · · ·";
  drawText(ctx, shown, pad.x + pad.w / 2, pad.y + 18, {
    font: "bold 13px Georgia, serif", color: state.keypadSolved ? "#a8e8b0" : PALETTE.tealGlow, align: "center",
  });
  // Twelve keys, readable even shrunk: this keypad must read in a thumbnail.
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"];
  keys.forEach((key, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const kx = pad.x + 6 + col * 16.5;
    const ky = pad.y + 32 + row * 16;
    fillRounded(ctx, kx, ky, 14.5, 13.5, 3, state.keypadSolved ? "#3d6b4f" : "#3d5563");
    drawText(ctx, key, kx + 7.25, ky + 7.5, {
      font: "bold 9.5px Georgia, serif", color: "#e8f4f0", align: "center",
    });
  });
  drawPadlockIcon(ctx, pad.x + 2, pad.y - 4, 14, state.keypadSolved, state.keypadSolved ? PALETTE.okGreen : PALETTE.brassBright);
  drawBrassPlaque(ctx, pad.x - 26, pad.y - 32, 112, 21, "LOCK II · KEYPAD", { fontSize: 11, lit: state.keypadSolved });
  if (hoverId === "keypad") strokeRounded(ctx, pad.x - 4, pad.y - 4, pad.w + 8, pad.h + 8, 11, "rgba(232,200,126,0.9)", 2.5);
}

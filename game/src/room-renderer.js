// The room itself: stone wall, floorboards, bookshelf, desk with its dial
// drawer, the stopped clock, porthole sea, tide tank, cabinet and safe.
// The vault door lives in door-renderer.js; the HUD in hud-renderer.js.

import { ROOM, VIEW, SEA_GLASS_SPOTS } from "./layout-and-hotspots.js";
import {
  PALETTE, roundedRect, fillRounded, strokeRounded, verticalGradient,
  radialGlow, drawText, drawBrassPlaque, drawKeeperSymbol, drawPadlockIcon,
} from "./drawing-helpers.js";
import { drawTankBubbles, drawPortholeFish, drawSeaShimmer } from "./atmosphere-particles.js";
import { lightningFlash } from "./suspense-atmosphere.js";

export function drawRoomShell(ctx, timeMs) {
  // Back wall: damp observatory stone with a teal unease to it.
  ctx.fillStyle = verticalGradient(ctx, 0, ROOM.wallTop, VIEW.width, ROOM.floorTop - ROOM.wallTop, [
    [0, "#1d3d4a"], [0.55, "#152e3a"], [1, "#0c1f29"],
  ]);
  ctx.fillRect(0, ROOM.wallTop, VIEW.width, ROOM.floorTop - ROOM.wallTop);
  drawStoneCourses(ctx);
  drawWallDamp(ctx);
  drawWallMoulding(ctx);

  // Floorboards running toward the viewer.
  ctx.fillStyle = verticalGradient(ctx, 0, ROOM.floorTop, VIEW.width, ROOM.floorBottom - ROOM.floorTop, [
    [0, "#45301c"], [1, "#221407"],
  ]);
  ctx.fillRect(0, ROOM.floorTop, VIEW.width, ROOM.floorBottom - ROOM.floorTop);
  ctx.save();
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 128, ROOM.floorBottom);
    ctx.lineTo(640 + (i * 128 - 640) * 0.72, ROOM.floorTop);
    ctx.stroke();
  }
  for (const y of [528, 556, 588]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.restore();

  // Skirting and a brass picture rail.
  ctx.fillStyle = "#0e212b";
  ctx.fillRect(0, ROOM.floorTop - 12, VIEW.width, 12);
  ctx.fillStyle = "rgba(201,164,92,0.5)";
  ctx.fillRect(0, ROOM.wallTop + 6, VIEW.width, 3);

  drawFloorWoodGrain(ctx);
  drawMoonlightBeam(ctx, timeMs);
  drawFloorSheen(ctx, timeMs);
  drawSeaGlassGarland(ctx, timeMs);
}

// Wet floorboards catch the porthole moon and the lanterns: two soft
// pools of reflected light so the floor reads as polished, not flat.
function drawFloorSheen(ctx, timeMs) {
  ctx.save();
  const shimmer = 0.16 + Math.sin(timeMs / 1600) * 0.03;
  for (const [cx, w, color] of [[640, 430, "150,220,215"], [262, 240, "255,190,110"], [896, 260, "255,205,130"]]) {
    const gradient = ctx.createRadialGradient(cx, 566, 10, cx, 566, w / 2);
    gradient.addColorStop(0, `rgba(${color},${shimmer})`);
    gradient.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(cx, 566, w / 2, 52, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A keeper's string of sea-glass bulbs sagging across the back wall:
// the room's signature colour, and the first thing a thumbnail sees.
function drawSeaGlassGarland(ctx, timeMs) {
  const hues = ["#57e6c8", "#ffc46b", "#7ec8ff", "#ff9ecb", "#a8e87e"];
  ctx.save();
  for (const [x0, x1, sag] of [[24, 512, 34], [512, 776, 26]]) {
    ctx.strokeStyle = "rgba(10,24,30,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, ROOM.wallTop + 8);
    ctx.quadraticCurveTo((x0 + x1) / 2, ROOM.wallTop + 8 + sag * 2, x1, ROOM.wallTop + 8);
    ctx.stroke();
    const bulbs = Math.floor((x1 - x0) / 44);
    for (let i = 1; i < bulbs; i += 1) {
      const t = i / bulbs;
      const x = x0 + (x1 - x0) * t;
      const y = ROOM.wallTop + 8 + sag * 2 * 2 * t * (1 - t) + 7;
      const hue = hues[(i + (x0 > 100 ? 2 : 0)) % hues.length];
      const flickerSeed = Math.sin(Math.floor(timeMs / 130) * 12.9898 + i * 78.233) * 43758.5453;
      const dropout = flickerSeed - Math.floor(flickerSeed) > 0.93 ? 0.25 : 1;
      const pulse = (0.72 + 0.28 * Math.sin(timeMs / 700 + i * 1.7)) * dropout;
      radialGlow(ctx, x, y, 21, hue, 0.27 * pulse);
      ctx.beginPath();
      ctx.ellipse(x, y, 5.2, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = hue;
      ctx.globalAlpha = 0.92;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#241407";
      ctx.fillRect(x - 2.4, y - 11, 4.8, 5);
    }
  }
  ctx.restore();
}

// The five collectible shards: faceted, glowing, gently pulsing so a
// careful eye spots them against the stone.
export function drawSeaGlassShards(ctx, state, timeMs, hoverId) {
  for (const spot of SEA_GLASS_SPOTS) {
    if (state.seaGlass.includes(spot.id)) continue;
    const bob = Math.sin(timeMs / 900 + spot.id * 2.2) * 2.4;
    const pulse = 0.7 + 0.3 * Math.sin(timeMs / 620 + spot.id * 1.9);
    radialGlow(ctx, spot.x, spot.y + bob, 30, spot.hue, 0.5 * pulse);
    ctx.save();
    ctx.translate(spot.x, spot.y + bob);
    ctx.rotate(0.5 + spot.id * 0.35);
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(8, -3);
    ctx.lineTo(5, 11);
    ctx.lineTo(-6, 9);
    ctx.lineTo(-9, -4);
    ctx.closePath();
    ctx.fillStyle = spot.hue;
    ctx.globalAlpha = 0.94;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(1, 10);
    ctx.moveTo(-9, -4);
    ctx.lineTo(8, -3);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
    if (hoverId === `seaGlass:${spot.id}`) {
      ctx.beginPath();
      ctx.arc(spot.x, spot.y + bob, 20, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }
}

function drawStoneCourses(ctx) {
  ctx.save();
  ctx.strokeStyle = "rgba(6,18,24,0.55)";
  ctx.lineWidth = 2;
  const courseH = 44;
  for (let row = 0; row < 11; row += 1) {
    const y = ROOM.wallTop + row * courseH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
    const offset = row % 2 === 0 ? 0 : 70;
    for (let x = offset; x < VIEW.width; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + courseH);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWallDamp(ctx) {
  ctx.save();
  for (const [x, w, alpha] of [[180, 90, 0.16], [520, 60, 0.12], [1010, 110, 0.15], [1240, 70, 0.18]]) {
    const gradient = ctx.createLinearGradient(x, ROOM.wallTop, x, ROOM.floorTop);
    gradient.addColorStop(0, `rgba(20,60,58,${alpha})`);
    gradient.addColorStop(1, "rgba(20,60,58,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - w / 2, ROOM.wallTop, w, ROOM.floorTop - ROOM.wallTop);
  }
  ctx.restore();
}

function drawMoonlightBeam(ctx, timeMs) {
  const sway = Math.sin(timeMs / 4200) * 8;
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = "#bfe6dd";
  ctx.beginPath();
  ctx.moveTo(ROOM.porthole.cx - 40, ROOM.porthole.cy + 60);
  ctx.lineTo(ROOM.porthole.cx + 70, ROOM.porthole.cy + 40);
  ctx.lineTo(ROOM.porthole.cx + 250 + sway, ROOM.floorBottom);
  ctx.lineTo(ROOM.porthole.cx - 170 + sway, ROOM.floorBottom);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const BOOK_COLORS = ["#7a3b2e", "#2e5a6b", "#6b5a2e", "#3d6b4f", "#5a3d6b", "#8a5a2e", "#33526e", "#74384a"];

export function drawBookshelf(ctx, state, hoverId) {
  const shelf = ROOM.bookshelf;
  fillRounded(ctx, shelf.x, shelf.y, shelf.w, shelf.h, 6, verticalGradient(ctx, shelf.x, shelf.y, shelf.w, shelf.h, [
    [0, "#4a2f1a"], [1, "#2e1c0e"],
  ]));
  strokeRounded(ctx, shelf.x, shelf.y, shelf.w, shelf.h, 6, "#1c1006", 3);
  const shelfRows = 4;
  for (let row = 0; row < shelfRows; row += 1) {
    const shelfY = shelf.y + 18 + row * 90;
    ctx.fillStyle = "#241407";
    ctx.fillRect(shelf.x + 10, shelfY, shelf.w - 20, 72);
    drawBookRow(ctx, shelf.x + 16, shelfY + 70, shelf.w - 32, row);
    ctx.fillStyle = "#5a3d26";
    ctx.fillRect(shelf.x + 6, shelfY + 70, shelf.w - 12, 8);
  }
  // The one book that matters leans out, gilt title catching the lamp.
  const bookX = shelf.x + 118;
  const bookY = shelf.y + 108;
  ctx.save();
  ctx.translate(bookX, bookY + 62);
  ctx.rotate(-0.06);
  fillRounded(ctx, -13, -62, 26, 62, 3, "#274d5c");
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(-13, -52, 26, 3);
  ctx.fillRect(-13, -14, 26, 3);
  drawKeeperSymbol(ctx, "star", 0, -33, 8, PALETTE.brassBright);
  ctx.restore();
  if (hoverId === "bookshelf") strokeRounded(ctx, shelf.x - 3, shelf.y - 3, shelf.w + 6, shelf.h + 6, 8, "rgba(232,200,126,0.75)", 2.5);
  drawBrassPlaque(ctx, shelf.x + 28, shelf.y + shelf.h + 6, 134, 20, "KEEPER'S BOOKS", { fontSize: 11 });
}

function drawBookRow(ctx, x, baseY, width, rowSeed) {
  let cursor = x;
  let index = rowSeed * 17;
  while (cursor < x + width - 14) {
    const bookW = 11 + ((index * 37) % 9);
    const bookH = 46 + ((index * 53) % 20);
    const color = BOOK_COLORS[index % BOOK_COLORS.length];
    fillRounded(ctx, cursor, baseY - bookH, bookW, bookH, 2, color);
    ctx.fillStyle = "rgba(232,220,192,0.75)";
    ctx.fillRect(cursor + 2, baseY - bookH + 6, bookW - 4, 2);
    ctx.fillRect(cursor + 2, baseY - 10, bookW - 4, 2);
    cursor += bookW + 3;
    index += 1;
  }
}

export function drawStoppedClock(ctx, state, timeMs, hoverId) {
  const { cx, cy, r } = ROOM.clock;
  radialGlow(ctx, cx, cy, r + 46, "rgba(255,180,94,0.55)", 0.32);
  ctx.beginPath();
  ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
  ctx.fillStyle = "#3d2817";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = verticalGradient(ctx, cx, cy - r, r * 2, r * 2, [[0, "#f0e4c8"], [1, "#d8c49c"]]);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let hour = 0; hour < 12; hour += 1) {
    const angle = (hour / 12) * Math.PI * 2;
    const inner = hour % 3 === 0 ? r - 13 : r - 8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(angle) * inner, cy - Math.cos(angle) * inner);
    ctx.lineTo(cx + Math.sin(angle) * (r - 4), cy - Math.cos(angle) * (r - 4));
    ctx.strokeStyle = "#4a3512";
    ctx.lineWidth = hour % 3 === 0 ? 3.4 : 1.8;
    ctx.stroke();
  }
  // Frozen at 7:24 — the room's first clue, in plain sight.
  drawClockHand(ctx, cx, cy, (7.4 / 12) * Math.PI * 2, r * 0.52, 6, "#2a1d08");
  drawClockHand(ctx, cx, cy, (24 / 60) * Math.PI * 2, r * 0.78, 4, "#2a1d08");
  const twitch = Math.sin(timeMs / 340) > 0.96 ? 0.05 : 0;
  drawClockHand(ctx, cx, cy, (41 / 60) * Math.PI * 2 + twitch, r * 0.84, 1.6, "#a33b2e");
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fill();
  drawText(ctx, "7:24", cx, cy + r + 20, { font: "bold 15px Georgia, serif", color: PALETTE.parchmentDim, align: "center", alpha: state.sawClock ? 1 : 0.55 });
  if (hoverId === "clock") {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 11, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(232,200,126,0.8)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function drawClockHand(ctx, cx, cy, angle, length, width, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(angle) * length, cy - Math.cos(angle) * length);
  ctx.stroke();
  ctx.restore();
}

export function drawDeskAndDrawer(ctx, state, dialValues, timeMs, hoverId) {
  const desk = ROOM.desk;
  // Lamp first, so its glow sits behind the desk edge.
  const lampX = desk.x + desk.w - 34;
  const lampY = desk.y - 58;
  radialGlow(ctx, lampX, lampY, 165, "rgba(255,180,94,0.8)", 0.52 + Math.sin(timeMs / 900) * 0.05 + Math.sin(timeMs / 137) * 0.045);
  ctx.fillStyle = "#2c1c10";
  ctx.fillRect(lampX - 3, lampY, 6, 58);
  ctx.beginPath();
  ctx.moveTo(lampX - 26, lampY + 4);
  ctx.lineTo(lampX + 26, lampY + 4);
  ctx.lineTo(lampX + 13, lampY - 30);
  ctx.lineTo(lampX - 13, lampY - 30);
  ctx.closePath();
  ctx.fillStyle = verticalGradient(ctx, lampX, lampY - 30, 52, 34, [[0, "#f4c87e"], [1, "#c97e3a"]]);
  ctx.fill();

  // Tide chart paper, weighted by a brass shell.
  ctx.save();
  ctx.translate(desk.x + 62, desk.y - 8);
  ctx.rotate(-0.05);
  fillRounded(ctx, -52, -20, 104, 40, 3, PALETTE.parchment);
  ctx.strokeStyle = "rgba(90,70,40,0.6)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-42, -8 + i * 11);
    ctx.bezierCurveTo(-14, -14 + i * 11, 14, -2 + i * 11, 42, -8 + i * 11);
    ctx.stroke();
  }
  drawText(ctx, "TIDE CHART", 0, -27, { font: "bold 10px Georgia, serif", color: PALETTE.parchmentDim, align: "center" });
  ctx.restore();
  drawKeeperSymbol(ctx, "shell", desk.x + 128, desk.y - 14, 11, PALETTE.brass);

  // Desk body and legs.
  fillRounded(ctx, desk.x, desk.y, desk.w, 18, 4, "#5a3d26");
  ctx.fillStyle = "#3d2817";
  ctx.fillRect(desk.x + 10, desk.y + 18, 16, desk.h - 18);
  ctx.fillRect(desk.x + desk.w - 26, desk.y + 18, 16, desk.h - 18);
  ctx.fillStyle = "#462d19";
  ctx.fillRect(desk.x + 10, desk.y + 18, desk.w - 20, desk.h - 30);

  drawDrawerFront(ctx, state, dialValues, hoverId);
}

function drawDrawerFront(ctx, state, dialValues, hoverId) {
  const drawer = ROOM.drawer;
  const slide = state.drawerOpen ? 16 : 0;
  fillRounded(ctx, drawer.x, drawer.y + slide, drawer.w, drawer.h, 6, verticalGradient(ctx, drawer.x, drawer.y, drawer.w, drawer.h, [
    [0, "#6b4a2c"], [1, "#4a3018"],
  ]));
  strokeRounded(ctx, drawer.x, drawer.y + slide, drawer.w, drawer.h, 6, "#241407", 2.5);
  if (state.drawerOpen) {
    ctx.fillStyle = "#170d04";
    ctx.fillRect(drawer.x + 8, drawer.y - 4, drawer.w - 16, 14);
    drawText(ctx, "drawer open — key & note taken", drawer.x + drawer.w / 2, drawer.y + slide + drawer.h / 2, {
      font: "italic 14px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
    });
  } else {
    drawText(ctx, "DIAL LOCK", drawer.x + 16, drawer.y + 16, { font: "bold 11px Georgia, serif", color: PALETTE.brassBright });
    dialValues.forEach((value, index) => {
      const cx = drawer.x + 52 + index * 46;
      const cy = drawer.y + 42;
      ctx.beginPath();
      ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.fillStyle = verticalGradient(ctx, cx, cy - 19, 38, 38, [[0, "#e8c87e"], [1, "#8a6c34"]]);
      ctx.fill();
      ctx.strokeStyle = "#4a3512";
      ctx.lineWidth = 2;
      ctx.stroke();
      drawText(ctx, String(value), cx, cy + 1, { font: "bold 21px Georgia, serif", color: "#2a1d08", align: "center" });
    });
    drawPadlockIcon(ctx, drawer.x + drawer.w - 26, drawer.y + 40, 17, false);
  }
  if (hoverId === "drawer") strokeRounded(ctx, drawer.x - 3, drawer.y - 3, drawer.w + 6, drawer.h + 6, 8, "rgba(232,200,126,0.8)", 2.5);
}

export function drawPorthole(ctx, state, timeMs, hoverId) {
  const { cx, cy, r } = ROOM.porthole;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = verticalGradient(ctx, cx, cy - r, r * 2, r * 2, [
    [0, "#0a2e44"], [0.52, "#0e4258"], [0.56, "#12607a"], [1, "#08303f"],
  ]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Moon and its reflection.
  radialGlow(ctx, cx + 34, cy - 42, 58, "rgba(220,244,236,0.9)", 0.75);
  ctx.beginPath();
  ctx.arc(cx + 34, cy - 42, 21, 0, Math.PI * 2);
  ctx.fillStyle = "#eef6e8";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 27, cy - 48, 4.5, 0, Math.PI * 2);
  ctx.arc(cx + 41, cy - 34, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(160,180,170,0.55)";
  ctx.fill();
  // Stars.
  ctx.fillStyle = "#d9f4ec";
  for (let i = 0; i < 26; i += 1) {
    const sx = cx - r + ((i * 67) % (r * 2 - 16)) + 8;
    const sy = cy - r + ((i * 41) % 78) + 8;
    ctx.globalAlpha = 0.35 + ((i * 29) % 10) / 16;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  const flash = lightningFlash(timeMs);
  if (flash > 0) {
    ctx.fillStyle = `rgba(215,238,255,${0.55 * flash})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // Storm swell: black wave shoulders rolling past the glass.
  ctx.fillStyle = "rgba(3,18,28,0.85)";
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  for (let x = -r; x <= r; x += 10) {
    const y = cy + 44 + Math.sin(x / 34 + timeMs / 640) * 13 + Math.sin(x / 13 - timeMs / 410) * 5;
    ctx.lineTo(cx + x, y);
  }
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();
  drawSeaShimmer(ctx, ROOM.porthole, timeMs);
  drawPortholeFish(ctx, ROOM.porthole, timeMs);
  // A distant lighthouse on its rock, sweeping its beam across the sea.
  ctx.save();
  const rockX = cx - 62;
  const rockY = cy + 16;
  ctx.fillStyle = "#06222e";
  ctx.beginPath();
  ctx.moveTo(rockX - 26, rockY + 16);
  ctx.lineTo(rockX - 8, rockY - 4);
  ctx.lineTo(rockX + 16, rockY - 2);
  ctx.lineTo(rockX + 28, rockY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d8e4da";
  ctx.fillRect(rockX - 5, rockY - 34, 11, 32);
  ctx.fillStyle = "#a33b2e";
  ctx.fillRect(rockX - 5, rockY - 26, 11, 7);
  ctx.fillRect(rockX - 5, rockY - 12, 11, 7);
  ctx.fillStyle = "#241407";
  ctx.fillRect(rockX - 7, rockY - 40, 15, 7);
  const beamAngle = Math.sin(timeMs / 5200) * 0.5 - 0.12;
  const beamGrad = ctx.createLinearGradient(rockX, rockY - 36, rockX + Math.cos(beamAngle) * 150, rockY - 36 + Math.sin(beamAngle) * 150);
  beamGrad.addColorStop(0, "rgba(255,236,180,0.55)");
  beamGrad.addColorStop(1, "rgba(255,236,180,0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(rockX + 2, rockY - 36);
  ctx.lineTo(rockX + Math.cos(beamAngle - 0.09) * 155, rockY - 36 + Math.sin(beamAngle - 0.09) * 155);
  ctx.lineTo(rockX + Math.cos(beamAngle + 0.09) * 155, rockY - 36 + Math.sin(beamAngle + 0.09) * 155);
  ctx.closePath();
  ctx.fill();
  radialGlow(ctx, rockX, rockY - 36, 17, "rgba(255,236,180,0.95)", 0.85);
  ctx.restore();
  // Rain streaks on the glass.
  ctx.strokeStyle = "rgba(200,235,230,0.35)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 15; i += 1) {
    const x = cx - 72 + i * 10.5 + Math.sin(timeMs / 700 + i * 2.1) * 3;
    const y = cy - 58 + ((timeMs / 14 + i * 53) % 120);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 17);
    ctx.stroke();
  }
  ctx.restore();

  // Brass rim with rivets.
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.strokeStyle = verticalGradient(ctx, cx, cy - r, r * 2, r * 2, [[0, "#e8c87e"], [1, "#8a6c34"]]);
  ctx.lineWidth = 17;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * (r + 9), cy + Math.sin(angle) * (r + 9), 3.6, 0, Math.PI * 2);
    ctx.fillStyle = "#4a3512";
    ctx.fill();
  }
  if (hoverId === "porthole") {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 20, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(232,200,126,0.8)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

export function drawTideGauge(ctx, timeMs) {
  const gauge = ROOM.tideGauge;
  fillRounded(ctx, gauge.x, gauge.y, gauge.w, gauge.h, 8, "#10262f");
  strokeRounded(ctx, gauge.x, gauge.y, gauge.w, gauge.h, 8, PALETTE.brassDark, 2);
  const level = 0.72 + Math.sin(timeMs / 3600) * 0.05;
  const fillH = (gauge.h - 16) * level;
  fillRounded(ctx, gauge.x + 5, gauge.y + gauge.h - 8 - fillH, gauge.w - 10, fillH, 5, "#1d7a8a");
  drawText(ctx, "TIDE", gauge.x + gauge.w / 2, gauge.y - 14, { font: "bold 11px Georgia, serif", color: PALETTE.parchmentDim, align: "center" });
  // Brass tick marks and a red high-water line instead of clipped text.
  ctx.fillStyle = "rgba(232,200,126,0.8)";
  for (let i = 0; i < 5; i += 1) ctx.fillRect(gauge.x + 2, gauge.y + 14 + i * 42, 6, 2);
  ctx.fillStyle = PALETTE.danger;
  ctx.fillRect(gauge.x + 2, gauge.y + 26, gauge.w - 4, 2.6);
}

export function drawTideTank(ctx, state, waterLevel, timeMs, hoverId) {
  const tank = ROOM.tank;
  // Stand.
  ctx.fillStyle = "#2c1c10";
  ctx.fillRect(tank.x + 8, tank.y + tank.h, 14, 14);
  ctx.fillRect(tank.x + tank.w - 22, tank.y + tank.h, 14, 14);
  fillRounded(ctx, tank.x - 4, tank.y + tank.h - 6, tank.w + 8, 12, 4, "#3d2817");

  const innerTop = tank.y + 10;
  const innerBottom = tank.y + tank.h - 12;
  const waterTop = innerBottom - (innerBottom - innerTop) * waterLevel;
  ctx.save();
  roundedRect(ctx, tank.x, tank.y, tank.w, tank.h, 8);
  ctx.clip();
  ctx.fillStyle = "rgba(16,44,54,0.92)";
  ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
  if (waterLevel > 0.02) {
    ctx.fillStyle = verticalGradient(ctx, tank.x, waterTop, tank.w, innerBottom - waterTop, [
      [0, "rgba(64,178,190,0.78)"], [1, "rgba(14,80,102,0.92)"],
    ]);
    ctx.fillRect(tank.x, waterTop, tank.w, innerBottom - waterTop);
    // Surface ripple.
    ctx.strokeStyle = "rgba(210,245,240,0.85)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = tank.x; x <= tank.x + tank.w; x += 8) {
      const y = waterTop + Math.sin(x / 22 + timeMs / 380) * 2.2;
      if (x === tank.x) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Pebbles and a sunken shell bed.
  for (let i = 0; i < 16; i += 1) {
    const px = tank.x + 14 + ((i * 53) % (tank.w - 28));
    const py = innerBottom - 4 - ((i * 29) % 12);
    ctx.beginPath();
    ctx.ellipse(px, py, 8 + (i % 4) * 2.4, 4.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? "#7a8a86" : "#54655f";
    ctx.fill();
  }
  // The wheel handle rests on the bed, visible through the water from the
  // start — a promise the room makes early and pays off when drained.
  if (!state.tankDrained) drawWheelHandleShape(ctx, tank.x + 62, innerBottom - 22, 1, "rgba(232,200,126,0.95)");
  if (state.tankDrained) {
    drawText(ctx, "WAVE = 7", tank.x + 88, tank.y + 44, {
      font: "bold 27px Georgia, serif", color: "rgba(210,245,240,0.92)", align: "center",
    });
    drawText(ctx, "etched in the glass", tank.x + 88, tank.y + 70, {
      font: "italic 13px Georgia, serif", color: "rgba(190,220,214,0.8)", align: "center",
    });
  }
  // Swaying seaweed and one slow jellyfish give the tank its own life.
  ctx.save();
  ctx.strokeStyle = "rgba(64,170,120,0.75)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = 0; i < 5; i += 1) {
    const baseX = tank.x + 24 + i * 42;
    const sway = Math.sin(timeMs / 1100 + i * 1.6) * 7;
    ctx.beginPath();
    ctx.moveTo(baseX, innerBottom - 2);
    ctx.quadraticCurveTo(baseX + sway, innerBottom - 34, baseX + sway * 1.7, innerBottom - 58 - (i % 3) * 9);
    ctx.stroke();
  }
  if (waterLevel > 0.3) {
    const jx = tank.x + tank.w - 52 + Math.sin(timeMs / 2400) * 12;
    const jy = waterTop + 44 + Math.sin(timeMs / 1500) * 7;
    radialGlow(ctx, jx, jy, 30, "rgba(255,158,203,0.75)", 0.5);
    ctx.beginPath();
    ctx.arc(jx, jy, 13, Math.PI, 0);
    ctx.fillStyle = "rgba(255,180,215,0.85)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,180,215,0.7)";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(jx + i * 5, jy + 1);
      ctx.quadraticCurveTo(jx + i * 5 + Math.sin(timeMs / 500 + i) * 3, jy + 13, jx + i * 5, jy + 24);
      ctx.stroke();
    }
  }
  ctx.restore();
  drawTankBubbles(ctx, tank, waterTop, timeMs);
  // Glass sheen.
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = "#e8fff8";
  ctx.beginPath();
  ctx.moveTo(tank.x + 26, tank.y);
  ctx.lineTo(tank.x + 74, tank.y);
  ctx.lineTo(tank.x + 34, tank.y + tank.h);
  ctx.lineTo(tank.x + 4, tank.y + tank.h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  strokeRounded(ctx, tank.x, tank.y, tank.w, tank.h, 8, "#7fb3ad", 3);
  strokeRounded(ctx, tank.x - 3, tank.y - 3, tank.w + 6, tank.h + 6, 10, PALETTE.brassDark, 2);
  drawBrassPlaque(ctx, tank.x + 34, tank.y - 26, 148, 20, "TIDE TANK", { fontSize: 11 });
  if (hoverId === "tank") strokeRounded(ctx, tank.x - 6, tank.y - 6, tank.w + 12, tank.h + 12, 12, "rgba(232,200,126,0.8)", 2.5);

  drawValveWheel(ctx, state, timeMs, hoverId);
}

export function drawWheelHandleShape(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-26, 8);
  ctx.lineTo(18, -12);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillRect(-36, -2, 17, 17);
  ctx.beginPath();
  ctx.arc(27, -16, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#17333d";
  ctx.beginPath();
  ctx.arc(27, -16, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawValveWheel(ctx, state, timeMs, hoverId) {
  const { cx, cy, r } = ROOM.valve;
  // Pipe from tank to valve.
  ctx.fillStyle = "#54655f";
  ctx.fillRect(ROOM.tank.x + ROOM.tank.w - 6, cy - 7, cx - (ROOM.tank.x + ROOM.tank.w) + 6, 14);
  const angle = state.tankDrained ? timeMs / 900 : state.valveOiled ? 0.5 : 0.12;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.tankDrained ? 2.4 : angle);
  ctx.strokeStyle = state.valveOiled || state.tankDrained ? "#b5543a" : "#7a4a34";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  ctx.restore();
  const valveLabel = state.tankDrained ? "valve · drained" : state.valveOiled ? "oiled — turn me" : "rusted valve";
  fillRounded(ctx, cx - 52, cy + r + 8, 104, 20, 10, "rgba(8,22,29,0.82)");
  drawText(ctx, valveLabel, cx, cy + r + 18.5, {
    font: "italic 12px Georgia, serif", color: PALETTE.parchment, align: "center",
  });
  if (hoverId === "valve") {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(232,200,126,0.85)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

export function drawGlassCabinet(ctx, state, hoverId) {
  const cab = ROOM.cabinet;
  fillRounded(ctx, cab.x, cab.y, cab.w, cab.h, 7, verticalGradient(ctx, cab.x, cab.y, cab.w, cab.h, [
    [0, "#4a2f1a"], [1, "#2e1c0e"],
  ]));
  strokeRounded(ctx, cab.x, cab.y, cab.w, cab.h, 7, "#1c1006", 3);
  const glass = { x: cab.x + 14, y: cab.y + 16, w: cab.w - 28, h: cab.h - 52 };
  fillRounded(ctx, glass.x, glass.y, glass.w, glass.h, 5, "rgba(120,190,190,0.16)");
  // Shelves with bottles and the oil can, glinting behind glass.
  ctx.fillStyle = "#5a3d26";
  ctx.fillRect(glass.x, glass.y + 62, glass.w, 6);
  ctx.fillRect(glass.x, glass.y + 116, glass.w, 6);
  drawBottle(ctx, glass.x + 28, glass.y + 62, "#2e6b5a");
  drawBottle(ctx, glass.x + 58, glass.y + 62, "#6b4a2e");
  drawBottle(ctx, glass.x + 118, glass.y + 62, "#33526e");
  if (!state.cabinetOpen) drawOilCanShape(ctx, glass.x + glass.w / 2, glass.y + 116, 1.05);
  else {
    drawBottle(ctx, glass.x + 34, glass.y + 116, "#74384a");
    drawBottle(ctx, glass.x + glass.w - 34, glass.y + 116, "#3d6b4f");
    drawText(ctx, "oil can taken", glass.x + glass.w / 2, glass.y + 100, {
      font: "italic 13px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
    });
  }
  if (!state.cabinetOpen) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = "#e8fff8";
    ctx.beginPath();
    ctx.moveTo(glass.x + 18, glass.y);
    ctx.lineTo(glass.x + 58, glass.y);
    ctx.lineTo(glass.x + 24, glass.y + glass.h);
    ctx.lineTo(glass.x, glass.y + glass.h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  strokeRounded(ctx, glass.x, glass.y, glass.w, glass.h, 5, "rgba(160,210,205,0.65)", 2);
  drawPadlockIcon(ctx, cab.x + cab.w - 24, cab.y + cab.h - 22, 13, state.cabinetOpen);
  drawText(ctx, state.cabinetOpen ? "cabinet open" : "locked cabinet", cab.x + 16, cab.y + cab.h - 20, {
    font: "italic 13px Georgia, serif", color: PALETTE.parchmentDim,
  });
  if (hoverId === "cabinet") strokeRounded(ctx, cab.x - 3, cab.y - 3, cab.w + 6, cab.h + 6, 9, "rgba(232,200,126,0.8)", 2.5);
}

function drawBottle(ctx, cx, baseY, color) {
  ctx.fillStyle = color;
  fillRounded(ctx, cx - 10, baseY - 40, 20, 40, 5, color);
  ctx.fillRect(cx - 4, baseY - 52, 8, 14);
  ctx.fillStyle = "rgba(232,220,192,0.85)";
  ctx.fillRect(cx - 7, baseY - 30, 14, 15);
}

export function drawOilCanShape(ctx, cx, baseY, scale) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  fillRounded(ctx, -19, -38, 38, 38, 6, verticalGradient(ctx, -19, -38, 38, 38, [[0, "#c97e3a"], [1, "#8a4f1e"]]));
  ctx.beginPath();
  ctx.moveTo(-6, -38);
  ctx.lineTo(20, -62);
  ctx.lineTo(26, -56);
  ctx.lineTo(6, -34);
  ctx.closePath();
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-24, -20, 11, Math.PI * 0.5, Math.PI * 1.55);
  ctx.stroke();
  drawKeeperSymbol(ctx, "wave", 0, -19, 9, "#fff2d8");
  ctx.restore();
}

export function drawWallSafe(ctx, state, safeEntry, hoverId) {
  const safe = ROOM.safe;
  fillRounded(ctx, safe.x, safe.y, safe.w, safe.h, 9, verticalGradient(ctx, safe.x, safe.y, safe.w, safe.h, [
    [0, "#33454e"], [0.5, "#22343e"], [1, "#16242c"],
  ]));
  strokeRounded(ctx, safe.x, safe.y, safe.w, safe.h, 9, "#0a161c", 3.5);
  strokeRounded(ctx, safe.x + 10, safe.y + 10, safe.w - 20, safe.h - 20, 7, "rgba(201,164,92,0.55)", 2);
  drawBrassPlaque(ctx, safe.x + 26, safe.y + 18, safe.w - 52, 22, "WALL SAFE", { fontSize: 12, lit: state.safeOpen });
  if (state.safeOpen) {
    fillRounded(ctx, safe.x + 24, safe.y + 52, safe.w - 48, 66, 6, "#0a161c");
    ctx.save();
    ctx.translate(safe.x + safe.w / 2, safe.y + 72);
    ctx.rotate(-0.04);
    fillRounded(ctx, -42, -13, 84, 26, 3, PALETTE.parchment);
    drawText(ctx, "STAR = 4", 0, 1, { font: "bold 13px Georgia, serif", color: "#3a2a14", align: "center" });
    ctx.restore();
    drawText(ctx, "brass key taken", safe.x + safe.w / 2, safe.y + 102, {
      font: "italic 14px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
    });
  } else {
    const symbols = ["moon", "wave", "star", "shell"];
    symbols.forEach((symbol, index) => {
      const bx = safe.x + 22 + index * 38;
      const by = safe.y + 56;
      const pressed = safeEntry.includes(symbol);
      fillRounded(ctx, bx, by, 32, 40, 7, pressed ? "#c9a45c" : "#2c424e");
      strokeRounded(ctx, bx, by, 32, 40, 7, pressed ? PALETTE.brassBright : "rgba(160,210,205,0.5)", 2);
      drawKeeperSymbol(ctx, symbol, bx + 16, by + 20, 11, pressed ? "#2a1d08" : PALETTE.brassBright);
    });
    if (!state.safeCleaned) {
      // Forty years of lamp grime bury the buttons until an oily rag lifts it.
      fillRounded(ctx, safe.x + 16, safe.y + 50, safe.w - 32, 52, 8, "rgba(58,44,20,0.72)");
      drawText(ctx, "grimed over", safe.x + safe.w / 2, safe.y + 76, {
        font: "italic bold 14px Georgia, serif", color: "#d8c49c", align: "center",
      });
    }
    drawText(ctx, !state.safeCleaned ? "clean the buttons first" : safeEntry.length ? `order so far: ${safeEntry.join(" → ")}` : "press 4 symbols in order", safe.x + safe.w / 2, safe.y + 118, {
      font: "italic 12.5px Georgia, serif", color: PALETTE.parchmentDim, align: "center",
    });
  }
  drawPadlockIcon(ctx, safe.x + safe.w / 2, safe.y + safe.h - 22, 14, state.safeOpen);
  if (hoverId === "safe") strokeRounded(ctx, safe.x - 3, safe.y - 3, safe.w + 6, safe.h + 6, 11, "rgba(232,200,126,0.8)", 2.5);
}

export function drawShellRug(ctx, state, hoverId) {
  const rug = ROOM.rug;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(rug.cx, rug.cy, rug.rx, rug.ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = verticalGradient(ctx, rug.cx, rug.cy - rug.ry, rug.rx * 2, rug.ry * 2, [
    [0, "#5c2e35"], [1, "#3d1e26"],
  ]);
  ctx.fill();
  ctx.strokeStyle = "rgba(201,164,92,0.8)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(rug.cx, rug.cy, rug.rx - 22, rug.ry - 10, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(201,164,92,0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Nine woven shells around one pearl: SHELL = 9, hidden in plain sight.
  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2;
    const x = rug.cx + Math.cos(angle) * (rug.rx - 58);
    const y = rug.cy + Math.sin(angle) * (rug.ry - 16);
    drawKeeperSymbol(ctx, "shell", x, y, 13, "rgba(232,200,126,0.92)");
  }
  ctx.beginPath();
  ctx.arc(rug.cx, rug.cy, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#f2ead8";
  ctx.fill();
  radialGlow(ctx, rug.cx, rug.cy, 34, "rgba(242,234,216,0.8)", 0.4);
  ctx.restore();
  if (hoverId === "rug") {
    ctx.beginPath();
    ctx.ellipse(rug.cx, rug.cy, rug.rx + 5, rug.ry + 5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(232,200,126,0.8)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

export function drawHangingLantern(ctx, timeMs) {
  const sway = Math.sin(timeMs / 2400) * 5;
  const x = 262 + sway;
  const y = 118;
  ctx.strokeStyle = "rgba(20,30,36,0.9)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(262, ROOM.wallTop);
  ctx.lineTo(x, y - 18);
  ctx.stroke();
  radialGlow(ctx, x, y + 8, 112, "rgba(255,180,94,0.75)", 0.46 + Math.sin(timeMs / 230) * 0.05 + Math.sin(timeMs / 71) * 0.03);
  fillRounded(ctx, x - 15, y - 18, 30, 44, 7, "rgba(60,40,18,0.92)");
  fillRounded(ctx, x - 10, y - 11, 20, 30, 5, verticalGradient(ctx, x, y - 11, 20, 30, [[0, "#ffd98e"], [1, "#e08a3a"]]));
  // The flame itself, leaning and recovering in the draught.
  const lean = Math.sin(timeMs / 260) * 2.2 + Math.sin(timeMs / 97) * 1.1;
  const flameH = 15 + Math.sin(timeMs / 180) * 2.6;
  ctx.beginPath();
  ctx.moveTo(x - 4.6, y + 13);
  ctx.quadraticCurveTo(x - 4 + lean, y + 2, x + lean * 1.6, y + 13 - flameH);
  ctx.quadraticCurveTo(x + 4 + lean, y + 2, x + 4.6, y + 13);
  ctx.closePath();
  ctx.fillStyle = "#fff3cf";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + lean * 0.6, y + 9, 2.4, 4.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ffb84d";
  ctx.fill();
  ctx.fillStyle = "#241407";
  ctx.fillRect(x - 17, y - 22, 34, 6);
  ctx.fillRect(x - 17, y + 24, 34, 6);
}

// --- refined-edition room surfaces -----------------------------------
// Panel moulding on the stone wall: recessed rectangles catching the
// lantern light on their top edge, shadow below — architecture, not
// wallpaper.
function drawWallMoulding(ctx) {
  ctx.save();
  for (const x of [36, 330, 624, 918]) {
    const w = 268;
    const y = ROOM.wallTop + 26;
    const h = ROOM.floorTop - ROOM.wallTop - 64;
    ctx.strokeStyle = "rgba(0,0,0,0.34)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = "rgba(190,225,215,0.10)";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
    ctx.strokeStyle = "rgba(255,205,140,0.10)";
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

// Wood grain along the floorboards: long deterministic streaks that
// converge with the boards, plus knots — polished old timber.
function drawFloorWoodGrain(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, ROOM.floorTop, VIEW.width, ROOM.floorBottom - ROOM.floorTop);
  ctx.clip();
  let seed = 987654;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 90; i += 1) {
    const y = ROOM.floorTop + 6 + rand() * (ROOM.floorBottom - ROOM.floorTop - 10);
    const x = rand() * VIEW.width;
    const len = 60 + rand() * 220;
    const depth = (y - ROOM.floorTop) / (ROOM.floorBottom - ROOM.floorTop);
    ctx.strokeStyle = rand() > 0.45
      ? `rgba(20,10,4,${0.10 + depth * 0.16})`
      : `rgba(255,205,140,${0.04 + depth * 0.06})`;
    ctx.lineWidth = 1 + depth * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + len * 0.3, y + (rand() - 0.5) * 3, x + len * 0.7, y + (rand() - 0.5) * 3, x + len, y);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i += 1) {
    const x = 60 + rand() * (VIEW.width - 120);
    const y = ROOM.floorTop + 18 + rand() * (ROOM.floorBottom - ROOM.floorTop - 30);
    ctx.strokeStyle = "rgba(24,12,5,0.4)";
    ctx.lineWidth = 1.6;
    for (const r of [3, 6, 9.5]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.7, r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

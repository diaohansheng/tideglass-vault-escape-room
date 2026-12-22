// Painterly finish: the hand-painted surface layer over the flat shapes.
// Brush-stroke dabs on damp stone, cracks and salt bloom, wet floorboard
// reflections, contact shadows that ground every piece of furniture,
// diagonal glass sheen, verdigris patina on old brass, and a final
// split-tone grade with film grain. Everything is seeded deterministically
// so no frame ever shimmers, and every pass stays translucent enough that
// clues, locks and labels remain readable at thumbnail size.

import { ROOM, VIEW } from "./layout-and-hotspots.js";
import { roundedRect } from "./drawing-helpers.js";

function seededRandom(seed) {
  let value = seed % 2147483648;
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648;
    return value / 2147483648;
  };
}

// Short translucent brush dabs across the stone wall, cooler in shadow and
// warmer where the lanterns reach, plus hairline cracks and salt bloom
// creeping up from the skirting. Painted over the shell, under furniture.
export function drawPainterlyWallTexture(ctx) {
  const rand = seededRandom(20261222);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, ROOM.wallTop, VIEW.width, ROOM.floorTop - ROOM.wallTop);
  ctx.clip();
  const dabTones = [
    "rgba(70,130,140,0.10)", "rgba(38,84,98,0.12)", "rgba(16,44,56,0.14)",
    "rgba(96,150,148,0.07)", "rgba(201,164,92,0.05)",
  ];
  for (let i = 0; i < 900; i += 1) {
    const x = rand() * VIEW.width;
    const y = ROOM.wallTop + rand() * (ROOM.floorTop - ROOM.wallTop);
    const length = 14 + rand() * 46;
    const tilt = (rand() - 0.5) * 0.16;
    ctx.strokeStyle = dabTones[Math.floor(rand() * dabTones.length)];
    ctx.lineWidth = 3 + rand() * 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length, y + length * tilt);
    ctx.stroke();
  }
  // Hairline cracks wandering down from the picture rail.
  ctx.strokeStyle = "rgba(6,16,22,0.5)";
  for (const startX of [214, 520, 1018, 1246]) {
    let x = startX;
    let y = ROOM.wallTop + 10;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    while (y < ROOM.floorTop - 90) {
      x += (rand() - 0.5) * 26;
      y += 22 + rand() * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Salt bloom and damp tide-marks along the skirting.
  for (let i = 0; i < 130; i += 1) {
    const x = rand() * VIEW.width;
    const y = ROOM.floorTop - rand() * rand() * 74;
    const radius = 3 + rand() * 13;
    const bloom = ctx.createRadialGradient(x, y, 0, x, y, radius);
    bloom.addColorStop(0, rand() > 0.45 ? "rgba(196,220,205,0.13)" : "rgba(10,34,40,0.20)");
    bloom.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Plank-by-plank tone variation, knots, and the wet vertical smears where
// the porthole moon, desk lamp and door brass reflect in damp boards.
export function drawPainterlyFloorTexture(ctx, timeMs) {
  const rand = seededRandom(71224);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, ROOM.floorTop, VIEW.width, ROOM.floorBottom - ROOM.floorTop);
  ctx.clip();
  for (let i = 0; i < 260; i += 1) {
    const x = rand() * VIEW.width;
    const y = ROOM.floorTop + rand() * (ROOM.floorBottom - ROOM.floorTop);
    const length = 30 + rand() * 110;
    ctx.strokeStyle = rand() > 0.5 ? "rgba(146,102,58,0.10)" : "rgba(24,12,4,0.16)";
    ctx.lineWidth = 2 + rand() * 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length, y + (rand() - 0.5) * 5);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i += 1) {
    const x = rand() * VIEW.width;
    const y = ROOM.floorTop + 12 + rand() * (ROOM.floorBottom - ROOM.floorTop - 20);
    ctx.strokeStyle = "rgba(30,16,6,0.4)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y, 5 + rand() * 6, 2.4 + rand() * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Wet reflection smears: broken vertical streaks under each light.
  const shimmer = 0.75 + Math.sin(timeMs / 1400) * 0.25;
  for (const [cx, width, tone] of [
    [640, 150, "150,224,216"], [466, 74, "255,196,116"],
    [896, 116, "255,210,140"], [151, 84, "255,178,110"],
  ]) {
    for (let i = 0; i < 34; i += 1) {
      const x = cx + (rand() - 0.5) * width;
      const y = ROOM.floorTop + 8 + rand() * 96;
      const length = 12 + rand() * 42;
      ctx.strokeStyle = `rgba(${tone},${(0.05 + rand() * 0.10) * shimmer})`;
      ctx.lineWidth = 2 + rand() * 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 6, y + length);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Ambient-occlusion contact shadows: soft dark pools where furniture,
// tank and door meet the floor, and offset wall shadows behind the
// cabinet and safe, so nothing floats on the back wall.
export function drawContactShadows(ctx) {
  ctx.save();
  const pools = [
    [151, 504, 128, 17], [392, 514, 150, 18], [640, 514, 140, 17],
    [896, 514, 142, 18], [620, 600, 330, 20], [302, 566, 62, 13],
  ];
  for (const [cx, cy, rx, ry] of pools) {
    const pool = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    pool.addColorStop(0, "rgba(0,0,0,0.42)");
    pool.addColorStop(0.7, "rgba(0,0,0,0.20)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const box of [ROOM.cabinet, ROOM.safe, ROOM.bookshelf, ROOM.desk]) {
    const shade = ctx.createLinearGradient(box.x, box.y, box.x + box.w + 26, box.y);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,0.30)");
    ctx.fillStyle = shade;
    ctx.fillRect(box.x + box.w - 6, box.y + 10, 30, box.h - 6);
    ctx.fillStyle = "rgba(0,0,0,0.26)";
    ctx.fillRect(box.x + 8, box.y + box.h - 2, box.w, 12);
  }
  ctx.restore();
}

// Diagonal sheen bands on every glass surface and verdigris patina
// freckling the door brass: the two cues that sell glass and old metal.
export function drawGlassAndBrassFinish(ctx, timeMs) {
  ctx.save();
  const sheenAlpha = 0.10 + Math.sin(timeMs / 2100) * 0.025;
  const glassPanes = [
    { ...ROOM.tank, r: 14 }, { x: ROOM.cabinet.x + 12, y: ROOM.cabinet.y + 12, w: ROOM.cabinet.w - 24, h: ROOM.cabinet.h - 24, r: 10 },
  ];
  for (const pane of glassPanes) {
    ctx.save();
    roundedRect(ctx, pane.x, pane.y, pane.w, pane.h, pane.r);
    ctx.clip();
    for (const [offset, width, alpha] of [[0.18, 0.16, sheenAlpha], [0.52, 0.07, sheenAlpha * 0.7]]) {
      const band = ctx.createLinearGradient(pane.x + pane.w * offset, pane.y, pane.x + pane.w * (offset + width + 0.3), pane.y + pane.h);
      band.addColorStop(0, "rgba(220,245,240,0)");
      band.addColorStop(0.5, `rgba(220,245,240,${alpha})`);
      band.addColorStop(1, "rgba(220,245,240,0)");
      ctx.fillStyle = band;
      ctx.fillRect(pane.x, pane.y, pane.w, pane.h);
    }
    ctx.restore();
  }
  // Porthole glass: a crescent highlight riding the upper-left rim.
  ctx.save();
  ctx.beginPath();
  ctx.arc(ROOM.porthole.cx, ROOM.porthole.cy, ROOM.porthole.r - 8, 0, Math.PI * 2);
  ctx.clip();
  const crescent = ctx.createLinearGradient(
    ROOM.porthole.cx - ROOM.porthole.r, ROOM.porthole.cy - ROOM.porthole.r,
    ROOM.porthole.cx + 30, ROOM.porthole.cy + 40,
  );
  crescent.addColorStop(0, `rgba(225,248,244,${sheenAlpha + 0.05})`);
  crescent.addColorStop(0.45, "rgba(225,248,244,0)");
  ctx.fillStyle = crescent;
  ctx.fillRect(ROOM.porthole.cx - ROOM.porthole.r, ROOM.porthole.cy - ROOM.porthole.r, ROOM.porthole.r * 2, ROOM.porthole.r * 2);
  ctx.restore();

  // Verdigris freckles and worn bright edges on the vault-door brass.
  const rand = seededRandom(1911);
  for (let i = 0; i < 150; i += 1) {
    const onFrame = rand() > 0.4;
    const x = onFrame
      ? ROOM.door.x + (rand() > 0.5 ? rand() * 16 : ROOM.door.w - rand() * 16)
      : ROOM.tideWheel.cx + Math.cos(rand() * Math.PI * 2) * ROOM.tideWheel.r;
    const y = onFrame
      ? ROOM.door.y + rand() * ROOM.door.h
      : ROOM.tideWheel.cy + Math.sin(rand() * Math.PI * 2) * ROOM.tideWheel.r;
    ctx.fillStyle = rand() > 0.35 ? "rgba(84,168,150,0.20)" : "rgba(52,40,18,0.28)";
    ctx.beginPath();
    ctx.arc(x, y, 1 + rand() * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,232,178,0.5)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(ROOM.tideWheel.cx, ROOM.tideWheel.cy, ROOM.tideWheel.r - 3, Math.PI * 1.05, Math.PI * 1.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ROOM.door.x + 3, ROOM.door.y + ROOM.door.h - 6);
  ctx.lineTo(ROOM.door.x + 3, ROOM.door.y + 8);
  ctx.stroke();
  ctx.restore();
}

let grainPattern = null;
function filmGrainPattern(ctx) {
  if (grainPattern) return grainPattern;
  const tile = document.createElement("canvas");
  tile.width = 256;
  tile.height = 256;
  const tileCtx = tile.getContext("2d");
  const rand = seededRandom(4242);
  const image = tileCtx.createImageData(256, 256);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.floor(rand() * 255);
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  tileCtx.putImageData(image, 0, 0);
  grainPattern = ctx.createPattern(tile, "repeat");
  return grainPattern;
}

// Final grade over the room only (never the HUD): cool shadows, warm
// highlights, a lifted centre so the door stays the focal point, deeper
// corners, and a whisper of film grain. Lightning lifts the highlights.
export function drawPainterlyGrade(ctx, flash = 0) {
  const top = ROOM.wallTop;
  const height = ROOM.floorBottom - top;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, top, VIEW.width, height);
  ctx.clip();
  const splitTone = ctx.createLinearGradient(0, top, 0, top + height);
  splitTone.addColorStop(0, "rgba(38,86,104,0.10)");
  splitTone.addColorStop(0.55, "rgba(0,0,0,0)");
  splitTone.addColorStop(1, "rgba(112,66,26,0.10)");
  ctx.fillStyle = splitTone;
  ctx.fillRect(0, top, VIEW.width, height);
  const centreLift = ctx.createRadialGradient(760, 320, 60, 760, 320, 620);
  centreLift.addColorStop(0, `rgba(255,226,170,${0.055 + flash * 0.05})`);
  centreLift.addColorStop(1, "rgba(255,226,170,0)");
  ctx.fillStyle = centreLift;
  ctx.fillRect(0, top, VIEW.width, height);
  const vignette = ctx.createRadialGradient(640, 340, 330, 640, 340, 820);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(2,8,12,0.42)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, top, VIEW.width, height);
  ctx.globalAlpha = 0.045;
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = filmGrainPattern(ctx);
  ctx.fillRect(0, top, VIEW.width, height);
  ctx.restore();
}

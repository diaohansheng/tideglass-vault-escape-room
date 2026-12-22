// Suspense dressing: a storm pressing on the glass, one warm lantern
// against cold moonlight, and the traces of the keeper who came before.
// Everything here is a pure function of time (and the mouse, for the
// portrait), so screenshots stay deterministic and honest.

import { ROOM, VIEW } from "./layout-and-hotspots.js";
import { fillRounded, strokeRounded, radialGlow, drawText } from "./drawing-helpers.js";

// A double lightning strike every eleven seconds. The screenshot preset
// freezes time at 5200ms, inside the first flash, so the cover catches
// the room the way the storm sees it.
export function lightningFlash(timeMs) {
  const phase = timeMs % 11000;
  if (phase >= 5050 && phase < 5250) return 1 - (phase - 5050) / 200;
  if (phase >= 5400 && phase < 5620) return 0.75 * (1 - (phase - 5400) / 220);
  return 0;
}

// The keeper's hand on the wall: tally marks counting tides, and one
// sentence nobody finished. Faint enough to find, clear enough to read.
export function drawKeeperScrawls(ctx) {
  ctx.save();
  ctx.strokeStyle = "rgba(216,230,226,0.5)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  // Tally marks beside the clock, grouped in fives, the last group short.
  for (let group = 0; group < 3; group += 1) {
    const gx = 438 + group * 34;
    const marks = group === 2 ? 3 : 5;
    for (let i = 0; i < marks; i += 1) {
      ctx.beginPath();
      ctx.moveTo(gx + i * 6, 196 + ((i * 7) % 3));
      ctx.lineTo(gx + i * 6 - 2, 216 - ((i * 5) % 3));
      ctx.stroke();
    }
    if (marks === 5) {
      ctx.beginPath();
      ctx.moveTo(gx - 3, 214);
      ctx.lineTo(gx + 27, 198);
      ctx.stroke();
    }
  }
  drawText(ctx, "the tide is listening", 472, 248, {
    font: "italic 17px Georgia, serif", color: "rgba(216,230,226,0.62)", align: "center",
  });
  drawText(ctx, "do not answer it", 472, 272, {
    font: "italic 15px Georgia, serif", color: "rgba(216,230,226,0.45)", align: "center",
  });
  // A second, older scrawl low by the tank, half eaten by damp.
  drawText(ctx, "it knocks three times", 352, 302, {
    font: "italic 14px Georgia, serif", color: "rgba(190,220,214,0.4)", align: "center",
  });
  ctx.restore();
}

// Cobwebs in the high corners where nobody has dusted for years.
export function drawCobwebs(ctx) {
  ctx.save();
  ctx.strokeStyle = "rgba(220,232,228,0.34)";
  ctx.lineWidth = 1.1;
  for (const [cx, cy, flip] of [[56, 128, 1], [1216, 128, -1], [246, 128, -1]]) {
    for (let i = 0; i <= 4; i += 1) {
      const angle = (i / 4) * Math.PI * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + flip * Math.cos(angle) * 62, cy + Math.sin(angle) * 62);
      ctx.stroke();
    }
    for (let ring = 1; ring <= 3; ring += 1) {
      ctx.beginPath();
      for (let i = 0; i <= 8; i += 1) {
        const angle = (i / 8) * Math.PI * 0.5;
        const sag = ring * 17 - Math.sin(angle * 2) * 4;
        const x = cx + flip * Math.cos(angle) * sag;
        const y = cy + Math.sin(angle) * sag;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The first keeper's portrait. The eyes follow the cursor — slowly,
// the way painted eyes should not.
export function drawKeeperPortrait(ctx, mouse, timeMs) {
  const frame = { x: 446, y: 96, w: 58, h: 76 };
  const cx = frame.x + frame.w / 2;
  fillRounded(ctx, frame.x - 5, frame.y - 5, frame.w + 10, frame.h + 10, 4, "#2c1c10");
  strokeRounded(ctx, frame.x - 5, frame.y - 5, frame.w + 10, frame.h + 10, 4, "rgba(201,164,92,0.65)", 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(frame.x, frame.y, frame.w, frame.h);
  ctx.clip();
  ctx.fillStyle = "#1a2e33";
  ctx.fillRect(frame.x, frame.y, frame.w, frame.h);
  // Shoulders and coat.
  ctx.fillStyle = "#101d24";
  ctx.beginPath();
  ctx.ellipse(cx, frame.y + frame.h + 8, 30, 30, 0, Math.PI, 0);
  ctx.fill();
  // Pale face, half lost to shadow.
  ctx.beginPath();
  ctx.ellipse(cx, frame.y + 32, 15, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#cbb99a";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 9, frame.y + 32, 12, 19, 0, -Math.PI / 2, Math.PI / 2);
  ctx.fillStyle = "rgba(10,20,26,0.55)";
  ctx.fill();
  // Beard.
  ctx.beginPath();
  ctx.ellipse(cx, frame.y + 47, 12, 10, 0, 0, Math.PI);
  ctx.fillStyle = "#5a5148";
  ctx.fill();
  // Eyes that track the visitor.
  const dx = Math.max(-1, Math.min(1, (mouse.x - cx) / 420));
  const dy = Math.max(-1, Math.min(1, (mouse.y - (frame.y + 30)) / 320));
  for (const side of [-1, 1]) {
    const ex = cx + side * 6.5;
    const ey = frame.y + 30;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 3.6, 2.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#e8e2d2";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + dx * 1.9, ey + dy * 1.4, 1.7, 0, Math.PI * 2);
    ctx.fillStyle = "#14100a";
    ctx.fill();
    // Heavy brow.
    ctx.strokeStyle = "rgba(40,32,22,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ex - 4.5, ey - 5);
    ctx.lineTo(ex + 4.5, ey - 4);
    ctx.stroke();
  }
  // Candle-glint varnish.
  ctx.globalAlpha = 0.1 + 0.04 * Math.sin(timeMs / 900);
  ctx.fillStyle = "#ffd98e";
  ctx.beginPath();
  ctx.moveTo(frame.x + 8, frame.y);
  ctx.lineTo(frame.x + 26, frame.y);
  ctx.lineTo(frame.x + 10, frame.y + frame.h);
  ctx.lineTo(frame.x, frame.y + frame.h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawText(ctx, "E. VANE · 1911", cx, frame.y + frame.h + 17, {
    font: "10px Georgia, serif", color: "rgba(216,200,170,0.55)", align: "center",
  });
}

// A chair nobody righted, and letters nobody sent.
export function drawFallenChairAndLetters(ctx) {
  ctx.save();
  ctx.translate(300, 566);
  ctx.rotate(1.42);
  ctx.fillStyle = "#33200f";
  ctx.fillRect(-26, -6, 52, 9);
  ctx.fillRect(-26, -44, 7, 40);
  ctx.fillRect(19, -44, 7, 40);
  ctx.fillRect(-26, -44, 52, 7);
  ctx.fillRect(-26, -26, 52, 6);
  ctx.fillRect(-23, 3, 6, 30);
  ctx.fillRect(17, 3, 6, 30);
  ctx.restore();
  ctx.save();
  for (const [x, y, rot] of [[356, 596, 0.2], [398, 606, -0.14], [338, 610, 0.5], [760, 600, -0.3]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    fillRounded(ctx, -24, -13, 48, 26, 2, "rgba(232,220,192,0.88)");
    ctx.strokeStyle = "rgba(90,70,40,0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-24, -13);
    ctx.lineTo(0, 2);
    ctx.lineTo(24, -13);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Cold fog breathing in under the vault door, thicker when it is shut.
export function drawDoorFog(ctx, timeMs, doorOpenProgress) {
  const door = ROOM.door;
  const strength = 1 - doorOpenProgress * 0.75;
  ctx.save();
  for (let i = 0; i < 7; i += 1) {
    const drift = ((timeMs / 60 + i * 47) % 150) - 75;
    const x = door.x + door.w / 2 + drift;
    const y = door.y + door.h - 6 + Math.sin(timeMs / 1300 + i * 1.8) * 5;
    const gradient = ctx.createRadialGradient(x, y, 4, x, y, 66);
    gradient.addColorStop(0, `rgba(190,224,228,${0.16 * strength})`);
    gradient.addColorStop(1, "rgba(190,224,228,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, 66, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// The final grade: vignette, cold edges, and the lightning wash.
// Applied over the room but under the HUD, so clues stay readable
// while the corners of the room fall away into the storm.
export function drawStormGrade(ctx, timeMs) {
  const flash = lightningFlash(timeMs);
  ctx.save();
  const vignette = ctx.createRadialGradient(640, 340, 330, 640, 340, 860);
  vignette.addColorStop(0, "rgba(2,8,14,0)");
  vignette.addColorStop(0.72, "rgba(2,8,14,0.22)");
  vignette.addColorStop(1, "rgba(1,5,10,0.62)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, ROOM.wallTop, VIEW.width, ROOM.floorBottom - ROOM.wallTop);
  // Cold blue creeping from the porthole side, warm dark on the other.
  const cold = ctx.createLinearGradient(430, 0, 860, 0);
  cold.addColorStop(0, "rgba(70,130,180,0)");
  cold.addColorStop(0.5, "rgba(70,130,180,0.1)");
  cold.addColorStop(1, "rgba(70,130,180,0)");
  ctx.fillStyle = cold;
  ctx.fillRect(430, ROOM.wallTop, 430, ROOM.floorBottom - ROOM.wallTop);
  if (flash > 0) {
    ctx.fillStyle = `rgba(205,228,255,${0.34 * flash})`;
    ctx.fillRect(0, ROOM.wallTop, VIEW.width, ROOM.floorBottom - ROOM.wallTop);
    radialGlow(ctx, ROOM.porthole.cx, ROOM.porthole.cy, 300, "rgba(220,240,255,0.9)", 0.5 * flash);
  }
  ctx.restore();
}

// Atmosphere: drifting dust in the lamp light, bubbles in the tide tank,
// a fish that crosses the porthole, and the moon's shimmer on the sea.
// All motion is a pure function of time, so screenshots stay deterministic.

function seededRandom(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

const dustMotes = (() => {
  const random = seededRandom(724);
  return Array.from({ length: 70 }, () => ({
    x: 60 + random() * 1160,
    y: 80 + random() * 500,
    radius: 0.8 + random() * 1.9,
    drift: 4 + random() * 10,
    phase: random() * Math.PI * 2,
  }));
})();

export function drawDustMotes(ctx, timeMs) {
  const t = timeMs / 1000;
  ctx.save();
  for (const mote of dustMotes) {
    const x = mote.x + Math.sin(t * 0.24 + mote.phase) * mote.drift;
    const y = mote.y + Math.cos(t * 0.17 + mote.phase * 1.7) * mote.drift * 0.6;
    const alpha = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.8 + mote.phase));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ffe9bb";
    ctx.beginPath();
    ctx.arc(x, y, mote.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTankBubbles(ctx, tank, waterTop, timeMs) {
  const random = seededRandom(2749);
  const bubbles = Array.from({ length: 26 }, () => ({
    x: tank.x + 14 + random() * (tank.w - 28),
    speed: 12 + random() * 26,
    radius: 1.4 + random() * 3.2,
    phase: random(),
  }));
  const depth = tank.y + tank.h - 12 - waterTop;
  if (depth <= 8) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(tank.x + 6, waterTop, tank.w - 12, depth);
  ctx.clip();
  for (const bubble of bubbles) {
    const rise = ((timeMs / 1000) * bubble.speed + bubble.phase * depth) % depth;
    const y = tank.y + tank.h - 12 - rise;
    const x = bubble.x + Math.sin(timeMs / 480 + bubble.phase * 9) * 3;
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = "#bfeee8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, bubble.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPortholeFish(ctx, porthole, timeMs) {
  const cycle = (timeMs / 1000) % 26;
  if (cycle > 9) return;
  const progress = cycle / 9;
  const x = porthole.cx - porthole.r + progress * porthole.r * 2;
  const y = porthole.cy + 26 + Math.sin(progress * Math.PI * 3) * 12;
  const size = 30;
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = "#06222e";
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - size * 0.9, y);
  ctx.lineTo(x - size * 1.45, y - size * 0.42);
  ctx.lineTo(x - size * 1.45, y + size * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "#bfeee8";
  ctx.beginPath();
  ctx.arc(x + size * 0.55, y - size * 0.08, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSeaShimmer(ctx, porthole, timeMs) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(porthole.cx, porthole.cy, porthole.r - 8, 0, Math.PI * 2);
  ctx.clip();
  for (let row = 0; row < 7; row += 1) {
    const y = porthole.cy + 8 + row * 13;
    const width = 26 + row * 9;
    const wobble = Math.sin(timeMs / 620 + row * 1.9) * 7;
    ctx.globalAlpha = 0.34 - row * 0.032;
    ctx.strokeStyle = "#d9f4ec";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(porthole.cx + 18 - width / 2 + wobble, y);
    ctx.lineTo(porthole.cx + 18 + width / 2 + wobble, y);
    ctx.stroke();
  }
  ctx.restore();
}

// A soft burst of sparks when a lock lets go; age is measured from the
// moment of unlocking so the effect needs no stored particle list.
export function drawUnlockSparks(ctx, cx, cy, ageMs) {
  if (ageMs < 0 || ageMs > 900) return;
  const progress = ageMs / 900;
  ctx.save();
  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2 + i * 0.37;
    const distance = 14 + progress * (46 + (i % 5) * 9);
    const x = cx + Math.cos(angle) * distance;
    const y = cy + Math.sin(angle) * distance - progress * 16;
    ctx.globalAlpha = (1 - progress) * 0.9;
    ctx.fillStyle = i % 3 === 0 ? "#57c8bd" : "#e8c87e";
    ctx.beginPath();
    ctx.arc(x, y, 2.6 - progress * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

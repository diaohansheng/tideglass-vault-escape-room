// Small canvas helpers shared by every renderer: panels, brass, glow,
// and the four keeper symbols (moon, wave, star, shell) drawn as paths.

export const PALETTE = {
  ink: "#0a1a22",
  deepSea: "#0d2b38",
  wall: "#1d3d47",
  wallDark: "#142e38",
  brass: "#c9a45c",
  brassBright: "#e8c87e",
  brassDark: "#8a6c34",
  parchment: "#e8dcc0",
  parchmentDim: "#cbbd9c",
  tealGlow: "#57c8bd",
  lampGlow: "#ffb45e",
  danger: "#d96a5a",
  okGreen: "#7fd08a",
  wood: "#5a3d26",
  woodDark: "#3d2817",
};

export function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

export function fillRounded(ctx, x, y, w, h, r, fill) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRounded(ctx, x, y, w, h, r, stroke, lineWidth = 2) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function radialGlow(ctx, cx, cy, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawText(ctx, text, x, y, { font = "16px Georgia, serif", color = PALETTE.parchment, align = "left", alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawBrassPlaque(ctx, x, y, w, h, text, { fontSize = 13, lit = false } = {}) {
  fillRounded(ctx, x, y, w, h, 5, verticalGradient(ctx, x, y, w, h, [
    [0, lit ? "#e8c87e" : "#a8843f"],
    [0.5, lit ? "#c9a45c" : "#8a6c34"],
    [1, "#6e5527"],
  ]));
  strokeRounded(ctx, x, y, w, h, 5, "rgba(40,26,8,0.8)", 1.5);
  for (const [sx, sy] of [[x + 7, y + h / 2], [x + w - 7, y + h / 2]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#4a3512";
    ctx.fill();
  }
  drawText(ctx, text, x + w / 2, y + h / 2 + 0.5, {
    font: `bold ${fontSize}px Georgia, serif`,
    color: "#2a1d08",
    align: "center",
  });
}

export function drawMoonSymbol(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, size, Math.PI * 0.32, Math.PI * 1.68);
  ctx.arc(cx + size * 0.55, cy, size * 0.82, Math.PI * 1.62, Math.PI * 0.38, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawWaveSymbol(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.28);
  ctx.lineCap = "round";
  for (const row of [-0.45, 0.35]) {
    ctx.beginPath();
    const y = cy + row * size;
    ctx.moveTo(cx - size, y);
    ctx.bezierCurveTo(cx - size * 0.5, y - size * 0.55, cx - size * 0.15, y + size * 0.35, cx + size * 0.25, y - size * 0.1);
    ctx.bezierCurveTo(cx + size * 0.55, y - size * 0.45, cx + size * 0.8, y + size * 0.2, cx + size, y - size * 0.15);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawStarSymbol(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? size : size * 0.45;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawShellSymbol(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.16);
  ctx.beginPath();
  ctx.arc(cx, cy + size * 0.35, size * 0.95, Math.PI, 0);
  ctx.closePath();
  ctx.globalAlpha = 0.28;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.stroke();
  for (const spread of [-0.75, -0.38, 0, 0.38, 0.75]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.35);
    ctx.lineTo(cx + Math.sin(spread) * size * 0.95, cy + size * 0.35 - Math.cos(spread) * size * 0.95);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy + size * 0.42, size * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const SYMBOL_DRAWERS = {
  moon: drawMoonSymbol,
  wave: drawWaveSymbol,
  star: drawStarSymbol,
  shell: drawShellSymbol,
};

export function drawKeeperSymbol(ctx, symbolId, cx, cy, size, color) {
  const drawer = SYMBOL_DRAWERS[symbolId];
  if (drawer) drawer(ctx, cx, cy, size, color);
}

export function drawPadlockIcon(ctx, cx, cy, size, open, color = PALETTE.brassBright) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.18);
  ctx.beginPath();
  if (open) ctx.arc(cx + size * 0.18, cy - size * 0.28, size * 0.42, Math.PI, Math.PI * 2.15);
  else ctx.arc(cx, cy - size * 0.28, size * 0.42, Math.PI, 0);
  ctx.stroke();
  fillRounded(ctx, cx - size * 0.55, cy - size * 0.28, size * 1.1, size * 0.92, size * 0.16, color);
  ctx.beginPath();
  ctx.arc(cx, cy + size * 0.12, size * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.fill();
  ctx.fillRect(cx - size * 0.055, cy + size * 0.12, size * 0.11, size * 0.3);
  ctx.restore();
}

export function drawKeyIcon(ctx, cx, cy, size, color = PALETTE.brassBright) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2.4, size * 0.16);
  ctx.beginPath();
  ctx.arc(cx - size * 0.42, cy, size * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.12, cy);
  ctx.lineTo(cx + size * 0.72, cy);
  ctx.stroke();
  ctx.fillRect(cx + size * 0.42, cy, size * 0.13, size * 0.34);
  ctx.fillRect(cx + size * 0.64, cy, size * 0.13, size * 0.46);
  ctx.restore();
}

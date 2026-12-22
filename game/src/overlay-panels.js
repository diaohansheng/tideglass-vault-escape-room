// Close-up panels: the intro card, readable clues, the drawer dials,
// the door keypad, the safe's symbol buttons and the ending card.
// Geometry is defined once and shared by drawing and click handling.

import {
  PALETTE, fillRounded, strokeRounded, verticalGradient, radialGlow,
  drawText, drawKeeperSymbol, drawPadlockIcon,
  drawBrushedMetal, drawCornerRivets, drawPaperTexture,
  drawPanelShadow, drawOrnamentalRule,
} from "./drawing-helpers.js";
import { INTRO_LINES, HOW_TO_PLAY_LINES, ENDING_LINES, HIDDEN_ENDING_LINES, GAME_TITLE } from "./story-and-clues.js";
import { formatElapsed } from "./game-state.js";

export const PANEL = { x: 330, y: 104, w: 620, h: 512 };

export function overlayButtons(state, ui) {
  if (!state.overlay) return [];
  const buttons = [];
  if (state.overlay !== "intro" && state.overlay !== "ending") {
    buttons.push({ id: "close", rect: { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 } });
  }
  if (state.overlay === "intro") {
    buttons.push({ id: "start", rect: { x: 520, y: 512, w: 240, h: 54 } });
  }
  if (state.overlay === "ending") {
    buttons.push({ id: "playAgain", rect: { x: 520, y: 512, w: 240, h: 54 } });
  }
  if (state.overlay === "drawer" && !state.drawerOpen) {
    ui.dialValues.forEach((value, index) => {
      const cx = 500 + index * 140;
      buttons.push({ id: `dialUp:${index}`, rect: { x: cx - 34, y: 252, w: 68, h: 44 } });
      buttons.push({ id: `dialDown:${index}`, rect: { x: cx - 34, y: 404, w: 68, h: 44 } });
    });
    buttons.push({ id: "tryDrawer", rect: { x: 530, y: 478, w: 220, h: 52 } });
  }
  if (state.overlay === "keypad" && !state.keypadSolved) {
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "enter"];
    keys.forEach((key, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      buttons.push({ id: `key:${key}`, rect: { x: 520 + col * 86, y: 292 + row * 62, w: 74, h: 52 } });
    });
  }
  if (state.overlay === "safe" && !state.safeOpen) {
    ["moon", "wave", "star", "shell"].forEach((symbol, index) => {
      buttons.push({ id: `symbol:${symbol}`, rect: { x: 428 + index * 112, y: 300, w: 96, h: 110 } });
    });
  }
  return buttons;
}

function drawPanelShell(ctx, title, subtitle, titleSize = 30) {
  ctx.save();
  ctx.fillStyle = "rgba(4,12,17,0.62)";
  ctx.fillRect(0, 58, 1280, 566);
  radialGlow(ctx, 640, 360, 430, "rgba(87,200,189,0.5)", 0.28);
  drawPanelShadow(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18);
  fillRounded(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18, verticalGradient(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, [
    [0, "#223e4a"], [0.5, "#18303c"], [1, "#0e2029"],
  ]));
  drawBrushedMetal(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18, 0.05);
  // Lantern light raking in from the top-left.
  const rake = ctx.createLinearGradient(PANEL.x, PANEL.y, PANEL.x + PANEL.w, PANEL.y + PANEL.h);
  rake.addColorStop(0, "rgba(255,205,140,0.13)");
  rake.addColorStop(0.45, "rgba(255,205,140,0)");
  rake.addColorStop(1, "rgba(0,0,0,0.22)");
  fillRounded(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18, rake);
  strokeRounded(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18, PALETTE.brass, 3);
  strokeRounded(ctx, PANEL.x + 10, PANEL.y + 10, PANEL.w - 20, PANEL.h - 20, 13, "rgba(201,164,92,0.4)", 1.6);
  // Machined bevel: bright worn top edge, dark engraved groove below it,
  // and verdigris freckles where hands have polished the brass rim.
  ctx.save();
  ctx.strokeStyle = "rgba(255,236,190,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 22, PANEL.y + 2);
  ctx.lineTo(PANEL.x + PANEL.w - 22, PANEL.y + 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 16, PANEL.y + PANEL.h - 3);
  ctx.lineTo(PANEL.x + PANEL.w - 16, PANEL.y + PANEL.h - 3);
  ctx.stroke();
  let wearSeed = 987654;
  const wearRand = () => { wearSeed = (wearSeed * 1103515245 + 12345) % 2147483648; return wearSeed / 2147483648; };
  for (let i = 0; i < 90; i += 1) {
    const edge = wearRand();
    const wx = edge < 0.5 ? PANEL.x + wearRand() * PANEL.w : (wearRand() > 0.5 ? PANEL.x + 3 : PANEL.x + PANEL.w - 3);
    const wy = edge < 0.5 ? (wearRand() > 0.5 ? PANEL.y + 3 : PANEL.y + PANEL.h - 3) : PANEL.y + wearRand() * PANEL.h;
    ctx.fillStyle = wearRand() > 0.4 ? "rgba(84,168,150,0.22)" : "rgba(255,232,178,0.20)";
    ctx.beginPath();
    ctx.arc(wx, wy, 0.8 + wearRand() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawCornerRivets(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 17, 4.5);
  ctx.save();
  if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
  drawText(ctx, title, 640, PANEL.y + 48, {
    font: `bold ${titleSize}px Georgia, serif`, color: PALETTE.parchment, align: "center",
  });
  ctx.restore();
  drawOrnamentalRule(ctx, 640, PANEL.y + 70, 150);
  if (subtitle) drawText(ctx, subtitle, 640, PANEL.y + 92, {
    font: "italic 15.5px Georgia, serif", color: "#a8cdc4", align: "center",
  });
  ctx.restore();
}

function drawCloseButton(ctx, hoverButtonId) {
  const rect = { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 };
  fillRounded(ctx, rect.x, rect.y, rect.w, rect.h, 19, hoverButtonId === "close" ? "#c9a45c" : "#2c424e");
  drawText(ctx, "✕", rect.x + 19, rect.y + 20, {
    font: "bold 17px Georgia, serif", color: hoverButtonId === "close" ? "#2a1d08" : PALETTE.parchment, align: "center",
  });
}

function drawPrimaryButton(ctx, rect, label, hovered) {
  const lift = hovered ? -2 : 0;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = hovered ? 16 : 9;
  ctx.shadowOffsetY = hovered ? 7 : 4;
  fillRounded(ctx, rect.x, rect.y + lift, rect.w, rect.h, 12, verticalGradient(ctx, rect.x, rect.y + lift, rect.w, rect.h, [
    [0, hovered ? "#f2d894" : "#dcba72"], [0.5, hovered ? "#e8c87e" : "#c9a45c"], [1, hovered ? "#b28c42" : "#8a6c34"],
  ]));
  ctx.restore();
  drawBrushedMetal(ctx, rect.x, rect.y + lift, rect.w, rect.h, 12, 0.1);
  strokeRounded(ctx, rect.x, rect.y + lift, rect.w, rect.h, 12, "#4a3512", 2);
  strokeRounded(ctx, rect.x + 3, rect.y + lift + 3, rect.w - 6, rect.h - 6, 9, "rgba(255,244,205,0.55)", 1.2);
  ctx.save();
  if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
  drawText(ctx, label, rect.x + rect.w / 2, rect.y + lift + rect.h / 2 + 1, {
    font: "bold 18px Georgia, serif", color: "#2a1d08", align: "center",
  });
  ctx.restore();
}

// A machined key/button face: gradient, brushing, top highlight,
// bottom shade — hover lifts it, pressed sinks it into the panel.
function drawMachinedKey(ctx, rect, { hovered = false, pressed = false, radius = 10 } = {}) {
  const dy = pressed ? 2 : hovered ? -2 : 0;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = pressed ? 3 : 8;
  ctx.shadowOffsetY = pressed ? 1 : 4;
  fillRounded(ctx, rect.x, rect.y + dy, rect.w, rect.h, radius, verticalGradient(ctx, rect.x, rect.y + dy, rect.w, rect.h, pressed
    ? [[0, "#dcba72"], [1, "#a8843f"]]
    : hovered
      ? [[0, "#49626e"], [1, "#2c424e"]]
      : [[0, "#35525e"], [1, "#1d3039"]]));
  ctx.restore();
  drawBrushedMetal(ctx, rect.x, rect.y + dy, rect.w, rect.h, radius, 0.09);
  strokeRounded(ctx, rect.x, rect.y + dy, rect.w, rect.h, radius,
    pressed ? PALETTE.brassBright : "rgba(160,210,205,0.55)", pressed ? 2.4 : 1.8);
  ctx.strokeStyle = "rgba(255,255,255,0.20)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(rect.x + radius, rect.y + dy + 2);
  ctx.lineTo(rect.x + rect.w - radius, rect.y + dy + 2);
  ctx.stroke();
  return dy;
}

export function drawOverlay(ctx, state, ui, hoverButtonId, progress = 1) {
  if (!state.overlay) return;
  if (progress < 1) {
    const ease = 1 - Math.pow(1 - progress, 3);
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.translate(640, 360);
    const scale = 0.955 + ease * 0.045;
    ctx.scale(scale, scale);
    ctx.translate(-640, -360);
    drawOverlayPanel(ctx, state, ui, hoverButtonId);
    ctx.restore();
    return;
  }
  drawOverlayPanel(ctx, state, ui, hoverButtonId);
}

function drawOverlayPanel(ctx, state, ui, hoverButtonId) {
  if (state.overlay === "intro") return drawIntroPanel(ctx, state, hoverButtonId);
  if (state.overlay === "ending") return drawEndingPanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "reading") return drawReadingPanel(ctx, ui, hoverButtonId);
  if (state.overlay === "drawer") return drawDrawerPanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "keypad") return drawKeypadPanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "safe") return drawSafePanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "hint") return drawHintPanel(ctx, ui, hoverButtonId);
}

function drawIntroPanel(ctx, state, hoverButtonId) {
  drawPanelShell(ctx, GAME_TITLE, "one room · three locks · decoy clues · two endings", 34);
  // The four keeper symbols flank the start button like a maker's mark.
  drawKeeperSymbol(ctx, "moon", 436, 539, 14, PALETTE.brassBright);
  drawKeeperSymbol(ctx, "wave", 474, 539, 14, PALETTE.tealGlow);
  drawKeeperSymbol(ctx, "star", 806, 539, 14, PALETTE.brassBright);
  drawKeeperSymbol(ctx, "shell", 844, 539, 14, PALETTE.tealGlow);
  // The keeper's log page itself: aged paper under the story lines.
  const page = { x: 428, y: 222, w: 424, h: 212 };
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  fillRounded(ctx, page.x, page.y, page.w, page.h, 6, verticalGradient(ctx, page.x, page.y, page.w, page.h, [
    [0, "#efe3c6"], [1, "#d8c096"],
  ]));
  ctx.restore();
  drawPaperTexture(ctx, page.x, page.y, page.w, page.h, 6);
  strokeRounded(ctx, page.x, page.y, page.w, page.h, 6, "rgba(90,70,40,0.75)", 2);
  INTRO_LINES.forEach((line, index) => {
    const isLog = index < 4;
    drawText(ctx, line, 640, 243 + index * 22, {
      font: isLog ? "italic 16.5px Georgia, serif" : "16.5px Georgia, serif",
      color: "#3a2a14", align: "center",
    });
  });
  HOW_TO_PLAY_LINES.forEach((line, index) => {
    drawText(ctx, line, 640, 448 + index * 19, {
      font: "italic 14.5px Georgia, serif", color: "#a8cdc4", align: "center",
    });
  });
  const label = state.clicks > 0 || state.inventory.length ? "CONTINUE THE ESCAPE" : "BEGIN THE ESCAPE";
  drawPrimaryButton(ctx, { x: 520, y: 512, w: 240, h: 54 }, label, hoverButtonId === "start");
}

function drawEndingPanel(ctx, state, ui, hoverButtonId) {
  const hiddenEnding = state.seaGlass.length === 5;
  drawPanelShell(ctx,
    hiddenEnding ? "THE KEEPER'S TRUTH" : "YOU ARE OUT",
    hiddenEnding
      ? "hidden ending · ending 2 of 2 · all five shards carried out"
      : "ending 1 of 2 · the tideglass vault · escaped");
  radialGlow(ctx, 640, 228, 150, hiddenEnding ? "rgba(87,230,200,0.9)" : "rgba(255,214,150,0.9)", 0.65);
  drawKeeperSymbol(ctx, hiddenEnding ? "wave" : "star", 640, 222, 30,
    hiddenEnding ? "#57e6c8" : PALETTE.brassBright);
  (hiddenEnding ? HIDDEN_ENDING_LINES : ENDING_LINES).forEach((line, index) => {
    drawText(ctx, line, 640, 268 + index * 21, {
      font: "17.5px Georgia, serif", color: PALETTE.parchment, align: "center",
    });
  });
  const shards = state.seaGlass.length;
  const rank = shards === 5 && state.hintsUsed === 0
    ? "Rank: Keeper of the Tideglass — every shard, no whispers."
    : shards === 5
      ? "Rank: Keeper of the Tideglass — the tide counted, and let you go."
    : shards >= 3
      ? "Rank: Tide-walker — the sea glass remembers you."
      : shards >= 1
        ? "Rank: Shoreline guest — some glass stayed behind."
        : "Rank: Dry-shod escapee — the sea glass is still in there.";
  drawText(ctx, rank, 640, 460, { font: "italic 16px Georgia, serif", color: "#57e6c8", align: "center" });
  const stats = `Time ${formatElapsed(ui.elapsedMs)}   ·   Clicks ${state.clicks}   ·   Hints ${state.hintsUsed}   ·   Sea glass ${shards}/5`;
  drawText(ctx, stats, 640, 486, { font: "bold 16px Georgia, serif", color: PALETTE.brassBright, align: "center" });
  drawPrimaryButton(ctx, { x: 520, y: 512, w: 240, h: 54 }, "PLAY AGAIN", hoverButtonId === "playAgain");
}

function drawReadingPanel(ctx, ui, hoverButtonId) {
  drawPanelShell(ctx, ui.reading.title, ui.reading.subtitle || "read closely — the room answers itself");
  const paper = { x: 420, y: 214, w: 440, h: 330 };
  fillRounded(ctx, paper.x, paper.y, paper.w, paper.h, 8, verticalGradient(ctx, paper.x, paper.y, paper.w, paper.h, [
    [0, "#efe3c6"], [1, "#dcc9a2"],
  ]));
  drawPaperTexture(ctx, paper.x, paper.y, paper.w, paper.h, 8);
  strokeRounded(ctx, paper.x, paper.y, paper.w, paper.h, 8, "rgba(90,70,40,0.7)", 2);
  ui.reading.lines.forEach((line, index) => {
    const isTitle = index === 0 && line === line.toUpperCase() && line.length > 3;
    drawText(ctx, line, 640, paper.y + 42 + index * 31, {
      font: isTitle ? "bold 19px Georgia, serif" : "17px Georgia, serif",
      color: "#3a2a14", align: "center",
    });
  });
  drawCloseButton(ctx, hoverButtonId);
}

function drawDrawerPanel(ctx, state, ui, hoverButtonId) {
  drawPanelShell(ctx, "Desk drawer — dial lock", "three brass dials · clock and ship log, cross-referenced");
  if (state.drawerOpen) {
    drawText(ctx, "The drawer stands open.", 640, 330, { font: "20px Georgia, serif", color: PALETTE.parchment, align: "center" });
    drawText(ctx, "An iron cabinet key and a torn note were inside.", 640, 368, {
      font: "italic 16px Georgia, serif", color: "#a8cdc4", align: "center",
    });
    drawCloseButton(ctx, hoverButtonId);
    return;
  }
  ui.dialValues.forEach((value, index) => {
    const cx = 500 + index * 140;
    drawText(ctx, "▲", cx, 274, {
      font: "bold 26px Georgia, serif",
      color: hoverButtonId === `dialUp:${index}` ? PALETTE.brassBright : "#8fb3ad", align: "center",
    });
    ctx.beginPath();
    ctx.arc(cx, 350, 52, 0, Math.PI * 2);
    ctx.fillStyle = verticalGradient(ctx, cx, 298, 104, 104, [[0, "#e8c87e"], [1, "#8a6c34"]]);
    ctx.fill();
    ctx.strokeStyle = "#4a3512";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    for (let tick = 0; tick < 10; tick += 1) {
      const angle = (tick / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 43, 350 + Math.sin(angle) * 43);
      ctx.lineTo(cx + Math.cos(angle) * 49, 350 + Math.sin(angle) * 49);
      ctx.strokeStyle = "rgba(42,29,8,0.75)";
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, 350, 52, 0, Math.PI * 2);
    ctx.clip();
    drawBrushedMetal(ctx, cx - 52, 298, 104, 104, 52, 0.12);
    const dialShade = ctx.createRadialGradient(cx - 18, 328, 8, cx, 350, 56);
    dialShade.addColorStop(0, "rgba(255,248,220,0.35)");
    dialShade.addColorStop(0.7, "rgba(255,248,220,0)");
    dialShade.addColorStop(1, "rgba(60,40,10,0.38)");
    ctx.fillStyle = dialShade;
    ctx.fillRect(cx - 52, 298, 104, 104);
    ctx.restore();
    drawText(ctx, String(value), cx, 352, { font: "bold 52px Georgia, serif", color: "#2a1d08", align: "center" });
    drawText(ctx, "▼", cx, 428, {
      font: "bold 26px Georgia, serif",
      color: hoverButtonId === `dialDown:${index}` ? PALETTE.brassBright : "#8fb3ad", align: "center",
    });
  });
  drawText(ctx, "Click ▲ ▼ or use keys 1-3 with ↑ ↓", 640, 466, {
    font: "italic 14px Georgia, serif", color: "#8fb3ad", align: "center",
  });
  drawPrimaryButton(ctx, { x: 530, y: 478, w: 220, h: 52 }, "TRY THE DIALS", hoverButtonId === "tryDrawer");
  drawCloseButton(ctx, hoverButtonId);
}

function drawKeypadPanel(ctx, state, ui, hoverButtonId) {
  drawPanelShell(ctx, "Lock II — keypad", "four numbers, spoken in the mural's order: MOON › WAVE › STAR › SHELL");
  const display = { x: 500, y: 214, w: 280, h: 58 };
  fillRounded(ctx, display.x, display.y, display.w, display.h, 10, state.keypadSolved ? "#1d4a2e" : "#0a2e2a");
  strokeRounded(ctx, display.x, display.y, display.w, display.h, 10, PALETTE.tealGlow, 2);
  const slots = [0, 1, 2, 3].map((index) => {
    if (state.keypadSolved) return "2749"[index];
    return ui.keypadEntry[index] || "·";
  });
  drawText(ctx, slots.join("   "), 640, display.y + 31, {
    font: "bold 36px Georgia, serif",
    color: state.keypadSolved ? "#a8e8b0" : PALETTE.tealGlow, align: "center",
  });
  if (state.keypadSolved) {
    drawPadlockIcon(ctx, 640, 360, 42, true, PALETTE.okGreen);
    drawText(ctx, "Lock II is open.", 640, 440, { font: "20px Georgia, serif", color: PALETTE.parchment, align: "center" });
    drawCloseButton(ctx, hoverButtonId);
    return;
  }
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"];
  keys.forEach((key, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const rect = { x: 520 + col * 86, y: 292 + row * 62, w: 74, h: 52 };
    const id = `key:${key === "↵" ? "enter" : key}`;
    const hovered = hoverButtonId === id;
    const dy = drawMachinedKey(ctx, rect, { hovered });
    drawText(ctx, key, rect.x + rect.w / 2, rect.y + dy + rect.h / 2 + 1, {
      font: "bold 24px Georgia, serif", color: hovered ? PALETTE.brassBright : PALETTE.parchment, align: "center",
    });
  });
  drawCloseButton(ctx, hoverButtonId);
}

function drawSafePanel(ctx, state, ui, hoverButtonId) {
  drawPanelShell(ctx, "Wall safe — symbol lock", "the book's order, corrected for high water · chart outranks book tonight");
  if (state.safeOpen) {
    drawPadlockIcon(ctx, 640, 330, 46, true, PALETTE.okGreen);
    drawText(ctx, "The safe stands open. The brass key is yours.", 640, 430, {
      font: "19px Georgia, serif", color: PALETTE.parchment, align: "center",
    });
    drawCloseButton(ctx, hoverButtonId);
    return;
  }
  ["moon", "wave", "star", "shell"].forEach((symbol, index) => {
    const rect = { x: 428 + index * 112, y: 300, w: 96, h: 110 };
    const pressed = ui.safeEntry.includes(symbol);
    const hovered = hoverButtonId === `symbol:${symbol}`;
    const dy = drawMachinedKey(ctx, rect, { hovered, pressed, radius: 14 });
    drawKeeperSymbol(ctx, symbol, rect.x + 48, rect.y + dy + 44, 26, pressed ? "#2a1d08" : PALETTE.brassBright);
    drawText(ctx, symbol.toUpperCase(), rect.x + 48, rect.y + dy + 88, {
      font: "bold 14px Georgia, serif", color: pressed ? "#2a1d08" : PALETTE.parchment, align: "center",
    });
  });
  const progress = ui.safeEntry.length ? ui.safeEntry.map((s) => s.toUpperCase()).join("  →  ") : "nothing pressed yet";
  drawText(ctx, progress, 640, 462, { font: "italic 17px Georgia, serif", color: "#a8cdc4", align: "center" });
  drawCloseButton(ctx, hoverButtonId);
}

function drawHintPanel(ctx, ui, hoverButtonId) {
  drawPanelShell(ctx, "A keeper's whisper", "hints arrive only once the room has stalled");
  drawKeeperSymbol(ctx, "moon", 640, 250, 26, PALETTE.brassBright);
  wrapHintLines(ui.hintText).forEach((line, index) => {
    drawText(ctx, line, 640, 330 + index * 32, {
      font: "19px Georgia, serif", color: PALETTE.parchment, align: "center",
    });
  });
  drawText(ctx, "Close this and look again — the clue is in the room.", 640, 500, {
    font: "italic 15px Georgia, serif", color: "#8fb3ad", align: "center",
  });
  drawCloseButton(ctx, hoverButtonId);
}

function wrapHintLines(text) {
  const words = String(text || "").split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > 52 && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

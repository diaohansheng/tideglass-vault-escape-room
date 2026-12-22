// Close-up panels: the intro card, readable clues, the drawer dials,
// the door keypad, the safe's symbol buttons and the ending card.
// Geometry is defined once and shared by drawing and click handling.

import {
  PALETTE, fillRounded, strokeRounded, verticalGradient, radialGlow,
  drawText, drawKeeperSymbol, drawPadlockIcon,
} from "./drawing-helpers.js";
import { INTRO_LINES, HOW_TO_PLAY_LINES, ENDING_LINES, GAME_TITLE } from "./story-and-clues.js";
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

function drawPanelShell(ctx, title, subtitle) {
  ctx.save();
  ctx.fillStyle = "rgba(4,12,17,0.62)";
  ctx.fillRect(0, 58, 1280, 566);
  radialGlow(ctx, 640, 360, 430, "rgba(87,200,189,0.5)", 0.28);
  fillRounded(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18, verticalGradient(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, [
    [0, "#1d3641"], [1, "#10222b"],
  ]));
  strokeRounded(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18, PALETTE.brass, 3);
  strokeRounded(ctx, PANEL.x + 10, PANEL.y + 10, PANEL.w - 20, PANEL.h - 20, 13, "rgba(201,164,92,0.4)", 1.6);
  drawText(ctx, title, 640, PANEL.y + 48, { font: "bold 30px Georgia, serif", color: PALETTE.parchment, align: "center" });
  if (subtitle) drawText(ctx, subtitle, 640, PANEL.y + 84, {
    font: "italic 16px Georgia, serif", color: "#a8cdc4", align: "center",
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
  fillRounded(ctx, rect.x, rect.y, rect.w, rect.h, 12, verticalGradient(ctx, rect.x, rect.y, rect.w, rect.h, [
    [0, hovered ? "#e8c87e" : "#c9a45c"], [1, hovered ? "#c9a45c" : "#8a6c34"],
  ]));
  strokeRounded(ctx, rect.x, rect.y, rect.w, rect.h, 12, "#4a3512", 2);
  drawText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, {
    font: "bold 19px Georgia, serif", color: "#2a1d08", align: "center",
  });
}

export function drawOverlay(ctx, state, ui, hoverButtonId) {
  if (!state.overlay) return;
  if (state.overlay === "intro") return drawIntroPanel(ctx, state, hoverButtonId);
  if (state.overlay === "ending") return drawEndingPanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "reading") return drawReadingPanel(ctx, ui, hoverButtonId);
  if (state.overlay === "drawer") return drawDrawerPanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "keypad") return drawKeypadPanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "safe") return drawSafePanel(ctx, state, ui, hoverButtonId);
  if (state.overlay === "hint") return drawHintPanel(ctx, ui, hoverButtonId);
}

function drawIntroPanel(ctx, state, hoverButtonId) {
  drawPanelShell(ctx, GAME_TITLE, "an escape room in one room · three locks · every clue in plain sight");
  drawKeeperSymbol(ctx, "moon", 478, 196, 17, PALETTE.brassBright);
  drawKeeperSymbol(ctx, "wave", 586, 196, 17, PALETTE.tealGlow);
  drawKeeperSymbol(ctx, "star", 694, 196, 17, PALETTE.brassBright);
  drawKeeperSymbol(ctx, "shell", 802, 196, 17, PALETTE.tealGlow);
  INTRO_LINES.forEach((line, index) => {
    drawText(ctx, line, 640, 238 + index * 23, {
      font: "17.5px Georgia, serif", color: PALETTE.parchment, align: "center",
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
  drawPanelShell(ctx, "YOU ARE OUT", "the tideglass vault · escaped");
  radialGlow(ctx, 640, 228, 150, "rgba(255,214,150,0.9)", 0.65);
  drawKeeperSymbol(ctx, "star", 640, 222, 30, PALETTE.brassBright);
  ENDING_LINES.forEach((line, index) => {
    drawText(ctx, line, 640, 268 + index * 21, {
      font: "17.5px Georgia, serif", color: PALETTE.parchment, align: "center",
    });
  });
  const shards = state.seaGlass.length;
  const rank = shards === 5 && state.hintsUsed === 0
    ? "Rank: Keeper of the Tideglass — every shard, no whispers."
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
  drawPanelShell(ctx, "Desk drawer — dial lock", "three brass dials · the room remembers the number");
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
    fillRounded(ctx, rect.x, rect.y, rect.w, rect.h, 10, hovered ? "#c9a45c" : "#2c424e");
    strokeRounded(ctx, rect.x, rect.y, rect.w, rect.h, 10, "rgba(160,210,205,0.55)", 1.8);
    drawText(ctx, key, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, {
      font: "bold 24px Georgia, serif", color: hovered ? "#2a1d08" : PALETTE.parchment, align: "center",
    });
  });
  drawCloseButton(ctx, hoverButtonId);
}

function drawSafePanel(ctx, state, ui, hoverButtonId) {
  drawPanelShell(ctx, "Wall safe — symbol lock", "four symbols in the keeper's order · the order is written down somewhere");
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
    fillRounded(ctx, rect.x, rect.y, rect.w, rect.h, 14, pressed ? "#c9a45c" : hovered ? "#35525e" : "#22343e");
    strokeRounded(ctx, rect.x, rect.y, rect.w, rect.h, 14, pressed ? PALETTE.brassBright : "rgba(160,210,205,0.55)", 2.4);
    drawKeeperSymbol(ctx, symbol, rect.x + 48, rect.y + 44, 26, pressed ? "#2a1d08" : PALETTE.brassBright);
    drawText(ctx, symbol.toUpperCase(), rect.x + 48, rect.y + 88, {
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

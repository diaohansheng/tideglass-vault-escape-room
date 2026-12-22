// The Tideglass Vault — boot, game loop and input routing.
// One room, three locks, every clue in plain sight. Click to explore;
// found items collect in the inventory; hints arrive only after a stall.

import { VIEW, TOP_BUTTONS, inventorySlotRect, INVENTORY_SLOTS, hotspotAt } from "./layout-and-hotspots.js";
import {
  createFreshState, loadSavedState, saveState, clearSavedState,
  setToast, hintIsAvailable, grantItem, hasItem, markProgress,
} from "./game-state.js";
import {
  BOOK_LINES, TIDE_CHART_LINES, MURAL_LINES, CLOCK_LINES, RUG_LINES,
  TANK_ETCHING_LINES, ITEM_CATALOG, hintLadderForState,
  SHIP_LOG_LINES, RADIO_LINES, SHELL_COLLECTION_LINES, OLD_PHOTO_LINES,
  BAROMETER_LINES, UNSENT_LETTERS_LINES, PORTRAIT_LINES,
  PORTRAIT_CLEANED_LINES, ALCOVE_DARK_LINES, LAST_LOG_PAGE_LINES,
  TIDE_GAUGE_LINES,
} from "./story-and-clues.js";
import { drawRoomShell, drawBookshelf, drawStoppedClock, drawDeskAndDrawer, drawPorthole, drawTideGauge, drawTideTank, drawGlassCabinet, drawWallSafe, drawShellRug, drawHangingLantern, drawSeaGlassShards } from "./room-renderer.js";
import { drawMural, drawVaultDoor } from "./door-renderer.js";
import { drawTopBar, drawToast, drawHoverLabel, drawInventoryBar, drawAchievementBanner } from "./hud-renderer.js";
import { earnedAchievements } from "./achievements.js";
import { drawOverlay, overlayButtons } from "./overlay-panels.js";
import { drawDustMotes, drawUnlockSparks } from "./atmosphere-particles.js";
import {
  drawKeeperScrawls, drawCobwebs, drawKeeperPortrait,
  drawFallenChairAndLetters, drawDoorFog, drawStormGrade,
} from "./suspense-atmosphere.js";
import {
  tryDrawerDials, tryOpenCabinet, tryValve, pressSafeSymbol,
  tryBrassKeyhole, submitKeypadCode, tryTideWheel, tryVaultDoor,
} from "./puzzle-logic.js";
import {
  playClick, playDialTick, playKeypadBeep, playPickup, startAmbientSea, setMuted,
} from "./sound-synth.js";
import {
  startSuspenseScore, setSuspenseScoreMuted, setSuspenseTension,
  playUnlockStinger, playLightningStinger, playDawnResolution, resetSuspenseScore,
} from "./suspense-music-score.js";
import { lightningFlash } from "./suspense-atmosphere.js";
import {
  drawPainterlyWallTexture, drawPainterlyFloorTexture, drawContactShadows,
  drawGlassAndBrassFinish, drawPainterlyGrade,
} from "./painterly-finish.js";
import { drawLoreObjects } from "./lore-objects.js";
import { tryCombineItems, refuseCombine } from "./item-combining.js";

const canvas = document.getElementById("vault-canvas");
const ctx = canvas.getContext("2d");
// The fallback note is only for browsers without canvas/JavaScript.
const fallbackNote = document.getElementById("fallback-note");
if (fallbackNote) fallbackNote.style.display = "none";

const shotMode = new URLSearchParams(window.location.search).get("shot");
let state = shotMode ? createFreshState() : loadSavedState() || createFreshState();
setMuted(state.muted);

const ui = {
  dialValues: [0, 0, 0],
  selectedDial: 0,
  keypadEntry: "",
  safeEntry: [],
  reading: { title: "", subtitle: "", lines: [] },
  hintText: "",
  elapsedMs: state.elapsedMs || 0,
};

const anim = {
  doorOpenProgress: state.escaped ? 1 : 0,
  waterLevel: state.tankDrained ? 0.12 : 0.88,
  wheelAngle: 0,
  wheelTargetAngle: 0,
  keypadEntry: "",
  unlockFx: null,
  endingShownAt: 0,
};

const mouse = { x: -100, y: -100 };
let hoverSpot = null;
let hoverButtonId = null;
let hoverItemIndex = -1;
let lastFrameAt = performance.now();
let overlaySeen = state.overlay;
let overlayOpenedAt = 0;
let tensionSeen = -1;
// Achievements already earned when the room loads stay quiet; only a
// milestone landing during play raises the banner.
let achievementsSeen = new Set(earnedAchievements(state).map((a) => a.id));
let lastLightningStingerAt = 0;
let lastSaveAt = 0;

const fx = {
  burst(x, y) {
    anim.unlockFx = { x, y, at: performance.now() };
    anim.shakeAt = performance.now();
    playUnlockStinger();
  },
  spinWheel() {
    anim.wheelTargetAngle += (Math.PI * 2) / 3;
  },
  openDoor() {
    anim.endingShownAt = performance.now() + 1900;
    playDawnResolution();
  },
};

function openReading(title, subtitle, lines) {
  ui.reading = { title, subtitle, lines };
  state.overlay = "reading";
}

function persist(now = performance.now()) {
  if (shotMode) return;
  state.elapsedMs = ui.elapsedMs;
  saveState(state);
  lastSaveAt = now;
}

function restartGame() {
  resetSuspenseScore();
  clearSavedState();
  state = createFreshState();
  state.muted = ui.mutedPreference || false;
  ui.dialValues = [0, 0, 0];
  ui.keypadEntry = "";
  ui.safeEntry = [];
  ui.elapsedMs = 0;
  anim.doorOpenProgress = 0;
  anim.waterLevel = 0.88;
  anim.wheelAngle = 0;
  anim.wheelTargetAngle = 0;
  anim.unlockFx = null;
  achievementsSeen = new Set();
  setToast(state, "The storm surge has sealed you in. Three locks hold the vault door.");
  persist();
}

function requestHint() {
  if (!hintIsAvailable(state)) {
    setToast(state, "No whisper yet — hints arrive once the room has truly stalled. Keep looking.");
    playClick();
    return;
  }
  const ladder = hintLadderForState(state);
  const stage = Math.min(state.hintStage, ladder.length - 1);
  ui.hintText = ladder[stage];
  state.hintStage = stage + 1;
  state.hintsUsed += 1;
  state.failedAttempts = 0;
  state.lastProgressAt = Date.now();
  state.overlay = "hint";
  playClick();
}

function handleHotspot(spotId) {
  playClick();
  if (spotId.startsWith("seaGlass:")) {
    const shardId = Number(spotId.split(":")[1]);
    if (!state.seaGlass.includes(shardId)) {
      state.seaGlass.push(shardId);
      playPickup();
      const left = 5 - state.seaGlass.length;
      setToast(state, left === 0
        ? "The last shard of sea glass. The whole set hums, faintly, like the tide."
        : `Sea glass, still warm from the lantern light. ${state.seaGlass.length} of 5 — ${left} still hiding.`);
    }
    return;
  }
  if (spotId === "bookshelf") {
    state.readBook = true;
    openReading("The Keeper's Order", "a gilt-starred book, leaning out of the shelf", BOOK_LINES);
  } else if (spotId === "clock") {
    state.sawClock = true;
    openReading("The stopped clock", "frozen mid-tick, years ago", CLOCK_LINES);
  } else if (spotId === "tideChart") {
    state.readChart = true;
    openReading("Tide chart", "tonight's water, and a margin scrawl", TIDE_CHART_LINES);
  } else if (spotId === "drawer") {
    state.overlay = "drawer";
  } else if (spotId === "porthole") {
    setToast(state, "Moonlight, rain on glass, and the sea pressing its face to yours. No way out that way.");
  } else if (spotId === "tank") {
    if (state.tankDrained) openReading("Etched in the glass", "revealed as the water fell", TANK_ETCHING_LINES);
    else setToast(state, "Through the green water: pebbles, shells — and a crank handle on the bed.");
  } else if (spotId === "valve") {
    const wasDrained = state.tankDrained;
    tryValve(state, fx);
    if (!wasDrained && state.tankDrained) {
      openReading("Etched in the glass", "revealed as the water fell", TANK_ETCHING_LINES);
    }
  } else if (spotId === "mural") {
    state.readMural = true;
    openReading("The brass mural", "four symbols above the vault door", MURAL_LINES);
  } else if (spotId === "tideWheel") {
    tryTideWheel(state, fx);
  } else if (spotId === "keyhole") {
    tryBrassKeyhole(state, fx);
  } else if (spotId === "keypad") {
    state.overlay = "keypad";
  } else if (spotId === "door") {
    tryVaultDoor(state, fx);
  } else if (spotId === "cabinet") {
    tryOpenCabinet(state, fx);
  } else if (spotId === "safe") {
    if (!state.safeCleaned) {
      if (hasItem(state, "oilyRag")) {
        state.safeCleaned = true;
        markProgress(state);
        setToast(state, "The oily rag lifts the grime: MOON, WAVE, STAR, SHELL shine through.");
        fx.burst(1126, 412);
        state.overlay = "safe";
      } else {
        state.failedAttempts += 1;
        setToast(state, "Grime buries the safe's symbol buttons. Something soft and oily would clean them.");
      }
    } else {
      state.overlay = "safe";
    }
  } else if (spotId === "radio") {
    openReading("The old radio", "static, and a voice reading numbers", RADIO_LINES);
  } else if (spotId === "shipLog") {
    openReading("The keeper's ship log", "habits, corrections, and one old lie", SHIP_LOG_LINES);
  } else if (spotId === "shellCollection") {
    openReading("Shell collection", "labelled by year", SHELL_COLLECTION_LINES);
  } else if (spotId === "oldPhoto") {
    openReading("Photograph, 1909", "two keepers, one face scratched out", OLD_PHOTO_LINES);
  } else if (spotId === "barometer") {
    openReading("The barometer", "fallen past STORM", BAROMETER_LINES);
  } else if (spotId === "tideGauge") {
    openReading("The tide gauge", "at the red line", TIDE_GAUGE_LINES);
  } else if (spotId === "unsentLetters") {
    openReading("Unsent letters", "tied with twine, none of them sent", UNSENT_LETTERS_LINES);
  } else if (spotId === "fallenChair") {
    if (!state.tookRag) {
      state.tookRag = true;
      grantItem(state, "rag");
      markProgress(state);
      playPickup();
      setToast(state, "A dry rag draped on the fallen chair. Taken. Dry, it only smears — think oil.");
    } else {
      setToast(state, "The chair nobody righted. Whatever sat here left in a hurry.");
    }
  } else if (spotId === "portrait") {
    if (hasItem(state, "oilyRag") && !state.portraitCleaned) {
      state.portraitCleaned = true;
      markProgress(state);
      fx.burst(475, 134);
      openReading("E. Vane, cleaned", "writing scratched under the varnish", PORTRAIT_CLEANED_LINES);
    } else {
      openReading("Keeper portrait", "E. Vane · 1911", PORTRAIT_LINES);
    }
  } else if (spotId === "darkAlcove") {
    if (state.alcoveLit) {
      openReading("The last log page", "pinned inside the alcove", LAST_LOG_PAGE_LINES);
    } else if (hasItem(state, "litCandle")) {
      state.alcoveLit = true;
      grantItem(state, "wheelHandle");
      markProgress(state);
      playPickup();
      fx.burst(590, 322);
      openReading("The last log page", "candlelight finds what darkness kept", LAST_LOG_PAGE_LINES);
    } else {
      openReading("The dark alcove", "too dark to reach into", ALCOVE_DARK_LINES);
    }
  } else if (spotId === "rug") {
    state.countedRug = true;
    openReading("The shell rug", "nine shells around one pearl", RUG_LINES);
  }
}

function handleOverlayButton(buttonId) {
  if (buttonId === "close") {
    state.overlay = null;
    playClick();
    return;
  }
  if (buttonId === "start") {
    state.overlay = null;
    startAmbientSea();
    startSuspenseScore();
    playClick();
    setToast(state, "Click objects to explore. The clock, the mural and the rug are all talking.");
    return;
  }
  if (buttonId === "playAgain") {
    restartGame();
    playClick();
    return;
  }
  if (buttonId.startsWith("dialUp:") || buttonId.startsWith("dialDown:")) {
    const index = Number(buttonId.split(":")[1]);
    const delta = buttonId.startsWith("dialUp:") ? 1 : -1;
    ui.dialValues[index] = (ui.dialValues[index] + delta + 10) % 10;
    ui.selectedDial = index;
    playDialTick();
    return;
  }
  if (buttonId === "tryDrawer") {
    if (tryDrawerDials(state, ui.dialValues, fx)) state.overlay = null;
    return;
  }
  if (buttonId.startsWith("key:")) {
    pressKeypadKey(buttonId.slice(4));
    return;
  }
  if (buttonId.startsWith("symbol:")) {
    pressSafeButton(buttonId.slice(7));
  }
}

function pressKeypadKey(key) {
  if (key === "C") {
    ui.keypadEntry = "";
    playClick();
    return;
  }
  if (key === "enter") {
    if (ui.keypadEntry.length < 4) {
      setToast(state, "The keypad wants four digits before it will judge you.");
      playClick();
      return;
    }
    if (submitKeypadCode(state, ui.keypadEntry, fx)) state.overlay = null;
    else ui.keypadEntry = "";
    return;
  }
  if (ui.keypadEntry.length >= 4) return;
  ui.keypadEntry += key;
  playKeypadBeep(Number(key) || 0);
  if (ui.keypadEntry.length === 4) {
    if (submitKeypadCode(state, ui.keypadEntry, fx)) state.overlay = null;
    else ui.keypadEntry = "";
  }
}

function pressSafeButton(symbol) {
  playClick();
  const result = pressSafeSymbol(state, ui.safeEntry, symbol, fx);
  if (result === "pending") ui.safeEntry = [...ui.safeEntry, symbol];
  else if (result === "reset") ui.safeEntry = [];
  else if (result === "opened") {
    ui.safeEntry = [];
    state.overlay = null;
  }
}

function handleTopButton(buttonId) {
  if (buttonId === "hint") requestHint();
  else if (buttonId === "mute") {
    state.muted = !state.muted;
    ui.mutedPreference = state.muted;
    setMuted(state.muted);
    setSuspenseScoreMuted(state.muted);
    setToast(state, state.muted ? "Sound off. The sea keeps its own counsel." : "Sound on: clicks, chimes and the breathing sea.");
  } else if (buttonId === "restart") {
    restartGame();
    setToast(state, "A fresh night, a sealed door, three locks. Begin again.");
  }
}

function handleInventoryClick(index) {
  const itemId = state.inventory[index];
  if (!itemId) return;
  const previouslySelected = state.selectedItem;
  if (previouslySelected && previouslySelected !== itemId && hasItem(state, previouslySelected)) {
    if (tryCombineItems(state, previouslySelected, itemId, fx)) return;
    if (itemId !== "tornNote") {
      refuseCombine(state, previouslySelected, itemId, (id) => ITEM_CATALOG[id].shortName);
      state.selectedItem = itemId;
      return;
    }
  }
  state.selectedItem = itemId;
  playPickup();
  if (itemId === "tornNote") {
    openReading("Torn keeper's note", "found in the desk drawer", [
      "“The keypad listens in the mural's order.",
      "First, the MOON: 2.”",
      "",
      "The rest of the note is torn away,",
      "but the mural still hangs above the door:",
      "MOON, WAVE, STAR, SHELL.",
    ]);
  } else {
    setToast(state, ITEM_CATALOG[itemId].examine);
  }
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function canvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * VIEW.width,
    y: ((event.clientY - bounds.top) / bounds.height) * VIEW.height,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  mouse.x = point.x;
  mouse.y = point.y;
  updateHover();
});

function updateHover() {
  hoverButtonId = null;
  hoverSpot = null;
  hoverItemIndex = -1;
  if (state.overlay) {
    for (const button of overlayButtons(state, ui)) {
      if (pointInRect(mouse.x, mouse.y, button.rect)) hoverButtonId = button.id;
    }
    canvas.style.cursor = hoverButtonId ? "pointer" : "default";
    return;
  }
  for (let index = 0; index < INVENTORY_SLOTS; index += 1) {
    if (pointInRect(mouse.x, mouse.y, inventorySlotRect(index))) hoverItemIndex = index;
  }
  hoverSpot = hotspotAt(mouse.x, mouse.y);
  const overButton = TOP_BUTTONS.some((button) => pointInRect(mouse.x, mouse.y, button.rect));
  canvas.style.cursor = hoverSpot || overButton || hoverItemIndex >= 0 ? "pointer" : "default";
}

canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  startAmbientSea();
  startSuspenseScore();
  const point = canvasPoint(event);
  mouse.x = point.x;
  mouse.y = point.y;
  state.clicks += 1;

  if (state.overlay) {
    for (const button of overlayButtons(state, ui)) {
      if (pointInRect(point.x, point.y, button.rect)) {
        handleOverlayButton(button.id);
        persist();
        updateHover();
        return;
      }
    }
    return;
  }

  for (const button of TOP_BUTTONS) {
    if (pointInRect(point.x, point.y, button.rect)) {
      handleTopButton(button.id);
      persist();
      updateHover();
      return;
    }
  }
  for (let index = 0; index < INVENTORY_SLOTS; index += 1) {
    if (pointInRect(point.x, point.y, inventorySlotRect(index))) {
      handleInventoryClick(index);
      persist();
      updateHover();
      return;
    }
  }
  const spot = hotspotAt(point.x, point.y);
  if (spot) handleHotspot(spot.id);
  persist();
  updateHover();
});

window.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "Escape" && state.overlay && state.overlay !== "intro" && state.overlay !== "ending") {
    state.overlay = null;
    playClick();
    return;
  }
  if (state.overlay === "intro" && (key === "Enter" || key === " ")) {
    handleOverlayButton("start");
    return;
  }
  if (state.overlay === "ending" && key === "Enter") {
    handleOverlayButton("playAgain");
    return;
  }
  if (state.overlay === "keypad") {
    if (/^[0-9]$/.test(key)) pressKeypadKey(key);
    else if (key === "Backspace") pressKeypadKey("C");
    else if (key === "Enter") pressKeypadKey("enter");
    persist();
    return;
  }
  if (state.overlay === "drawer" && !state.drawerOpen) {
    if (key === "1" || key === "2" || key === "3") ui.selectedDial = Number(key) - 1;
    else if (key === "ArrowUp") handleOverlayButton(`dialUp:${ui.selectedDial}`);
    else if (key === "ArrowDown") handleOverlayButton(`dialDown:${ui.selectedDial}`);
    else if (key === "Enter") handleOverlayButton("tryDrawer");
    persist();
    return;
  }
  if (state.overlay) return;
  if (key === "h" || key === "H") requestHint();
  else if (key === "m" || key === "M") handleTopButton("mute");
  else if (key === "r" || key === "R") handleTopButton("restart");
  persist();
});

function drawScene(timeMs) {
  const hoverId = hoverSpot ? hoverSpot.id : null;
  // A lock giving way shakes the room, briefly and barely.
  const shakeAge = anim.shakeAt ? performance.now() - anim.shakeAt : 9999;
  ctx.save();
  if (shakeAge < 320) {
    const decay = 1 - shakeAge / 320;
    ctx.translate(Math.sin(shakeAge / 26) * 3.2 * decay, Math.cos(shakeAge / 31) * 2.2 * decay);
  }
  anim.keypadEntry = ui.keypadEntry;
  drawRoomShell(ctx, timeMs);
  drawPainterlyWallTexture(ctx);
  drawPainterlyFloorTexture(ctx, timeMs);
  drawContactShadows(ctx);
  drawKeeperScrawls(ctx);
  drawShellRug(ctx, state, hoverId);
  drawFallenChairAndLetters(ctx);
  drawBookshelf(ctx, state, hoverId);
  drawHangingLantern(ctx, timeMs);
  drawStoppedClock(ctx, state, timeMs, hoverId);
  drawDeskAndDrawer(ctx, state, ui.dialValues, timeMs, hoverId);
  drawPorthole(ctx, state, timeMs, hoverId);
  drawTideGauge(ctx, timeMs);
  drawTideTank(ctx, state, anim.waterLevel, timeMs, hoverId);
  drawMural(ctx, state, hoverId);
  drawVaultDoor(ctx, state, anim, hoverId);
  drawGlassCabinet(ctx, state, hoverId);
  drawWallSafe(ctx, state, ui.safeEntry, hoverId);
  drawKeeperPortrait(ctx, mouse, timeMs);
  drawLoreObjects(ctx, state, timeMs, hoverId);
  drawCobwebs(ctx);
  drawSeaGlassShards(ctx, state, timeMs, hoverId);
  drawDoorFog(ctx, timeMs, anim.doorOpenProgress);
  drawDustMotes(ctx, timeMs);
  drawStormGrade(ctx, timeMs);
  drawGlassAndBrassFinish(ctx, timeMs);
  drawPainterlyGrade(ctx, lightningFlash(timeMs));
  drawDawnWash(timeMs);
  ctx.restore();
  if (anim.unlockFx) drawUnlockSparks(ctx, anim.unlockFx.x, anim.unlockFx.y, performance.now() - anim.unlockFx.at);
  drawTopBar(ctx, state, ui);
  drawInventoryBar(ctx, state, hoverItemIndex);
  if (!state.overlay) {
    drawToast(ctx, state, Date.now());
    drawHoverLabel(ctx, hoverSpot, mouse);
  }
  const overlayProgress = shotMode ? 1 : Math.min(1, (performance.now() - overlayOpenedAt) / 260);
  drawOverlay(ctx, state, ui, hoverButtonId, overlayProgress);
  // The toast doubles as a caption over close-ups, so a dial or safe
  // panel still says which clues its answer is assembled from.
  if (state.overlay && state.overlay !== "intro" && state.overlay !== "ending") {
    drawToast(ctx, state, Date.now());
  }
  drawAchievementBanner(ctx, state, Date.now());
}

// As the vault door opens, dawn spills in: a warm wash from the door
// side that grows with the door, over the storm grade.
function drawDawnWash(timeMs) {
  if (anim.doorOpenProgress <= 0.01) return;
  const alpha = anim.doorOpenProgress * 0.34;
  const gradient = ctx.createRadialGradient(896, 380, 40, 896, 380, 760);
  gradient.addColorStop(0, `rgba(255,214,150,${alpha})`);
  gradient.addColorStop(0.55, `rgba(255,190,120,${alpha * 0.45})`);
  gradient.addColorStop(1, "rgba(255,190,120,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 58, 1280, 566);
}

function frame(now) {
  const dtMs = Math.min(100, now - lastFrameAt);
  lastFrameAt = now;
  if (!state.overlay && !state.escaped) ui.elapsedMs += dtMs;

  const waterTarget = state.tankDrained ? 0.12 : 0.88;
  anim.waterLevel += (waterTarget - anim.waterLevel) * Math.min(1, dtMs / 900);
  anim.wheelAngle += (anim.wheelTargetAngle - anim.wheelAngle) * Math.min(1, dtMs / 420);
  const doorTarget = state.escaped ? 1 : 0;
  anim.doorOpenProgress += (doorTarget - anim.doorOpenProgress) * Math.min(1, dtMs / 1100);
  if (state.escaped && anim.endingShownAt && now >= anim.endingShownAt && state.overlay !== "ending") {
    state.overlay = "ending";
    anim.endingShownAt = 0;
    persist(now);
  }
  if (now - lastSaveAt > 5000) persist(now);

  if (state.overlay !== overlaySeen) {
    overlaySeen = state.overlay;
    overlayOpenedAt = now;
  }
  for (const achievement of earnedAchievements(state)) {
    if (!achievementsSeen.has(achievement.id)) {
      achievementsSeen.add(achievement.id);
      state.achievementBanner = { title: achievement.title, detail: achievement.detail, at: Date.now() };
    }
  }
  const locksOpen = [state.brassKeyUsed, state.keypadSolved, state.wheelTurned].filter(Boolean).length;
  if (locksOpen !== tensionSeen) {
    tensionSeen = locksOpen;
    setSuspenseTension(locksOpen);
  }
  // Thunder follows the flash, never more often than the storm allows.
  if (!shotMode && lightningFlash(now) > 0.75 && now - lastLightningStingerAt > 9000) {
    lastLightningStingerAt = now;
    playLightningStinger();
  }

  drawScene(shotMode ? 5200 : now);
  requestAnimationFrame(frame);
}

// Screenshot presets: real game states, reached through the game's own
// state, so the maker's screenshots are honest renders of play.
function applyShotPreset(mode) {
  state.overlay = null;
  state.clicks = 34;
  ui.elapsedMs = 6 * 60 * 1000 + 24000;
  if (mode === "cover") {
    state.drawerOpen = true;
    state.cabinetOpen = true;
    state.valveOiled = true;
    state.tankDrained = true;
    state.safeOpen = true;
    state.brassKeyUsed = true;
    state.safeCleaned = true;
    state.alcoveLit = true;
    state.tookRag = true;
    grantItem(state, "tornNote");
    grantItem(state, "litCandle");
    grantItem(state, "oilyRag");
    grantItem(state, "wheelHandle");
    state.selectedItem = "wheelHandle";
    state.seaGlass = [1, 2, 3];
    // Cursor resting on the keypad so its hover label shows the room
    // is touchable, not a painting.
    mouse.x = 961;
    mouse.y = 426;
    hoverSpot = hotspotAt(mouse.x, mouse.y);
    ui.dialValues = [8, 2, 4];
    ui.keypadEntry = "27";
    anim.waterLevel = 0.12;
    setToast(state, "Lock I is open. The keypad wants MOON 2, WAVE 7… in the mural's order.");
    state.achievementBanner = { title: "Lock I Open", detail: "the brass key turns", at: Date.now() - 400 };
  } else if (mode === "dial") {
    state.sawClock = true;
    state.readChart = true;
    ui.dialValues = [8, 2, 0];
    state.overlay = "drawer";
    setToast(state, "Clock 7:24, dials one hour fast: the drawer wants 8-2-4.");
  } else if (mode === "safe") {
    state.drawerOpen = true;
    state.cabinetOpen = true;
    state.valveOiled = true;
    state.tankDrained = true;
    state.readBook = true;
    state.safeCleaned = true;
    state.alcoveLit = true;
    state.tookRag = true;
    grantItem(state, "tornNote");
    grantItem(state, "litCandle");
    grantItem(state, "oilyRag");
    grantItem(state, "wheelHandle");
    ui.dialValues = [8, 2, 4];
    ui.safeEntry = ["star", "moon"];
    anim.waterLevel = 0.12;
    state.overlay = "safe";
    setToast(state, "High water corrects the book: STAR, MOON, WAVE, SHELL.");
  } else if (mode === "escape") {
    state.drawerOpen = true;
    state.cabinetOpen = true;
    state.valveOiled = true;
    state.tankDrained = true;
    state.safeOpen = true;
    state.brassKeyUsed = true;
    state.keypadSolved = true;
    state.wheelHandleFitted = true;
    state.wheelTurns = 3;
    state.wheelTurned = true;
    state.escaped = true;
    state.seaGlass = [0, 1, 2, 3, 4];
    state.safeCleaned = true;
    state.alcoveLit = true;
    grantItem(state, "tornNote");
    grantItem(state, "litCandle");
    ui.dialValues = [8, 2, 4];
    anim.waterLevel = 0.12;
    anim.doorOpenProgress = 1;
    anim.wheelAngle = Math.PI * 2;
    anim.wheelTargetAngle = Math.PI * 2;
    state.overlay = "ending";
    setToast(state, "Dawn, gulls, and the whole breathing sea.");
  }
}

if (shotMode) {
  applyShotPreset(shotMode);
  const wrap = document.getElementById("stage-wrap");
  if (wrap) { wrap.style.padding = "0"; wrap.style.minHeight = "0"; }
  canvas.style.width = "1280px";
  canvas.style.height = "720px";
  canvas.style.border = "none";
  canvas.style.borderRadius = "0";
  document.body.style.margin = "0";
}
requestAnimationFrame(frame);

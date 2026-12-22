// Game state: one plain object, autosaved to localStorage so a refresh
// never loses the room. Also tracks stalling, so hints arrive late, not early.

const SAVE_KEY = "tideglass-vault-save-v1";

export function createFreshState() {
  return {
    startedAt: Date.now(),
    elapsedMs: 0,
    clicks: 0,
    hintsUsed: 0,
    failedAttempts: 0,
    inventory: [],
    selectedItem: null,
    drawerOpen: false,
    cabinetOpen: false,
    valveOiled: false,
    tankDrained: false,
    safeOpen: false,
    brassKeyUsed: false,
    keypadSolved: false,
    wheelHandleFitted: false,
    wheelTurns: 0,
    wheelTurned: false,
    escaped: false,
    readBook: false,
    readChart: false,
    readMural: false,
    countedRug: false,
    sawClock: false,
    seaGlass: [],
    tookRag: false,
    safeCleaned: false,
    alcoveLit: false,
    portraitCleaned: false,
    overlay: "intro",
    toast: "The storm surge has sealed you in. Three locks hold the vault door.",
    toastAt: Date.now(),
    lastProgressAt: Date.now(),
    hintStage: 0,
    muted: false,
  };
}

export function grantItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function markProgress(state) {
  state.lastProgressAt = Date.now();
  state.hintStage = 0;
  state.failedAttempts = 0;
}

export function setToast(state, text) {
  state.toast = text;
  state.toastAt = Date.now();
}

// A hint is offered only once the room has stalled: 40 quiet seconds,
// or three failed attempts at a lock. Feel first, help second.
export function hintIsAvailable(state, now = Date.now()) {
  if (state.escaped) return false;
  return now - state.lastProgressAt > 40000 || state.failedAttempts >= 3;
}

export function saveState(state) {
  try {
    const copy = { ...state, overlay: state.overlay === "intro" ? "intro" : null };
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch (err) {
    // Storage may be unavailable (private mode); the game still plays.
  }
}

export function loadSavedState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.inventory)) return null;
    const state = { ...createFreshState(), ...parsed };
    state.overlay = state.escaped ? "ending" : null;
    state.lastProgressAt = Date.now();
    return state;
  } catch (err) {
    return null;
  }
}

export function clearSavedState() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (err) {
    // Nothing to clear if storage is unavailable.
  }
}

export function formatElapsed(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

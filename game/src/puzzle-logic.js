// Puzzle rules: the answers, and what happens when the player tries them.
// Each solution is assembled from clues read elsewhere in the room, so the
// final keypad rewards understanding the mural's order, not brute force.

import { FEEDBACK } from "./story-and-clues.js";
import { grantItem, removeItem, hasItem, markProgress, setToast } from "./game-state.js";
import {
  playUnlock, playDenied, playPickup, playCreak, playSplash, playEscapeChime,
} from "./sound-synth.js";

export const DRAWER_CODE = [8, 2, 4]; // clock 7:24, dials one hour fast (ship log)
export const SAFE_ORDER = ["star", "moon", "wave", "shell"]; // book order, high-water correction
export const KEYPAD_CODE = "2749"; // MOON 2 · WAVE 7 · STAR 4 · SHELL 9

export function tryDrawerDials(state, dialValues, fx) {
  if (state.drawerOpen) return true;
  const matches = dialValues.every((value, index) => value === DRAWER_CODE[index]);
  if (!matches) {
    state.failedAttempts += 1;
    setToast(state, FEEDBACK.drawerWrong);
    playDenied();
    return false;
  }
  state.drawerOpen = true;
  grantItem(state, "cabinetKey");
  grantItem(state, "tornNote");
  grantItem(state, "matches");
  markProgress(state);
  setToast(state, FEEDBACK.drawerOpen);
  playUnlock();
  playPickup();
  fx.burst(392, 458);
  return true;
}

export function tryOpenCabinet(state, fx) {
  if (state.cabinetOpen) {
    setToast(state, "The cabinet stands open, smelling of oil and lavender.");
    return true;
  }
  if (!hasItem(state, "cabinetKey")) {
    state.failedAttempts += 1;
    setToast(state, FEEDBACK.cabinetLocked);
    playDenied();
    return false;
  }
  state.cabinetOpen = true;
  removeItem(state, "cabinetKey");
  grantItem(state, "oilCan");
  grantItem(state, "candle");
  markProgress(state);
  setToast(state, FEEDBACK.cabinetOpen);
  playUnlock();
  playPickup();
  fx.burst(1126, 218);
  return true;
}

export function tryValve(state, fx) {
  if (state.tankDrained) {
    setToast(state, "The tank is drained. WAVE = 7 still shows in the glass.");
    return true;
  }
  if (!state.valveOiled) {
    if (!hasItem(state, "oilCan")) {
      state.failedAttempts += 1;
      setToast(state, FEEDBACK.valveRusted);
      playCreak();
      return false;
    }
    state.valveOiled = true;
    removeItem(state, "oilCan");
    markProgress(state);
    setToast(state, FEEDBACK.valveOiled);
    playCreak();
    return true;
  }
  state.tankDrained = true;
  markProgress(state);
  setToast(state, FEEDBACK.tankDrained);
  playSplash();
  playPickup();
  fx.burst(640, 430);
  return true;
}

// Returns "pending" while the sequence is still a correct prefix,
// "opened" on the full order, and "reset" after a wrong symbol.
export function pressSafeSymbol(state, entry, symbol, fx) {
  if (state.safeOpen) return "opened";
  const next = [...entry, symbol];
  const isPrefix = next.every((value, index) => value === SAFE_ORDER[index]);
  if (!isPrefix) {
    state.failedAttempts += 1;
    setToast(state, FEEDBACK.safeWrong);
    playDenied();
    return "reset";
  }
  if (next.length < SAFE_ORDER.length) {
    setToast(state, `The safe hums approvingly: ${next.join(" → ")} …`);
    return "pending";
  }
  state.safeOpen = true;
  grantItem(state, "brassKey");
  markProgress(state);
  setToast(state, FEEDBACK.safeOpen);
  playUnlock();
  playPickup();
  fx.burst(1126, 412);
  return "opened";
}

export function tryBrassKeyhole(state, fx) {
  if (state.brassKeyUsed) {
    setToast(state, "Lock I hangs open. One down, in spirit if not in order.");
    return true;
  }
  if (!hasItem(state, "brassKey")) {
    state.failedAttempts += 1;
    setToast(state, "A heavy brass keyhole. The key must be somewhere in this room.");
    playDenied();
    return false;
  }
  state.brassKeyUsed = true;
  removeItem(state, "brassKey");
  markProgress(state);
  setToast(state, FEEDBACK.brassUsed);
  playUnlock();
  fx.burst(832, 428);
  return true;
}

export function submitKeypadCode(state, entry, fx) {
  if (state.keypadSolved) return true;
  if (entry !== KEYPAD_CODE) {
    state.failedAttempts += 1;
    setToast(state, FEEDBACK.keypadWrong);
    playDenied();
    return false;
  }
  state.keypadSolved = true;
  markProgress(state);
  setToast(state, FEEDBACK.keypadSolved);
  playUnlock();
  fx.burst(961, 426);
  return true;
}

export function tryTideWheel(state, fx) {
  if (state.wheelTurned) {
    setToast(state, "The tide wheel rests, pressure spent. Lock III is open.");
    return true;
  }
  if (!state.wheelHandleFitted) {
    if (!hasItem(state, "wheelHandle")) {
      state.failedAttempts += 1;
      setToast(state, FEEDBACK.wheelNoHandle);
      playDenied();
      return false;
    }
    state.wheelHandleFitted = true;
    removeItem(state, "wheelHandle");
    markProgress(state);
    setToast(state, FEEDBACK.wheelFitted);
    playCreak();
    return true;
  }
  state.wheelTurns += 1;
  fx.spinWheel();
  playCreak();
  if (state.wheelTurns >= 3) {
    state.wheelTurned = true;
    markProgress(state);
    setToast(state, FEEDBACK.wheelTurned);
    playUnlock();
    fx.burst(896, 292);
  } else {
    setToast(state, `The wheel grinds round (${state.wheelTurns} of 3). The sea pushes back less.`);
  }
  return true;
}

export function allLocksOpen(state) {
  return state.brassKeyUsed && state.keypadSolved && state.wheelTurned;
}

export function tryVaultDoor(state, fx) {
  if (state.escaped) return true;
  if (!allLocksOpen(state)) {
    const shut = [
      state.brassKeyUsed ? null : "Lock I (key)",
      state.keypadSolved ? null : "Lock II (keypad)",
      state.wheelTurned ? null : "Lock III (wheel)",
    ].filter(Boolean);
    setToast(state, `${FEEDBACK.doorStillLocked} Still shut: ${shut.join(", ")}.`);
    playCreak();
    return false;
  }
  state.escaped = true;
  markProgress(state);
  setToast(state, FEEDBACK.escaped);
  playEscapeChime();
  fx.openDoor();
  return true;
}

// The suspense score: a horror-tinged ambient composition synthesised
// live with WebAudio — no audio files, no network. A breathing minor-key
// drone under sparse, dissonant piano notes; a heartbeat that surfaces
// as the locks fall; string-swell stingers on unlocks and lightning;
// and a brief major-key dawn resolution when the door finally opens.
// Everything runs through one master gain so M silences the score with
// the rest of the sound, and levels stay low enough to think over.

import { getSharedAudioContext, isMuted } from "./sound-synth.js";

// D natural minor, the vault's home key. The Eb is the intruder: a
// semitone rub against the tonic, used sparingly for unease.
const DRONE_ROOT_HZ = 73.42; // D2
const DRONE_FIFTH_HZ = 110.0; // A2
const DRONE_MINOR_THIRD_HZ = 174.61; // F3, barely there
const PIANO_SCALE_HZ = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33]; // D4 F4 G4 A4 C5 D5
const PIANO_FRICTION_HZ = 311.13; // Eb4, the wrong note
const DAWN_ARPEGGIO_HZ = [293.66, 369.99, 440.0, 587.33]; // D F# A D

let score = null; // { ctx, master, droneGain, tension, resolved, timers }

export function startSuspenseScore() {
  if (score) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const master = ctx.createGain();
  master.gain.value = isMuted() ? 0 : 1;
  // A gentle lowpass keeps the whole score behind the rain and sea wash.
  const warmth = ctx.createBiquadFilter();
  warmth.type = "lowpass";
  warmth.frequency.value = 5200;
  master.connect(warmth).connect(ctx.destination);
  score = { ctx, master, tension: 0, resolved: false, timers: [] };
  startMinorDrone(ctx, master);
  scheduleSparsePianoNotes();
  startHeartbeatPulse();
}

export function setSuspenseScoreMuted(value) {
  if (!score) return;
  const now = score.ctx.currentTime;
  score.master.gain.cancelScheduledValues(now);
  score.master.gain.setTargetAtTime(value ? 0 : 1, now, 0.15);
}

// Tension rises with each lock opened (0..3): the heartbeat comes
// forward and the piano notes arrive a little less patiently.
export function setSuspenseTension(locksOpen) {
  if (score) score.tension = Math.max(0, Math.min(3, locksOpen));
}

// --- the drone -------------------------------------------------------
// Root and fifth, each doubled a few cents apart so the pair beats
// slowly against itself; a slow LFO makes the whole chord breathe.
function startMinorDrone(ctx, master) {
  const droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0, ctx.currentTime);
  droneGain.gain.linearRampToValueAtTime(0.034, ctx.currentTime + 5); // slow fade-in
  const droneFilter = ctx.createBiquadFilter();
  droneFilter.type = "lowpass";
  droneFilter.frequency.value = 420;
  droneGain.connect(droneFilter).connect(master);
  const voices = [
    [DRONE_ROOT_HZ, -5, 0.55], [DRONE_ROOT_HZ, 4, 0.55],
    [DRONE_FIFTH_HZ, -4, 0.34], [DRONE_FIFTH_HZ, 5, 0.34],
    [DRONE_MINOR_THIRD_HZ, 0, 0.1],
  ];
  for (const [frequency, detuneCents, level] of voices) {
    const oscillator = ctx.createOscillator();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = detuneCents;
    const voiceGain = ctx.createGain();
    voiceGain.gain.value = level;
    oscillator.connect(voiceGain).connect(droneGain);
    oscillator.start();
  }
  const breathing = ctx.createOscillator();
  breathing.frequency.value = 0.07; // one breath every ~14 seconds
  const breathingDepth = ctx.createGain();
  breathingDepth.gain.value = 0.011;
  breathing.connect(breathingDepth).connect(droneGain.gain);
  breathing.start();
  score.droneGain = droneGain;
}

// --- sparse piano ----------------------------------------------------
// Single notes, long silences. A struck-string approximation: triangle
// fundamental plus a quiet octave, both decaying like a felt hammer.
function playPianoNote(frequency, { gain = 0.05, delay = 0 } = {}) {
  if (!score) return;
  const { ctx, master } = score;
  const start = ctx.currentTime + delay;
  for (const [multiple, level] of [[1, 1], [2, 0.32], [3, 0.08]]) {
    const oscillator = ctx.createOscillator();
    oscillator.type = multiple === 1 ? "triangle" : "sine";
    oscillator.frequency.value = frequency * multiple;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(gain * level, start + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 2.8);
    oscillator.connect(envelope).connect(master);
    oscillator.start(start);
    oscillator.stop(start + 3);
  }
}

function scheduleSparsePianoNotes() {
  const playNext = () => {
    if (!score || score.resolved) return;
    const friction = Math.random() < 0.16;
    const note = friction
      ? PIANO_FRICTION_HZ
      : PIANO_SCALE_HZ[Math.floor(Math.random() * PIANO_SCALE_HZ.length)];
    playPianoNote(note, { gain: 0.038 + Math.random() * 0.02 });
    // Occasionally an answering note a fifth below, like something
    // in the vault replying — the keeper's log warned about that.
    if (Math.random() < 0.3) {
      playPianoNote(note * 0.667, { gain: 0.028, delay: 0.9 + Math.random() * 0.8 });
    }
    const patience = 9000 - score.tension * 1400;
    score.timers.push(setTimeout(playNext, 4200 + Math.random() * patience));
  };
  score.timers.push(setTimeout(playNext, 2600));
}

// --- heartbeat -------------------------------------------------------
// A soft lub-dub under the floorboards. Silent at first; each opened
// lock brings it closer, and it quickens as the door gives way.
function playHeartbeatThump(delay, gain) {
  if (!score) return;
  const { ctx, master } = score;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(62, start);
  oscillator.frequency.exponentialRampToValueAtTime(44, start + 0.16);
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.02);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
  oscillator.connect(envelope).connect(master);
  oscillator.start(start);
  oscillator.stop(start + 0.3);
}

function startHeartbeatPulse() {
  const beat = () => {
    if (!score || score.resolved) return;
    if (score.tension > 0) {
      const gain = 0.02 + score.tension * 0.016;
      playHeartbeatThump(0, gain);
      playHeartbeatThump(0.24, gain * 0.65);
    }
    const interval = 1250 - score.tension * 130 + Math.random() * 120;
    score.timers.push(setTimeout(beat, interval));
  };
  score.timers.push(setTimeout(beat, 4000));
}

// --- stingers --------------------------------------------------------
// A string-section swell: detuned saws through a slow-opening lowpass,
// minor cluster for dread, resolving down as it fades.
function playStringSwellStinger(frequencies, { seconds = 1.6, gain = 0.035 } = {}) {
  if (!score || isMuted()) return;
  const { ctx, master } = score;
  const start = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(380, start);
  filter.frequency.exponentialRampToValueAtTime(1900, start + seconds * 0.45);
  filter.frequency.exponentialRampToValueAtTime(500, start + seconds);
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + seconds * 0.4);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  filter.connect(envelope).connect(master);
  for (const frequency of frequencies) {
    for (const detune of [-7, 6]) {
      const oscillator = ctx.createOscillator();
      oscillator.type = "sawtooth";
      oscillator.frequency.value = frequency;
      oscillator.detune.value = detune;
      oscillator.connect(filter);
      oscillator.start(start);
      oscillator.stop(start + seconds + 0.1);
    }
  }
}

export function playUnlockStinger() {
  // D–F–Ab: the lock opens, but the chord refuses to celebrate.
  playStringSwellStinger([146.83, 174.61, 207.65], { seconds: 1.5, gain: 0.032 });
  playPianoNote(PIANO_SCALE_HZ[0], { gain: 0.045, delay: 0.12 });
}

export function playLightningStinger() {
  if (!score || isMuted()) return;
  // Distant thunder: filtered noise rolling down, under a low swell.
  const { ctx, master } = score;
  const start = ctx.currentTime;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2.4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 3.4 * (1 - i / data.length);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(320, start);
  filter.frequency.exponentialRampToValueAtTime(90, start + 2.2);
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(0.16, start + 0.25);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);
  source.connect(filter).connect(envelope).connect(master);
  source.start(start);
  playStringSwellStinger([73.42, 87.31], { seconds: 2.2, gain: 0.02 });
}

// --- dawn resolution -------------------------------------------------
// Escape: heartbeat and piano stop, the drone thins out, and a major
// arpeggio lets one shaft of morning into the vault before fading.
export function playDawnResolution() {
  if (!score || score.resolved) return;
  score.resolved = true;
  const { ctx } = score;
  if (score.droneGain) {
    score.droneGain.gain.cancelScheduledValues(ctx.currentTime);
    score.droneGain.gain.setTargetAtTime(0.006, ctx.currentTime, 2.4);
  }
  DAWN_ARPEGGIO_HZ.forEach((frequency, index) => {
    playPianoNote(frequency, { gain: 0.055, delay: 0.35 + index * 0.42 });
  });
  playStringSwellStinger([146.83, 220.0, 293.66], { seconds: 3.6, gain: 0.026 });
}

// A fresh night: the dawn resolution is undone, dread resumes.
export function resetSuspenseScore() {
  if (!score || !score.resolved) return;
  score.resolved = false;
  score.tension = 0;
  if (score.droneGain) {
    score.droneGain.gain.cancelScheduledValues(score.ctx.currentTime);
    score.droneGain.gain.setTargetAtTime(0.034, score.ctx.currentTime, 1.6);
  }
  scheduleSparsePianoNotes();
  startHeartbeatPulse();
}

// All sound is synthesised with WebAudio: no audio files, nothing to load.
// Clicks have weight, locks chime, and the sea breathes underneath.

let audioContext = null;
let ambientNodes = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (ambientNodes) ambientNodes.gain.gain.value = muted ? 0 : 0.05;
}

export function isMuted() {
  return muted;
}

// Shared with the suspense score so effects, ambience and music all
// live in one AudioContext and obey one mute.
export function getSharedAudioContext() {
  return ensureContext();
}

function ensureContext() {
  if (audioContext) {
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

function tone({ frequency, endFrequency, type = "sine", seconds = 0.15, gain = 0.12, delay = 0 }) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + seconds);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

function noiseBurst({ seconds = 0.2, gain = 0.08, filterFrequency = 900, delay = 0 }) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFrequency;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(gain, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(envelope).connect(ctx.destination);
  source.start(start);
}

export function playClick() {
  tone({ frequency: 620, endFrequency: 420, type: "triangle", seconds: 0.07, gain: 0.08 });
}

export function playDialTick() {
  tone({ frequency: 980, type: "square", seconds: 0.035, gain: 0.035 });
  noiseBurst({ seconds: 0.03, gain: 0.03, filterFrequency: 3200 });
}

export function playKeypadBeep(digit) {
  tone({ frequency: 660 + digit * 45, type: "sine", seconds: 0.11, gain: 0.09 });
}

export function playPickup() {
  tone({ frequency: 740, type: "triangle", seconds: 0.1, gain: 0.09 });
  tone({ frequency: 1108, type: "triangle", seconds: 0.16, gain: 0.09, delay: 0.07 });
}

export function playUnlock() {
  noiseBurst({ seconds: 0.12, gain: 0.1, filterFrequency: 1400 });
  tone({ frequency: 392, type: "triangle", seconds: 0.22, gain: 0.11, delay: 0.05 });
  tone({ frequency: 587, type: "triangle", seconds: 0.3, gain: 0.11, delay: 0.16 });
  tone({ frequency: 784, type: "sine", seconds: 0.42, gain: 0.1, delay: 0.28 });
}

export function playDenied() {
  tone({ frequency: 196, endFrequency: 147, type: "sawtooth", seconds: 0.24, gain: 0.055 });
}

export function playCreak() {
  tone({ frequency: 118, endFrequency: 74, type: "sawtooth", seconds: 0.55, gain: 0.045 });
  noiseBurst({ seconds: 0.4, gain: 0.035, filterFrequency: 500 });
}

export function playSplash() {
  noiseBurst({ seconds: 0.9, gain: 0.11, filterFrequency: 1100 });
  noiseBurst({ seconds: 0.6, gain: 0.07, filterFrequency: 2400, delay: 0.15 });
}

export function playEscapeChime() {
  [523, 659, 784, 1046].forEach((frequency, index) => {
    tone({ frequency, type: "sine", seconds: 0.7, gain: 0.1, delay: index * 0.16 });
  });
}

// A slow filtered-noise wash for the sea outside the porthole, plus a
// barely-there hum from the observatory's old pipes.
export function startAmbientSea() {
  const ctx = ensureContext();
  if (!ctx || ambientNodes) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03;
    data[i] = last * 3.2;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  const swell = ctx.createOscillator();
  swell.frequency.value = 0.09;
  const swellDepth = ctx.createGain();
  swellDepth.gain.value = 0.022;
  swell.connect(swellDepth).connect(gain.gain);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  swell.start();
  ambientNodes = { source, gain, swell };
  startStormLayers(ctx);
}

// Storm layers over the sea wash: rain hissing on the porthole glass,
// a foghorn far out in the murk, and the old timbers complaining.
let stormStarted = false;
function startStormLayers(ctx) {
  if (stormStarted) return;
  stormStarted = true;
  // Rain: bright filtered noise, kept low so clues stay audible.
  const rainBuffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const rainData = rainBuffer.getChannelData(0);
  for (let i = 0; i < rainData.length; i += 1) rainData[i] = Math.random() * 2 - 1;
  const rain = ctx.createBufferSource();
  rain.buffer = rainBuffer;
  rain.loop = true;
  const rainFilter = ctx.createBiquadFilter();
  rainFilter.type = "highpass";
  rainFilter.frequency.value = 2400;
  const rainGain = ctx.createGain();
  rainGain.gain.value = 0.012;
  rain.connect(rainFilter).connect(rainGain).connect(ctx.destination);
  rain.start();
  // Foghorn: two low saws through a slow swell, every half minute or so.
  const foghorn = () => {
    if (!muted) {
      for (const frequency of [73, 110]) {
        tone({ frequency, endFrequency: frequency * 0.94, type: "sawtooth", seconds: 3.4, gain: 0.028 });
      }
    }
    setTimeout(foghorn, 24000 + Math.random() * 14000);
  };
  setTimeout(foghorn, 7000);
  // Timbers and chains, at unhurried random intervals.
  const creak = () => {
    if (!muted) playCreak();
    setTimeout(creak, 9000 + Math.random() * 16000);
  };
  setTimeout(creak, 5000);
}

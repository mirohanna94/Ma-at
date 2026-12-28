// The instruments: harp, flute, choir, horn, drums, sistrum and bell.
import { warGain } from "./music.js";
import { NOTE_STEPS, WAR_NOTE_STEPS } from "./songs.js";

export let audio;
export let music;
export let echo;
const soundCache = {};

export function setEcho(value) {
  echo = value;
  return value;
}

export function setMusic(value) {
  music = value;
  return value;
}

export function setAudio(value) {
  audio = value;
  return value;
}

function pluckBuffer(pitch, damping) {
  const cacheKey = pitch.toFixed(1) + damping;
  if (soundCache[cacheKey]) {
    return soundCache[cacheKey];
  }
  const sampleRate = audio.sampleRate;
  const length = Math.floor(sampleRate * 2.6);
  const buffer = audio.createBuffer(1, length, sampleRate);
  const samples = buffer.getChannelData(0);
  const period = Math.max(2, Math.round(sampleRate / pitch));
  const numbers = new Float32Array(period);
  let previous = 0;
  for (let i = 0; i < period; i++) {
    const value = Math.random() * 2 - 1;
    previous = previous + (value - previous) * damping;
    numbers[i] = previous;
  }
  for (let i = 0, j = 0; i < length; i++) {
    const current = numbers[j];
    const next = (j + 1) % period;
    samples[i] = current;
    numbers[j] = (current + numbers[next]) * 0.4982;
    j = next;
  }
  for (let i = 0; i < 80; i++) {
    samples[i] *= i / 80;
  }
  return (soundCache[cacheKey] = {
    b: buffer,
    r: (pitch * (period + 0.5)) / sampleRate,
  });
}

export function pluck(pitch, at, level, damping = 0.55) {
  const samples = pluckBuffer(pitch, damping);
  const source = audio.createBufferSource();
  const volume = audio.createGain();
  source.buffer = samples.b;
  source.playbackRate.value = samples.r;
  volume.gain.value = level;
  source.connect(volume);
  volume.connect(music);
  volume.connect(echo);
  source.start(at);
}

// The rush of air in a reed flute: noise narrowed to the note being blown.
function breathe(pitch, at, length, level, into) {
  const seconds = 2;
  if (!soundCache.breath) {
    const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = Math.random() * 2 - 1;
    }
    soundCache.breath = buffer;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const volume = audio.createGain();
  source.buffer = soundCache.breath;
  source.loop = true;
  filter.type = "bandpass";
  filter.frequency.value = pitch * 2;
  filter.Q.value = 2;
  volume.gain.setValueAtTime(level * 2, at);
  volume.gain.linearRampToValueAtTime(level, at + 0.12);
  source.connect(filter);
  filter.connect(volume);
  volume.connect(into);
  source.start(at, Math.random() * seconds);
  source.stop(at + length + 0.2);
}

export function flute(pitch, at, length, level, breath = 0) {
  const tone = audio.createOscillator();
  const tone2 = audio.createOscillator();
  const volume = audio.createGain();
  const filter = audio.createBiquadFilter();
  const tone3 = audio.createOscillator();
  const volume2 = audio.createGain();
  tone.type = "triangle";
  tone2.type = "sine";
  tone.frequency.setValueAtTime(pitch * 0.985, at);
  tone.frequency.linearRampToValueAtTime(pitch, at + 0.09);
  tone2.frequency.value = pitch * 2;
  filter.type = "lowpass";
  filter.frequency.value = 1500;
  tone3.frequency.value = 4.8;
  volume2.gain.setValueAtTime(0, at);
  volume2.gain.linearRampToValueAtTime(pitch * 0.007, at + length);
  tone3.connect(volume2);
  volume2.connect(tone.frequency);
  volume.gain.setValueAtTime(0, at);
  volume.gain.linearRampToValueAtTime(level, at + 0.1);
  volume.gain.setValueAtTime(level * 0.85, at + Math.max(0.12, length - 0.1));
  volume.gain.linearRampToValueAtTime(0, at + length + 0.12);
  const volume3 = audio.createGain();
  volume3.gain.value = 0.12;
  tone.connect(filter);
  tone2.connect(volume3);
  volume3.connect(filter);
  filter.connect(volume);
  volume.connect(music);
  volume.connect(echo);
  if (breath) {
    breathe(pitch, at, length, breath, volume);
  }
  [tone, tone2, tone3].forEach((item) => {
    item.start(at);
    item.stop(at + length + 0.2);
  });
}

export function drum(at, level = 0.3, pitch = 92) {
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.setValueAtTime(pitch * 1.5, at);
  tone.frequency.exponentialRampToValueAtTime(pitch, at + 0.07);
  volume.gain.setValueAtTime(level, at);
  volume.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
  tone.connect(volume);
  volume.connect(music);
  volume.connect(echo);
  tone.start(at);
  tone.stop(at + 0.4);
}

export function clap(at, level) {
  const source = audio.createBufferSource();
  const buffer = audio.createBuffer(1, audio.sampleRate * 0.12, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / samples.length, 2);
  }
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  const volume = audio.createGain();
  filter.type = "bandpass";
  filter.frequency.value = 7200;
  filter.Q.value = 3;
  volume.gain.value = level;
  source.connect(filter);
  filter.connect(volume);
  volume.connect(music);
  source.start(at);
}

export function noteHz(note, octave = 0) {
  return 293.66 * Math.pow(2, (NOTE_STEPS[note] + octave * 12) / 12);
}

export function warNoteHz(note, octave = 0, shift = 0) {
  return 130.81 * Math.pow(2, (WAR_NOTE_STEPS[note] + shift) / 12 + octave);
}

function envelope(volume, at, length, level, attack = 0.03, release = 0.09) {
  volume.gain.setValueAtTime(0, at);
  volume.gain.linearRampToValueAtTime(level, at + attack);
  volume.gain.setValueAtTime(level * 0.82, at + Math.max(attack + 0.01, length - release));
  volume.gain.linearRampToValueAtTime(0, at + length + release);
}

export function choir(pitch, at, length, level, attack) {
  const volume = audio.createGain();
  envelope(volume, at, length, level, attack ? 0.02 : 0.07, 0.1);
  const parts = [];
  for (const [formant, sharpness, level] of [
    [430, 5, 1],
    [820, 7, 0.55],
    [2500, 9, 0.12],
  ]) {
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = formant;
    filter.Q.value = sharpness;
    const volume2 = audio.createGain();
    volume2.gain.value = level * 3;
    filter.connect(volume2);
    volume2.connect(volume);
    parts.push(filter);
  }
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 380;
  filter.connect(volume);
  for (let i = 0; i < 5; i++) {
    const tone = audio.createOscillator();
    tone.type = "sawtooth";
    const voice = pitch * (1 + (i - 2) * 0.0042);
    tone.frequency.setValueAtTime(voice * (attack ? 1 : 0.965), at);
    tone.frequency.linearRampToValueAtTime(voice, at + 0.05 + i * 0.012);
    const volume2 = audio.createGain();
    volume2.gain.value = 0.12;
    tone.connect(volume2);
    parts.forEach((item) => volume2.connect(item));
    volume2.connect(filter);
    tone.start(at + i * 0.006);
    tone.stop(at + length + 0.2);
  }
  volume.connect(warGain);
  volume.connect(echo);
}

export function horn(pitch, at, length, level) {
  const volume = audio.createGain();
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 2.2;
  filter.frequency.setValueAtTime(pitch * 1.6, at);
  filter.frequency.linearRampToValueAtTime(pitch * 7, at + 0.05);
  filter.frequency.linearRampToValueAtTime(pitch * 3.6, at + length);
  envelope(volume, at, length, level, 0.022, 0.06);
  for (const [ratio, level] of [
    [1, 0.5],
    [1.004, 0.35],
    [2.001, 0.12],
  ]) {
    const tone = audio.createOscillator();
    const volume2 = audio.createGain();
    tone.type = "sawtooth";
    tone.frequency.setValueAtTime(pitch * ratio * 0.94, at);
    tone.frequency.exponentialRampToValueAtTime(pitch * ratio, at + 0.035);
    volume2.gain.value = level;
    tone.connect(volume2);
    volume2.connect(filter);
    tone.start(at);
    tone.stop(at + length + 0.1);
  }
  filter.connect(volume);
  volume.connect(warGain);
  volume.connect(echo);
}

export function warDrum(at, level, pitch = 52) {
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.setValueAtTime(pitch * 2.6, at);
  tone.frequency.exponentialRampToValueAtTime(pitch, at + 0.09);
  volume.gain.setValueAtTime(level, at);
  volume.gain.exponentialRampToValueAtTime(0.001, at + 0.62);
  tone.connect(volume);
  volume.connect(warGain);
  volume.connect(echo);
  tone.start(at);
  tone.stop(at + 0.7);
  noiseHit(at, 0.05, 900, 0.8, level * 0.5, "lowpass");
}

function noiseHit(at, length, pitch, sharpness, level, filterType = "bandpass", into = warGain) {
  const cacheKey = "n" + length;
  if (!soundCache[cacheKey]) {
    const buffer = audio.createBuffer(1, (audio.sampleRate * length) | 0, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / samples.length, 2.2);
    }
    soundCache[cacheKey] = buffer;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const volume = audio.createGain();
  source.buffer = soundCache[cacheKey];
  filter.type = filterType;
  filter.frequency.value = pitch;
  filter.Q.value = sharpness;
  volume.gain.value = level;
  source.connect(filter);
  filter.connect(volume);
  volume.connect(into);
  source.start(at);
}

// A hand on a frame drum. The slap of the skin carries the beat on small speakers, which can't play the low boom.
export function frameDrum(at, level, strong) {
  drum(at, level * 0.8, strong ? 105 : 190);
  drum(at, level, strong ? 230 : 400);
  noiseHit(at, 0.09, strong ? 900 : 2200, 0.8, level * 2, "bandpass", music);
}

function metalTones(at, partials, length, level2) {
  for (const [pitch, level] of partials) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = "square";
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(level2 * level, at);
    volume.gain.exponentialRampToValueAtTime(4e-4, at + length);
    const filter = audio.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 2600;
    tone.connect(filter);
    filter.connect(volume);
    volume.connect(warGain);
    volume.connect(echo);
    tone.start(at);
    tone.stop(at + length + 0.02);
  }
}

export function sistrum(at, level, open) {
  metalTones(
    at,
    [
      [1187, 0.5],
      [1713, 0.5],
      [2411, 0.4],
      [3347, 0.35],
      [4663, 0.25],
    ],
    open ? 1.1 : 0.12,
    level * 0.16,
  );
  noiseHit(at, open ? 0.5 : 0.07, 7600, 0.7, level * 0.42);
}

export function bell(at, level, open) {
  for (const [pitch, share] of [
    [3520, 1],
    [5870, 0.5],
    [8130, 0.3],
  ]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(level * share * 0.12, at);
    volume.gain.exponentialRampToValueAtTime(3e-4, at + (open ? 0.8 : 0.09));
    tone.connect(volume);
    volume.connect(warGain);
    tone.start(at);
    tone.stop(at + 0.85);
  }
}

export function tabla(at, level) {
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.setValueAtTime(260, at);
  tone.frequency.exponentialRampToValueAtTime(150, at + 0.05);
  volume.gain.setValueAtTime(level, at);
  volume.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
  tone.connect(volume);
  volume.connect(warGain);
  tone.start(at);
  tone.stop(at + 0.2);
  noiseHit(at, 0.07, 1900, 0.9, level * 0.6);
}

// Every sound is made here from noise and tones, so there is nothing to load. It starts at the first tap, as browsers ask.
let ctx, out, noise, near = [0, 0, 0], roar, on = true;
export function startSound() {
  if (ctx) { ctx.resume(); return; } try { ctx = new AudioContext(); } catch { return; }
  const press = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = on ? 0.8 : 0; out.connect(press).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = noise.getChannelData(0); let low = 0; for (let k = 0; k < d.length; k++) { const w = Math.random() * 2 - 1; low = low * 0.96 + w * 0.04; d[k] = w * 0.5 + low * 3; }
  // the voice of a crowd: noise through the shape of an open mouth, rising and falling
  roar = ctx.createGain(); roar.gain.value = 0; roar.connect(out); for (const [f, q, g] of [[420, 3, 0.7], [780, 4, 0.55], [1250, 5, 0.22], [2500, 4, 0.07], [130, 1, 0.8]]) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain(), lfo = ctx.createOscillator(), deep = ctx.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = 0.8 + Math.random() * 0.4; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; v.gain.value = g; lfo.frequency.value = 0.4 + Math.random() * 2.6; deep.gain.value = g * 0.4; lfo.connect(deep).connect(v.gain); lfo.start(); s.connect(b).connect(v).connect(roar); s.start(0, Math.random() * 2); }
}
export const sounding = () => on;
export function setSound(yes) { on = yes; if (out) out.gain.setTargetAtTime(yes ? 0.8 : 0, ctx.currentTime, 0.05); if (yes) startSound(); }
export const listen = (eye) => { near = eye; };
export function crowd(loud, slow = 0) { if (roar) roar.gain.setTargetAtTime(loud * (1 - slow * 0.75), ctx.currentTime, 0.35); }
const loudness = (at) => { if (!at) return 1; const d = Math.hypot(at[0] - near[0], at[1] - near[1], at[2] - near[2]); return 1 / (1 + (d / 9) ** 1.6); };
const gain = (v, t, lasts) => { const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + lasts); g.connect(out); return g; };
const burst = (v, t, lasts, type, f, q = 1) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(gain(v, t, lasts)); s.start(t, Math.random() * 2, lasts); };
const tone = (v, t, lasts, f, type = "sine", to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + lasts); o.connect(gain(v, t, lasts)); o.start(t); o.stop(t + lasts); };
let busy = 0, last = 0;
export function play(what, at) {
  if (!ctx || !on || document.hidden) return; const t = ctx.currentTime, v = loudness(at); if (t - last > 0.1) { busy = 0; last = t; } if (v < 0.02 || (busy > 5 && !["horn", "drum"].includes(what))) return; busy++; const u = 0.9 + Math.random() * 0.25;
  if (what === "clang") { for (const [f, g, l] of [[1870, 0.16, 0.35], [2930, 0.12, 0.25], [4210, 0.08, 0.16], [5630, 0.05, 0.1]]) tone(v * g, t, l, f * u, "triangle"); burst(v * 0.35, t, 0.04, "highpass", 3000); }
  else if (what === "thud") { tone(v * 0.7, t, 0.13, 150 * u, "sine", 62); burst(v * 0.55, t, 0.07, "bandpass", 620 * u, 1.2); }
  else if (what === "gate") { tone(v * 1.1, t, 0.35, 92 * u, "sine", 40); burst(v * 0.8, t, 0.14, "lowpass", 480); }
  else if (what === "cut") { burst(v * 0.5, t, 0.09, "bandpass", 1500 * u, 0.8); tone(v * 0.3, t, 0.1, 110, "sine", 60); if (Math.random() < 0.6) voice(v * 0.5, t + 0.03); }
  else if (what === "fall") { tone(v * 0.55, t + 0.45, 0.16, 85 * u, "sine", 45); burst(v * 0.25, t + 0.45, 0.14, "lowpass", 700); }
  else if (what === "bow") { tone(v * 0.35, t, 0.09, 190 * u, "triangle", 90); burst(v * 0.22, t + 0.02, 0.22, "bandpass", 2600, 2); }
  else if (what === "miss") burst(v * 0.22, t, 0.16, "bandpass", 900 * u, 1.5);
  else if (what === "drum") { tone(v * 0.55, t, 0.28, 78, "sine", 44); burst(v * 0.12, t, 0.05, "lowpass", 900); }
  else if (what === "horn") { for (const [f, g] of [[196, 0.09], [197.5, 0.07], [392, 0.03]]) { const o = ctx.createOscillator(), b = ctx.createBiquadFilter(), a = ctx.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * 0.92, t); o.frequency.linearRampToValueAtTime(f, t + 0.18); b.type = "lowpass"; b.frequency.setValueAtTime(300, t); b.frequency.linearRampToValueAtTime(1400, t + 0.4); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * 2, t + 0.15); a.gain.setValueAtTime(g * 2, t + 1.5); a.gain.linearRampToValueAtTime(0, t + 2.1); o.connect(b).connect(a).connect(out); o.start(t); o.stop(t + 2.2); } }
}
function voice(v, t) { const f = 130 + Math.random() * 90, o = ctx.createOscillator(), l = 0.2 + Math.random() * 0.25; o.type = "sawtooth"; o.frequency.setValueAtTime(f * 1.35, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + l); const a = gain(v * 0.55, t, l); for (const [q, g] of [[640, 1], [1120, 0.6]]) { const b = ctx.createBiquadFilter(), e = ctx.createGain(); b.type = "bandpass"; b.frequency.value = q; b.Q.value = 5; e.gain.value = g; o.connect(b).connect(e).connect(a); } o.start(t); o.stop(t + l); }

// The scratch of the brush, the thud of a seal, and papyrus being unrolled. All made from noise.
export const sound = { scratch() {}, thud() {}, rustle() {}, tap() {} };
addEventListener(
  "pointerdown",
  () => {
    try {
      const audio = new AudioContext();
      const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      noise.getChannelData(0).forEach((_, i, all) => (all[i] = Math.random() * 2 - 1));
      const hiss = (frequency) => {
        const [source, band, loud] = [
          audio.createBufferSource(),
          audio.createBiquadFilter(),
          audio.createGain(),
        ];
        Object.assign(source, { buffer: noise, loop: true });
        band.type = "bandpass";
        band.frequency.value = frequency;
        loud.gain.value = 0;
        source.connect(band).connect(loud).connect(audio.destination);
        source.start();
        return loud.gain;
      };
      const [brush, paper] = [hiss(2600), hiss(900)];
      sound.scratch = (on) =>
        brush.setTargetAtTime(on ? 0.035 + Math.random() * 0.03 : 0, audio.currentTime, 0.012);
      sound.rustle = (seconds) => {
        const now = audio.currentTime;
        paper.cancelScheduledValues(now);
        paper.setTargetAtTime(0.05, now, 0.06);
        paper.setTargetAtTime(0, now + seconds * 0.7, 0.09);
      };
      sound.tap = () => knock(260, 0.05);
      sound.thud = () => knock(130, 0.16);
      const knock = (high, loud) => {
        const [low, fades] = [audio.createOscillator(), audio.createGain()];
        const now = audio.currentTime;
        low.frequency.setValueAtTime(high, now);
        low.frequency.exponentialRampToValueAtTime(48, now + 0.12);
        fades.gain.setValueAtTime(loud, now);
        fades.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        low.connect(fades).connect(audio.destination);
        low.start();
        low.stop(now + 0.2);
      };
    } catch {
      // no sound then
    }
  },
  { once: true },
);

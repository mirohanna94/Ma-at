// The scratch of the brush, the thud of a seal, and papyrus being unrolled. All made from noise.
export const sound = { scratch() {}, thud() {}, rustle() {}, tap() {}, grip() {}, set() {}, lean() {} };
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
      // Papyrus unrolls in pulls, not all at once.
      sound.rustle = (seconds, pulls = 1) => {
        const now = audio.currentTime;
        const each = seconds / pulls;
        paper.cancelScheduledValues(now);
        for (let pull = 0; pull < pulls; pull++) {
          paper.setTargetAtTime(0.06, now + pull * each, 0.07);
          paper.setTargetAtTime(0.004, now + (pull + 0.62) * each, 0.08);
        }
        paper.setTargetAtTime(0, now + seconds, 0.06);
      };
      // A seal that is put down on papyrus, and the papyrus giving a little under the thumb.
      sound.set = () => {
        knock(520, 0.018);
        knock(170, 0.035);
      };
      sound.lean = () => {
        const now = audio.currentTime;
        paper.cancelScheduledValues(now);
        paper.setTargetAtTime(0.014, now, 0.09);
        paper.setTargetAtTime(0, now + 0.3, 0.12);
      };
      sound.grip = () => knock(420, 0.03);
      sound.tap = () => {
        knock(900, 0.035);
        knock(240, 0.07);
      };
      sound.thud = () => {
        knock(105, 0.3);
        knock(320, 0.06);
      };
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

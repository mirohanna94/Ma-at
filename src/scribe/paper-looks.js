// What the papyrus in the scribe's room looks like. A papyrus makers' guild gives the scribes clean, pale sheets with a painted
// border. Without one they write on whatever the people on the river bank have made: uneven, stained and mended with patches.
import { dice } from "./ink.js";

// `worn` is how far the sides are frayed, next to an ordinary old sheet, and `joins` how much you see of where sheets meet.
export const PAPER_LOOKS = {
  rough: { wash: "#9a6a2424", stains: 13, creases: 20, joins: 1, worn: 1.9 },
  fine: { wash: "#fff4d64d", stains: 1, creases: 1, joins: 0.35, worn: 0.3 },
};

// Pieces of other sheets, pasted over the thin places, and strips of the reed that have come loose.
export function patchUp(ctx, { wide, tall, shift }) {
  const roll = dice(shift + 131);
  const tones = ["#d9b87466", "#b88a4455", "#ead3985c", "#a4783a4a"];
  for (let i = 0; i < 6; i++) {
    const [long, high] = [(0.14 + roll() * 0.2) * wide, 34 + roll() * 46];
    const [x, y] = [roll() * (wide - long * 0.6) - long * 0.2, roll() * (tall - high)];
    ctx.save();
    ctx.translate(x + long / 2, y + high / 2);
    ctx.rotate((roll() - 0.5) * 0.09);
    ctx.beginPath();
    for (const [fromX, fromY, toX, toY] of [
      [-1, -1, 1, -1],
      [1, -1, 1, 1],
      [1, 1, -1, 1],
      [-1, 1, -1, -1],
    ]) {
      for (let step = 0; step < 9; step++) {
        const share = step / 9;
        const off = (roll() - 0.5) * 3.4;
        ctx.lineTo(
          ((fromX + (toX - fromX) * share) * long) / 2 + off,
          ((fromY + (toY - fromY) * share) * high) / 2 + off,
        );
      }
    }
    ctx.closePath();
    ctx.fillStyle = tones[i % tones.length];
    ctx.fill();
    ctx.strokeStyle = "#5a340d59";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.clip();
    ctx.strokeStyle = "#6d451a26";
    ctx.lineWidth = 0.8;
    for (let across = -long / 2; across < long / 2; across += 4.5) {
      ctx.beginPath();
      ctx.moveTo(across, -high / 2);
      ctx.lineTo(across + (roll() - 0.5) * 3, high / 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  for (let i = 0; i < 46; i++) {
    const [x, y, long] = [roll() * wide, roll() * tall, 14 + roll() * 60];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + long, y + (roll() - 0.5) * 3);
    ctx.strokeStyle = i % 3 ? "#5f3a1238" : "#fff0c84d";
    ctx.lineWidth = 0.8 + roll() * 1.3;
    ctx.stroke();
  }
}

// Bands of red and yellow ochre, as at the edges of the finest books of the dead, with a row of blue and green blocks between.
const BLOCKS = ["#2b6a8f", "#b5432c", "#3f7d5a", "#d9a23a"];
export function paintBorder(ctx, wide, tall) {
  const roll = dice(Math.round(wide + tall));
  // On the narrow scrolls of a phone the writing begins closer to the side.
  const [band, side] = wide > 400 ? [7, 2.4] : [5.4, 1.4];
  for (const x of [side, wide - side - band]) {
    ctx.fillStyle = "#e8c46c";
    ctx.fillRect(x, 0, band, tall);
    for (let y = 4, i = 0; y < tall; y += 21, i++) {
      ctx.globalAlpha = 0.8 + roll() * 0.2;
      ctx.fillStyle = BLOCKS[i % BLOCKS.length];
      ctx.fillRect(x + 2, y + roll(), band - 4, 17);
    }
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#8f2d1c";
    ctx.fillRect(x - 0.6, 0, 1.3, tall);
    ctx.fillRect(x + band - 0.7, 0, 1.3, tall);
    ctx.globalAlpha = 1;
  }
}

// A papyrus that lies on the table. It's rolled up at both ends, and the lower roll runs down the table to open it further.
import * as THREE from "three";
import { dice } from "./ink.js";
import { PAPER_LOOKS, patchUp, paintBorder } from "./paper-looks.js";
import { CREST, LABEL, UNIT } from "./sheet.js";

const SHUT = 0.02;
const STEPS = 72;
const ACROSS = 18;
const CURL = 0.055; // how far from a roll the sheet begins to rise
const THICK = 0.0058;
const UPPER = 0.05; // how thick the roll at the top edge is

const skins = {}; // the picture on the rolls
export const setPaper = (texture) => (skins.map = texture);
const inkTexture = (canvas) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

export class Scroll {
  constructor([wide, tall], index) {
    const roll = dice(index * 7 + 3);
    this.shift = index;
    this.odd = Array.from({ length: 8 }, roll); // what makes this one different from the others
    Object.assign(this, { wide, tall, across: wide / UNIT, whole: tall / UNIT });
    this.group = new THREE.Group();
    this.canvas = document.createElement("canvas");
    this.texture = inkTexture(this.canvas);
    this.sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, ACROSS, STEPS),
      new THREE.MeshStandardMaterial({
        map: this.texture,
        alphaTest: 0.5,
        roughness: 0.95,
        side: THREE.DoubleSide,
      }),
    );
    this.sheet.castShadow = this.sheet.receiveShadow = true;
    this.sheet.frustumCulled = false;
    const skin = new THREE.MeshStandardMaterial({
      map: skins.map,
      roughness: 0.9,
      color: "#e9cf9c",
      side: THREE.DoubleSide,
    });
    const end = new THREE.MeshStandardMaterial({ color: "#8d6331", roughness: 1, side: THREE.DoubleSide });
    this.rolls = [0, 1].map((which) => {
      const roll = new THREE.Mesh(unevenRoll(this.across, dice(index * 2 + which + 40)), [skin, end]);
      roll.castShadow = roll.receiveShadow = true;
      this.group.add(roll);
      return roll;
    });
    this.group.add(this.sheet);
    // On the outside of it when it's rolled up, and on the roll at the top of it when it's open.
    this.label = this.onRoll(this.thickness(SHUT), LABEL, SHUT + 0.012);
    this.crest = this.onRoll(UPPER, CREST, -0.012);
    this.open(1);
  }
  // A strip that bends round a roll, to write on.
  onRoll(thick, high, z) {
    const span = high / UNIT / thick;
    const bent = new THREE.CylinderGeometry(
      thick * 1.015,
      thick * 1.015,
      this.across,
      24,
      1,
      true,
      1.32 - span / 2,
      span,
    ).rotateZ(Math.PI / 2);
    const { uv } = bent.attributes;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, 1 - uv.getY(i), uv.getX(i));
    }
    const texture = inkTexture(document.createElement("canvas"));
    const strip = new THREE.Mesh(
      bent,
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    );
    strip.position.set(0, thick, z);
    strip.userData.high = high;
    this.group.add(strip);
    return strip;
  }
  drawStrip(strip, sharp, write) {
    const { map } = strip.material;
    map.image.width = this.wide * sharp;
    map.image.height = strip.userData.high * sharp;
    const ctx = map.image.getContext("2d");
    ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
    write(ctx);
    map.dispose();
    map.needsUpdate = true;
  }
  drop() {
    this.group.removeFromParent();
    this.texture.dispose();
    [this.label, this.crest].forEach(({ material }) => material.map.dispose());
    [this.sheet, this.label, this.crest, ...this.rolls].forEach(({ geometry }) => geometry.dispose());
  }
  thickness(long) {
    return Math.sqrt(0.0007 + ((this.whole - long) * THICK) / Math.PI);
  }
  // Puts its upper left corner at a place on the floor, and turns it round the middle of its upper edge.
  put([x, y, turn = 0]) {
    this.place = [x, y, turn];
    this.group.rotation.order = "YXZ";
    this.group.rotation.y = turn;
    this.group.position.x = x / UNIT + this.across / 2;
    this.group.position.z = y / UNIT;
  }

  // Draws the sheet. `sharp` is how many pixels one of its own numbers is.
  // `fine` says whether a papyrus makers' guild made it.
  draw(sharp, background, write, { name, crest, fine = false } = {}) {
    const { canvas, wide, tall } = this;
    const look = PAPER_LOOKS[fine ? "fine" : "rough"];
    if (canvas.width !== Math.round(wide * sharp)) {
      canvas.width = Math.round(wide * sharp);
      canvas.height = Math.round(tall * sharp);
      this.texture.dispose();
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
    ctx.clearRect(0, 0, wide, tall);
    ctx.lineCap = ctx.lineJoin = "round";
    const height = tall * 1.05; // each scroll shows another part of the real sheet
    ctx.drawImage(
      background,
      -((this.shift || 0) % 5) * 130,
      -10,
      (height * background.width) / background.height,
      height,
    );
    ctx.fillStyle = look.wash;
    ctx.fillRect(0, 0, wide, tall);
    this.age(ctx, look);
    if (fine) {
      paintBorder(ctx, wide, tall);
    } else {
      patchUp(ctx, this);
    }
    write(ctx);
    this.fray(ctx, look);
    this.texture.needsUpdate = true;
    if (name) {
      this.drawStrip(this.label, sharp, name);
    }
    if (crest) {
      this.drawStrip(this.crest, sharp, crest);
    }
  }

  // A roll was glued together from sheets, so you see where they join, and it has been rolled and handled.
  age(ctx, { stains, creases, joins }) {
    const { wide, tall, odd } = this;
    ctx.globalAlpha = joins;
    const roll = dice(this.shift + 11);
    for (const join of [0.3 + odd[0] * 0.12, 0.74 + odd[1] * 0.12]) {
      const y = tall * join;
      const slant = (odd[2] - 0.5) * 7;
      ctx.fillStyle = "#7a4d1626";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(wide, y + slant);
      ctx.lineTo(wide, y + slant + 11);
      ctx.lineTo(0, y + 12);
      ctx.fill();
      ctx.strokeStyle = "#5a340d66";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y + 12);
      for (let x = 0; x <= wide; x += 9) {
        ctx.lineTo(x, y + 12 + ((slant - 1) * x) / wide + (roll() - 0.5) * 1.6);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Stains, and creases that caught the dirt.
    for (let i = 0; i < stains; i++) {
      const [x, y, size] = [roll() * wide, roll() * tall, (0.08 + roll() * 0.22) * wide];
      const stain = ctx.createRadialGradient(x, y, 0, x, y, size);
      stain.addColorStop(0, i % 3 ? "#8a561a24" : "#fff0c82e");
      stain.addColorStop(0.75, i % 3 ? "#8a561a1a" : "#fff0c81a");
      stain.addColorStop(1, "#8a561a00");
      ctx.fillStyle = stain;
      ctx.fillRect(x - size, y - size, size * 2, size * 2);
    }
    for (let i = 0; i < creases; i++) {
      let [x, y] = [roll() * wide, roll() * tall];
      const down = roll() < 0.35;
      const long = (0.1 + roll() * 0.4) * wide;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let gone = 0; gone < long; gone += 12) {
        x += down ? (roll() - 0.5) * 3 : 12;
        y += down ? 12 : (roll() - 0.5) * 3;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = roll() < 0.5 ? "#5a340d2e" : "#fff3d040";
      ctx.lineWidth = 0.7 + roll() * 0.8;
      ctx.stroke();
    }
  }
  // Its sides are worn: frayed, with a nick here and there.
  fray(ctx, { worn }) {
    const { wide, tall } = this;
    const most = Math.min(5, wide * 0.011) * worn;
    const roll = dice(this.shift + 71);
    for (const right of [false, true]) {
      const edge = [];
      let nick = 0;
      let drift = 0.5;
      for (let y = 0; y <= tall + 3; y += 2.5) {
        drift = Math.min(1, Math.max(0, drift + (roll() - 0.5) * 0.24));
        nick = nick > 0.2 ? nick * 0.62 : roll() < 0.012 ? 1.1 + roll() * 1.1 : 0;
        const into = most * (drift * 0.75 + roll() * 0.3 + nick);
        edge.push([right ? wide - into : into, y]);
      }
      const trace = () => {
        ctx.beginPath();
        edge.forEach(([x, y]) => ctx.lineTo(x, y));
      };
      trace();
      ctx.strokeStyle = "#5a340d70";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.globalCompositeOperation = "destination-out";
      trace();
      ctx.lineTo(right ? wide + 9 : -9, tall + 9);
      ctx.lineTo(right ? wide + 9 : -9, -9);
      ctx.fillStyle = "#000";
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }
  }

  // How high the papyrus stands there, as it never lies quite flat. It's a sheet that wants to roll up, so its sides lift.
  height(x, s) {
    const [a, b, c, d, e, f] = this.odd.map((one) => one * 6.3);
    const across = x / this.across; // from -0.5 to 0.5
    const waves =
      Math.sin(s * 3.1 + a) * 0.003 +
      Math.sin(s * 1.7 + across * 4.2 + b) * 0.004 +
      Math.sin(across * 7.5 + s * 0.8 + c) * 0.002;
    const side = Math.max(0, Math.abs(across) - 0.43) / 0.07;
    const lifts = 0.5 + 0.5 * Math.sin(s * (across < 0 ? 2.6 : 3.3) + (across < 0 ? d : e));
    return 0.0115 + waves + side * side * (0.004 + 0.021 * lifts) * (0.7 + 0.05 * f);
  }

  // 0 is rolled up, and 1 is all of it.
  open(share) {
    this.share = share;
    const long = SHUT + (this.whole - SHUT) * share;
    this.long = long;
    const { position, uv } = this.sheet.geometry.attributes;
    for (let step = 0; step <= STEPS; step++) {
      const s = (long * step) / STEPS;
      const near = Math.max(0, 1 - Math.min(s, long - s) / CURL);
      for (let i = 0; i <= ACROSS; i++) {
        const at = step * (ACROSS + 1) + i;
        const x = (i / ACROSS - 0.5) * this.across;
        position.setXYZ(at, x, this.height(x, s) * (1 - near) + near * 0.026, s);
        uv.setXY(at, i / ACROSS, 1 - s / this.whole);
      }
    }
    position.needsUpdate = uv.needsUpdate = true;
    this.sheet.geometry.computeVertexNormals();
    const thick = this.thickness(long);
    const [upper, lower] = this.rolls;
    upper.scale.set(1, UPPER, UPPER);
    upper.position.set(0, UPPER, -0.012);
    lower.scale.set(1, thick, thick);
    lower.position.set(0, thick, long + 0.012);
    lower.rotation.x = long / thick;
    this.label.visible = share < 0.01;
    this.crest.visible = !this.label.visible;
  }

  // And back: a place in the room, in the sheet's own numbers.
  under(point) {
    const { x, z } = point
      .clone()
      .sub(this.group.position)
      .applyQuaternion(this.group.quaternion.clone().invert());
    return [(x + this.across / 2) * UNIT, z * UNIT];
  }

  // A place on the sheet, in its own numbers, as a place in the room.
  spot(x, y, above = 0.012) {
    const [left, down] = [x / UNIT - this.across / 2, y / UNIT];
    const lies = above > 0.1 ? 0 : this.height(left, down) - 0.0095;
    return new THREE.Vector3(left, above + lies, down)
      .applyQuaternion(this.group.quaternion)
      .add(this.group.position);
  }
}

// Nobody rolls a papyrus up quite straight: the turns stick out unevenly at the ends, and it isn't quite round.
function unevenRoll(across, roll) {
  const [turns, around, along] = [5, 30, 12];
  const [position, uv, index] = [[], [], []];
  const parts = [[], []];
  const [a, b] = [roll() * 6, roll() * 6];
  const ring = (radius, x, u) => {
    for (let i = 0; i <= around; i++) {
      const angle = (i / around) * Math.PI * 2;
      const r = radius * (1 + 0.05 * Math.sin(angle * 2 + a) + 0.035 * Math.sin(x * 4 + b) - 0.085);
      position.push(x, Math.sin(angle) * r, Math.cos(angle) * r);
      uv.push(u, i / around);
    }
  };
  const join = (first, second, part) => {
    for (let i = 0; i < around; i++) {
      parts[part].push(first + i, second + i, first + i + 1, second + i, second + i + 1, first + i + 1);
    }
  };
  const count = () => position.length / 3;
  const half = across / 2 + 0.008;
  for (let i = 0; i <= along; i++) {
    ring(1, (i / along - 0.5) * 2 * half, i / along);
    if (i) {
      join((i - 1) * (around + 1), i * (around + 1), 0);
    }
  }
  for (const side of [-1, 1]) {
    let out = half;
    for (let turn = 0; turn < turns; turn++) {
      const [big, small] = [1 - turn / turns, 1 - (turn + 1) / turns];
      const from = count();
      ring(big, side * out, 0);
      ring(small + 0.03, side * out, 0.05);
      join(from, from + around + 1, 1);
      const next = half + (roll() - 0.35) * 0.03;
      ring(small + 0.03, side * next, 0);
      join(from + around + 1, from + 2 * (around + 1), 0);
      out = next;
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  shape.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  parts.forEach((part, i) => {
    shape.addGroup(index.length, part.length, i);
    index.push(...part);
  });
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}

// A small sheet of nothing but ink, lying on a scroll, for what is being written there now.
export class Patch {
  constructor(sharp) {
    this.sharp = sharp;
    this.canvas = document.createElement("canvas");
    this.texture = inkTexture(this.canvas);
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, 12, 10).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: this.texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
    );
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
  }
  // Lays it over [x, y, wide, tall] of a scroll. What is drawn on it uses the scroll's own numbers.
  lay(scroll, [x, y, wide, tall]) {
    this.scroll = scroll;
    this.canvas.width = wide * this.sharp;
    this.canvas.height = tall * this.sharp;
    this.texture.dispose();
    // It bends along with the sheet that it lies on.
    const { position } = this.mesh.geometry.attributes;
    this.mesh.scale.set(1, 1, 1);
    this.mesh.position.set(0, 0, 0);
    for (let i = 0; i < position.count; i++) {
      const [across, down] = [i % 13, Math.floor(i / 13)];
      const point = scroll.spot(x + (wide * across) / 12, y + (tall * down) / 10, 0.0115);
      position.setXYZ(i, point.x, point.y, point.z);
    }
    position.needsUpdate = true;
    this.mesh.visible = true;
    const ctx = this.canvas.getContext("2d");
    ctx.setTransform(this.sharp, 0, 0, this.sharp, -x * this.sharp, -y * this.sharp);
    ctx.lineCap = ctx.lineJoin = "round";
    this.ctx = ctx;
    this.box = [x, y, wide, tall];
    this.texture.needsUpdate = true;
    return ctx;
  }
  clear() {
    this.ctx.clearRect(...this.box);
    this.texture.needsUpdate = true;
  }
}

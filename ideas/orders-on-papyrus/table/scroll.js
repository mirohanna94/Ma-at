// A papyrus that lies on the table. It's rolled up at both ends, and the lower roll runs down the table to open it further.
import * as THREE from "three";
import { LABEL, UNIT } from "./sheet.js";

const UP = new THREE.Vector3(0, 1, 0);
const SHUT = 0.02;
const STEPS = 56;
const CURL = 0.055; // how far from a roll the sheet begins to rise
const THICK = 0.0058;

const skins = {}; // the picture on the rolls
export const setPaper = (texture) => (skins.map = texture);
const inkTexture = (canvas) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

export class Scroll {
  constructor([wide, tall]) {
    Object.assign(this, { wide, tall, across: wide / UNIT, whole: tall / UNIT });
    this.group = new THREE.Group();
    this.canvas = document.createElement("canvas");
    this.texture = inkTexture(this.canvas);
    this.sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, 1, STEPS),
      new THREE.MeshStandardMaterial({ map: this.texture, roughness: 0.95, side: THREE.DoubleSide }),
    );
    this.sheet.castShadow = this.sheet.receiveShadow = true;
    this.sheet.frustumCulled = false;
    const skin = new THREE.MeshStandardMaterial({ map: skins.map, roughness: 0.9, color: "#e9cf9c" });
    const end = new THREE.MeshStandardMaterial({ color: "#7d5527", roughness: 1 });
    const round = new THREE.CylinderGeometry(1, 1, this.across + 0.024, 28, 1).rotateZ(Math.PI / 2);
    this.rolls = [0, 1].map(() => {
      const roll = new THREE.Mesh(round, [skin, end, end]);
      roll.castShadow = roll.receiveShadow = true;
      this.group.add(roll);
      return roll;
    });
    this.group.add(this.sheet);
    // The name on the outside bends round the roll.
    const thick = this.thickness(SHUT);
    const span = LABEL / UNIT / thick;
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
    this.labelCanvas = document.createElement("canvas");
    this.labelTexture = inkTexture(this.labelCanvas);
    this.label = new THREE.Mesh(
      bent,
      new THREE.MeshBasicMaterial({ map: this.labelTexture, transparent: true, depthWrite: false }),
    );
    this.label.position.set(0, thick, SHUT + 0.012);
    this.group.add(this.label);
    this.open(1);
  }
  drop() {
    this.group.removeFromParent();
    this.texture.dispose();
    this.labelTexture.dispose();
  }
  thickness(long) {
    return Math.sqrt(0.0007 + ((this.whole - long) * THICK) / Math.PI);
  }
  // Puts its upper left corner at a place on the floor, and turns it round the middle of its upper edge.
  put([x, y, turn = 0]) {
    this.place = [x, y, turn];
    this.group.rotation.y = turn;
    this.group.position.x = x / UNIT + this.across / 2;
    this.group.position.z = y / UNIT;
  }

  // Draws the sheet. `sharp` is how many pixels one of its own numbers is.
  draw(sharp, background, write, name) {
    const { canvas, wide, tall } = this;
    if (canvas.width !== Math.round(wide * sharp)) {
      canvas.width = Math.round(wide * sharp);
      canvas.height = Math.round(tall * sharp);
      this.texture.dispose();
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
    ctx.lineCap = ctx.lineJoin = "round";
    const height = tall * 1.05; // each scroll shows another part of the real sheet
    ctx.drawImage(
      background,
      -((this.shift || 0) % 5) * 130,
      -10,
      (height * background.width) / background.height,
      height,
    );
    write(ctx);
    this.texture.needsUpdate = true;
    if (name) {
      this.labelCanvas.width = wide * sharp;
      this.labelCanvas.height = LABEL * sharp;
      const label = this.labelCanvas.getContext("2d");
      label.setTransform(sharp, 0, 0, sharp, 0, 0);
      name(label);
      this.labelTexture.dispose();
      this.labelTexture.needsUpdate = true;
    }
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
      const y = 0.004 + near * near * 0.022 + Math.sin(s * 5.1 + this.wide) * 0.0016 + 0.0016;
      for (const side of [0, 1]) {
        const at = step * 2 + side;
        position.setXYZ(at, (side - 0.5) * this.across, y, s);
        uv.setXY(at, side, 1 - s / this.whole);
      }
    }
    position.needsUpdate = uv.needsUpdate = true;
    this.sheet.geometry.computeVertexNormals();
    const thick = this.thickness(long);
    const [upper, lower] = this.rolls;
    upper.scale.set(1, 0.032, 0.032);
    upper.position.set(0, 0.032, -0.012);
    lower.scale.set(1, thick, thick);
    lower.position.set(0, thick, long + 0.012);
    lower.rotation.x = long / thick;
    this.label.visible = share < 0.01;
  }

  // And back: a place in the room, in the sheet's own numbers.
  under(point) {
    const { x, z } = point.clone().sub(this.group.position).applyAxisAngle(UP, -this.group.rotation.y);
    return [(x + this.across / 2) * UNIT, z * UNIT];
  }

  // A place on the sheet, in its own numbers, as a place in the room.
  spot(x, y, above = 0.012) {
    return new THREE.Vector3(x / UNIT - this.across / 2, above, y / UNIT)
      .applyAxisAngle(UP, this.group.rotation.y)
      .add(this.group.position);
  }
}

// A small sheet of nothing but ink, lying on a scroll, for what is being written there now.
export class Patch {
  constructor(sharp) {
    this.sharp = sharp;
    this.canvas = document.createElement("canvas");
    this.texture = inkTexture(this.canvas);
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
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
  }
  // Lays it over [x, y, wide, tall] of a scroll. What is drawn on it uses the scroll's own numbers.
  lay(scroll, [x, y, wide, tall]) {
    this.scroll = scroll;
    this.canvas.width = wide * this.sharp;
    this.canvas.height = tall * this.sharp;
    this.texture.dispose();
    this.mesh.scale.set(wide / UNIT, 1, tall / UNIT);
    this.mesh.position.copy(scroll.spot(x + wide / 2, y + tall / 2, 0.0095));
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

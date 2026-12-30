/*! The hands are the generic hands of the WebXR Input Profiles.

MIT License

Copyright (c) 2019 Amazon

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR
ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH
THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
// The scribe whose shoulder you look over: a body from the game's people, and two hands that can take hold of things. You never see
// the face. The hands are the generic hands of the WebXR input profiles (MIT licence); their skin, nails and creases are drawn here.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { getFile } from "./files.js";

let bodyBytes; // the shape of the body, and what is in it
let bodyList;

export const METRE = 3.35; // how long a metre is on this table
const SKIN = "#80492d";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { lerp } = THREE.MathUtils;

// ---------- the skin of the hands ----------
const FINGERS = ["thumb", "index-finger", "middle-finger", "ring-finger", "pinky-finger"];
// Knuckles, creases and nails, from how far a point of the skin is from the joints of a hand at rest.
function handSkin(joints, back) {
  const skin = new THREE.MeshPhysicalMaterial({
    color: SKIN,
    roughness: 0.62,
    sheen: 0.25,
    sheenColor: "#ffb58a",
    sheenRoughness: 0.5,
  });
  const list = (points) => ({ value: points });
  skin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      bends: list(joints.bends),
      bendWays: list(joints.ways),
      tips: list(joints.tips),
      tipWays: list(joints.tipWays),
      tipUps: list(joints.tipUps),
      back: { value: back },
    });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRest; varying vec3 vRestFacing;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position; vRestFacing = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vRest; varying vec3 vRestFacing;
        uniform vec3 bends[14]; uniform vec3 bendWays[14]; uniform vec3 tips[5]; uniform vec3 tipWays[5]; uniform vec3 tipUps[5]; uniform vec3 back;
        float speck(vec3 p) { return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.72))) * 43758.55); }
        float soft(vec3 p) {
          vec3 f = fract(p); p = floor(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(speck(p), speck(p + vec3(1,0,0)), f.x), mix(speck(p + vec3(0,1,0)), speck(p + vec3(1,1,0)), f.x), f.y),
            mix(mix(speck(p + vec3(0,0,1)), speck(p + vec3(1,0,1)), f.x), mix(speck(p + vec3(0,1,1)), speck(p + vec3(1,1,1)), f.x), f.y), f.z);
        }
        float nailAt; 
        // How far the skin stands out, in metres.
        float handHigh(vec3 p, float upper) {
          float high = (soft(p * 900.0) - 0.5) * 0.00006 + (soft(p * 330.0) - 0.5) * 0.00014;
          for (int i = 0; i < 14; i++) {
            float along = dot(p - bends[i], bendWays[i]) + (soft(p * 260.0) - 0.5) * 0.0016;
            float near = smoothstep(0.016, 0.006, length(p - bends[i] - bendWays[i] * along));
            float creases = exp(-pow(along / 0.0007, 2.0)) + 0.7 * exp(-pow((along - 0.0031) / 0.0006, 2.0)) + 0.7 * exp(-pow((along + 0.0033) / 0.0006, 2.0));
            high += near * upper * (exp(-pow(along / 0.006, 2.0)) * 0.0003 - creases * 0.00022);
          }
          return high;
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float upper = smoothstep(0.1, 0.65, dot(normalize(vRestFacing), back));
        nailAt = 0.0; float rim = 0.0;
        for (int i = 0; i < 5; i++) {
          vec3 d = vRest - tips[i];
          float along = dot(d, tipWays[i]);
          float aside = dot(d, cross(tipWays[i], tipUps[i]));
          float over = dot(d, tipUps[i]);
          float wide = i == 0 ? 0.0066 : i == 4 ? 0.0045 : 0.0055;
          float shape = pow(abs(aside) / wide, 2.6) + pow(abs(along + 0.0045) / (wide * 1.12), 2.6);
          float on = step(0.0, over) * step(-0.02, along);
          nailAt = max(nailAt, on * smoothstep(1.12, 0.9, shape));
          rim = max(rim, on * smoothstep(0.35, 0.0, abs(shape - 1.12)));
        }
        diffuseColor.rgb *= 0.9 + 0.2 * soft(vRest * 60.0) + 0.1 * (soft(vRest * 420.0) - 0.5);
        float red = 0.0; float dark = 0.0;
        for (int i = 0; i < 14; i++) {
          float along = dot(vRest - bends[i], bendWays[i]) + (soft(vRest * 260.0) - 0.5) * 0.0016;
          float near = smoothstep(0.016, 0.006, length(vRest - bends[i] - bendWays[i] * along)) * upper;
          red = max(red, near * exp(-pow(along / 0.007, 2.0)));
          dark = max(dark, near * (exp(-pow(along / 0.0008, 2.0)) + 0.6 * exp(-pow((along - 0.0031) / 0.0007, 2.0)) + 0.6 * exp(-pow((along + 0.0033) / 0.0007, 2.0))));
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.72, 0.68), red * 0.55 + dark * 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.04, 1.0), 1.0 - smoothstep(-0.7, -0.1, dot(normalize(vRestFacing), back)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.17, 0.115), nailAt * 0.8);
        diffuseColor.rgb *= 1.0 - rim * 0.35 * (1.0 - nailAt);`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.32, nailAt);")
      .replace(
        "#include <normal_fragment_maps>",
        `{
          float high = handHigh(vRest, upper) * ${METRE.toFixed(2)} * 1.6;
          vec3 px = dFdx(-vViewPosition); vec3 py = dFdy(-vViewPosition);
          vec3 r1 = cross(py, normal); vec3 r2 = cross(normal, px);
          float det = dot(px, r1);
          vec3 slope = sign(det) * (dFdx(high) * r1 + dFdy(high) * r2);
          normal = normalize(abs(det) * normal - slope);
        }`,
      );
  };
  return skin;
}

// ---------- a hand ----------
// How far each joint is bent, in degrees: thumb [to the side, base, tip, under the palm], and for each finger [knuckle, middle, tip].
export const POSES = {
  // Resting on the table, as a hand really lies: every finger a little more bent than the one before.
  rest: {
    thumb: [18, 8, 12, 0],
    fingers: [
      [16, 26, 14],
      [20, 30, 16],
      [24, 32, 16],
      [28, 32, 16],
    ],
    spread: 1,
  },
  reach: {
    thumb: [34, 2, 6, 0],
    fingers: [
      [4, 16, 10],
      [6, 18, 10],
      [8, 20, 12],
      [10, 22, 12],
    ],
    spread: 1.7,
  },
  roll: {
    thumb: [38, 4, 3, 68],
    fingers: [
      [34, 44, 26],
      [36, 46, 26],
      [38, 46, 26],
      [40, 46, 26],
    ],
    spread: 0.9,
  },
  // About to take a seal, or having just let go of it.
  open: {
    thumb: [36, 12, 14, 34],
    fingers: [
      [26, 24, 12],
      [28, 26, 14],
      [32, 34, 18],
      [36, 38, 20],
    ],
    spread: 1.1,
  },
  seal: {
    thumb: [30, 24, 31, 54],
    fingers: [
      [44, 36, 20],
      [46, 38, 22],
      [52, 50, 28],
      [56, 56, 30],
    ],
    spread: 0.6,
  },
  // Pressing down on a seal with the thumb, and the other fingers out of the way.
  thumb: {
    thumb: [20, 16, 6, 40],
    fingers: [
      [12, 34, 20],
      [22, 44, 26],
      [30, 52, 30],
      [36, 56, 32],
    ],
    spread: 1.3,
  },
  pen: {
    thumb: [22, 14, 14, 60],
    fingers: [
      [42, 44, 22],
      [48, 50, 26],
      [58, 62, 34],
      [62, 66, 36],
    ],
    spread: 0.35,
  },
};
const CHAIN = ["phalanx-proximal", "phalanx-intermediate", "phalanx-distal", "tip"];
const THUMB = ["metacarpal", "phalanx-proximal", "phalanx-distal", "tip"];

class Hand {
  constructor(scene, side) {
    this.side = side; // 1 is the right hand and -1 the left
    this.group = new THREE.Group();
    const mesh = scene.getObjectByProperty("isSkinnedMesh", true);
    scene.updateMatrixWorld(true);
    const at = (name) => scene.getObjectByName(name).getWorldPosition(V());
    const wrist = at("wrist");
    // The hand's own directions: the way the fingers point, out of its back, and across it.
    const ahead = at("middle-finger-phalanx-proximal").sub(wrist).normalize();
    const across = at("index-finger-phalanx-proximal").sub(at("pinky-finger-phalanx-proximal"));
    const up = V().crossVectors(across, ahead).multiplyScalar(side).normalize().negate();
    across.crossVectors(ahead, up); // to the right of somebody looking along the fingers
    // From the shape's own space into one with the fingers along -z, the back of the hand up, and the wrist at 0.
    const turn = new THREE.Matrix4().makeBasis(across, up, ahead.clone().negate()).transpose();
    this.home = turn.clone().multiply(new THREE.Matrix4().makeTranslation(-wrist.x, -wrist.y, -wrist.z));
    this.rest = {};
    this.bones = mesh.skeleton.bones;
    this.bones.forEach((bone) => {
      this.rest[bone.name] = {
        point: at(bone.name).applyMatrix4(this.home),
        whole: this.home.clone().multiply(bone.matrixWorld),
      };
    });
    // For the skin, in the space of the shape.
    const inShape = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
    const local = (name) => at(name).applyMatrix4(inShape);
    const joints = { bends: [], ways: [], tips: [], tipWays: [], tipUps: [] };
    const outOfBack = up.clone().transformDirection(inShape);
    for (const finger of FINGERS) {
      const names = finger === "thumb" ? THUMB : CHAIN;
      const points = names.map((name) => local(`${finger}-${name}`));
      for (let i = finger === "thumb" ? 1 : 0; i < 3; i++) {
        joints.bends.push(points[i]);
        joints.ways.push(
          points[i + 1]
            .clone()
            .sub(points[Math.max(0, i - (i ? 1 : 0))])
            .normalize(),
        );
      }
      const way = points[3].clone().sub(points[2]).normalize();
      // The nail of the thumb looks to the side.
      const nail =
        finger === "thumb"
          ? outOfBack.clone().addScaledVector(across.clone().transformDirection(inShape), 0.75 * side)
          : outOfBack.clone();
      nail.addScaledVector(way, -nail.dot(way)).normalize();
      joints.tips.push(points[3]);
      joints.tipWays.push(way);
      joints.tipUps.push(nail);
    }
    this.skin = handSkin(joints, outOfBack);
    const flesh = new THREE.SkinnedMesh(mesh.geometry, this.skin);
    flesh.castShadow = flesh.receiveShadow = true;
    flesh.frustumCulled = false;
    const holder = new THREE.Group();
    this.bones.forEach((bone) => {
      const own = new THREE.Bone();
      own.name = bone.name;
      own.matrixAutoUpdate = false;
      holder.add(own);
    });
    this.group.add(holder, flesh);
    flesh.bind(
      new THREE.Skeleton(
        holder.children.slice(),
        mesh.skeleton.boneInverses.map((one) => one.clone()),
      ),
      mesh.bindMatrix,
    );
    flesh.bindMode = "detached";
    flesh.bindMatrixInverse.identity();
    this.holder = holder;
    // The flesh is placed by its bones alone.
    flesh.matrixAutoUpdate = false;
    flesh.updateMatrixWorld = function () {
      this.matrixWorld.identity();
    };
    flesh.bindMatrix.copy(mesh.matrixWorld);
    this.band = new THREE.Group();
    this.group.add(this.band);
    this.group.scale.setScalar(METRE * 1.02);
    this.pose = structuredClone(POSES.rest);
    this.bend();
  }

  // Goes a share of the way from one pose to another.
  between(from, to, t) {
    const mix = (a, b) => a.map((number, i) => lerp(number, b[i], t));
    this.pose = {
      thumb: mix(from.thumb, to.thumb),
      fingers: from.fingers.map((one, i) => mix(one, to.fingers[i])),
      spread: lerp(from.spread, to.spread, t),
    };
    this.bend();
  }
  bend() {
    const { thumb, fingers, spread } = this.pose;
    const bones = Object.fromEntries(this.holder.children.map((bone) => [bone.name, bone]));
    const down = V(-1, 0, 0); // turning round this brings the fingers down
    const put = (name, turn, from, to) => {
      const { whole } = this.rest[name];
      bones[name]?.matrix.copy(
        new THREE.Matrix4()
          .makeTranslation(to.x, to.y, to.z)
          .multiply(new THREE.Matrix4().makeRotationFromQuaternion(turn))
          .multiply(new THREE.Matrix4().makeTranslation(-from.x, -from.y, -from.z))
          .multiply(whole),
      );
    };
    for (const name of Object.keys(this.rest)) {
      if (/wrist|metacarpal/.test(name)) {
        put(name, new THREE.Quaternion(), V(), V());
      }
    }
    FINGERS.forEach((finger, index) => {
      const names = (finger === "thumb" ? THUMB : CHAIN).map((part) => `${finger}-${part}`);
      const points = names.map((name) => this.rest[name].point);
      const angles = finger === "thumb" ? thumb : fingers[index - 1];
      let turn = new THREE.Quaternion();
      let place = points[0].clone();
      if (index) {
        // Fingers fan out from the middle one.
        turn.setFromAxisAngle(V(0, 1, 0), this.side * (2 - index) * -0.075 * (spread - 1) * -1);
      }
      for (let i = 0; i < 4; i++) {
        if (i < 3) {
          const way = points[i + 1].clone().sub(points[i]).normalize();
          let axis;
          if (finger === "thumb") {
            // The thumb swings out to the side, and then bends across towards the fingers.
            axis =
              i === 0
                ? V(0.25 * -this.side, 0.9, 0.2)
                    .normalize()
                    .multiplyScalar(1)
                : V(-0.55, -0.75 * this.side, 0).normalize();
            const amount = i === 0 ? this.side * (angles[0] - 24) : angles[i];
            turn = turn
              .clone()
              .multiply(new THREE.Quaternion().setFromAxisAngle(axis, THREE.MathUtils.degToRad(amount)));
            if (i === 0) {
              turn.premultiply(
                new THREE.Quaternion().setFromAxisAngle(
                  V(0, 0, 1),
                  THREE.MathUtils.degToRad(this.side * angles[3]),
                ),
              );
            }
          } else {
            axis = down.clone().addScaledVector(way, -down.dot(way)).normalize();
            turn = turn
              .clone()
              .multiply(new THREE.Quaternion().setFromAxisAngle(axis, THREE.MathUtils.degToRad(angles[i])));
          }
        }
        put(names[i], turn, points[i], place);
        if (i < 3) {
          place = place.clone().add(points[i + 1].clone().sub(points[i]).applyQuaternion(turn));
        }
      }
      this[`${finger}Tip`] = place;
    });
    // Where it holds a small thing: between the thumb and the first two fingers.
    this.pinch = this["thumbTip"]
      .clone()
      .add(this["index-fingerTip"])
      .add(this["middle-fingerTip"])
      .divideScalar(3);
  }
}

// ---------- the body ----------
function bodyParts(material) {
  const bytes = bodyBytes;
  const { low, high, joints, parts } = bodyList;
  const bones = joints.map(() => new THREE.Bone());
  const inverses = joints.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z));
  const group = new THREE.Group();
  group.add(...bones);
  const skeleton = new THREE.Skeleton(bones, inverses);
  for (const [name, part] of Object.entries(parts)) {
    const shape = new THREE.BufferGeometry();
    const read = (Type, key, each) => new Type(bytes, part[key], part.points * each);
    const places = Float32Array.from(
      read(Uint16Array, "place", 3),
      (number, i) => low[i % 3] + (number / 65535) * (high[i % 3] - low[i % 3]),
    );
    const facing = Float32Array.from(
      { length: part.points * 3 },
      (_, i) => read(Int8Array, "facing", 4)[Math.floor(i / 3) * 4 + (i % 3)] / 127,
    );
    shape.setAttribute("position", new THREE.BufferAttribute(places, 3));
    shape.setAttribute("normal", new THREE.BufferAttribute(facing, 3));
    shape.setAttribute("skinIndex", new THREE.BufferAttribute(read(Uint8Array, "bones", 4), 4));
    shape.setAttribute(
      "skinWeight",
      new THREE.BufferAttribute(
        Float32Array.from(read(Uint8Array, "holds", 4), (hold) => hold / 255),
        4,
      ),
    );
    if (name === "hair") {
      const around = new Float32Array(part.points * 2);
      for (let i = 0; i < part.points; i++) {
        around[i * 2] = (Math.atan2(places[i * 3], -places[i * 3 + 2] + 0.03) / Math.PI) * 26;
        around[i * 2 + 1] = places[i * 3 + 1] * 60;
      }
      shape.setAttribute("uv", new THREE.BufferAttribute(around, 2));
    }
    shape.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes, part.order, part.corners), 1));
    const mesh = new THREE.SkinnedMesh(shape, material[name]);
    mesh.normalizeSkinWeights();
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    mesh.bind(skeleton, new THREE.Matrix4());
  }
  return { group, bones };
}
function braids() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  for (let x = 0; x < 64; x++) {
    const round = Math.sin((x / 64) * Math.PI);
    for (let y = 0; y < 64; y++) {
      const high = round * (0.72 + 0.28 * Math.abs(Math.sin(((y + Math.abs(x - 32) * 0.6) / 32) * Math.PI)));
      ctx.fillStyle = `rgb(${[255, 255, 255].map((c) => c * high)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}
const [HIPS, SPINE, CHEST, NECK, HEAD] = [0, 1, 2, 3, 4];
const ARM = { "-1": [5, 6, 7, 8], 1: [9, 10, 11, 12] }; // shoulder, arm, forearm, hand

export class Scribe {
  static async make() {
    const loader = new GLTFLoader();
    const read = async (name) => (await getFile(name)).arrayBuffer();
    const load = async (name) => loader.parseAsync(await read(name), "");
    const [left, right] = await Promise.all([
      load("hand-left.glb"),
      load("hand-right.glb"),
      read("scribe-body.bin").then((bytes) => (bodyBytes = bytes)),
      getFile("scribe-body.json").then(async (answer) => (bodyList = await answer.json())),
    ]);
    return new Scribe(left.scene, right.scene);
  }
  constructor(left, right) {
    this.group = new THREE.Group();
    const wool = braids();
    const skin = new THREE.MeshPhysicalMaterial({
      color: SKIN,
      roughness: 0.6,
      sheen: 0.25,
      sheenColor: "#ffb58a",
      sheenRoughness: 0.5,
    });
    this.body = bodyParts({
      body: skin,
      hair: new THREE.MeshStandardMaterial({
        color: "#19130f",
        roughness: 0.7,
        bumpMap: wool,
        bumpScale: 6,
        map: wool,
      }),
      kilt: new THREE.MeshStandardMaterial({ color: "#e9dcc0", roughness: 0.95, side: THREE.DoubleSide }),
    });
    this.body.group.scale.setScalar(METRE);
    this.group.add(this.body.group);
    this.hands = { left: new Hand(left, -1), right: new Hand(right, 1) };
    // A band of beads hides where the hand meets the arm.
    const beads = new THREE.MeshStandardMaterial({ color: "#2d6f86", roughness: 0.35 });
    const gold = new THREE.MeshStandardMaterial({ color: "#c8952f", roughness: 0.3, metalness: 0.75 });
    for (const hand of Object.values(this.hands)) {
      for (const [z, thick, look] of [
        [0.0, 0.0042, gold],
        [0.007, 0.005, beads],
        [0.0145, 0.005, beads],
        [0.0215, 0.0042, gold],
      ]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1, thick / 0.03, 10, 40), look);
        ring.scale.set(0.0315, 0.0255, 0.03);
        ring.position.z = z + 0.004;
        ring.castShadow = true;
        hand.band.add(ring);
      }
      // The arm of the body ends raggedly where its own hand was, so a piece of arm fills it.
      const filler = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0295, 0.0262, 0.115, 28, 1, true)
          .rotateX(Math.PI / 2)
          .translate(0, 0, 0.05),
        skin,
      );
      filler.scale.y = 0.8;
      filler.receiveShadow = true;
      hand.band.add(filler);
      this.group.add(hand.group);
    }
    this.lean = 0.2;
    this.aside = 0;
    this.nod = 0.5;
    this.seat = V();
  }

  // Sits the scribe down, with the middle of the hips at a place, looking along -z.
  sit() {
    const { bones, group } = this.body;
    const { joints } = bodyList;
    const at = (i) => V(...joints[i]);
    group.position.copy(this.seat);
    group.rotation.y = Math.PI;
    const turns = [];
    const places = [];
    const turnBack = (share) =>
      new THREE.Quaternion().setFromEuler(new THREE.Euler(this.lean * share, 0, this.aside * share));
    const put = (i, turn, from) => {
      turns[i] = turn;
      places[i] =
        from === undefined ? V() : at(i).sub(at(from)).applyQuaternion(turns[from]).add(places[from]);
    };
    put(HIPS, turnBack(0.35));
    put(SPINE, turnBack(0.7), HIPS);
    put(CHEST, turnBack(1.05), SPINE);
    put(
      NECK,
      new THREE.Quaternion().setFromEuler(new THREE.Euler(this.lean + this.nod * 0.5, 0, this.aside * 0.7)),
      CHEST,
    );
    put(
      HEAD,
      new THREE.Quaternion().setFromEuler(new THREE.Euler(this.lean + this.nod, 0, this.aside * 0.4)),
      NECK,
    );
    // Sitting cross-legged on the ground, as scribes did.
    for (const [thigh, side] of [
      [13, 1],
      [16, -1],
    ]) {
      const [knee, foot] = [thigh + 1, thigh + 2];
      const turnTo = (i, next, way) =>
        new THREE.Quaternion().setFromUnitVectors(at(next).sub(at(i)).normalize(), way.normalize());
      put(thigh, turnTo(thigh, knee, V(side * 0.8, -0.1, 0.62)), HIPS);
      put(knee, turnTo(knee, foot, V(-side * 0.93, -0.1, side > 0 ? 0.36 : 0.2)), thigh);
      put(foot, turns[knee].clone(), knee);
    }
    group.updateMatrixWorld(true);
    const inBody = group.matrixWorld.clone().invert();
    for (const [name, side] of [
      ["left", -1],
      ["right", 1],
    ]) {
      // The body looks the other way, so what is left on the table is right in its own space: its left arm has x above 0.
      const [shoulder, arm, forearm, hand] = ARM[side];
      put(shoulder, turnBack(1.05), CHEST);
      put(arm, turnBack(1), shoulder);
      const from = places[arm];
      const own = this.hands[name].group;
      own.updateMatrixWorld(true);
      const wrist = own.getWorldPosition(V()).applyMatrix4(inBody);
      const [upper, lower] = [at(forearm).distanceTo(at(arm)), at(hand).distanceTo(at(forearm))];
      const reach = wrist.clone().sub(from);
      // Reaching further than an arm is long stretches it a little. That only happens out of sight.
      const more = Math.max(1, reach.length() / ((upper + lower) * 0.985));
      const far = reach.length();
      const start = from.clone();
      const along = reach.clone().normalize();
      const middle = ((upper * more) ** 2 - (lower * more) ** 2 + far ** 2) / (2 * far);
      const out = Math.sqrt(Math.max(0, (upper * more) ** 2 - middle ** 2));
      const pole = V(-side * 0.8, -0.55, -0.35)
        .addScaledVector(along, -V(-side * 0.8, -0.55, -0.35).dot(along))
        .normalize();
      const elbow = start.clone().addScaledVector(along, middle).addScaledVector(pole, out);
      const aim = (i, next, a, b, roll) => {
        const frame = (way, hint) => {
          const x = V().crossVectors(way, hint).normalize();
          return new THREE.Matrix4().makeBasis(x, way, V().crossVectors(x, way));
        };
        const restWay = at(next).sub(at(i)).normalize();
        const restHint = i === arm ? V(0, 0, -1) : V(0, 1, 0);
        const way = b.clone().sub(a).normalize();
        const turn = frame(way, roll).multiply(frame(restWay, restHint).transpose());
        turns[i] = new THREE.Quaternion().setFromRotationMatrix(turn);
        places[i] = a;
      };
      aim(arm, forearm, start, elbow, pole);
      const backOfHand = V(0, 1, 0).transformDirection(own.matrixWorld).transformDirection(inBody);
      aim(forearm, hand, elbow, wrist, backOfHand);
      places[forearm] = wrist.clone().sub(wrist.clone().sub(elbow).setLength(lower));
      turns[hand] = turns[forearm];
      places[hand] = wrist;
      // The band lies round the arm, not round the hand.
      const { band } = this.hands[name];
      const way = elbow.clone().sub(wrist).transformDirection(group.matrixWorld);
      band.quaternion.setFromUnitVectors(
        V(0, 0, 1),
        way.transformDirection(own.matrixWorld.clone().invert()),
      );
    }
    bones.forEach((bone, i) => {
      bone.quaternion.copy(turns[i] ?? new THREE.Quaternion());
      bone.position.copy(places[i] ?? V());
    });
  }
}

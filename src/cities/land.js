// The shape of the land, the river, the sky, and everything that grows.
import * as THREE from "three";
import {
  Builder,
  TAU,
  ball,
  chance,
  clamp,
  clouds,
  look,
  mix,
  noise,
  shared,
  smooth,
  tube,
} from "./tools.js";

export const WATER = -2.6;
export const river = (z) => -620 + 55 * Math.sin(z / 620) + 22 * Math.sin(z / 230 + 1);
const HALF = 130;
const flat = (x, z, cx, cz, rx, rz, edge) => {
  const d = Math.max(Math.abs(x - cx) - rx, Math.abs(z - cz) - rz);
  return 1 - smooth(0, edge, d);
};
const cliffEdge = (z) =>
  -1960 +
  830 * smooth(1000, 1330, z) -
  560 * smooth(-520, -800, z) +
  (clouds(z * 0.006, 3) - 0.5) *
    260 *
    (1 - flat(0, z, 0, -100, 1e9, 110, 120)) *
    (1 - flat(0, z, 0, 1560, 1e9, 60, 90)) +
  15 * flat(0, z, 0, 1560, 1e9, 70, 60);
// Straight roads for things that are dragged: [x0, x1, z, half width]
const ROADS = [
  [-1570, -1845, 566, 11],
  [1440, 1150, -454, 13],
  [120, -345, 1664, 6],
  [1180, 1400, 670, 6],
];
export function height(x, z) {
  for (const [a, b, c, w] of ROADS) {
    const t = (x - a) / (b - a),
      off = Math.abs(z - c);
    if (t > -0.12 && t < 1.12 && off < w + 22) {
      const y = mix(lie(a, c), lie(b, c), clamp(t));
      return mix(lie(x, z), y, (1 - smooth(w, w + 20, off)) * smooth(-0.12, 0, t) * (1 - smooth(1, 1.12, t)));
    }
  }
  return lie(x, z);
}
function lie(x, z) {
  const c = river(z),
    d = Math.abs(x - c);
  // desert rising on both sides of the green valley
  let y = 0;
  const west = -1490 + 640 * smooth(950, 1300, z) + 60 * (clouds(z * 0.004, 1) - 0.5),
    east = 1030 + 120 * (clouds(z * 0.004, 7) - 0.5) - 1000 * smooth(1150, 1450, z);
  if (x < west) {
    const q = west - x;
    y = Math.min(16, q * 0.05) + smooth(0, 160, q) * (clouds(x * 0.011, z * 0.011) - 0.4) * 11;
  }
  if (x > east) {
    const q = x - east;
    y = Math.min(12, q * 0.035) + smooth(0, 160, q) * (clouds(x * 0.006 + z * 0.002, z * 0.012) - 0.35) * 24;
  }
  y = mix(y, 14, flat(x, z, -1830, -100, 130, 100, 40));
  y = mix(y, 17, flat(x, z, -1770, 520, 80, 55, 50));
  y = mix(y, 20, flat(x, z, -1880, -1180, 330, 240, 120));
  y = mix(y, 3, flat(x, z, -985, 1560, 140, 100, 50));
  y = mix(y, 2, flat(x, z, -230, 1560, 170, 170, 60));
  y = mix(y, 9, flat(x, z, 1500, -420, 190, 130, 80));
  {
    const dx = x - 1500,
      dz = (z + 420) / 0.8,
      far = Math.hypot(dx, dz),
      side = Math.abs(Math.atan2(dz, dx));
    y += (smooth(146, 236, far) * 46 - smooth(300, 560, far) * 40) * (1 - smooth(1.55, 2.15, side));
  }
  {
    const o = Math.hypot((x - 1530) / 1.25, z - 620);
    y = mix(1.5, y, smooth(70, 230, o));
    y -= 4.5 * (1 - smooth(12, 38, Math.hypot((x - 1530) / 1.7, z - 620)));
  }
  // the pyramids stand on an open plateau, with only low hills behind them
  const open = 1 - 0.93 * smooth(-420, -760, z) * (1 - smooth(-1900, -2250, z));
  // western cliffs, in two steps, and red hills in the east
  const q = cliffEdge(z) - x;
  const steep = mix(46, 9, flat(x, z, 0, 1560, 1e9, 70, 60));
  if (q > -10)
    y +=
      open *
      (smooth(0, steep, q) * (62 + 24 * clouds(x * 0.01, z * 0.01)) +
        smooth(70, 150, q) * (52 + 60 * clouds(x * 0.006, z * 0.006)) +
        smooth(0, 60, q) * (Math.abs(noise(x * 0.012, z * 0.024) - 0.5) * -46 + 12));
  const e = x - 1720 - 90 * (clouds(z * 0.007, 5) - 0.5);
  if (e > 0) y += smooth(0, 120, e) * (30 + 110 * clouds(x * 0.004, z * 0.005)) + smooth(40, 500, e) * 40;
  {
    const hill = Math.exp(-(((x + 1905) / 60) ** 2) - ((z - 520) / 120) ** 2);
    y += 34 * hill * (1 - flat(x, z, -1770, 520, 80, 55, 20));
  }
  // the river, its banks and islands of reeds
  const bank = smooth(HALF + 26, HALF - 14, d);
  y = mix(y, -9, bank);
  if (x > c) {
    y = mix(y, -8, flat(x, z, -268, 0, 30, 36, 5));
    y = mix(y, -8, flat(x, z, -400, 0, 130, 15, 7));
  }
  return y;
}
// Where the town can be. 0 is outside, and more is nearer the middle.
// The ground kept for the square between the houses (homes.js) and for the two guild quarters (quarters.js)
export const HOMES = { x: -300, z: 92 };
export const guildLand = (x, z) =>
  (Math.abs(x - HOMES.x) < 32 && Math.abs(z - HOMES.z) < 27) ||
  (x > -240 && x < -60 && ((z > 120 && z < 308) || (z > -212 && z < -24)));
export function townAt(x, z) {
  if (guildLand(x, z)) return 0;
  if (x > -122 && x < -50 && z > 22 && z < 190) return 0;
  if (x > -58 && x < 384 && z > -236 && z < 306) return 0;
  if (Math.abs(z) < 24 && x < 0) return 0;
  if (Math.abs(x - 86) < 17 && z > 260) return 0;
  if (Math.abs(x + 268) < 36 && Math.abs(z) < 42) return 0;
  if (x > -238 && x < -118 && z > 22 && z < 118) return 0;
  if (Math.abs(x - 350) > 700) return 0;
  const c = river(z);
  if (x < c + HALF + 34) return 0;
  if (Math.abs(z) < 20 && x < -230) return 0;
  const d = Math.hypot((x - 250) / 700, (z - 40) / 930) + (clouds(x * 0.006, z * 0.006) - 0.5) * 0.42;
  return clamp(1 - d) > 0.04 ? 1 - d : 0;
}
export function buildLand() {
  const xs = [],
    zs = [];
  for (
    let x = -3500;
    x <= 2700;
    x +=
      Math.abs(x - river(0)) < 190 ||
      (x < -1900 && x > -2150) ||
      (x < -1100 && x > -1220) ||
      (x > -310 && x < -230)
        ? 8
        : 17
  )
    xs.push(x);
  for (let z = -2700; z <= 2800; z += Math.abs(z) < 50 ? 6 : 17) zs.push(z);
  const W = xs.length,
    H = zs.length,
    p = new Float32Array(W * H * 3),
    land = new Float32Array(W * H * 3),
    uv = new Float32Array(W * H * 2),
    index = new Uint32Array((W - 1) * (H - 1) * 6);
  let k = 0,
    q = 0;
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++, k++) {
      const x = xs[i],
        z = zs[j],
        y = height(x, z),
        c = river(z),
        town =
          townAt(x, z) > 0 ||
          guildLand(x, z) ||
          (x > -62 && x < 390 && z > -242 && z < 312) ||
          (x > -124 && x < -50 && z > 20 && z < 194) ||
          (Math.abs(z) < 120 && x > -460 && x < 0) ||
          (Math.abs(x - 86) < 22 && z > 200 && z < 960);
      const west = -1490 + 640 * smooth(950, 1300, z),
        east = 1030 - 1000 * smooth(1150, 1450, z),
        oasis = 1 - smooth(60, 105, Math.hypot((x - 1530) / 1.25, z - 620));
      const inValley =
        smooth(west - 25, west + 25, x) *
        (1 - smooth(east - 25, east + 25, x)) *
        (1 - flat(x, z, -985, 1560, 130, 90, 30)) *
        (1 - flat(x, z, -230, 1560, 150, 190, 60));
      p.set([x, y, z], k * 3);
      uv.set([x / 9, z / 9], k * 2);
      land.set(
        [
          town ? 1 : 0,
          Math.max(town ? 0 : inValley * (y > -1 ? 1 : 0), oasis * 0.8),
          1 - smooth(WATER, WATER + 1.7, y),
        ],
        k * 3,
      );
      if (Math.abs(x - c) > 400 && land[k * 3 + 2] > 0 && y > -2) land[k * 3 + 2] = 0;
      if (i < W - 1 && j < H - 1) {
        index.set([k, k + W, k + 1, k + 1, k + W, k + W + 1], q);
        q += 6;
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("land", new THREE.BufferAttribute(land, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, look("ground"));
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

// ---- water and sky share the same colours
export const air = {
  zenith: shared.uZenith.value,
  horizon: shared.uHorizon.value,
  light: shared.uLight.value,
};
const waterLook = new THREE.ShaderMaterial({
  uniforms: shared,
  vertexShader:
    "varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
  fragmentShader: `varying vec3 vW; uniform float uTime,uHaze,uNight; uniform vec3 uSun,uGlow,uZenith,uHorizon,uLight;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float waves(vec2 p){ return n(p*.35+vec2(0,-uTime*.5))*1.0+n(p*1.1+vec2(uTime*.3,-uTime*.7))*.42+n(p*3.1+vec2(-uTime*.6,-uTime))*.16; }
    void main(){ vec3 way=vW-cameraPosition; float far=length(way); way/=far; vec2 p=vW.xz; float e=.25; float a=waves(p),soft=1./(1.+far*.006);
      vec3 nn=normalize(vec3((a-waves(p+vec2(e,0)))*.42*soft,1.,(a-waves(p+vec2(0,e)))*.42*soft)); vec3 r=reflect(way,nn); r.y=abs(r.y);
      float f=.03+.97*pow(1.-max(dot(-way,nn),0.),5.); vec3 sky=mix(uHorizon,uZenith,pow(r.y,.55)); vec3 deep=mix(vec3(.055,.105,.075),vec3(.12,.16,.10),n(p*.02))*(uLight*.75+.03);
      vec3 c=mix(deep,sky,f*.92)+uLight*(pow(max(dot(r,uSun),0.),260.)*5.+pow(max(dot(r,uSun),0.),28.)*.16);
      float haze=1.-exp(-pow(far*uHaze,1.25)); c=mix(c,mix(uHorizon,uGlow,pow(max(dot(way,uSun),0.),5.)*.75),haze); gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
export function pool({ x, z, w, d, y }) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), waterLook);
  m.position.set(x, y, z);
  return m;
}
export function buildSky() {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(8000, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: shared,
      vertexShader:
        "varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }",
      fragmentShader: `varying vec3 vD; uniform vec3 uSun,uGlow,uZenith,uHorizon,uLight; uniform float uNight,uTime; float h(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.54); }
      float h2(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(vD); float up=max(d.y,0.); vec3 c=mix(uHorizon,uZenith,pow(up,.52)); float s=max(dot(d,uSun),0.); c=mix(c,uGlow,pow(s,5.)*.62*(1.-up*.6)); c+=uLight*(pow(s,900.)*6.+pow(s,60.)*.14)*(1.-uNight);
        vec2 q=d.xz/(d.y+.16); float w=n(q*vec2(1.1,3.2)+uTime*.004)*.5+n(q*vec2(2.7,8.)+3.)*.3+n(q*vec2(7.,19.))*.2; c=mix(c,mix(uHorizon*1.15,uGlow,.25)+.04,smoothstep(.52,.86,w)*.42*smoothstep(.02,.25,d.y)*(1.-uNight*.8));
        vec3 g=floor(d*260.); float st=step(.9972,h(g))*smoothstep(.42,.12,length(fract(d*260.)-.5))*1.6*smoothstep(.02,.3,d.y); c+=st*uNight*(.35+.65*h(g+3.))*(.75+.25*sin(uTime*3.+h(g)*50.)); gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -1;
  return m;
}

// ---- trees
function palm() {
  const b = new Builder();
  b.use("plain", "#7d6145");
  const bend = (t) => t * t * 0.9;
  for (let k = 0; k < 5; k++)
    b.add(tube(0.2 - k * 0.012, 0.26 - k * 0.012, 1.75, 6, true), bend(k / 5), k * 1.7, 0, {
      rz: -0.05 - k * 0.055,
    });
  b.use("cloth");
  const top = [0.95, 8.5, 0];
  for (let f = 0; f < 17; f++) {
    const a = f * 2.4,
      up = 0.95 - (f / 17) * 1.35,
      L = 3.7;
    let px = 0,
      py = 0,
      ang = up;
    b.dye(["#5d7a35", "#4c6b2c", "#6d8740", "#8a8a48"][f % 4]);
    for (let s = 0; s < 4; s++) {
      const l = L / 4,
        nx = px + Math.cos(ang) * l,
        ny = py + Math.sin(ang) * l,
        w0 = 0.52 * Math.sin(((s + 0.35) / 4.4) * Math.PI),
        w1 = 0.52 * Math.sin(((s + 1.35) / 4.4) * Math.PI),
        c = Math.cos(a),
        q = Math.sin(a),
        P = (r, h, w, drop) => [top[0] + r * c - w * q, top[1] + h - drop, top[2] + r * q + w * c];
      for (const e of [-1, 1])
        b.quad(
          P(px, py, 0, 0),
          P(nx, ny, 0, 0),
          P(nx, ny, e * w1, w1 * 0.55),
          P(px, py, e * w0, w0 * 0.55),
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
          [0.85, 0.85, 1.1, 1.1],
        );
      px = nx;
      py = ny;
      ang -= 0.42;
    }
  }
  b.use("plain", "#8b4a1e");
  for (let k = 0; k < 4; k++)
    b.add(ball(5, 4), top[0] + Math.cos(k * 1.6) * 0.42, top[1] - 0.55, Math.sin(k * 1.6) * 0.42, {
      s: [0.24, 0.5, 0.24],
    });
  return b;
}
function sycamore() {
  const b = new Builder(),
    r = chance(3);
  b.use("plain", "#6b5038").add(tube(0.22, 0.42, 2.8, 7));
  for (const a of [0, 2, 4]) b.add(tube(0.09, 0.18, 2, 5), 0, 2.4, 0, { rz: 0.7, ry: a });
  const g = new THREE.IcosahedronGeometry(1, 2),
    P = g.attributes.position;
  for (let k = 0; k < P.count; k++) {
    const s = 0.72 + 0.5 * noise(P.getX(k) * 4 + 9, P.getY(k) * 4 + P.getZ(k) * 5);
    P.setXYZ(k, P.getX(k) * s, P.getY(k) * s, P.getZ(k) * s);
  }
  g.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(
      Array.from({ length: P.count }, (_, k) => {
        const s = 0.5 + 0.5 * clamp(P.getY(k) + 0.45);
        return [s, s, s];
      }).flat(),
      3,
    ),
  );
  for (let k = 0; k < 7; k++) {
    const a = k * 2.4;
    b.use("plain", ["#4d6330", "#5a7038", "#425729"][k % 3]).add(
      g,
      Math.cos(a) * 1.5 * (k ? 1 : 0),
      4.1 + r() * 1.3,
      Math.sin(a) * 1.5 * (k ? 1 : 0),
      { s: [1.7, 1.25, 1.7], ry: k },
    );
  }
  return b;
}
export function plant(list, group, size = 340) {
  const cells = new Map(),
    o = new THREE.Object3D(),
    c = new THREE.Color();
  for (const t of list) {
    const key = t.kind + Math.floor(t.x / size) + "," + Math.floor(t.z / size);
    cells.has(key) ? cells.get(key).push(t) : cells.set(key, [t]);
  }
  const shapes = (plant.shapes ??= { palm: palm(), tree: sycamore() });
  for (const b of Object.values(shapes)) b.ready ??= Object.keys(b.sets).map((n) => [b.geometry(n), n]);
  for (const l of cells.values())
    for (const [g, n] of shapes[l[0].kind].ready) {
      const m = new THREE.InstancedMesh(g, look(n), l.length);
      l.forEach((t, k) => {
        o.position.set(t.x, t.y - 0.15, t.z);
        o.rotation.y = t.x * 7;
        o.scale.setScalar(t.s);
        o.updateMatrix();
        m.setMatrixAt(k, o.matrix);
        const v = 0.8 + 0.35 * noise(t.x, t.z);
        m.setColorAt(k, c.setRGB(v, v, v * 0.95));
      });
      m.castShadow = m.receiveShadow = true;
      group.add(m);
    }
}
export function valleyTrees() {
  const r = chance(77),
    out = [],
    put = (x, z, kind = "palm", s = r.between(0.75, 1.3)) => {
      const y = height(x, z);
      if (y > -1.6) out.push({ x, z, y, kind, s });
    };
  for (let k = 0; k < 1500; k++) {
    const z = r.between(-2200, 2300),
      side = r() < 0.5 ? -1 : 1,
      x = river(z) + side * (HALF + 24 + r() * r() * 170);
    if (side > 0 && z > -170 && z < 170 && x > -480) continue;
    if (clouds(x * 0.012, z * 0.012) > 0.44 && !(z > 1380 && z < 1740)) put(x, z);
  }
  for (let k = 0; k < 1300; k++) {
    const x = r.between(-1470, -760),
      z = r.between(-2200, 1100);
    if (clouds(x * 0.009, z * 0.009) > 0.58) put(x, z, r() < 0.2 ? "tree" : "palm");
  }
  for (let k = 0; k < 1500; k++) {
    const x = r.between(-450, 1010),
      z = r.between(-2200, 1200);
    if (
      !townAt(x, z) &&
      !guildLand(x, z) &&
      !(x > -30 && x < 356 && z > -210 && z < 280) &&
      !(Math.abs(z) < 125 && x < 0) &&
      Math.abs(x - 86) > 20 &&
      clouds(x * 0.009, z * 0.009) > 0.52
    )
      put(x, z, r() < 0.25 ? "tree" : "palm");
  }
  for (let k = 0; k < 26; k++)
    for (const s of [-1, 1]) put(-30 - k * 7.6, s * 19.5, k % 2 ? "tree" : "palm", 0.85); // along the road of rams
  for (let k = 0; k < 90; k++) put(r.between(280, 332), r.between(60, 250), r() < 0.5 ? "tree" : "palm");
  for (let k = 0; k < 60; k++) put(r.between(130, 145), r.between(70, 240), "tree", r.between(0.6, 1));
  for (let k = 0; k < 90; k++) put(r.between(190, 330), r.between(-130, -60), r() < 0.6 ? "tree" : "palm");
  for (let k = 0; k < 330; k++) {
    const a = r() * TAU,
      q = 34 + r() * r() * 62;
    put(1530 + Math.cos(a) * q * 1.4, 620 + Math.sin(a) * q, r() < 0.12 ? "tree" : "palm");
  }
  return out;
}

// Stones and dry bushes lying about in the deserts
export function litter(group) {
  const r = chance(13),
    g = new THREE.IcosahedronGeometry(1, 1),
    P = g.attributes.position;
  for (let k = 0; k < P.count; k++) {
    const s = 0.7 + 0.6 * noise(P.getX(k) * 3 + 5, P.getY(k) * 3 + P.getZ(k) * 2);
    P.setXYZ(k, P.getX(k) * s, P.getY(k) * s * 0.7, P.getZ(k) * s);
  }
  g.computeVertexNormals();
  g.setAttribute("color", new THREE.Float32BufferAttribute(new Array(P.count * 3).fill(1), 3));
  const cells = new Map();
  for (let k = 0; k < 5200; k++) {
    const west = r() < 0.6,
      x = west ? r.between(-2000, -1500) : r.between(1040, 2100),
      z = r.between(-1500, 1300);
    if (
      clouds(x * 0.02, z * 0.02) < 0.47 ||
      (Math.abs(z + 1180) < 260 && x < -1560) ||
      (Math.abs(z + 100) < 62 && x < -1500) ||
      (Math.abs(z - 520) < 62 && x < -1540) ||
      (Math.abs(z + 420) < 130 && x > 1140 && x < 1700)
    )
      continue;
    const key = (west ? "w" : "e") + Math.floor(z / 400);
    (cells.get(key) || cells.set(key, []).get(key)).push([
      x,
      height(x, z),
      z,
      0.25 + r() ** 5 * 3.2,
      r() * 6,
      r() < 0.12,
    ]);
  }
  const o = new THREE.Object3D(),
    c = new THREE.Color();
  for (const l of cells.values()) {
    const m = new THREE.InstancedMesh(g, look("plain"), l.length);
    l.forEach(([x, y, z, s, a, bush], k) => {
      o.position.set(x, y, z);
      o.rotation.set(a, a * 2, 0);
      o.scale.setScalar(bush ? 0.7 : s);
      o.updateMatrix();
      m.setMatrixAt(k, o.matrix);
      m.setColorAt(k, c.set(bush ? "#6f7044" : noise(x, z) > 0.5 ? "#b48c62" : "#9a7450"));
    });
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  }
}

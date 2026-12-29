// Tools shared by every place: chance, light, materials, and a builder that joins many shapes into a few meshes.
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export function chance(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.between = (a, b) => a + (b - a) * next();
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
}
const cell = (x, z) => {
  const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = smooth(0, 1, x - i),
    v = smooth(0, 1, z - j);
  return mix(mix(cell(i, j), cell(i + 1, j), u), mix(cell(i, j + 1), cell(i + 1, j + 1), u), v);
}
export const clouds = (x, z) =>
  noise(x, z) * 0.55 + noise(x * 2.1 + 9, z * 2.1) * 0.28 + noise(x * 4.3, z * 4.3 + 5) * 0.17;

// Light and time, shared by every shader
export const shared = {
  uTime: { value: 0 },
  uSun: { value: new THREE.Vector3(0.4, 0.7, 0.5) },
  uGlow: { value: new THREE.Color() },
  uNight: { value: 0 },
  uSeason: { value: new THREE.Vector3(0, 0, 0) },
  uZenith: { value: new THREE.Color() },
  uHorizon: { value: new THREE.Color() },
  uLight: { value: new THREE.Color() },
  uHall: { value: new THREE.Vector4(0, 0, 0, 0) },
  uHallTop: { value: 0 },
  uHaze: { value: 0.00016 },
  uShade: { value: 0.35 },
  uEmpty: { value: 0 },
};

// Where the pictures and statues are. The view sets it before anything is built.
// `size` is the folder with the pictures, large or small.
export const filesAt = { url: "", version: "", size: "large" };
const loader = new THREE.TextureLoader();
export const pending = [];
function texture(name, colour, repeat = true) {
  const t = loader.load(
    `${filesAt.url}${filesAt.size}/${name}.webp${filesAt.version}`,
    undefined,
    undefined,
    () => (failed.count += 1),
  );
  pending.push(
    new Promise((ok) => {
      const wait = () =>
        t.image && t.image.complete && t.image.width ? ok() : failed.count ? ok() : setTimeout(wait, 40);
      wait();
    }),
  );
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export const failed = { count: 0 };
const tex = {};
const T = (name, colour) => (tex[name] ??= texture(name, colour));

// Adds to three's own material: darkness inside roofed halls, worn paint, sun in the haze.
export function dress(material, { worn = 0, ground = false, stencil = false } = {}) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, { tNoise: { value: T("ground") } });
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vW;" +
          (ground ? "attribute vec3 land; varying vec3 vLand; varying vec3 vUp;" : ""),
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 atW = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          atW = instanceMatrix*atW;
        #endif
        vW = (modelMatrix*atW).xyz;` + (ground ? "vLand=land; vUp=normal;" : ""),
      );
    let f = s.fragmentShader.replace(
      "#include <common>",
      `#include <common>
      varying vec3 vW; uniform float uTime,uNight,uHallTop,uHaze,uShade,uEmpty; uniform vec3 uSun,uGlow,uSeason,uZenith,uHorizon,uLight; uniform vec4 uHall; uniform sampler2D tNoise;
      ${ground ? "varying vec3 vLand; varying vec3 vUp;" : ""}
      float insideHall(vec3 p){ if(uHallTop<=0.) return 0.; vec2 a=smoothstep(uHall.xy-vec2(1.,1.),uHall.xy+vec2(9.,3.),p.xz)*(1.-smoothstep(uHall.zw-vec2(9.,3.),uHall.zw+vec2(1.,1.),p.xz)); return a.x*a.y*(1.-smoothstep(uHallTop-.6,uHallTop+.4,p.y)); }`,
    );
    f = f.replace(
      "#include <lights_fragment_end>",
      `
      float inHall=insideHall(vW);
      float nave=exp(-abs(vW.z)/11.);
      irradiance*=mix(1.,.16+.24*nave+.05*smoothstep(0.,14.,vW.y),inHall);
      irradiance+=vec3(1.,.74,.46)*inHall*(1.-uNight)*(.16+.46*nave)*(1.-.45*smoothstep(4.,20.,vW.y));
      #include <lights_fragment_end>`,
    );
    if (worn)
      f = f.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
      { vec2 q=vec2(vW.x+vW.z,vW.y); float n=texture2D(tNoise,q*.019).r*.55+texture2D(tNoise,q*.07+.3).r*.45; float bare=smoothstep(${(1.02 - worn * 0.36).toFixed(3)},${(0.86 - worn * 0.36).toFixed(3)},n);
        float lum=dot(diffuseColor.rgb,vec3(.3,.5,.2)); vec3 stone=vec3(.70,.55,.37)*(.62+.45*lum); diffuseColor.rgb=mix(mix(diffuseColor.rgb,stone,${(worn * 0.42).toFixed(3)}),stone,bare); }`,
      );
    if (ground)
      f = f
        .replace("#include <map_fragment>", GROUND)
        .replace(
          "#include <normal_fragment_maps>",
          THREE.ShaderChunk.normal_fragment_maps.replace(
            "texture2D( normalMap, vNormalMapUv )",
            "mix(texture2D(normalMap,vNormalMapUv),mix(texture2D(normalMap,vec2((vW.x+vW.z)*.034,vW.y*.02)),texture2D(normalMap,vec2(vW.y*.05,(vW.x+vW.z)*.02).yx*vec2(.4,2.)),.5),1.-smoothstep(.62,.9,normalize(vUp).y))",
          ),
        );
    // In the flood the fields are shallow water, and only the banks between them stay dry.
    f = f.replace(
      "#include <fog_fragment>",
      `
      ${
        ground
          ? `{ vec2 cell=vec2(vW.x/46.,vW.z/17.+floor(vW.x/46.)*.37),in_=fract(cell); float kept=step(.62,fract(sin(dot(floor(cell),vec2(12.9898,78.233)))*43758.5453)); float bank=(1.-kept)*3.+min(min(in_.x,1.-in_.x)*46.,min(in_.y,1.-in_.y)*17.); float far=length(vW-cameraPosition);
        float level=texture2D(tNoise,vW.xz*.004).r*.5+texture2D(tNoise,vW.xz*.0013+.3).r*.5; float wet=smoothstep(.98,.72,level+1.-uSeason.x*1.3)*smoothstep(.75,.95,vLand.y)*mix(smoothstep(.4,1.,bank),.94,smoothstep(350.,1200.,far));
        vec3 way=(vW-cameraPosition)/far; float w=texture2D(tNoise,vW.xz*.045+uTime*.006).r-texture2D(tNoise,vW.xz*.052-uTime*.005+.4).r; vec3 nn=normalize(vec3(w*.10,1.,w*.07)); vec3 r=reflect(way,nn); r.y=abs(r.y);
        float f=.05+.95*pow(1.-max(dot(-way,nn),0.),4.); vec3 sea=mix(vec3(.15,.125,.07)*(uLight*.85+.05),mix(uHorizon,uZenith,pow(r.y,.5)),f*.9)+uLight*(pow(max(dot(r,uSun),0.),220.)*3.+pow(max(dot(r,uSun),0.),24.)*.12);
        // this runs after the picture's colours are made ready for the screen, so the water needs the same
        #ifdef TONE_MAPPING
          sea=toneMapping(sea);
        #endif
        gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(sea,1.)).rgb,wet); }`
          : ""
      }
      { vec3 way=vW-cameraPosition; float far=length(way); way/=max(far,.001);
        float low=exp(-max(vW.y,0.)/260.);
        float haze=1.-exp(-pow(far*uHaze,1.25)*(.35+.65*low));
        haze*=1.-insideHall(vW)*.9;
        vec3 air=mix(fogColor,uGlow,pow(max(dot(way,uSun),0.),5.)*.75);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,air,clamp(haze,0.,1.)); }`,
    );
    s.fragmentShader = f;
    material.userData.shader = s;
  };
  material.customProgramCacheKey = () => "d" + worn + ground + stencil;
  return material;
}
const GROUND = `
  { vec2 p=vW.xz; vec3 grain=texture2D(map,p*.021).rgb; float near=texture2D(map,p*.17).r; float wide=texture2D(map,p*.0023).r;
    float g=grain.r*.5+near*.5;
    vec3 sand=mix(vec3(.50,.315,.165),vec3(.63,.43,.245),smoothstep(.55,1.,wide))*(.40+.70*g);
    vec3 dirt=mix(vec3(.30,.205,.125),vec3(.45,.325,.205),wide)*(.38+.78*g); dirt=mix(dirt,sand,uEmpty);
    // fields: long strips between ditches, each in its own state
    vec2 cell=vec2(p.x/46.,p.y/17.+floor(p.x/46.)*.37); vec2 id=floor(cell), in_=fract(cell);
    float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
    float rows=.86+.14*sin(p.y*7.)+.1*(near-.8);
    vec3 crop=h<.42?vec3(.17,.28,.07):h<.66?vec3(.30,.37,.10):h<.84?vec3(.60,.47,.18):vec3(.24,.16,.09);
    // x is the flood, y the growing, z the harvest. Without any of them every field is in its own state.
    crop=mix(crop,vec3(.20,.15,.09),uSeason.x); crop=mix(crop,mix(vec3(.13,.29,.05),vec3(.25,.40,.09),h),uSeason.y); crop=mix(crop,mix(vec3(.72,.50,.15),vec3(.56,.40,.13),h),uSeason.z);
    crop=mix(crop*rows*(.42+.5*g),sand,uEmpty*.0);
    float ditch=min(min(in_.x,1.-in_.x)*46.,min(in_.y,1.-in_.y)*17.); ditch=mix(ditch,9.,uSeason.x*.8);
    crop=mix(vec3(.09,.12,.07),mix(vec3(.30,.27,.12)*g*1.2,crop,smoothstep(1.,2.2,ditch)),smoothstep(.25,.7,ditch));
    float steep=1.-smoothstep(.62,.90,normalize(vUp).y);
    float bed=texture2D(map,vec2(p.x+p.y,vW.y*3.1)*.0065).r*.6+texture2D(map,vec2(vW.y*.031,(p.x-p.y)*.0012)).r*.4;
    float gully=texture2D(map,vec2((p.x+p.y)*.011,vW.y*.0012)).r; vec3 rock=mix(vec3(.30,.18,.10),vec3(.66,.44,.26),smoothstep(.66,1.,bed))*(.5+.6*g)*mix(.45,1.12,smoothstep(.62,.95,gully));
    if(vLand.x<-.5) steep=0.; vec3 c=mix(sand,dirt,max(vLand.x,0.)); c=mix(c,crop,vLand.y); c=mix(c,rock,steep*(1.-vLand.y));
    c=mix(c,vec3(.13,.11,.07)*(.6+.6*g),vLand.z);
    diffuseColor.rgb*=c*1.12; }`;

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...o });
const made = {};
// Tile sizes are in metres: one stone tile is 8 courses of a metre each.
export const TILE = {
  stone: 8,
  mud: 7,
  walls: 16,
  walls2: 16,
  maat: 8,
  ceiling: 5,
  plain: 4,
  granite: 8,
  gold: 4,
  cloth: 3,
  wood: 3,
  paving: 9,
};
export function look(name) {
  if (made[name]) return made[name];
  const [base, wear] = name.split("-");
  const worn = wear === "old" ? 1 : wear === "used" ? 0.45 : 0;
  const n = (t, s) => ({ normalMap: T(t + "-n"), normalScale: new THREE.Vector2(s, s) });
  const m = {
    stone: () => dress(std({ map: T("stone", 1), ...n("stone", 0.9), vertexColors: true })),
    paving: () => dress(std({ map: T("stone", 1), ...n("stone", 0.7), vertexColors: true })),
    mud: () => dress(std({ map: T("mud", 1), ...n("mud", 1.1), vertexColors: true })),
    ...Object.fromEntries(
      ["walls", "walls2", "maat"].map((t) => [
        t,
        () => dress(std({ map: T(t, 1), ...n(t, 1.5), vertexColors: true, roughness: 0.88 }), { worn }),
      ]),
    ),
    column: () =>
      dress(std({ map: T("column", 1), ...n("column", 1.4), vertexColors: true, roughness: 0.88 }), { worn }),
    capital: () => dress(std({ map: T("capital", 1), vertexColors: true, roughness: 0.88 }), { worn }),
    ceiling: () => dress(std({ map: T("ceiling", 1), vertexColors: true })),
    obelisk: () =>
      dress(std({ map: T("obelisk", 1), ...n("obelisk", 1.4), vertexColors: true, roughness: 0.5 })),
    granite: () => dress(std({ map: T("ground"), vertexColors: true, roughness: 0.55 })),
    gold: () =>
      dress(
        std({
          color: "#ffc65a",
          metalness: 0.75,
          roughness: 0.32,
          emissive: "#6b3c06",
          emissiveIntensity: 0.5,
          vertexColors: true,
        }),
      ),
    plain: () => dress(std({ map: T("ground"), vertexColors: true })),
    cloth: () => dress(std({ map: T("ground"), vertexColors: true, side: THREE.DoubleSide })),
    ground: () => dress(std({ map: T("ground"), ...n("ground", 0.55) }), { ground: true }),
  }[base]();
  return (made[name] = m);
}
export const allLooks = () => Object.values(made);

const colour = new THREE.Color(),
  v3 = new THREE.Vector3(),
  n3 = new THREE.Matrix3();
// Joins shapes, by material. Everything is in metres, y up.
export class Builder {
  constructor() {
    this.sets = {};
    this.m = new THREE.Matrix4();
    this.stack = [];
    this.tint = [1, 1, 1];
    this.name = "stone";
  }
  use(name, hex) {
    this.name = name;
    if (hex) this.dye(hex);
    return this;
  }
  dye(hex) {
    colour.set(hex);
    this.tint = [colour.r, colour.g, colour.b];
    return this;
  }
  at(x, y, z, turn, fn, tilt = 0, roll = 0) {
    this.stack.push(this.m.clone());
    this.m
      .multiply(new THREE.Matrix4().makeTranslation(x, y, z))
      .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, turn, roll, "YXZ")));
    fn();
    this.m = this.stack.pop();
    return this;
  }
  get set() {
    return (this.sets[this.name] ??= { p: [], n: [], u: [], c: [], i: [] });
  }
  // Four corners, anticlockwise seen from outside. uv: four pairs.
  quad(a, b, c, d, uv, shades = [1, 1, 1, 1]) {
    const s = this.set,
      at = s.p.length / 3;
    const n = new THREE.Vector3()
      .subVectors(v3.fromArray(b).clone(), new THREE.Vector3().fromArray(a))
      .cross(new THREE.Vector3().fromArray(d).sub(new THREE.Vector3().fromArray(a)));
    n3.getNormalMatrix(this.m);
    n.applyMatrix3(n3).normalize();
    [a, b, c, d].forEach((q, k) => {
      v3.fromArray(q).applyMatrix4(this.m);
      s.p.push(v3.x, v3.y, v3.z);
      s.n.push(n.x, n.y, n.z);
      s.u.push(uv[k][0], uv[k][1]);
      s.c.push(this.tint[0] * shades[k], this.tint[1] * shades[k], this.tint[2] * shades[k]);
    });
    s.i.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  // A block standing on y. `top` gives the size of its top, for sloping walls. `fit` stretches one picture up its height.
  box(x, y, z, w, h, d, o = {}) {
    const [tw, td] = o.top || [w, d],
      t = TILE[this.name.split("-")[0]] || 8,
      low = o.low ?? 0.72;
    const ox = o.ox || 0,
      oz = o.oz || 0;
    const B = [
      [-w / 2, d / 2],
      [w / 2, d / 2],
      [w / 2, -d / 2],
      [-w / 2, -d / 2],
    ].map(([a, b]) => [x + a, y, z + b]);
    const U = [
      [-tw / 2, td / 2],
      [tw / 2, td / 2],
      [tw / 2, -td / 2],
      [-tw / 2, -td / 2],
    ].map(([a, b]) => [x + a + ox, y + h, z + b + oz]);
    const v0 = o.fit ? 0 : y / t,
      v1 = o.fit ? o.fit : (y + h) / t,
      sc = o.fit ? h / o.fit : t;
    const off = o.fit ? 0 : (x * 0.618 + z * 0.37) / t;
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4,
        wide = k % 2 ? d : w,
        wideT = k % 2 ? td : tw,
        c = o.shift || 0;
      this.quad(
        B[k],
        B[j],
        U[j],
        U[k],
        [
          [off + c, v0],
          [off + c + wide / sc, v0],
          [off + c + (wide + wideT) / 2 / sc, v1],
          [off + c + (wide - wideT) / 2 / sc, v1],
        ],
        [low, low, 1, 1],
      );
    }
    if (!o.noTop)
      this.quad(U[0], U[1], U[2], U[3], [
        [0, 0],
        [tw / t, 0],
        [tw / t, td / t],
        [0, td / t],
      ]);
    if (o.under)
      this.quad(B[3], B[2], B[1], B[0], [
        [0, 0],
        [w / t, 0],
        [w / t, d / t],
        [0, d / t],
      ]);
    return this;
  }
  // Any three.js shape
  add(geometry, x = 0, y = 0, z = 0, o = {}) {
    const g = geometry,
      s = this.set,
      at = s.p.length / 3,
      P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv,
      C = g.attributes.color;
    const m = this.m
      .clone()
      .multiply(
        new THREE.Matrix4().compose(
          new THREE.Vector3(x, y, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ")),
          new THREE.Vector3(...(o.s ? (o.s.length ? o.s : [o.s, o.s, o.s]) : [1, 1, 1])),
        ),
      );
    const nm = new THREE.Matrix3().getNormalMatrix(m),
      [ur, vr] = o.uv || [1, 1];
    for (let k = 0; k < P.count; k++) {
      v3.fromBufferAttribute(P, k).applyMatrix4(m);
      s.p.push(v3.x, v3.y, v3.z);
      v3.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
      s.n.push(v3.x, v3.y, v3.z);
      s.u.push(U ? U.getX(k) * ur : 0, U ? U.getY(k) * vr : 0);
      const c = C ? [C.getX(k), C.getY(k), C.getZ(k)] : [1, 1, 1];
      s.c.push(this.tint[0] * c[0], this.tint[1] * c[1], this.tint[2] * c[2]);
    }
    const I = g.index;
    const flip = o.s && o.s.length && o.s[0] * o.s[1] * o.s[2] < 0;
    for (let k = 0; k < (I ? I.count : P.count); k += 3) {
      const q = [0, 1, 2].map((e) => at + (I ? I.getX(k + e) : k + e));
      flip ? s.i.push(q[1], q[0], q[2]) : s.i.push(...q);
    }
    return this;
  }
  geometry(name) {
    const s = this.sets[name],
      g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(s.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(s.n, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(s.u, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(s.c, 3));
    g.setIndex(s.i);
    return g;
  }
  meshes(group, { cast = true } = {}) {
    for (const name in this.sets) {
      const m = new THREE.Mesh(this.geometry(name), look(name));
      m.castShadow = cast;
      m.receiveShadow = true;
      group.add(m);
    }
    return group;
  }
}

const dummy = new THREE.Object3D();
// Many copies of what a builder made. Places: [x, y, z, turn, size or [sx,sy,sz], colour, tilt, roll]
export function copies(builder, places, group, { cast = true, receive = true } = {}) {
  const out = [];
  for (const name in builder.sets) {
    const m = new THREE.InstancedMesh(builder.geometry(name), look(name), places.length);
    places.forEach((p, k) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(p[6] || 0, p[3] || 0, p[7] || 0, "YXZ");
      Array.isArray(p[4]) ? dummy.scale.set(...p[4]) : dummy.scale.setScalar(p[4] || 1);
      dummy.updateMatrix();
      m.setMatrixAt(k, dummy.matrix);
      if (p[5]) m.setColorAt(k, colour.set(p[5]));
    });
    m.castShadow = cast;
    m.receiveShadow = receive;
    group.add(m);
    out.push(m);
  }
  return out;
}

// Shapes used all over
const lathes = {};
export const lathe = (points, sides = 16) =>
  new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    sides,
  );
export const ball = (w = 10, h = 7) => (lathes["b" + w + h] ??= new THREE.SphereGeometry(1, w, h));
export const tube = (top, bottom, h, sides = 8, open = false) =>
  (lathes[[top, bottom, h, sides, open]] ??= new THREE.CylinderGeometry(
    top,
    bottom,
    h,
    sides,
    1,
    open,
  ).translate(0, h / 2, 0));

// The game's own statues
let stored;
export const loadStatues = () =>
  fetch(filesAt.url + "statues.json" + filesAt.version)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no statues"))))
    .then((j) => (stored = j))
    .catch(() => (failed.count += 1));
const bytes = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
export function statue(name, height, { headless = false, onlyHead = false } = {}) {
  const m = stored[name],
    p = new Uint16Array(bytes(m.p).buffer),
    n = new Int8Array(bytes(m.n).buffer),
    c = bytes(m.c);
  let i = new Uint16Array(bytes(m.i).buffer);
  if (m.whole)
    i = i.slice(0, m.whole).length ? Uint16Array.from([...i.slice(0, m.whole), ...i.slice(m.head)]) : i;
  const k = height / m.hi[1],
    P = new Float32Array(p.length),
    C = new Float32Array(p.length),
    U = new Float32Array((p.length / 3) * 2),
    mid = (m.lo[2] + m.hi[2]) / 2;
  for (let q = 0; q < p.length; q += 3) {
    P[q] = (p[q] * m.s + m.lo[0]) * k;
    P[q + 1] = (p[q + 1] * m.s + m.lo[1]) * k;
    P[q + 2] = (p[q + 2] * m.s + m.lo[2] - mid) * k;
    const s = 0.35 + 0.65 * (c[q / 3] / 255);
    C[q] = s;
    C[q + 1] = s * mix(0.9, 1, s);
    C[q + 2] = s * mix(0.8, 1, s);
    U[(q / 3) * 2] = (P[q] + P[q + 2]) / 4;
    U[(q / 3) * 2 + 1] = P[q + 1] / 4;
  }
  const neck = height * 0.745;
  if (headless || onlyHead)
    i = i.filter((_, q) => {
      const t = q - (q % 3);
      const y = Math.min(P[i[t] * 3 + 1], P[i[t + 1] * 3 + 1], P[i[t + 2] * 3 + 1]);
      return onlyHead ? y > neck : y <= neck;
    });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  g.setAttribute(
    "normal",
    new THREE.BufferAttribute(
      Float32Array.from(n, (e) => e / 127),
      3,
    ),
  );
  g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
  g.setAttribute("color", new THREE.BufferAttribute(C, 3));
  g.setIndex(new THREE.BufferAttribute(i, 1));
  return g;
}

// Heaps of fallen blocks
export function rubble(b, r, x, z, rx, rz, count, big = 1.6, ground = () => 0) {
  for (let k = 0; k < count; k++) {
    const a = r() * TAU,
      q = Math.sqrt(r()),
      px = x + Math.cos(a) * q * rx,
      pz = z + Math.sin(a) * q * rz,
      s = big * (0.35 + r() * r());
    b.at(
      px,
      ground(px, pz) + (1 - q) * big * 1.1 - 0.2,
      pz,
      r() * TAU,
      () => b.box(0, 0, 0, s * r.between(0.9, 2), s, s * r.between(0.8, 1.3), { under: true }),
      r.between(-0.5, 0.5),
      r.between(-0.5, 0.5),
    );
  }
}

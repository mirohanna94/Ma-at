// People, animals, boats, birds, smoke and lamps. People and animals are moved by the graphics card, so there can be thousands.
import * as THREE from "./three.js";
import { TAU, ball, chance, clamp, dress, lathe, mix, shared, tube } from "./lib.js";

export const POSE = { walk: 0, stand: 1, work: 2, pull: 3, cheer: 4, sit: 5, carry: 6, guard: 7, march: 8, pour: 9 };
const FIXED = 0, SKIN = 1, CLOTH = 2;

// One figure, joined from simple shapes. Each corner knows which limb it belongs to and whose colour it takes.
class Figure {
  constructor() { this.d = { position: [], normal: [], limb: [], dye: [], shade: [] }; this.index = []; }
  add(g, x, y, z, s, limb, dye, hex = "#ffffff", rx = 0, rz = 0) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(...s)), nm = new THREE.Matrix3().getNormalMatrix(m);
    const at = this.d.limb.length, P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Color(hex);
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k).applyMatrix4(m); this.d.position.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); this.d.normal.push(v.x, v.y, v.z);
      this.d.limb.push(limb); this.d.dye.push(dye); this.d.shade.push(c.r, c.g, c.b);
    }
    for (let k = 0; k < g.index.count; k++) this.index.push(at + g.index.getX(k));
    return this;
  }
}
function person(detail) {
  const fine = detail === 2, f = new Figure(), a = [4, 6, 10][detail], b = ball([5, 6, 10][detail], [3, 4, 8][detail]), turned = (pts, n, open) => lathe(pts, n);
  const leg = fine ? turned([[0.045, 0.02], [0.05, 0.12], [0.072, 0.3], [0.06, 0.44], [0.092, 0.7], [0.1, 0.86]], 7) : tube(0.085, 0.055, 0.82, 3, true), arm = fine ? turned([[0.022, -0.02], [0.034, 0.06], [0.03, 0.12], [0.043, 0.24], [0.038, 0.31], [0.05, 0.48], [0.056, 0.58], [0.03, 0.64]], 6) : tube(0.05, 0.036, 0.6, 3, true);
  f.add(leg, -0.09, 0.02, 0, [1, 1, 1], 1, SKIN).add(leg, 0.09, 0.02, 0, [1, 1, 1], 2, SKIN);
  if (fine) { f.add(b, -0.09, 0.035, 0.05, [0.045, 0.035, 0.13], 1, SKIN).add(b, 0.09, 0.035, 0.05, [0.045, 0.035, 0.13], 2, SKIN);
    f.add(turned([[0.2, 0.46], [0.19, 0.6], [0.17, 0.78], [0.155, 0.94], [0.15, 1.0]], a), 0, 0, 0, [1, 1, 0.76], 0, CLOTH).add(tube(0.158, 0.16, 0.05, a, true), 0, 0.94, 0, [1, 1, 0.77], 0, CLOTH, "#c9b48a");
    f.add(turned([[0.145, 0.98], [0.15, 1.08], [0.185, 1.24], [0.2, 1.33], [0.17, 1.41], [0.07, 1.46]], a), 0, 0, 0, [1.05, 1, 0.6], 10, SKIN); for (const s of [-1, 1]) f.add(b, s * 0.2, 1.37, 0, [0.066, 0.066, 0.062], 10, SKIN);
    f.add(tube(0.05, 0.058, 0.13, 7, true), 0, 1.42, 0, [1, 1, 1], 0, SKIN).add(b, 0, 1.6, 0.012, [0.078, 0.108, 0.094], 0, SKIN).add(b, 0, 1.545, 0.05, [0.05, 0.05, 0.055], 0, SKIN).add(tube(0.006, 0.02, 0.055, 4), 0, 1.575, 0.1, [1, 1, 1], 0, SKIN, "#ffffff", -0.25);
    for (const s of [-1, 1]) f.add(b, s * 0.034, 1.612, 0.094, [0.017, 0.008, 0.008], 0, FIXED, "#0d0907"); f.add(b, 0, 1.635, -0.018, [0.098, 0.098, 0.1], 11, FIXED, "#120d0a");
    f.add(turned([[0.13, 1.4], [0.128, 1.52], [0.118, 1.64], [0.08, 1.72], [0, 1.745]], 10), 0, 0, -0.035, [1, 1, 0.86], 8, FIXED, "#17100c"); f.add(turned([[0.1, 1.42], [0.165, 1.36], [0.2, 1.31]], a), 0, 0.012, 0, [1, 1, 0.66], 8, FIXED, "#c9a24a"); }
  else f.add(tube(0.155, 0.2, 0.42, a, true), 0, 0.56, 0, [1, 1, 0.78], 0, CLOTH).add(tube(0.21, 0.145, 0.46, a), 0, 0.94, 0, [1, 1, 0.62], 10, SKIN).add(b, 0, 1.6, 0.015, [0.09, 0.12, 0.1], 0, SKIN).add(b, 0, 1.64, -0.025, [0.108, 0.11, 0.11], 11, FIXED, "#120d0a");
  f.add(arm, -0.235, 0.8, 0, [1, 1, 1], 3, SKIN).add(arm, 0.235, 0.8, 0, [1, 1, 1], 4, SKIN);
  f.add(fine ? turned([[0.2, 0.1], [0.185, 0.35], [0.178, 0.7], [0.172, 0.88], [0.16, 1.0]], a) : tube(0.16, 0.24, 0.86, a, true), 0, fine ? 0 : 0.08, 0, [1, 1, 0.8], 7, CLOTH); // long dress
  f.add(fine ? turned([[0.12, 0], [0.2, 0.05], [0.25, 0.2], [0.24, 0.25], [0.2, 0.22]], 10) : tube(0.24, 0.17, 0.24, a), 0, 1.74, 0, [1, 1, 1], 5, FIXED, "#a8814c"); // basket
  f.add(tube(0.016, 0.016, 2.1, 4, true), 0.31, 0, 0.14, [1, 1, 1], 6, FIXED, "#6b4526").add(tube(0.002, 0.05, 0.24, 4), 0.31, 2.08, 0.14, [1, 1, 1], 6, FIXED, "#b98a55");
  f.add(tube(0.2, 0.24, 0.8, fine ? 9 : 5), -0.3, 0.72, 0.2, [1, 1, 0.14], 9, FIXED, "#8d6a44"); // shield
  return f;
}
function beast(kind) {
  const f = new Figure(), b = ball(8, 6), leg = (h) => tube(0.07, 0.05, h, 4, true);
  const [L, H, W, hex] = { ox: [1.5, 0.95, 0.42, "#7a4a2a"], donkey: [1.15, 0.8, 0.3, "#8c8074"], goat: [0.75, 0.48, 0.2, "#5b4130"] }[kind];
  f.add(b, 0, H + W * 0.55, 0, [W * 0.95, W * 0.95, L * 0.56], 0, CLOTH);
  [[-1, 1, 1], [1, 1, 2], [-1, -1, 2], [1, -1, 1]].forEach(([x, z, l]) => f.add(leg(H), x * W * 0.55, 0, z * L * 0.36, [1, 1, 1], l, CLOTH));
  f.add(tube(W * 0.35, W * 0.5, L * 0.42, 6), 0, H + W * 0.7, L * 0.42, [1, 1, 1], 0, CLOTH, "#ffffff", 0.75);
  f.add(b, 0, H + W * 1.75, L * 0.86, [W * 0.36, W * 0.38, L * 0.2], 0, CLOTH);
  if (kind !== "donkey") for (const s of [-1, 1]) f.add(tube(0.008, 0.035, kind === "ox" ? 0.6 : 0.26, 4), s * W * 0.25, H + W * 2.05, L * 0.8, [1, 1, 1], 0, FIXED, "#d9c9a6", kind === "ox" ? 0.2 : -0.7, -s * 0.55);
  else { for (const s of [-1, 1]) f.add(tube(0.01, 0.045, 0.26, 4), s * 0.08, H + W * 2, L * 0.74, [1, 1, 1], 0, CLOTH, "#ffffff", 0, -s * 0.2); for (const s of [-1, 1]) f.add(b, s * 0.36, H + 0.12, -0.05, [0.2, 0.3, 0.4], 5, FIXED, "#a5804f"); }
  f.add(tube(0.02, 0.03, H * 0.7, 3, true), 0, H * 0.5, -L * 0.54, [1, 1, 1], 0, CLOTH);
  return f;
}

const MOVE = `
  attribute float limb,dye; attribute vec3 shade; attribute vec4 from,to; attribute vec4 how; attribute vec3 skin,cloth;
  uniform float uTime; varying vec3 vTint;
  mat2 turn(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
  void pose(inout vec3 p, inout vec3 n){
    float speed=how.x, phase=how.y, kind=floor(how.z+.5), extra=floor(how.w/10.), size=from.w; float robe=mod(how.w,10.);
    vec3 way=to.xyz-from.xyz; float len=max(length(way.xz),.001); vec2 dir=way.xz/len; float t=0.;
    vec3 at=from.xyz;
    if(to.w>1.5){ t=clamp((uTime-phase)*speed/len,0.,1.); at=mix(from.xyz,to.xyz,t); if(to.w>2.5) size*=smoothstep(0.,.02,t)*(1.-smoothstep(.97,1.,t)); else if(t>=1.) speed=0.; } // goes once, and then stays or is gone
    else if(speed>0.){ float d=uTime*speed+phase*len*2.; if(to.w>.5){ t=fract(d/len); } else { float k=mod(d,2.*len); t=k<len?k/len:2.-k/len; if(k>=len) dir=-dir; } at=mix(from.xyz,to.xyz,t); if(to.w>.5) size*=smoothstep(0.,.02,t)*(1.-smoothstep(.98,1.,t)); }
    float beat=uTime*(speed>0.?speed*3.4:2.6)/max(from.w,.4)+phase*40.;
    bool hide=false;
    if(limb>4.5&&limb<5.5) hide=!(kind==6.); if(limb>5.5&&limb<6.5) hide=!(kind==7.||kind==8.); if(limb>8.5&&limb<9.5) hide=!(kind==7.||kind==8.);
    if(limb>6.5&&limb<7.5) hide=robe<.5; if(limb>7.5&&limb<8.5) hide=robe<1.5; if(limb>10.5) hide=robe>2.5;
    float swing=0., hip=.84, sh=1.38;
    if(BEAST){ hip=.8; sh=2.; }
    if(limb>.5&&limb<2.5){ float s=limb<1.5?1.:-1.; swing=speed>0.?sin(beat)*s*(kind==3.?.55:.5):0.; if(kind==5.) swing=-1.35; else if(robe>.5) swing*=.42; mat2 r=turn(swing); p.yz=(p.yz-vec2(hip,0.))*r+vec2(hip,0.); n.yz=n.yz*r; }
    if(limb>2.5&&limb<4.5){ float s=limb<3.5?-1.:1.; swing=speed>0.?sin(beat)*s*.45:.06*sin(beat*.4);
      if(kind==2.) swing=-1.3-.9*sin(beat*1.6+(s>0.?.2:0.)); if(kind==3.) swing=-1.35; if(kind==4.) swing=-2.6+.35*sin(beat*2.2+s); if(kind==6.) swing=s>0.?-2.75:swing; if(kind==7.||kind==8.) swing=s>0.?-.45:-.35; if(kind==9.) swing=-1.1; if(kind==5.) swing=-.7+.25*sin(beat);
      mat2 r=turn(swing); p.yz=(p.yz-vec2(sh,0.))*r+vec2(sh,0.); n.yz=n.yz*r; }
    if(kind==3.){ mat2 r=turn(.42); p.yz=(p.yz-vec2(.1,0.))*r+vec2(.1,0.); n.yz=n.yz*r; }
    if(kind==2.){ float k=.28+.12*sin(beat*1.6); if(p.y>.8){ mat2 r=turn(k); p.yz=(p.yz-vec2(.8,0.))*r+vec2(.8,0.); n.yz=n.yz*r; } }
    if(kind==5.) p.y-=.66;
    if(speed>0.) p.y+=abs(cos(beat))*.035;
    if(kind==4.) p.y+=.06*abs(sin(beat*2.2));
    if(hide) p=vec3(0.,.5,0.); if(distance(cameraPosition.xz,at.xz)<1.7) p=vec3(0.);
    p*=size;
    p=vec3(p.x*dir.y+p.z*dir.x, p.y, -p.x*dir.x+p.z*dir.y); n=vec3(n.x*dir.y+n.z*dir.x, n.y, -n.x*dir.x+n.z*dir.y);
    p+=at;
    vTint=shade*(dye<.5?vec3(1.):dye<1.5?(limb>9.5&&robe>1.5?cloth:skin):cloth);
  }`;
function peopleLook(isBeast) {
  const m = dress(new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }));
  const first = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    first(s, r);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + MOVE.replace("BEAST", isBeast ? "true" : "false"))
      .replace("#include <beginnormal_vertex>", "vec3 moved=position; vec3 objectNormal=normal; pose(moved,objectNormal);").replace("#include <begin_vertex>", "vec3 transformed=moved;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vTint;").replace("#include <color_fragment>", "diffuseColor.rgb*=vTint;");
  };
  m.customProgramCacheKey = () => "people" + isBeast;
  return m;
}
const shadowLook = (isBeast) => new THREE.ShaderMaterial({
  uniforms: shared, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, side: THREE.DoubleSide,
  stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
  vertexShader: `uniform vec3 uSun; varying float vAway; ${MOVE.replace("BEAST", isBeast ? "true" : "false")}
    void main(){ vec3 p=position,n=normal; pose(p,n); float ground=from.y; vec3 way=to.xyz-from.xyz; if(how.x>0.){ float l=max(length(way.xz),.001); ground=from.y+way.y*clamp(dot(p.xz-from.xz,way.xz)/(l*l),0.,1.); }
      float up=max(p.y-ground,0.); vec3 s=uSun; float lift=max(s.y,.16); p.xz-=s.xz/lift*up; p.y=ground+.035; vec4 v=viewMatrix*vec4(p,1.); vAway=-v.z; gl_Position=projectionMatrix*v; }`,
  fragmentShader: `uniform float uNight; varying float vAway; void main(){ gl_FragColor=vec4(.10,.06,.04,.5*(1.-uNight)*(1.-smoothstep(150.,240.,vAway))); }`,
});
let kinds;
const KINDS = () => (kinds ??= {
  person: { fine: person(2), middle: person(1), rough: person(0), look: peopleLook(false), dark: shadowLook(false) },
  ...Object.fromEntries(["ox", "donkey", "goat"].map((k) => [k, { fine: beast(k), middle: beast(k), rough: beast(k), look: peopleLook(true), dark: shadowLook(true) }])),
});

const LINEN = ["#efe6d0", "#e8dcc0", "#f4eddc", "#d9c8a4", "#cdb98f", "#e9e0cc"], DRESS = ["#efe6d0", "#e6d4ae", "#b5523a", "#3f6d86", "#c98f3a", "#dcd0b4", "#6f7f4a", "#a9572f"], SKINS = ["#8a4a2a", "#7b3f22", "#9a5a34", "#6a3620", "#a96a40", "#5a2e1c"];
const HIDE = { ox: ["#7a4a2a", "#e6d9c2", "#3a2a20", "#a06a3c"], donkey: ["#8c8074", "#75695e", "#a09184"], goat: ["#5b4130", "#d8cbb4", "#2d241d", "#94775a"] };
export class Life {
  constructor(seed = 1) { this.r = chance(seed); this.list = []; this.group = new THREE.Group(); this.cells = []; this.puffs = []; this.lamps = []; this.count = 0; }
  // Somebody going from one place to another and back (or round and round with `loop`), or standing and looking that way
  person(from, to, o = {}) {
    const r = this.r, pose = POSE[o.pose || "walk"], woman = o.woman ?? (o.pose === undefined && r() < 0.42), priest = o.priest;
    const moving = [0, 3, 6, 8].includes(pose) && !o.still;
    const robe = priest ? 3 : woman ? 2 : o.robe ? 1 : 0;
    this.list.push({ kind: "person", from, to, speed: moving ? o.speed ?? r.between(0.9, 1.5) : 0, phase: o.phase ?? r(), pose, loop: +(o.loop || 0), robe, size: (o.size ?? r.between(0.93, 1.05)) * (woman ? 0.95 : 1), skin: o.skin || r.pick(SKINS), cloth: o.cloth || (woman ? r.pick(DRESS) : r.pick(LINEN)) });
  }
  beast(kind, from, to, o = {}) { const r = this.r; this.list.push({ kind, from, to, speed: o.still ? 0 : o.speed ?? r.between(0.5, 0.9), phase: o.phase ?? r(), pose: o.load ? 6 : o.still ? 1 : 0, loop: +(o.loop || 0), robe: 0, size: (o.size ?? 1) * r.between(0.9, 1.08), skin: "#ffffff", cloth: r.pick(HIDE[kind]) }); }
  // People standing about in an area, facing a point if there is one
  gather(x, y, z, rx, rz, count, o = {}) {
    for (let k = 0; k < count; k++) {
      const a = this.r() * TAU, q = Math.sqrt(this.r()), px = x + Math.cos(a) * q * rx, pz = z + Math.sin(a) * q * rz, f = o.face || [px + this.r() - 0.5, 0, pz + this.r() - 0.5];
      this.person([px, y, pz], [f[0], y, f[2]], { pose: "stand", woman: this.r() < 0.4, ...o });
    }
  }
  smoke(x, y, z, o = {}) { this.puffs.push({ x, y, z, size: 1, up: 1, count: 14, dark: 0.5, fire: 0, ...o }); }
  lamp(x, y, z, size = 1) { this.lamps.push([x, y, z, size]); }
  finish(cell = 64) {
    const boxes = new Map();
    for (const p of this.list) { const key = p.kind + Math.floor((p.from[0] + p.to[0] * (p.speed ? 1 : 0)) / (p.speed ? 2 : 1) / cell) + "," + Math.floor((p.from[2] + p.to[2] * (p.speed ? 1 : 0)) / (p.speed ? 2 : 1) / cell); boxes.has(key) ? boxes.get(key).push(p) : boxes.set(key, [p]); }
    const c = new THREE.Color(), K = KINDS();
    for (const list of boxes.values()) {
      const n = list.length, A = { from: new Float32Array(n * 4), to: new Float32Array(n * 4), how: new Float32Array(n * 4), skin: new Float32Array(n * 3), cloth: new Float32Array(n * 3) }, box = new THREE.Box3(), v = new THREE.Vector3();
      list.forEach((p, k) => {
        A.from.set([...p.from, p.size], k * 4); A.to.set([...p.to, p.loop], k * 4); A.how.set([p.speed, p.phase, p.pose, p.robe], k * 4); c.set(p.skin).toArray(A.skin, k * 3); c.set(p.cloth).toArray(A.cloth, k * 3);
        box.expandByPoint(v.fromArray(p.from)); if (p.speed) box.expandByPoint(v.fromArray(p.to));
      });
      const at = Object.entries(A).map(([k, a]) => [k, new THREE.InstancedBufferAttribute(a, a.length / n)]), sphere = box.getBoundingSphere(new THREE.Sphere()); sphere.radius += 4;
      const mesh = (fig, look) => {
        const g = new THREE.InstancedBufferGeometry();
        for (const [k, a] of Object.entries(fig.d)) g.setAttribute(k, new THREE.Float32BufferAttribute(a, k === "limb" || k === "dye" ? 1 : 3));
        g.setIndex(fig.index); at.forEach(([k, a]) => g.setAttribute(k, a)); g.instanceCount = n; g.boundingSphere = sphere;
        const m = new THREE.Mesh(g, look); m.receiveShadow = true; this.group.add(m); return m;
      };
      const k = K[list[0].kind], fine = mesh(k.fine, k.look), middle = mesh(k.middle, k.look), rough = mesh(k.rough, k.look), dark = mesh(k.rough, k.dark);
      dark.renderOrder = 2; this.cells.push({ fine, middle, rough, dark, sphere, n });
    }
    this.count = this.list.length; this.list = [];
    if (this.puffs.length) this.group.add(puffMesh(this.puffs, this.r));
    if (this.lamps.length) this.group.add(lampMesh(this.lamps));
    return this.group;
  }
  // Near people get full figures and shadows, far ones simple figures, and very far ones none
  see(eye, reach = 1) {
    for (const c of this.cells) {
      const d = Math.max(0, eye.distanceTo(c.sphere.center) - c.sphere.radius);
c.fine.visible = d < 6 * reach; c.middle.visible = !c.fine.visible && d < 46 * reach; c.rough.visible = d >= 46 * reach && d < 620 * reach; c.dark.visible = d < 150 * reach && shared.uNight.value < 0.9;
    }
  }
}

function sprite(count, size) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = count;
  return g;
}
const PUFF = `varying vec2 vAt; varying vec4 vCol; varying float vSeed;`;
let puffLook, lampLook;
function puffMesh(puffs, r) {
  const n = puffs.reduce((s, p) => s + p.count, 0), g = sprite(n), a = new Float32Array(n * 4), b = new Float32Array(n * 4); let k = 0;
  for (const p of puffs) for (let e = 0; e < p.count; e++, k++) { a.set([p.x, p.y, p.z, p.size], k * 4); b.set([(e + r() * 0.6) / p.count, p.up, p.dark, p.fire], k * 4); }
  g.setAttribute("a", new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute("b", new THREE.InstancedBufferAttribute(b, 4));
  puffLook ??= new THREE.ShaderMaterial({
    uniforms: { ...shared, uLight: { value: new THREE.Color("#fff") } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 a,b; uniform float uTime; ${PUFF} void main(){ float life=fract(b.x+uTime*mix(.05,.55,b.w)/max(b.y,.3)); vSeed=b.x*17.; float s=a.w*(b.w>.5?mix(1.,.25,life):mix(.7,5.,life));
      vec3 p=a.xyz; p.y+=life*b.y*(b.w>.5?a.w*3.2:a.w*22.); p.x+=(b.w>.5?.15:1.)*(life*life*a.w*9.+sin(uTime*.7+b.x*30.)*life*a.w); p.z-=(b.w>.5?0.:life*life*a.w*4.);
      vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*s; vAt=position.xy; float al=smoothstep(0.,.12,life)*(1.-life); vCol=vec4(b.z,life,b.w,al); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform sampler2D tN; uniform float uNight; uniform vec3 uGlow; uniform vec3 uLight; ${PUFF} void main(){ float d=length(vAt); float w=sin(vAt.x*3.+vSeed)*.12+sin(vAt.y*4.3+vSeed*2.)*.12+sin((vAt.x+vAt.y)*7.+vSeed*5.)*.06; float s=1.-smoothstep(.25,1.,d+w); if(s<.01) discard;
      if(vCol.z>.5) gl_FragColor=vec4(mix(vec3(1.7,.62,.10),vec3(.85,.10,.02),vCol.y),s*vCol.w*1.3); else gl_FragColor=vec4(mix(vec3(.75,.68,.58),vec3(.10,.085,.075),vCol.x)*mix(uLight,vec3(.10,.10,.14),uNight),s*vCol.w*mix(.16,.62,vCol.x)); 
      #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(g, puffLook); m.frustumCulled = false; m.renderOrder = 6; return m;
}
export const smokeLight = () => puffLook?.uniforms.uLight.value;
function lampMesh(lamps) {
  const g = sprite(lamps.length); g.setAttribute("a", new THREE.InstancedBufferAttribute(Float32Array.from(lamps.flat()), 4));
  lampLook ??= new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 a; uniform float uTime,uNight; varying vec2 vAt; varying float vB; void main(){ vAt=position.xy; vB=uNight*(.3+.7*smoothstep(6.,60.,-(viewMatrix*vec4(a.xyz,1.)).z))*(1.-.8*smoothstep(150.,1100.,-(viewMatrix*vec4(a.xyz,1.)).z))*(.8+.2*sin(uTime*9.+a.x*3.)*sin(uTime*5.3+a.z)); vec4 v=viewMatrix*vec4(a.xyz,1.); float s=a.w*1.0*max(1.,-v.z*.0022); v.xy+=position.xy*s; v.z+=.6; gl_Position=uNight<.02?vec4(2.,2.,2.,1.):projectionMatrix*v; }`,
    fragmentShader: `varying vec2 vAt; varying float vB; void main(){ float d=length(vAt); float s=pow(max(0.,1.-d),2.2)+.9*smoothstep(.16,.05,d); gl_FragColor=vec4(vec3(1.,.50,.16)*s*vB*1.1,1.); 
      #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(g, lampLook); m.frustumCulled = false; m.renderOrder = 5; return m;
}

// Flocks that circle
export function birds(places) {
  const n = places.reduce((s, p) => s + p.count, 0), g = new THREE.InstancedBufferGeometry(), r = chance(5);
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.35, 0, 0, 0.45, -1, 0, -0.1, 0, 0, 0.45, 0, 0, -0.35, 1, 0, -0.1], 3)); g.instanceCount = n;
  const a = [], b = []; for (const p of places) for (let k = 0; k < p.count; k++) { a.push(p.x + r.between(-1, 1) * p.spread * 0.3, p.y + r.between(-1, 1) * p.spread * 0.12, p.z + r.between(-1, 1) * p.spread * 0.3, p.spread * r.between(0.6, 1.2)); b.push(r() * 0.12 + p.x, r.between(0.8, 1.15) * (p.speed || 0.12), p.size || 0.6, p.dark ? 1 : 0); }
  g.setAttribute("a", new THREE.InstancedBufferAttribute(Float32Array.from(a), 4)); g.setAttribute("b", new THREE.InstancedBufferAttribute(Float32Array.from(b), 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: shared, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 a,b; uniform float uTime; varying float vD; void main(){ float t=b.x*6.28+uTime*b.y; vec3 c=a.xyz+vec3(cos(t)*a.w,sin(t*2.3)*a.w*.08,sin(t)*a.w); vec2 d=vec2(-sin(t),cos(t)); vec3 p=position*b.z; p.y+=abs(position.x)*b.z*(sin(uTime*(b.w>.5?3.:9.)+a.x*7.)*.55+.12); vD=b.w; gl_Position=projectionMatrix*viewMatrix*vec4(c+vec3(p.x*d.y+p.z*d.x,p.y,-p.x*d.x+p.z*d.y),1.); }`,
    fragmentShader: `uniform float uNight; varying float vD; void main(){ gl_FragColor=vec4(mix(vec3(.85),vec3(.10,.08,.07),vD)*(1.-uNight*.9),1.); 
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; return m;
}

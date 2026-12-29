// People, animals, boats, birds, smoke and lamps. People and animals are moved by the graphics card, so there can be thousands.
import * as THREE from "./three.js";
import { TAU, ball, chance, clamp, dress, mix, shared, tube } from "./lib.js";
import { CLOTH, FIXED, Figure, JOINTS, person } from "./person.js";

export const POSE = {
  walk: 0,
  stand: 1,
  work: 2,
  pull: 3,
  cheer: 4,
  sit: 5,
  carry: 6,
  guard: 7,
  march: 8,
  pour: 9,
};
function beast(kind) {
  const f = new Figure(),
    b = ball(8, 6),
    leg = (h) => tube(0.07, 0.05, h, 4, true);
  const [L, H, W, hex] = {
    ox: [1.5, 0.95, 0.42, "#7a4a2a"],
    donkey: [1.15, 0.8, 0.3, "#8c8074"],
    goat: [0.75, 0.48, 0.2, "#5b4130"],
  }[kind];
  f.add(b, 0, H + W * 0.55, 0, [W * 0.95, W * 0.95, L * 0.56], 0, CLOTH);
  [
    [-1, 1, 1],
    [1, 1, 2],
    [-1, -1, 2],
    [1, -1, 1],
  ].forEach(([x, z, l]) => f.add(leg(H), x * W * 0.55, 0, z * L * 0.36, [1, 1, 1], l, CLOTH));
  f.add(tube(W * 0.35, W * 0.5, L * 0.42, 6), 0, H + W * 0.7, L * 0.42, [1, 1, 1], 0, CLOTH, "#ffffff", 0.75);
  f.add(b, 0, H + W * 1.75, L * 0.86, [W * 0.36, W * 0.38, L * 0.2], 0, CLOTH);
  if (kind !== "donkey")
    for (const s of [-1, 1])
      f.add(
        tube(0.008, 0.035, kind === "ox" ? 0.6 : 0.26, 4),
        s * W * 0.25,
        H + W * 2.05,
        L * 0.8,
        [1, 1, 1],
        0,
        FIXED,
        "#d9c9a6",
        kind === "ox" ? 0.2 : -0.7,
        -s * 0.55,
      );
  else {
    for (const s of [-1, 1])
      f.add(
        tube(0.01, 0.045, 0.26, 4),
        s * 0.08,
        H + W * 2,
        L * 0.74,
        [1, 1, 1],
        0,
        CLOTH,
        "#ffffff",
        0,
        -s * 0.2,
      );
    for (const s of [-1, 1]) f.add(b, s * 0.36, H + 0.12, -0.05, [0.2, 0.3, 0.4], 5, FIXED, "#a5804f");
  }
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
    if(limb>6.5&&limb<7.5) hide=robe<.5;
    // hair: a child has a sidelock, a priest none, and everybody else is different
    bool child=from.w<.75; float look=fract(phase*7.31+from.x*.37), hair=child?12.:robe>2.5?0.:robe>.5?8.:look<.1?14.:look<.46?8.:look<.56?0.:11.;
    if(!(BEAST)){ if(limb<.5&&robe>.5) hide=true; if((limb>7.5&&limb<8.5)||(limb>10.5&&limb<12.5)||(limb>13.5&&limb<14.5)) hide=abs(limb-hair)>.5; if(limb>14.5&&limb<15.5) hide=robe<.5||robe>1.5;
      if(child&&(abs(limb-13.)<.5||abs(limb-12.)<.5)){ p.xz*=1.25; p.y=NECK+(p.y-NECK)*1.25; } }
    float swing=0., hip=HIP, sh=SHOULDER, low=step(20.,limb), part=limb-20.*low, fold=0.;
    if(BEAST){ hip=.8; sh=2.; }
    if(part>.5&&part<2.5){ float s=part<1.5?1.:-1.; swing=speed>0.?sin(beat)*s*(kind==3.?.55:.42):0.; fold=speed>0.?.12+.75*max(0.,cos(beat)*-s):.03; if(kind==5.){ swing=-1.95; fold=2.35; } else if(robe>.5){ swing*=.42; fold*=.35; }
      if(low>.5){ mat2 q=turn(fold); p.yz=(p.yz-vec2(KNEE,0.))*q+vec2(KNEE,0.); n.yz=n.yz*q; } mat2 r=turn(swing); p.yz=(p.yz-vec2(hip,0.))*r+vec2(hip,0.); n.yz=n.yz*r; }
    if(part>2.5&&part<4.5){ float s=part<3.5?-1.:1.; swing=speed>0.?sin(beat)*s*.42:.06*sin(beat*.4); fold=speed>0.?-.4:-.16;
      if(kind==2.) swing=-1.3-.9*sin(beat*1.6+(s>0.?.2:0.)); if(kind==3.) swing=-1.35; if(kind==4.) swing=-2.6+.35*sin(beat*2.2+s); if(kind==6.) swing=s>0.?-2.75:swing; if(kind==7.||kind==8.) swing=s>0.?-.45:-.35; if(kind==9.) swing=-1.1; if(kind==5.) swing=-.7+.25*sin(beat);
      if(kind==2.) fold=-.35-.3*sin(beat*1.6); if(kind==3.) fold=-.25; if(kind==4.) fold=-.5; if(kind==6.) fold=s>0.?-.75:fold; if(kind==7.||kind==8.) fold=s>0.?-1.2:-1.; if(kind==9.) fold=-.5; if(kind==5.) fold=-.8;
      if(low>.5){ mat2 q=turn(fold); p.yz=(p.yz-vec2(ELBOW,0.))*q+vec2(ELBOW,0.); n.yz=n.yz*q; } mat2 r=turn(swing); p.yz=(p.yz-vec2(sh,0.))*r+vec2(sh,0.); n.yz=n.yz*r; }
    if(kind==3.){ mat2 r=turn(.42); p.yz=(p.yz-vec2(.1,0.))*r+vec2(.1,0.); n.yz=n.yz*r; }
    if(kind==2.){ float k=.28+.12*sin(beat*1.6); if(p.y>.8){ mat2 r=turn(k); p.yz=(p.yz-vec2(.8,0.))*r+vec2(.8,0.); n.yz=n.yz*r; } }
    if(kind==5.) p.y-=.78;
    if(speed>0.) p.y+=abs(cos(beat))*.035;
    if(kind==4.) p.y+=.06*abs(sin(beat*2.2));
    if(hide) p=vec3(0.,.5,0.); if(distance(cameraPosition.xz,at.xz)<1.7) p=vec3(0.);
    p*=size;
    p=vec3(p.x*dir.y+p.z*dir.x, p.y, -p.x*dir.x+p.z*dir.y); n=vec3(n.x*dir.y+n.z*dir.x, n.y, -n.x*dir.x+n.z*dir.y);
    p+=at;
    vTint=shade*(dye<.5?vec3(1.):dye<1.5?(limb>9.5&&limb<10.5&&robe>1.5&&robe<2.5&&position.y<CHEST?cloth:skin):cloth);
  }`;
const metres = (x) => x.toFixed(3),
  JOINT = {
    HIP: JOINTS.hip,
    KNEE: JOINTS.knee,
    SHOULDER: JOINTS.shoulder,
    ELBOW: JOINTS.elbow,
    NECK: JOINTS.neck,
    CHEST: JOINTS.shoulder - 0.06,
  };
const moves = (isBeast) =>
  MOVE.replaceAll("BEAST", isBeast ? "true" : "false").replace(
    /\b(HIP|KNEE|SHOULDER|ELBOW|NECK|CHEST)\b/g,
    (name) => metres(JOINT[name]),
  );
function peopleLook(isBeast) {
  const m = dress(new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }));
  const first = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    first(s, r);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\n" + moves(isBeast))
      .replace(
        "#include <beginnormal_vertex>",
        "vec3 moved=position; vec3 objectNormal=normal; pose(moved,objectNormal);",
      )
      .replace("#include <begin_vertex>", "vec3 transformed=moved;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTint;")
      .replace("#include <color_fragment>", "diffuseColor.rgb*=vTint;");
  };
  m.customProgramCacheKey = () => "people" + isBeast;
  return m;
}
const shadowLook = (isBeast) =>
  new THREE.ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -6,
    side: THREE.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: THREE.NotEqualStencilFunc,
    stencilZPass: THREE.ReplaceStencilOp,
    vertexShader: `uniform vec3 uSun; varying float vAway; ${moves(isBeast)}
    void main(){ vec3 p=position,n=normal; pose(p,n); float ground=from.y; vec3 way=to.xyz-from.xyz; if(how.x>0.){ float l=max(length(way.xz),.001); ground=from.y+way.y*clamp(dot(p.xz-from.xz,way.xz)/(l*l),0.,1.); }
      float up=max(p.y-ground,0.); vec3 s=uSun; float lift=max(s.y,.16); p.xz-=s.xz/lift*up; p.y=ground+.035; vec4 v=viewMatrix*vec4(p,1.); vAway=-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform float uNight; varying float vAway; void main(){ gl_FragColor=vec4(.10,.06,.04,.5*(1.-uNight)*(1.-smoothstep(150.,240.,vAway))); }`,
  });
let kinds;
const KINDS = () =>
  (kinds ??= {
    person: {
      fine: person(2),
      middle: person(1),
      rough: person(0),
      look: peopleLook(false),
      dark: shadowLook(false),
    },
    ...Object.fromEntries(
      ["ox", "donkey", "goat"].map((k) => [
        k,
        { fine: beast(k), middle: beast(k), rough: beast(k), look: peopleLook(true), dark: shadowLook(true) },
      ]),
    ),
  });

const LINEN = ["#f3ead6", "#efe4cc", "#f6efdf", "#e6d9bb", "#f1e8d2", "#dccfb2"],
  DRESS = ["#efe6d0", "#e6d4ae", "#b5523a", "#3f6d86", "#c98f3a", "#dcd0b4", "#6f7f4a", "#a9572f"],
  SKINS = ["#9c5530", "#8f4c2a", "#a96236", "#844626", "#94512e", "#6a3620"];
const HIDE = {
  ox: ["#7a4a2a", "#e6d9c2", "#3a2a20", "#a06a3c"],
  donkey: ["#8c8074", "#75695e", "#a09184"],
  goat: ["#5b4130", "#d8cbb4", "#2d241d", "#94775a"],
};
export class Life {
  constructor(seed = 1) {
    this.r = chance(seed);
    this.list = [];
    this.group = new THREE.Group();
    this.cells = [];
    this.puffs = [];
    this.lamps = [];
    this.count = 0;
  }
  // Somebody going from one place to another and back (or round and round with `loop`), or standing and looking that way
  person(from, to, o = {}) {
    const r = this.r,
      pose = POSE[o.pose || "walk"],
      woman = o.woman ?? (o.pose === undefined && r() < 0.42),
      priest = o.priest;
    const moving = [0, 3, 6, 8].includes(pose) && !o.still;
    const robe = priest ? 3 : woman ? 2 : o.robe ? 1 : 0;
    this.list.push({
      kind: "person",
      from,
      to,
      speed: moving ? (o.speed ?? r.between(0.9, 1.5)) : 0,
      phase: o.phase ?? r(),
      pose,
      loop: +(o.loop || 0),
      robe,
      size: (o.size ?? r.between(0.93, 1.05)) * (woman ? 0.95 : 1),
      skin: o.skin || r.pick(SKINS),
      cloth: o.cloth || (woman ? r.pick(DRESS) : r.pick(LINEN)),
    });
  }
  beast(kind, from, to, o = {}) {
    const r = this.r;
    this.list.push({
      kind,
      from,
      to,
      speed: o.still ? 0 : (o.speed ?? r.between(0.5, 0.9)),
      phase: o.phase ?? r(),
      pose: o.load ? 6 : o.still ? 1 : 0,
      loop: +(o.loop || 0),
      robe: 0,
      size: (o.size ?? 1) * r.between(0.9, 1.08),
      skin: "#ffffff",
      cloth: r.pick(HIDE[kind]),
    });
  }
  // People standing about in an area, facing a point if there is one
  gather(x, y, z, rx, rz, count, o = {}) {
    for (let k = 0; k < count; k++) {
      const a = this.r() * TAU,
        q = Math.sqrt(this.r()),
        px = x + Math.cos(a) * q * rx,
        pz = z + Math.sin(a) * q * rz,
        f = o.face || [px + this.r() - 0.5, 0, pz + this.r() - 0.5];
      this.person([px, y, pz], [f[0], y, f[2]], { pose: "stand", woman: this.r() < 0.4, ...o });
    }
  }
  smoke(x, y, z, o = {}) {
    this.puffs.push({ x, y, z, size: 1, up: 1, count: 14, dark: 0.5, fire: 0, ...o });
  }
  lamp(x, y, z, size = 1) {
    this.lamps.push([x, y, z, size]);
  }
  finish(cell = 64) {
    const boxes = new Map();
    for (const p of this.list) {
      const key =
        p.kind +
        Math.floor((p.from[0] + p.to[0] * (p.speed ? 1 : 0)) / (p.speed ? 2 : 1) / cell) +
        "," +
        Math.floor((p.from[2] + p.to[2] * (p.speed ? 1 : 0)) / (p.speed ? 2 : 1) / cell);
      boxes.has(key) ? boxes.get(key).push(p) : boxes.set(key, [p]);
    }
    const c = new THREE.Color(),
      K = KINDS();
    for (const list of boxes.values()) {
      const n = list.length,
        A = {
          from: new Float32Array(n * 4),
          to: new Float32Array(n * 4),
          how: new Float32Array(n * 4),
          skin: new Float32Array(n * 3),
          cloth: new Float32Array(n * 3),
        },
        box = new THREE.Box3(),
        v = new THREE.Vector3();
      list.forEach((p, k) => {
        A.from.set([...p.from, p.size], k * 4);
        A.to.set([...p.to, p.loop], k * 4);
        A.how.set([p.speed, p.phase, p.pose, p.robe], k * 4);
        c.set(p.skin).toArray(A.skin, k * 3);
        c.set(p.cloth).toArray(A.cloth, k * 3);
        box.expandByPoint(v.fromArray(p.from));
        if (p.speed) box.expandByPoint(v.fromArray(p.to));
      });
      const at = Object.entries(A).map(([k, a]) => [k, new THREE.InstancedBufferAttribute(a, a.length / n)]),
        sphere = box.getBoundingSphere(new THREE.Sphere());
      sphere.radius += 4;
      const mesh = (fig, look) => {
        const g = new THREE.InstancedBufferGeometry();
        for (const [k, a] of Object.entries(fig.d))
          g.setAttribute(k, new THREE.Float32BufferAttribute(a, k === "limb" || k === "dye" ? 1 : 3));
        g.setIndex(fig.index);
        at.forEach(([k, a]) => g.setAttribute(k, a));
        g.instanceCount = n;
        g.boundingSphere = sphere;
        const m = new THREE.Mesh(g, look);
        m.receiveShadow = true;
        this.group.add(m);
        return m;
      };
      const k = K[list[0].kind],
        fine = mesh(k.fine, k.look),
        middle = mesh(k.middle, k.look),
        rough = mesh(k.rough, k.look),
        dark = mesh(k.rough, k.dark);
      dark.renderOrder = 2;
      this.cells.push({ fine, middle, rough, dark, sphere, n });
    }
    this.count = this.list.length;
    this.list = [];
    if (this.puffs.length) this.group.add(puffMesh(this.puffs, this.r));
    if (this.lamps.length) this.group.add(lampMesh(this.lamps));
    return this.group;
  }
  // Near people get full figures and shadows, far ones simple figures, and very far ones none
  see(eye, reach = 1) {
    for (const c of this.cells) {
      const d = Math.max(0, eye.distanceTo(c.sphere.center) - c.sphere.radius);
      c.fine.visible = d < 6 * reach;
      c.middle.visible = !c.fine.visible && d < 46 * reach;
      c.rough.visible = d >= 46 * reach && d < 620 * reach;
      c.dark.visible = d < 150 * reach && shared.uNight.value < 0.9;
    }
  }
}

function sprite(count, size) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = count;
  return g;
}
const PUFF = `varying vec2 vAt; varying vec4 vCol; varying float vSeed;`;
let puffLook, lampLook;
function puffMesh(puffs, r) {
  const n = puffs.reduce((s, p) => s + p.count, 0),
    g = sprite(n),
    a = new Float32Array(n * 4),
    b = new Float32Array(n * 4);
  let k = 0;
  for (const p of puffs)
    for (let e = 0; e < p.count; e++, k++) {
      a.set([p.x, p.y, p.z, p.size], k * 4);
      b.set([(e + r() * 0.6) / p.count, p.up, p.dark, p.fire], k * 4);
    }
  g.setAttribute("a", new THREE.InstancedBufferAttribute(a, 4));
  g.setAttribute("b", new THREE.InstancedBufferAttribute(b, 4));
  puffLook ??= new THREE.ShaderMaterial({
    uniforms: { ...shared, uLight: { value: new THREE.Color("#fff") } },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec4 a,b; uniform float uTime; ${PUFF} void main(){ float life=fract(b.x+uTime*mix(.05,.55,b.w)/max(b.y,.3)); vSeed=b.x*17.; float s=a.w*(b.w>.5?mix(1.,.25,life):mix(.7,5.,life));
      vec3 p=a.xyz; p.y+=life*b.y*(b.w>.5?a.w*3.2:a.w*22.); p.x+=(b.w>.5?.15:1.)*(life*life*a.w*9.+sin(uTime*.7+b.x*30.)*life*a.w); p.z-=(b.w>.5?0.:life*life*a.w*4.);
      vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*s; vAt=position.xy; float al=smoothstep(0.,.12,life)*(1.-life); vCol=vec4(b.z,life,b.w,al); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform sampler2D tN; uniform float uNight; uniform vec3 uGlow; uniform vec3 uLight; ${PUFF} void main(){ float d=length(vAt); float w=sin(vAt.x*3.+vSeed)*.12+sin(vAt.y*4.3+vSeed*2.)*.12+sin((vAt.x+vAt.y)*7.+vSeed*5.)*.06; float s=1.-smoothstep(.25,1.,d+w); if(s<.01) discard;
      if(vCol.z>.5) gl_FragColor=vec4(mix(vec3(1.7,.62,.10),vec3(.85,.10,.02),vCol.y),s*vCol.w*1.3); else gl_FragColor=vec4(mix(vec3(.75,.68,.58),vec3(.10,.085,.075),vCol.x)*mix(uLight,vec3(.10,.10,.14),uNight),s*vCol.w*mix(.16,.62,vCol.x)); 
      #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(g, puffLook);
  m.frustumCulled = false;
  m.renderOrder = 6;
  return m;
}
export const smokeLight = () => puffLook?.uniforms.uLight.value;
function lampMesh(lamps) {
  const g = sprite(lamps.length);
  g.setAttribute("a", new THREE.InstancedBufferAttribute(Float32Array.from(lamps.flat()), 4));
  lampLook ??= new THREE.ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 a; uniform float uTime,uNight; varying vec2 vAt; varying float vB; void main(){ vAt=position.xy; vB=uNight*(.3+.7*smoothstep(6.,60.,-(viewMatrix*vec4(a.xyz,1.)).z))*(1.-.8*smoothstep(150.,1100.,-(viewMatrix*vec4(a.xyz,1.)).z))*(.8+.2*sin(uTime*9.+a.x*3.)*sin(uTime*5.3+a.z)); vec4 v=viewMatrix*vec4(a.xyz,1.); float s=a.w*1.0*max(1.,-v.z*.0022); v.xy+=position.xy*s; v.z+=.6; gl_Position=uNight<.02?vec4(2.,2.,2.,1.):projectionMatrix*v; }`,
    fragmentShader: `varying vec2 vAt; varying float vB; void main(){ float d=length(vAt); float s=pow(max(0.,1.-d),2.2)+.9*smoothstep(.16,.05,d); gl_FragColor=vec4(vec3(1.,.50,.16)*s*vB*1.1,1.); 
      #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(g, lampLook);
  m.frustumCulled = false;
  m.renderOrder = 5;
  return m;
}

// Flocks that circle
export function birds(places) {
  const n = places.reduce((s, p) => s + p.count, 0),
    g = new THREE.InstancedBufferGeometry(),
    r = chance(5);
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [0, 0, -0.35, 0, 0, 0.45, -1, 0, -0.1, 0, 0, 0.45, 0, 0, -0.35, 1, 0, -0.1],
      3,
    ),
  );
  g.instanceCount = n;
  const a = [],
    b = [];
  for (const p of places)
    for (let k = 0; k < p.count; k++) {
      a.push(
        p.x + r.between(-1, 1) * p.spread * 0.3,
        p.y + r.between(-1, 1) * p.spread * 0.12,
        p.z + r.between(-1, 1) * p.spread * 0.3,
        p.spread * r.between(0.6, 1.2),
      );
      b.push(r() * 0.12 + p.x, r.between(0.8, 1.15) * (p.speed || 0.12), p.size || 0.6, p.dark ? 1 : 0);
    }
  g.setAttribute("a", new THREE.InstancedBufferAttribute(Float32Array.from(a), 4));
  g.setAttribute("b", new THREE.InstancedBufferAttribute(Float32Array.from(b), 4));
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: shared,
      side: THREE.DoubleSide,
      vertexShader: `attribute vec4 a,b; uniform float uTime; varying float vD; void main(){ float t=b.x*6.28+uTime*b.y; vec3 c=a.xyz+vec3(cos(t)*a.w,sin(t*2.3)*a.w*.08,sin(t)*a.w); vec2 d=vec2(-sin(t),cos(t)); vec3 p=position*b.z; p.y+=abs(position.x)*b.z*(sin(uTime*(b.w>.5?3.:9.)+a.x*7.)*.55+.12); vD=b.w; gl_Position=projectionMatrix*viewMatrix*vec4(c+vec3(p.x*d.y+p.z*d.x,p.y,-p.x*d.x+p.z*d.y),1.); }`,
      fragmentShader: `uniform float uNight; varying float vD; void main(){ gl_FragColor=vec4(mix(vec3(.85),vec3(.10,.08,.07),vD)*(1.-uNight*.9),1.); 
      #include <colorspace_fragment>
    }`,
    }),
  );
  m.frustumCulled = false;
  return m;
}

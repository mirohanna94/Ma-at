// The soldiers: real bodies, joined to bones that this page moves itself. Each man is one row in a picture that the graphics card reads.
import * as THREE from "./three.js";
import { dress, shared } from "./lib.js";

export const BONES = 19;
export const BONE = Object.fromEntries(
  "hips spine chest neck head clavicleL armL foreL handL clavicleR armR foreR handR thighL shinL footL thighR shinR footR".split(" ").map((n, k) => [n, k]),
);
export const ABOVE = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17];
export let info; // joints, grips and levels, from men.json
export const joints = new Float32Array(BONES * 3);

const LEVELS = [7, 26, 80, 1e9]; // metres up to which each level of detail is used
const MOST = 460;
const WIDE = BONES * 2;
const rows = new Float32Array(WIDE * MOST * 4);
const rowPicture = new THREE.DataTexture(rows, WIDE, MOST, THREE.RGBAFormat, THREE.FloatType);
const own = { tRows: { value: rowPicture }, uJoints: { value: joints }, tSkin: { value: null }, tMarks: { value: null } };

const PLACE = `
  attribute vec4 bones, holds; attribute vec4 paint; attribute vec4 who; attribute vec4 tone; attribute vec4 cloth;
  uniform sampler2D tRows; uniform vec3 uJoints[${BONES}]; uniform float uTime;
  varying vec4 vPaint; varying vec2 vPart; varying vec4 vTone; varying vec4 vCloth; varying vec3 vBody; varying float vSeed;
  vec3 turned(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
  void bend(inout vec3 p, inout vec3 n){
    vec3 a=vec3(0.), b=vec3(0.); float all=0.; int row=int(who.x+.5);
    // cloth that hangs free moves in the wind and with the man
    if((paint.w>.05&&paint.w<.25)||paint.w>.9){ float free=smoothstep(.15,1.,uv.y*3.*.5); float t=uTime*(3.+who.y)+who.z*40.; p+=n*free*(sin(t+p.y*7.+p.x*9.)*.018+sin(t*1.7+p.x*17.)*.010)*(.5+who.y); }
    for(int k=0;k<4;k++){ float w=holds[k]; if(w<.004) continue; all+=w; int j=int(bones[k]+.5); vec4 q=texelFetch(tRows,ivec2(j*2,row),0); vec4 o=texelFetch(tRows,ivec2(j*2+1,row),0); a+=w*(turned(q,p-uJoints[j])+o.xyz); b+=w*turned(q,n); }
    vBody=p; p=a/max(all,.001); n=normalize(b); vPaint=paint; vPart=uv*3.; vTone=tone; vCloth=cloth; vSeed=who.z;
  }`;

const COLOUR = `
  { vec3 c=vPaint.rgb; int kind=int(vPaint.w*255./40.+.5); vec4 mark=vec4(0.);
    // what lies flat against the body is drawn on it: 1 a linen corselet with bands, 2 a leather one with scales, 3 a strap
    vec3 garment=vec3(0.);
    if(kind==0&&vWears>.5&&vBody.y>1.0&&abs(vBody.x)<.235){ float ax=abs(vBody.x), y=vBody.y, turn=atan(vBody.x,vBody.z);
      if(vWears<1.5){ float top=1.375+.02*cos(turn); worn=smoothstep(top+.002,top-.002,y)*smoothstep(.235,.225,ax-.0*y); float strap=smoothstep(.024,.022,abs(ax-.095+.05*(y-1.4)))*step(y,1.60); worn=max(worn,strap); float band=fract((y+.035*abs(sin(turn*1.)))*15.); float edge=smoothstep(0.,.10,band)*smoothstep(1.,.9,band); garment=vCloth.rgb*(.80+.20*edge)*(.95+.05*sin(turn*90.)); }
      else if(vWears<2.5){ float top=1.46-.55*max(ax-.115,0.); worn=smoothstep(top+.002,top-.002,y)*smoothstep(.212,.206,ax); vec2 g=vec2(turn*13.,y*34.); g.x+=.5*mod(floor(g.y),2.); vec2 f=fract(g); float scale=smoothstep(.60,.42,length((f-vec2(.5,1.))*vec2(1.,.62)))*.6+.4*f.y; garment=mix(vec3(.12,.055,.028),vec3(.62,.36,.15),scale); }
      else { float d=abs((vBody.x-.12)*.86+(y-1.47)*-.50); worn=smoothstep(.026,.024,d)*step(y,1.60); garment=vec3(.20,.095,.045)*(.7+.5*smoothstep(.024,.014,d)); }
    }
    if(kind==0){ // skin
      vec3 s=texture2D(tSkin,vPart).rgb/.8; mark.rgb=texture2D(tMarks,vPart).rgb;
      c=vTone.rgb*s*mix(vec3(1.),vec3(1.10,.96,.90),clamp(.5-s.g,0.,1.)); c=mix(c,vec3(.028,.020,.016),mark.r*.93); c=mix(c,vec3(.015,.012,.012),mark.g*vTone.w); c=mix(c,vec3(.05,.035,.028),mark.b*vCloth.w*.55);
      rough=.50+.18*s.r; if(worn>0.){ float n=texture2D(tNoise,vBody.xy*2.3+vSeed).r; c=mix(c*mix(1.,.55,worn),garment*(.80+.25*n),worn); rough=mix(rough,.85,worn); }
    } else if(kind==1||kind==6){ // cloth: a weave, folds, and dirt towards the hem
      if(kind==6){ float y=vPart.y/2.; float cream=step(.955,y)+step(.27,y)*step(y,.30)+step(.80,y)*step(y,.815), blue=step(.37,y)*step(y,.41)+step(.85,y)*step(y,.89); c=mix(c,vec3(.80,.66,.36)/max(vCloth.rgb,vec3(.03)),min(cream,1.)); c=mix(c,vec3(.025,.06,.11)/max(vCloth.rgb,vec3(.03)),min(blue,1.)); }
      float weave=.93+.07*sin(vPart.x*900.)*sin(vPart.y*700.); float folds=.90+.10*sin(vPart.x*96.+sin(vPart.y*3.+vSeed*9.)*2.+sin(vPart.x*31.)*3.); c*=vCloth.rgb*weave*folds; float n=texture2D(tNoise,vBody.xy*1.7+vSeed*7.).r; c=mix(c,vec3(.36,.26,.17),(kind==6?.25:1.)*(smoothstep(.25,1.,vPart.y)*.30*n+.10*n)); rough=.93;
    } else if(kind==3){ float strand=.70+.55*texture2D(tNoise,vec2(vPart.x*6.,vPart.y*.7)).r*(.8+.4*sin(vPart.x*340.)); c*=strand; rough=.86; }
    else if(kind==4){ // eyes look forward
      vec3 e=vBody-vec3(sign(vBody.x)*uEye.x,uEye.y,uEye.z); float r=length(e.xy); c=mix(vec3(.030,.014,.008),vec3(.60,.55,.49),smoothstep(.0052,.0064,r)); c=mix(c,vec3(.005),1.-smoothstep(.0020,.0028,r)); rough=.12;
    } else if(kind==5){ float n=texture2D(tNoise,vBody.xy*3.1+vSeed).r; c*=.72+.45*n; rough=.6; }
    // dust and blood
    float n=texture2D(tNoise,vBody.xy*1.9+vBody.z*1.3+vSeed*3.).r, m=texture2D(tNoise,vBody.xy*5.3-vBody.z*3.+vSeed*11.).r;
    c=mix(c,vec3(.45,.33,.21),smoothstep(.50,.95,n)*.24*smoothstep(1.3,.1,vBody.y));
    if(kind!=4){ float spill=(m*.5+n*.5-.70)*3.; float blood=vBlood<=0.?0.:smoothstep(1.02-vBlood*.9,1.16-vBlood*.9,spill+.15*smoothstep(.8,1.3,vBody.y)); c=mix(c,vec3(.13,.012,.008),blood*.88); rough=mix(rough,.28,blood*.8); }
    diffuseColor.rgb=c; }`;

function look() {
  const m = dress(new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }));
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    before(s, r);
    Object.assign(s.uniforms, own, { uEye: { value: new THREE.Vector3(...info.eye) } });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 more; varying float vBlood,vWears;\n" + PLACE.replace("uniform float uTime;", "uniform float uTime;"))
      .replace("#include <beginnormal_vertex>", "vec3 moved=position; vec3 objectNormal=normal; bend(moved,objectNormal); vBlood=more.x; vWears=more.y;")
      .replace("#include <begin_vertex>", "vec3 transformed=moved;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vPaint; varying vec2 vPart; varying vec4 vTone; varying vec4 vCloth; varying vec3 vBody; varying float vBlood,vSeed; uniform sampler2D tSkin,tMarks; uniform vec3 uEye; float rough=.6; varying float vWears; float worn=0.;")
      .replace("#include <color_fragment>", COLOUR)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough;")
      // light that goes a little way into skin comes out red at the edge of the shadow
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        if(vPaint.w<.05){ float nl=dot(normal,normalize((viewMatrix*vec4(uSun,0.)).xyz)); reflectedLight.directDiffuse+=diffuseColor.rgb*(1.-worn)*vec3(.15,.062,.036)*directionalLights[0].color*exp(-pow((nl-.02)/.24,2.))*.12; }`);
  };
  m.customProgramCacheKey = () => "men";
  return m;
}
function shade() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own, { uTime: shared.uTime });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + PLACE).replace("#include <begin_vertex>", "vec3 transformed=position; vec3 nn=normal; bend(transformed,nn);");
  };
  return m;
}

const kinds = {};
export const men = new THREE.Group();
export async function loadMen(at = "") {
  const [j, bin] = await Promise.all([fetch(at + "men.json").then((r) => r.json()), fetch(at + "men.bin").then((r) => r.arrayBuffer())]);
  info = j;
  info.joints.forEach((p, k) => joints.set(p, k * 3));
  const loader = new THREE.TextureLoader();
  [own.tSkin.value, own.tMarks.value] = await Promise.all(["skin", "marks"].map((n) => loader.loadAsync(at + n + ".webp")));
  for (const t of [own.tSkin.value, own.tMarks.value]) t.anisotropy = 4;
  own.tSkin.value.colorSpace = THREE.NoColorSpace;
  const main = look(), dark = shade();
  for (const [name, levels] of Object.entries(info.kinds)) {
    kinds[name] = levels.map((l, level) => {
      const g = new THREE.InstancedBufferGeometry(), n = l.points;
      const p = new Uint16Array(bin, l.p, n * 3), P = new Float32Array(n * 3);
      for (let k = 0; k < n * 3; k++) P[k] = info.low[k % 3] + (p[k] / 65535) * (info.high[k % 3] - info.low[k % 3]);
      g.setAttribute("position", new THREE.BufferAttribute(P, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bin, l.n, n * 3), 3, true));
      g.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(bin, l.u, n * 2), 2, true));
      g.setAttribute("bones", new THREE.BufferAttribute(new Uint8Array(bin, l.b, n * 4), 4));
      g.setAttribute("holds", new THREE.BufferAttribute(new Uint8Array(bin, l.w, n * 4), 4, true));
      g.setAttribute("paint", new THREE.BufferAttribute(new Uint8Array(bin, l.c, n * 4), 4, true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, l.i, l.corners), 1));
      const each = { who: 4, tone: 4, cloth: 4, more: 2 };
      for (const k in each) { each[k] = new THREE.InstancedBufferAttribute(new Float32Array(each[k] * MOST), each[k]); each[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, each[k]); }
      g.instanceCount = 0;
      const mesh = new THREE.Mesh(g, main);
      mesh.customDepthMaterial = dark; mesh.castShadow = level < 3; mesh.receiveShadow = true; mesh.frustumCulled = false;
      men.add(mesh);
      return { mesh, g, each };
    });
  }
}

/** Shows the men. Each has: kind, row, pose (Float32Array of 4 numbers for each bone), at (joint places), tone, cloth, seed, blood, wind. */
export function showMen(list, eye, front, reach = 1) {
  for (const levels of Object.values(kinds)) for (const l of levels) l.g.instanceCount = 0;
  for (const m of list) {
    const x = m.at[0] - eye.x, y = m.at[1] - eye.y, z = m.at[2] - eye.z, far = Math.hypot(x, y, z), ahead = x * front.x + y * front.y + z * front.z;
    m.far = far;
    m.seen = ahead > -4 && ahead > far * 0.35 - 6;
    if (!m.seen && far > 45) continue;
    let level = 0;
    while (far > LEVELS[level] * reach * (m.seen ? 1 : 0.25) && level < 3) level++;
    const l = kinds[m.kind][level], i = l.g.instanceCount++;
    l.each.who.setXYZW(i, m.row, m.wind || 0.3, m.seed, 0);
    l.each.tone.setXYZW(i, m.tone.r, m.tone.g, m.tone.b, m.kohl ?? 0.8);
    l.each.cloth.setXYZW(i, m.cloth.r, m.cloth.g, m.cloth.b, m.beard ?? 0);
    l.each.more.setXY(i, m.blood || 0, m.wears || 0);
    let o = m.row * WIDE * 4;
    for (let b = 0; b < BONES; b++) {
      rows[o++] = m.pose[b * 4 + 1]; rows[o++] = m.pose[b * 4 + 2]; rows[o++] = m.pose[b * 4 + 3]; rows[o++] = m.pose[b * 4];
      rows[o++] = m.at[b * 3]; rows[o++] = m.at[b * 3 + 1]; rows[o++] = m.at[b * 3 + 2]; rows[o++] = 0;
    }
  }
  for (const levels of Object.values(kinds)) for (const l of levels) { l.mesh.visible = l.g.instanceCount > 0; for (const k in l.each) l.each[k].needsUpdate = l.mesh.visible; }
  rowPicture.needsUpdate = true;
}

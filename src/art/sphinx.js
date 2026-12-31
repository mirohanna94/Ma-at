// The Sphinx.
import { BufferAttribute, BufferGeometry, Color, Group, MeshStandardMaterial, SRGBColorSpace } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GIZA_Z } from "./pyramids.js";
import { cutStone } from "./cut-stone.js";
import { addMesh, box, decodeBytes } from "./shapes.js";
import { world } from "./stage.js";
import { unevenBy } from "./worn.js";
import { SPHINX_MODEL } from "../assets/sphinx-model.js";
import { clamp } from "../lib/maths.js";
import { GIZA_SHIFT } from "../map/geography.js";

export function sphinxModel() {
  const shape = new BufferGeometry();
  const numbers = new Uint16Array(decodeBytes(SPHINX_MODEL.p).buffer);
  const numbers2 = new Float32Array(numbers.length);
  const colours = decodeBytes(SPHINX_MODEL.c);
  const numbers3 = new Float32Array(colours.length);
  const colour = new Color();
  for (let i = 0; i < numbers.length; i++) {
    numbers2[i] = numbers[i] * SPHINX_MODEL.s + SPHINX_MODEL.lo[i % 3];
  }
  for (let i = 0; i < colours.length; i += 3) {
    colour.setRGB(colours[i] / 255, colours[i + 1] / 255, colours[i + 2] / 255, SRGBColorSpace);
    numbers3.set([colour.r, colour.g, colour.b], i);
  }
  const numbers4 = new Float32Array(numbers2.length);
  const normals = new Int8Array(decodeBytes(SPHINX_MODEL.n).buffer);
  const flatPositions = numbers2.slice();
  const bodyScale = 1.36;
  const legScale = 1.5;
  const shoulder = 1.4 * bodyScale - 0.22;
  const headScale = 1.1;
  const scaleAt = (height) =>
    height < 0.7
      ? [0.7 + (height - 0.7) * 0.6, 0.6]
      : height > 1.6
        ? [1.6 + (height - 1.6) * 0.78, 0.78]
        : [height, 1];
  for (let i = 0; i < numbers2.length; i += 3) {
    const corner = i / 3;
    let scaleX = 1;
    let scaleY = 1;
    let scaleZ = 1;
    if (corner >= SPHINX_MODEL.h) {
      numbers2[i] *= legScale;
      numbers2[i + 1] = shoulder + (numbers2[i + 1] - 1.4) * legScale;
      numbers2[i + 2] = headScale + (numbers2[i + 2] - headScale) * legScale;
    } else {
      const scales = scaleAt(numbers2[i + 2]);
      let nearFront = clamp((numbers2[i + 2] + 2.3) / 2.7, 0, 1);
      nearFront = nearFront * nearFront * (3 - 2 * nearFront);
      const bodyWidth = 1.06 + (bodyScale - 1.06) * nearFront;
      numbers2[i] *= 1.06;
      numbers2[i + 1] *= bodyWidth;
      numbers2[i + 2] = scales[0];
      scaleX = 1.06;
      scaleY = bodyWidth;
      scaleZ = scales[1];
    }
    const normalX = normals[i] / scaleX;
    const normalY = normals[i + 1] / scaleY;
    const normalZ = normals[i + 2] / scaleZ;
    const distance = Math.hypot(normalX, normalY, normalZ) || 1;
    numbers4[i] = normalX / distance;
    numbers4[i + 1] = normalY / distance;
    numbers4[i + 2] = normalZ / distance;
  }
  shape.setAttribute("orig", new BufferAttribute(flatPositions, 3));
  shape.setAttribute("position", new BufferAttribute(numbers2, 3));
  shape.setAttribute("normal", new BufferAttribute(numbers4, 3));
  shape.setAttribute("color", new BufferAttribute(numbers3, 3));
  shape.setIndex(new BufferAttribute(new Uint16Array(decodeBytes(SPHINX_MODEL.i).buffer), 1));
  const look = new MeshStandardMaterial({
    color: "#fff",
    vertexColors: true,
    roughness: 1,
  });
  look.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vO;varying vec3 vN;attribute vec3 orig;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vO=orig;vN=normal;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vO;varying vec3 vN;float stoneHigh=0.;float ell(vec3 q,vec3 c,vec3 r){return (length((q-c)/r)-1.)*min(r.x,min(r.y,r.z));}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float wear(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
void lay(inout vec3 k,float d,vec3 h){float w=max(fwidth(d),1e-5);k=mix(k,h*h*(h*.3+.7),clamp(.5-d/w,0.,1.));}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
if(vO.y>1.412&&vO.z>.70){float X=abs(vO.x),y=vO.y,z=vO.z;vec3 q=vec3(X,y,z);float sh=vColor.r;vec3 k=vec3(0.);
lay(k,-1.,vec3(.90,.69,.27));float st=abs(fract((y-.02*X)/.072)-.5)*.072-.0195;lay(k,st,vec3(.17,.38,.66));
float f=min(min(ell(q,vec3(0.,1.665,1.26),vec3(.212,.262,.262))-.016,ell(q,vec3(.075,1.56,1.33),vec3(.125,.125,.15))-.016),ell(q,vec3(0.,1.475,1.42),vec3(.085,.06,.085))-.016);
f=min(f,1.44-z);f=max(max(f,1.20-z),y-1.85);f=min(f,ell(q,vec3(.228,1.665,1.25),vec3(.032,.082,.05))-.010);lay(k,f,vec3(.72,.33,.21));
if(z>1.34&&y<1.85){vec2 e=vec2(X-.092,y-1.720);float a=1.-smoothstep(0.,.052,abs(e.x));float lid=abs(e.y)-.021*sqrt(max(a,0.));
lay(k,max(abs(y-1.776+.10*abs(X-.09))-.0085,max(X-.165,.032-X)),vec3(.09,.12,.22));
lay(k,max(lid-.008,abs(e.x)-.056),vec3(.09,.08,.12));lay(k,max(abs(y-1.716)-.005,max(.13-X,X-.188)),vec3(.09,.08,.12));
lay(k,max(lid,abs(e.x)-.047),vec3(.98,.93,.83));lay(k,max(length(e)-.0165,lid),vec3(.08,.06,.09));
if(z>1.46)lay(k,ell(vec3(X,y,0.),vec3(0.,1.579,0.),vec3(.074,.022,1.)),vec3(.50,.17,.12));}
if(z>1.06)lay(k,abs(y-1.868)-.022,vec3(.95,.76,.34));if(z>1.38)lay(k,max(X-.024,1.85-y),vec3(.95,.76,.34));
diffuseColor.rgb=k*sh;}
else{ // The lion is one ridge of rock, in hard and soft layers that the wind has worn at different speeds. Its paws and flanks were
// mended with small blocks of limestone, by Thutmose IV and others after him. Nobody knows how the body was painted, only that
// there was red, blue and yellow on it. This is a guess: a king's collar, and a little red ochre that is left on the rock.
float X=abs(vO.x),y=vO.y,z=vO.z;vec3 q=vec3(X,y,z);vec3 st=vColor.rgb;float sh=clamp(dot(st,vec3(.45,.4,.15))/.52,.5,1.2);
float dots=max(length(dFdx(vO)),length(dFdy(vO)));
float big=wear(vO*1.7),mid=wear(vO*5.),small=wear(vO*17.);
float bed=y+big*.10+mid*.018;float layer=wear(vec3(bed*15.,3.7,1.3))*.65+wear(vec3(bed*37.,8.1,5.2))*.35;
float soft=smoothstep(.56,.40,layer);
vec3 k=mix(vec3(.80,.60,.33),vec3(.56,.37,.18),soft*.75);k*=.92+.13*mid+.07*small;
k=mix(k,vec3(.60,.27,.12),smoothstep(.60,.66,mid*.6+big*.4)*.45);
stoneHigh=(-soft*.022+mid*.012+small*.004)*(1.-smoothstep(.012,.04,dots));
float upTo=.52+.16*(wear(vec3(z*2.3,vO.x*2.,4.))-.5)+smoothstep(1.35,1.75,z)*.6-smoothstep(-2.6,-3.2,z)*.1;
vec3 looks=abs(normalize(vN));float along=looks.z>max(looks.x,looks.y)?vO.x:z;float up=y;
float row=floor(up/.082);float len=.13+.03*mod(row*3.,4.);float at=along/len+fract(row*.37);
float inUp=fract(up/.082),inAt=fract(at);float each=hs(vec3(floor(at),row,looks.x>looks.z?1.:2.)),other=hs(vec3(row,floor(at),9.));
float mended=step(y+(each-.5)*.05,upTo);
vec3 lime=mix(vec3(.86,.70,.45),vec3(.72,.52,.29),smoothstep(.55,.95,other)*.7)*(.86+.2*each)*(.96+.08*small);
vec2 e=min(vec2(inAt,inUp),1.-vec2(inAt,inUp))*vec2(len,.082);vec2 j=1.-smoothstep(vec2(.0025),vec2(.0025+dots*1.1),e);
j*=1.-smoothstep(vec2(.012,.015),vec2(.032,.04),vec2(dots));float plainStone=max(smoothstep(.45,.7,looks.y),smoothstep(2.86,2.98,z));float gap=max(j.x*.75,j.y)*(1.-plainStone);each=mix(each,.6,plainStone);other=mix(other,.4,plainStone);
lime*=1.+(smoothstep(.65,.95,inUp)-smoothstep(.3,.0,inUp))*.05*(1.-plainStone);lime*=1.+(mid-.5)*.16;lime*=mix(vec3(1.),vec3(.6,.47,.34),gap);
k=mix(k,lime,mended);stoneHigh=mix(stoneHigh,each*.004-gap*.004,mended);
k=mix(k,vec3(.74,.50,.24),smoothstep(.20,.0,y+(big-.5)*.12)*.7);
float whole=smoothstep(.70,.68,mid*.55+small*.45);
if(z>.95&&y>.42){float r=length(vec2(X*.92,(y-1.44)*1.0));float b=r-.24;
if(b<.52){vec3 c=vec3(.72,.33,.21);if(b>0.){float i=floor(b/.104),f=fract(b/.104);c=i<1.?vec3(.13,.36,.68):i<2.?vec3(.93,.70,.25):i<3.?vec3(.72,.23,.13):i<4.?vec3(.12,.50,.44):vec3(.13,.36,.68);
if(i>=4.){float a=atan(X*.92,1.44-y);c=mix(c,vec3(.95,.74,.30),clamp(.5-(abs(fract(a*6.5)-.5)/6.5*r-.014*r*2.)/max(dots,1e-4),0.,1.));}
c=mix(vec3(.96,.84,.56),c,smoothstep(0.,.07,f)*smoothstep(1.,.93,f));}
k=mix(k,c*c*(c*.3+.7)*(.92+.16*mid),whole);stoneHigh*=1.-whole*.8;}}
// The toes are cut in, and so is the outline of the haunch.
if(z>2.92&&y<.5)k*=1.-vec3(.42,.52,.62)*smoothstep(.02,.008,abs(fract((X-.51+.065)/.13)-.5)*.13)*step(.30,z-2.98+y);
// The stone of red granite between its paws, on which Thutmose IV tells how the Sphinx came to him in a dream.
if(X<.125&&z>1.5&&z<1.76&&y<.67){float g=hs(floor(vO*160.));k=vec3(.44,.17,.11)*(.82+.3*mid)*(.9+.2*g);
float line=0.;if(X<.105&&y>.05&&y<.63){if(y>.47){float wing=abs(y-.60+X*.12)-.012;line=max(step(wing,0.)*step(X,.095),step(length(vec2(X,y-.595)),.02));
line=max(line,step(abs(y-.505),.009)*step(abs(X-.062),.034));line=max(line,step(abs(y-.522),.026)*step(abs(X-.022),.007));line=max(line,step(abs(y-.482),.004));}
else{float w=fract(y/.036);vec2 sign_=vec2(floor(vO.x/.017),floor(y/.036));float h=hs(vec3(sign_,2.));vec2 s=vec2(fract(vO.x/.017),w);
line=step(w,.09);line=max(line,step(.22,s.y)*step(s.y,.42+.5*h)*step(.18,s.x)*step(s.x,.45+.45*fract(h*7.3))*step(.18,h));}}
k*=1.-.5*line*(1.-smoothstep(.006,.02,dots));}
diffuseColor.rgb=k*sh;}
// Three thousand summers have paled it.
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.46,.29)*(.75+.5*wear(vO*3.1)),vO.y>1.412?.17:.08);`,
      )
      .replace("#include <normal_fragment_begin>", () => unevenBy("stoneHigh"));
  };
  const mesh = addMesh(shape, look, 0, 0.27, 0, 0, new Group());
  mesh.scale.setScalar(0.95);
  return mesh;
}

export function buildSphinx() {
  const mesh = sphinxModel();
  mesh.position.set(-4.7 + GIZA_SHIFT, 0.27, GIZA_Z - 7);
  mesh.rotation.y = 0.72;
  world.add(mesh);
  // It lies on two steps of cut stone, and their rows of blocks begin at the foot.
  const steps = mergeGeometries([box(2.6, 0.3, 5, "#ecdcb8"), box(2.95, 0.2, 5.35, "#e0cb9f")]);
  addMesh(steps, cutStone, -4.37 + GIZA_SHIFT, -0.02, GIZA_Z - 6.62, 0.72);
}

// The Sphinx.
import { BufferAttribute, BufferGeometry, Color, MeshStandardMaterial, SRGBColorSpace } from "three";
import { GIZA_Z } from "./pyramids.js";
import { addMesh, box, decodeBytes, paintedMaterial } from "./shapes.js";
import { SPHINX_MODEL } from "../assets/sphinx-model.js";
import { clamp } from "../lib/maths.js";
import { GIZA_SHIFT } from "../map/geography.js";

export function buildSphinx() {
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
varying vec3 vO;attribute vec3 orig;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vO=orig;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vO;float ell(vec3 q,vec3 c,vec3 r){return (length((q-c)/r)-1.)*min(r.x,min(r.y,r.z));}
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
else{ // nobody knows how the body was painted, only that there was blue and yellow on it. This is a guess: an ochre lion with a king's collar
float X=abs(vO.x),y=vO.y,z=vO.z;vec3 q=vec3(X,y,z);vec3 st=vColor.rgb;float sh=clamp(dot(st,vec3(.45,.4,.15))/.52,.45,1.25);float n=wear(vO*2.6)*.6+wear(vO*7.)*.4;
vec3 k=vec3(0.);lay(k,-1.,vec3(.82,.65,.40));
k=mix(k,pow(vec3(.95,.80,.52),vec3(2.)),smoothstep(.42,.05,y)*.75);k=mix(k,pow(vec3(.74,.43,.20),vec3(2.)),smoothstep(.92,1.12,y)*smoothstep(1.0,.3,z)*.6);
if(z>.95&&y>.42){float r=length(vec2(X*.92,(y-1.44)*1.0));float b=r-.24;
if(b<.52){if(b>0.){float i=floor(b/.104),f=fract(b/.104);vec3 c=i<1.?vec3(.17,.38,.66):i<2.?vec3(.91,.69,.27):i<3.?vec3(.70,.25,.15):i<4.?vec3(.18,.50,.44):vec3(.17,.38,.66);lay(k,r-.24-.52,vec3(.95,.82,.55));k=mix(k,c*c*(c*.3+.7),smoothstep(0.,.08,f)*smoothstep(1.,.92,f));
if(i>=4.){float a=atan(X*.92,1.44-y);lay(k,abs(fract(a*6.5)-.5)/6.5*r-.014*r*2.,vec3(.93,.72,.30));}}else lay(k,-1.,vec3(.72,.33,.21));}}
if(z>2.92&&y<.5){lay(k,max(.30-y*.0-(z-2.98),abs(fract((X-.51+.065)/.13)-.5)*.13-.026),vec3(.55,.22,.13));}
if(X<.12&&z>1.55&&z<1.72&&y<.66)lay(k,-1.,vec3(.72,.36,.27));
lay(k,abs(ell(q,vec3(.60,.50,-2.55),vec3(.47,.72,1.02))-.055)-.012+step(y,.2)+step(X,.55),vec3(.62,.32,.14));
diffuseColor.rgb=mix(st,k*sh,clamp(.95-smoothstep(.55,.86,n)*.75,0.,1.));}
// Three thousand summers have paled it.
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.46,.29)*(.75+.5*wear(vO*3.1)),.3);`,
      );
  };
  const mesh = addMesh(shape, look, -4.7 + GIZA_SHIFT, 0.27, GIZA_Z - 7, 0.72);
  addMesh(box(2.6, 0.46, 5, "#e2c48e"), paintedMaterial, -4.37 + GIZA_SHIFT, -0.18, GIZA_Z - 6.62, 0.72);
  addMesh(box(2.95, 0.34, 5.35, "#cfa96f"), paintedMaterial, -4.37 + GIZA_SHIFT, -0.18, GIZA_Z - 6.62, 0.72);
  mesh.scale.setScalar(0.95);
}

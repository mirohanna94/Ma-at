// Dust, sparks, smoke, flames and drops of blood. Each is a soft round picture that the graphics card moves by itself.
import * as THREE from "./three.js";
import { shared } from "./lib.js";
import { air } from "./land.js";

const MOST = 1500, KIND = { dust: 0, spark: 1, smoke: 2, fire: 3, blood: 4 };
const A = new Float32Array(MOST * 4), B = new Float32Array(MOST * 4), C = new Float32Array(MOST * 4);
let mesh, at, bt, ct, next = 0, changed = false;
export function makeEffects() {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = MOST;
  for (let k = 0; k < MOST; k++) A[k * 4 + 3] = -99;
  at = new THREE.InstancedBufferAttribute(A, 4); bt = new THREE.InstancedBufferAttribute(B, 4); ct = new THREE.InstancedBufferAttribute(C, 4); for (const [n, a] of [["a", at], ["b", bt], ["c", ct]]) { a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); }
  const look = new THREE.ShaderMaterial({ uniforms: { uTime: shared.uTime, uSun: shared.uSun, uGlow: shared.uGlow, uLight: { value: air.light }, uSky: { value: air.horizon }, uNight: shared.uNight, tN: { value: null } }, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 a,b,c; uniform float uTime; varying vec2 vAt; varying vec4 vHow; varying float vToSun; uniform vec3 uSun;
      void main(){ float age=uTime-a.w, life=age/max(b.w,.01); if(age<0.||life>1.){ gl_Position=vec4(2.,2.,2.,1.); return; } float kind=c.x; vec3 p=a.xyz;
        if(kind<.5){ float s=1.-exp(-age*1.6); p+=b.xyz*s*.8+vec3(.28,0.,-.08)*age; } else if(kind<1.5) p+=b.xyz*age-vec3(0.,4.9*age*age,0.); else if(kind<2.5){ p+=b.xyz*age+vec3(.5,0.,-.15)*age*age*.12; } else if(kind<3.5) p+=b.xyz*age; else p+=b.xyz*age-vec3(0.,4.9*age*age,0.);
        float size=c.y; if(kind<.5) size*=mix(.45,2.3,sqrt(life)); else if(kind>1.5&&kind<2.5) size*=mix(.6,4.6,life); else if(kind>2.5&&kind<3.5) size*=mix(1.,.3,life);
        vec4 v=viewMatrix*vec4(p,1.); vec2 q=position.xy; float t=c.z*6.28+age*.25*(c.z-.5); if(kind<.5||(kind>1.5&&kind<3.5)) q=mat2(cos(t),sin(t),-sin(t),cos(t))*q; else { vec3 w=(viewMatrix*vec4(b.xyz-vec3(0.,9.8*age,0.),0.)).xyz; vec2 d=normalize(w.xy+vec2(1e-4)); q=d*position.y*(kind<1.5?5.:2.2)+vec2(-d.y,d.x)*position.x; }
        v.xy+=q*size; vAt=position.xy; vHow=vec4(kind,life,c.w,c.z); vToSun=pow(max(dot(normalize(p-cameraPosition),uSun),0.),6.); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 vAt; varying vec4 vHow; varying float vToSun; uniform vec3 uLight,uSky,uGlow; uniform float uNight;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float d=length(vAt); if(d>1.) discard; float k=vHow.x,l=vHow.y; vec3 c; float al;
        if(k<.5||(k>1.5&&k<2.5)){ float q=n(vAt*2.2+vHow.w*40.)*.6+n(vAt*5.+vHow.w*90.)*.4; float s=smoothstep(1.,.15,d+(.5-q)*.9); al=s*vHow.z*smoothstep(0.,k<.5?.06:.12,l)*pow(1.-l,1.3); vec3 base=k<.5?vec3(.74,.60,.43):vec3(.075,.068,.062); c=base*(uLight*.95+uSky*.42+uGlow*vToSun*1.7)*(1.-.6*uNight); }
        else if(k<1.5){ al=(1.-d)*(1.-l); gl_FragColor=vec4(mix(vec3(5.,3.2,1.2),vec3(3.,.8,.1),l)*al,0.); return; }
        else if(k<3.5){ float q=n(vAt*2.5+vec2(vHow.w*30.,-l*4.)); al=smoothstep(1.,.1,d+(.5-q))*(1.-l)*smoothstep(0.,.08,l)*vHow.z; gl_FragColor=vec4(mix(vec3(2.6,1.1,.22),vec3(1.2,.12,.01),l)*al,al*.25); 
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          return; }
        else { al=smoothstep(1.,.5,d)*vHow.z; c=vec3(.16,.010,.006)*(uLight+uSky*.5); }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb*=al; gl_FragColor.a=al; }`,
  });
  mesh = new THREE.Mesh(g, look); mesh.frustumCulled = false; mesh.renderOrder = 7; return mesh;
}
export function puff(kind, x, y, z, vx, vy, vz, size, lasts, strong = 1) {
  const k = next * 4; next = (next + 1) % MOST; A[k] = x; A[k + 1] = y; A[k + 2] = z; A[k + 3] = shared.uTime.value; B[k] = vx; B[k + 1] = vy; B[k + 2] = vz; B[k + 3] = lasts; C[k] = KIND[kind]; C[k + 1] = size; C[k + 2] = Math.random(); C[k + 3] = strong; changed = true;
}
export function sendEffects() { if (!changed) return; changed = false; at.needsUpdate = bt.needsUpdate = ct.needsUpdate = true; }
export function clearEffects() { for (let k = 0; k < MOST; k++) A[k * 4 + 3] = -99; changed = true; }

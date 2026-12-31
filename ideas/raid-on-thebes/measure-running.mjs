// Measures how well the men run: node measure-running.mjs <folder with the page> [pictures a second]
// It prints how often a move starts again, how much of the time a moving man is not running, and how fast the standing foot slides.
import fs from "fs"; import { pathToFileURL } from "url";
const root = process.argv[2]; const url = (f) => pathToFileURL(root + "/" + f).href;
globalThis.fetch = async (u) => { const b = fs.readFileSync(root + "/" + String(u).split("/").pop()); return { ok: true, json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, set src(v) {} }), createElement: () => ({ getContext: () => null, style: {} }) }; globalThis.self = globalThis;
const { loadMoves } = await import(url("moves.js")); const men = await import(url("men.js"));
const info = JSON.parse(fs.readFileSync(root + "/men.json")); men.loadMen(root + "/"); await new Promise((k) => setTimeout(k, 50));
await loadMoves(root + "/"); const { raid } = await import(url("war.js")); const { THEBES } = await import(url("field.js"));
const { BONE } = men; let plan=null; try { plan = JSON.parse(fs.readFileSync(root+"/thebes-ground.json")); } catch {}
const w = raid({guard:"many",smiths:true,wall:false,general:"careful"},5,{height:()=>0,happen(){},ask(q,a){a(q.options[0].key)},end(){}},THEBES,plan);
const HZ=+process.argv[3]||60; const st=new Map(); let runSecs=0,switches=0,slide=0,stance=0,moveSecs=0,notrun=0, knee=[], lift=[]; const clips={};
for (let t=0;t<+(process.argv[4]||22);t+=1/HZ){ w.b.step(1/HZ); for(const m of w.b.men){ if(m.fall||m.gone||m.fight||m.act||m.rising) {st.delete(m);continue;} const p=st.get(m); const real=p?Math.hypot(m.x-p.x,m.z-p.z)*HZ:0; if(real>2.2){ moveSecs+=1/HZ; clips[m.clip]=(clips[m.clip]||0)+1/HZ; if(p.clip!==m.clip) switches++; if(!m.clip.startsWith("run")) notrun+=1/HZ;
 const L=BONE.footL*3,R=BONE.footR*3; const lo=m.at[L+1]<m.at[R+1]?L:R; if(m.at[lo+1]<m.y+0.13&&p.lo===lo){ stance+=1/HZ; slide+=Math.hypot(m.at[lo]-p.f[lo===L?0:2],m.at[lo+2]-p.f[lo===L?1:3]); } lift.push(Math.max(m.at[L+1],m.at[R+1])-m.y); }
 const L=BONE.footL*3,R=BONE.footR*3; st.set(m,{x:m.x,z:m.z,clip:m.clip,lo:m.at[L+1]<m.at[R+1]?L:R,f:[m.at[L],m.at[L+2],m.at[R],m.at[R+2]]}); } }
lift.sort((a,b)=>a-b); console.log(root,HZ+"Hz","moving",moveSecs.toFixed(0),"man-s; move changes per man-second",(switches/moveSecs).toFixed(2),"not in a run",(100*notrun/moveSecs).toFixed(0)+"%","standing foot slides",(slide/stance).toFixed(2)+" m/s, on the ground",(100*stance/moveSecs).toFixed(0)+"%","high foot median",lift[lift.length>>1].toFixed(2), JSON.stringify(Object.fromEntries(Object.entries(clips).map(([k,v])=>[k,+v.toFixed(0)]))));

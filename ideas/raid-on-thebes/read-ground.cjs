// Reads where a man can't walk from the city itself: whatever stands between knee and chest height, one letter a square metre.
// node read-ground.cjs <page folder> <out.json>     The battle finds its ways round walls, stalls and palms with it (page/ways.js).
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright"); const [, , root, out] = process.argv;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".bin": "application/octet-stream" };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "text/plain" }), r.end(d)))); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }); p.on("pageerror", (e) => console.log(e.message)); await p.route(/fonts\.g/, (r) => r.abort());
  await p.goto(`http://localhost:${s.address().port}/?still&seed=1`); await p.waitForFunction("window.ready", null, { timeout: 120000 });
  const rows = await p.evaluate(async () => {
    const THREE = await import("./three.js"), { men } = await import("./men.js"), { arms } = await import("./arms.js"), X0 = -240, Z0 = -110, W = 300, D = 225, LOW = 0.55, HIGH = 1.6, g = new Uint8Array(W * D), v = [0, 1, 2].map(() => new THREE.Vector3()), M = new THREE.Matrix4(), I = new THREE.Matrix4(), c = new THREE.Vector3();
    const skip = (o) => { for (; o; o = o.parent) if (o === men || o === arms || o.name === "ground" || !o.visible) return true; return false; };
    const scene = window.battle.scene; scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (!o.isMesh || skip(o) || o.material?.isShaderMaterial || o.geometry.isInstancedBufferGeometry || !o.geometry.attributes.position) return; const geo = o.geometry, P = geo.attributes.position, ix = geo.index; geo.computeBoundingSphere();
      for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
        M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); } c.copy(geo.boundingSphere.center).applyMatrix4(M); const r = geo.boundingSphere.radius * M.getMaxScaleOnAxis(); if (c.x + r < X0 || c.x - r > X0 + W || c.z + r < Z0 || c.z - r > Z0 + D || c.y - r > HIGH) continue;
        for (let t = 0, n = (ix ? ix.count : P.count) / 3; t < n; t++) {
          for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(P, ix ? ix.getX(t * 3 + q) : t * 3 + q).applyMatrix4(M); const [a, e, f] = v; if (Math.max(a.y, e.y, f.y) < LOW || Math.min(a.y, e.y, f.y) > HIGH) continue; const S = Math.min(500, Math.ceil(Math.max(a.distanceTo(e), a.distanceTo(f), e.distanceTo(f)) / 0.4) + 1);
          for (let i = 0; i <= S; i++) for (let j = 0; j <= S - i; j++) { const u = i / S, w = j / S, at = (n) => a[n] + (e[n] - a[n]) * u + (f[n] - a[n]) * w, y = at("y"); if (y < LOW || y > HIGH) continue; const x = Math.floor(at("x") - X0), z = Math.floor(at("z") - Z0); if (x >= 0 && x < W && z >= 0 && z < D) g[z * W + x] = 1; }
        }
      }
    });
    return { x: X0, z: Z0, wide: W, deep: D, rows: Array.from({ length: D }, (_, z) => Array.from(g.subarray(z * W, z * W + W)).join("")) };
  });
  // each row as the lengths of its free and taken stretches, one after the other
  rows.rows = rows.rows.map((r) => { const l = []; let is = "0", n = 0; for (const c of r) { if (c !== is) { l.push(n); n = 0; is = c; } n++; } l.push(n); return l.length === 1 ? 0 : l; });
  fs.writeFileSync(out, JSON.stringify(rows)); console.log(out, fs.statSync(out).size, "bytes"); await b.close(); s.close();
})();

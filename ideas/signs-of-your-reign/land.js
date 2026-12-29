// Draws one stretch of the Nile and keeps it matched to the rules' state.
// Look, light, palms, wheat, rocks, tent and boat all come from Ma'at: Generations.
function Land(canvas, models, R) {
  const TAU = Math.PI * 2,
    V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n)),
    mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- the shape of the land ---------- */
  const BANK = 2.3,
    EDGE = 6; // river half-width, and where the black land ends
  const river = (x) => Math.sin(x * 0.2 + 0.4) + 0.5 * Math.sin(x * 0.09 + 1.2);
  const PLACES = {
    field0: { x: -10, s: -1 },
    field1: { x: -3.6, s: -1 },
    field2: { x: 2.8, s: -1 },
    field3: { x: -2.2, s: 1 },
    field4: { x: 4.2, s: 1 },
    field5: { x: 10.6, s: 1 },
  };
  const HILL = { x: -9.6, z: 8.3 };
  for (const k in PLACES) {
    const p = PLACES[k];
    p.z = river(p.x) + p.s * 4.4;
    p.homeZ = river(p.x) + p.s * 7.1;
  }
  PLACES.mine = { x: HILL.x, z: HILL.z + 2 };
  PLACES.stores = { x: 11, z: river(11) - 8.3 };
  PLACES.camp = { x: 2.2, z: river(2.2) - 12.2 };
  PLACES.river = { x: 0, z: river(0) };

  const ground = (x, z) => {
    const d = Math.abs(z - river(x));
    if (d < BANK) return -0.5;
    if (d < BANK + 0.5) return mix(-0.5, 0.04, (d - BANK) * 2);
    if (d < EDGE) return 0.04 + (0.2 * (d - BANK - 0.5)) / (EDGE - BANK - 0.5);
    let y = 0.24 + 0.24 * smooth(d - EDGE);
    const far = smooth((d - 9) / 3);
    y += far * 0.07 * (Math.sin(x * 0.9 + z * 0.6) + Math.sin(x * 0.35 - z * 0.8));
    if (z < river(x))
      y +=
        smooth((d - 12) / 6) *
        (2.2 + 1.7 * Math.sin(x * 0.42) * Math.sin(x * 0.17 + 2) + 0.5 * Math.sin(x * 1.1 + z * 0.5));
    return y;
  };

  /* ---------- scene, light, helpers: same recipe as the game ---------- */
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(),
    sky = new THREE.Color("#f1d9ab");
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 60, 140);
  const cam = new THREE.PerspectiveCamera(28, 1, 2, 400);
  scene.add(new THREE.HemisphereLight("#fff8ea", "#d8b688", 1.75));
  const sun = new THREE.DirectionalLight("#fff0d2", 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -5e-4;
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 17, bottom: -17, near: 1, far: 80 });
  sun.position.set(-16, 24, 11);
  scene.add(sun, sun.target);

  const mat = (color, more = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true, ...more });
  const paint = mat("#ffffff", { vertexColors: true });
  const col = (geo, color) => {
    // one flat colour baked into the shape
    const g = geo.index ? geo.toNonIndexed() : geo,
      c = new THREE.Color(color),
      n = g.attributes.position.count,
      a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    g.deleteAttribute("uv");
    return g;
  };
  const dummy = new THREE.Object3D();
  const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    return g.applyMatrix4(dummy.matrix);
  };
  const box = (w, h, d, c, x = 0, y = 0, z = 0, ry = 0) =>
    at(col(new THREE.BoxGeometry(w, h, d), c), x, y + h / 2, z, 0, ry);
  const cyl = (r0, r1, h, c, x = 0, y = 0, z = 0, n = 8) =>
    at(col(new THREE.CylinderGeometry(r1, r0, h, n), c), x, y + h / 2, z);
  const cone = (r, h, c, x = 0, y = 0, z = 0, n = 7) =>
    at(col(new THREE.ConeGeometry(r, h, n), c), x, y + h / 2, z);
  const ball = (r, c, x = 0, y = 0, z = 0, sy = 1) => {
    const g = col(new THREE.IcosahedronGeometry(r, 1), c);
    g.scale(1, sy, 1);
    return at(g, x, y, z);
  };
  const mound = (r, c, x, z, h = 0.3) => {
    const g = col(new THREE.SphereGeometry(r, 9, 4, 0, TAU, 0, Math.PI / 2), c);
    g.scale(1.3, h, 0.9);
    return at(g, x, -0.03, z);
  };
  function merge(list) {
    const n = list.reduce((s, g) => s + g.attributes.position.count, 0),
      p = new Float32Array(n * 3),
      c = new Float32Array(n * 3);
    let o = 0;
    for (const g of list) {
      p.set(g.attributes.position.array, o);
      c.set(g.attributes.color.array, o);
      o += g.attributes.position.array.length;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }
  const add = (geo, m, x = 0, y = 0, z = 0, parent = scene) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const many = (geo, m, n, shadow = true) => {
    const o = new THREE.InstancedMesh(geo, m, n);
    o.castShadow = shadow;
    o.receiveShadow = true;
    o.frustumCulled = false;
    scene.add(o);
    return o;
  };
  const place = (o, i, x, y, z, s, ry = 0, sy = s) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(s, sy, s);
    dummy.updateMatrix();
    o.setMatrixAt(i, dummy.matrix);
  };

  const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)),
    G = {};
  for (const k in models) {
    const g = new THREE.BufferGeometry(),
      src = bytes(models[k].c),
      c = new Float32Array(src.length),
      q = new THREE.Color();
    for (let i = 0; i < src.length; i += 3) {
      q.setRGB(src[i] / 255, src[i + 1] / 255, src[i + 2] / 255, THREE.SRGBColorSpace);
      if (k.startsWith("palm") && q.g > q.r) q.setRGB(q.r * 0.75 + 0.03, q.g * 0.72, q.b * 0.35);
      if (k === "tent") {
        const e = 0.35 + (q.r + q.g + q.b) * 0.22;
        q.setRGB(0.86 * e, 0.76 * e, 0.58 * e);
      }
      if (k.startsWith("rock")) q.setRGB(0.55 * (0.7 + q.r), 0.36 * (0.7 + q.g), 0.2 * (0.7 + q.b));
      c.set([q.r, q.g, q.b], i);
    }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(bytes(models[k].p).buffer), 3));
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    G[k] = g;
  }
  const model = (k, s, x = 0, y = 0, z = 0, ry = 0) => {
    const g = G[k].clone();
    g.deleteAttribute("normal");
    g.scale(s, s, s);
    return at(g, x, y, z, 0, ry);
  };

  // A piece of the land that grows in and sinks away.
  const pieces = [];
  const piece = (o, delay = 0) => {
    o.visible = false;
    o.userData = { v: 0, want: 0, delay, wait: 0 };
    pieces.push(o);
    return o;
  };
  const show = (o, on) => {
    const u = o.userData,
      w = on ? 1 : 0;
    if (u.want !== w) {
      u.want = w;
      u.wait = on ? u.delay : 0;
    }
  };
  const pop = (v) => {
    const t = v - 1;
    return v >= 1 ? 1 : 1 + 2.2 * t * t * t + 1.2 * t * t;
  };

  /* ---------- desert, black land and river ---------- */
  {
    const g0 = new THREE.PlaneGeometry(130, 82, 176, 124);
    g0.rotateX(-Math.PI / 2);
    g0.translate(0, 0, -11);
    const p0 = g0.attributes.position;
    for (let i = 0; i < p0.count; i++) p0.setY(i, ground(p0.getX(i), p0.getZ(i)));
    const g = g0.toNonIndexed(),
      p = g.attributes.position,
      c = new Float32Array(p.count * 3),
      q = new THREE.Color();
    const sand = new THREE.Color("#ecca92"),
      dark = new THREE.Color("#e2b878"),
      cliff = new THREE.Color("#d9a272"),
      mud = new THREE.Color("#a98a5c"),
      plain = new THREE.Color("#c2a46a"),
      reed = new THREE.Color("#7f8f48");
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3,
        z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3,
        y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3,
        d = Math.abs(z - river(x));
      q.copy(sand).lerp(dark, clamp(Math.sin(x * 2.1 + z * 3.7) * 0.2 + 0.15, 0, 0.3));
      if (y > 1.1) q.lerp(cliff, clamp((y - 1.1) * 0.6, 0, 1));
      if (d < EDGE + 0.3) q.lerp(plain, 0.75);
      if (d < BANK + 0.8) q.lerp(reed, 0.7);
      if (d < BANK + 0.2) q.copy(mud);
      for (let k = 0; k < 3; k++) c.set([q.r, q.g, q.b], (i + k) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    add(g, paint).castShadow = false;
  }
  const clock = { value: 0 };
  const waterMat = new THREE.MeshStandardMaterial({
    color: "#3f9fae",
    roughness: 0.45,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  waterMat.onBeforeCompile = (s) => {
    s.uniforms.t = clock;
    s.vertexShader =
      "varying vec3 vW;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=position;");
    s.fragmentShader =
      "uniform float t;varying vec3 vW;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nfloat a=sin(vW.x*2.2+vW.z*3.+t*1.3)*sin(vW.x*.9-vW.z*4.2+t*.8);diffuseColor.rgb+=smoothstep(.95,.99,a)*vec3(.22,.24,.22)+a*.006;",
      );
  };
  const water = add(new THREE.PlaneGeometry(130, 17, 1, 1).rotateX(-Math.PI / 2), waterMat, 0, -0.1, 0);
  water.castShadow = false;
  const WATER = { low: 0.09, fair: 0.2, good: 0.26, over: 0.36 };

  /* ---------- palms, reeds and rocks that were always there ---------- */
  {
    const clear = (x, z, pad) =>
      Object.entries(PLACES).some(([k, p]) => {
        if (k.startsWith("field"))
          return Math.abs(x - p.x) < 3.1 && Math.abs(z - p.z) < 5 && (z - river(x)) * p.s > 0;
        return Math.hypot(x - p.x, z - p.z) < pad + (k === "mine" || k === "stores" ? 5.4 : 3);
      });
    const palms = [[], [], []],
      reeds = [],
      rocks = [[], [], []];
    for (let x = -34; x < 34; x += 0.8)
      for (const s of [-1, 1]) {
        if (rnd() < 0.55) {
          const z = river(x) + s * (EDGE + 0.4 + rnd() * 1.2);
          if (!clear(x, z, 0)) palms[Math.floor(rnd() * 3)].push([x, z, 0.75 + rnd() * 0.5]);
        }
        if (rnd() < 0.6) reeds.push([x + rnd(), river(x) + s * (BANK + 0.35), 0.5 + rnd() * 0.4]);
      }
    for (let i = 0; i < 90; i++) {
      const x = rnd() * 64 - 32,
        z = river(x) + (rnd() < 0.6 ? -1 : 1) * (8.6 + rnd() * 10);
      if (!clear(x, z, 0.4)) rocks[i % 3].push([x, z, 0.4 + rnd() * 0.9]);
    }
    const scatter = (k, list, sh = true) => {
      const o = many(G[k], paint, Math.max(1, list.length), sh);
      list.forEach(([x, z, s], i) => place(o, i, x, ground(x, z) - 0.03, z, s, rnd() * TAU));
    };
    ["palmA", "palmB", "palmC"].forEach((k, i) => scatter(k, palms[i]));
    scatter("grass", reeds, false);
    ["rockA", "rockB", "rockC"].forEach((k, i) => scatter(k, rocks[i]));
  }

  /* ---------- small things ---------- */
  const MUD = "#d9ae72",
    MUD2 = "#c98f55",
    ROOF = "#e0b77e",
    WOOD = "#7a4a26",
    DOOR = "#4a2d1a",
    LIME = "#f4ecd8",
    BLUE = "#2b5da6",
    RED = "#a8361e",
    GOLD = "#eeb63f";
  const house = (w, h, d, c, x, z) => {
    const g = [
      box(w, h, d, c, x, 0, z),
      box(w + 0.08, 0.09, d + 0.08, ROOF, x, h, z),
      box(w - 0.12, 0.05, d - 0.12, "#b98650", x, h + 0.05, z),
      box(0.24, 0.42, 0.03, DOOR, x - w * 0.18, 0, z + d / 2 + 0.005),
      box(0.3, 0.05, 0.06, WOOD, x - w * 0.18, 0.42, z + d / 2 + 0.01),
      box(0.13, 0.11, 0.03, DOOR, x + w * 0.25, h * 0.6, z + d / 2 + 0.005),
    ];
    for (let i = 0; i < 4; i++)
      g.push(box(0.13, (0.13 * (i + 1) * h) / 0.6, 0.24, MUD2, x + w / 2 + 0.44 - i * 0.12, 0, z)); // stairs to the roof
    return g;
  };
  const awning = (x, y, z) => [
    box(0.62, 0.03, 0.5, "#e9d9b0", x, y + 0.36, z),
    box(0.62, 0.035, 0.12, RED, x, y + 0.362, z),
    ...[-0.27, 0.27].flatMap((a) =>
      [-0.2, 0.2].map((b) => cyl(0.018, 0.018, 0.37, WOOD, x + a, y, z + b, 5)),
    ),
  ];
  const cow = (x, z, r, c = "#8a5230") => {
    const g = merge([
      box(0.5, 0.24, 0.22, c, 0, 0.2, 0),
      box(0.17, 0.17, 0.15, c, 0.32, 0.32, 0),
      box(0.02, 0.15, 0.02, LIME, 0.32, 0.48, 0.07),
      box(0.02, 0.15, 0.02, LIME, 0.32, 0.48, -0.07),
      ...[-0.19, 0.19].flatMap((a) => [-0.07, 0.07].map((b) => box(0.06, 0.2, 0.06, c, a, 0, b))),
      box(0.16, 0.245, 0.225, LIME, -0.08, 0.2, 0),
    ]);
    return at(g, x, 0, z, 0, r);
  };
  const goat = (x, z, r) =>
    at(
      merge([
        box(0.26, 0.14, 0.12, "#f1e6d0", 0, 0.12, 0),
        box(0.1, 0.1, 0.09, "#3a2a1e", 0.17, 0.2, 0),
        ...[-0.09, 0.09].flatMap((a) => [-0.04, 0.04].map((b) => box(0.03, 0.12, 0.03, "#3a2a1e", a, 0, b))),
      ]),
      x,
      0,
      z,
      0,
      r,
    );
  const jar = (x, z, s = 1) => cyl(0.05 * s, 0.09 * s, 0.22 * s, "#b5634c", x, 0, z, 7);
  const donkeyGeo = merge([
    box(0.46, 0.2, 0.18, "#8d8378", 0, 0.24, 0),
    box(0.12, 0.26, 0.11, "#8d8378", 0.25, 0.34, 0),
    box(0.22, 0.11, 0.1, "#a39a8e", 0.36, 0.52, 0),
    box(0.03, 0.15, 0.03, "#5d554c", 0.27, 0.6, 0.04),
    box(0.03, 0.15, 0.03, "#5d554c", 0.27, 0.6, -0.04),
    ...[-0.17, 0.17].flatMap((a) => [-0.06, 0.06].map((b) => box(0.05, 0.25, 0.05, "#5d554c", a, 0, b))),
    box(0.24, 0.2, 0.14, "#b98a4e", -0.02, 0.26, 0.15),
    box(0.24, 0.2, 0.14, "#b98a4e", -0.02, 0.26, -0.15),
    box(0.18, 0.05, 0.1, GOLD, -0.02, 0.44, 0.15),
    box(0.18, 0.05, 0.1, GOLD, -0.02, 0.44, -0.15),
  ]);
  const tree = (x, z, s) => [
    cyl(0.07 * s, 0.05 * s, 0.5 * s, WOOD, x, 0, z, 6),
    ball(0.42 * s, "#6b8a3c", x, 0.75 * s, z, 0.75),
    ball(0.3 * s, "#7d9c48", x + 0.25 * s, 0.66 * s, z + 0.1, 0.8),
  ];

  /* ---------- the six farms ---------- */
  const COLS = 11,
    ROWS = 6,
    PER = COLS * ROWS,
    crops = [],
    wild = [];
  const farms = Array.from({ length: R.FIELDS }, (_, i) => {
    const p = PLACES["field" + i],
      W = 5.7,
      near = BANK + 0.75,
      far = EDGE - 0.05;
    const spot = (u, v) => {
      const x = p.x + (u - 0.5) * W;
      return [x, river(x) + p.s * mix(near, far, v)];
    };
    const soilGeo = new THREE.PlaneGeometry(1, 1, 16, 8),
      a = soilGeo.attributes.position;
    for (let k = 0; k < a.count; k++) {
      const [x, z] = spot(a.getX(k) + 0.5, a.getY(k) + 0.5);
      a.setXYZ(k, x, ground(x, z) + 0.035, z);
    }
    if (p.s > 0) soilGeo.index.array.reverse();
    soilGeo.computeVertexNormals();
    const soil = add(soilGeo, mat("#b99a62", { flatShading: false }), 0, 0, 0);
    soil.castShadow = false;
    const rows = [];
    for (let r = 0; r <= 7; r++)
      for (let u = 0; u < 14; u++) {
        // furrows, and a ditch bank at each side
        const [x0, z0] = spot(u / 14, r / 7),
          [x1, z1] = spot((u + 1) / 14, r / 7),
          edge = r === 0 || r === 7;
        rows.push(
          at(
            col(
              new THREE.BoxGeometry(W / 14 + 0.02, edge ? 0.13 : 0.07, edge ? 0.16 : 0.13),
              edge ? "#8a6a42" : "#6b5233",
            ),
            (x0 + x1) / 2,
            ground((x0 + x1) / 2, (z0 + z1) / 2) + 0.05,
            (z0 + z1) / 2,
            0,
            -Math.atan2(z1 - z0, x1 - x0),
          ),
        );
      }
    for (const u of [0, 1])
      for (let r = 0; r < 7; r++) {
        const [x, z] = spot(u, (r + 0.5) / 7);
        rows.push(box(0.16, 0.12, (far - near) / 7 + 0.03, "#8a6a42", x, ground(x, z), z));
      }
    const furrows = piece(add(merge(rows), paint));
    furrows.castShadow = false;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const [x, z] = spot((c + 0.5 + rnd() * 0.3 - 0.15) / COLS, (r + 0.5) / ROWS);
        crops.push({
          i,
          x,
          z,
          y: ground(x, z),
          r: rnd() * TAU,
          s: 1.25 + rnd() * 0.2,
          k: rnd(),
          wet: 1 - (r + 0.5) / ROWS,
        });
      }
    for (let k = 0; k < 26; k++) {
      const [x, z] = spot(rnd() * 0.94 + 0.03, rnd());
      wild.push({ i, x, z, y: ground(x, z), r: rnd() * TAU, s: 1.1 + rnd() * 1.1, k: k / 26 });
    }

    const home = new THREE.Group();
    home.position.set(p.x, ground(p.x, p.homeZ) - 0.02, p.homeZ);
    scene.add(home);
    const skin = mat("#ffffff", { vertexColors: true }),
      put = (list, delay, m = skin) => piece(add(merge(list), m, 0, 0, 0, home), delay);
    const flip = i % 2 ? -1 : 1,
      X = (x) => x * flip;
    return {
      p,
      spot,
      soil,
      furrows,
      home,
      skin,
      growth: 0,
      weeds: 0,
      crop: 0,
      hut: put(
        [
          cyl(0.42, 0.36, 0.42, "#c9a24e", X(-0.5), 0, 0, 9),
          cone(0.52, 0.42, "#dcb95f", X(-0.5), 0.42, 0, 9),
          box(0.2, 0.32, 0.05, DOOR, X(-0.5), 0, 0.4),
        ],
        0,
      ),
      house: put([...house(1.25, 0.72, 0.95, MUD, X(-0.5), 0), ...awning(X(-0.62), 0.77, -0.05)], 0),
      yard: put(
        [
          box(3.6, 0.2, 0.09, MUD2, 0, 0, -0.95),
          box(0.09, 0.2, 1.7, MUD2, X(-1.8), 0, -0.1),
          jar(X(0.42), 0.62),
          jar(X(0.58), 0.5, 0.8),
          jar(X(0.3), 0.45, 0.7),
          model("palmA", 1, X(-1.45), 0, -0.55, 1),
          model("palmB", 0.85, X(1.2), 0, -0.7, 2.4),
          box(0.8, 0.06, 0.5, "#5b6e30", X(-1.35), 0, 0.72),
          ...[0, 1, 2, 3].map((k) => ball(0.1, "#7d9c48", X(-1.62 + k * 0.18), 0.1, 0.72)),
        ],
        0.15,
      ),
      beasts: put([cow(X(1.05), 0.55, 0.5), goat(X(1.55), 0.25, 2.2), goat(X(1.75), 0.62, -0.7)], 0.45),
      second: put(
        [
          ...house(1, 1.05, 0.85, "#cfa066", X(1.9), -0.5),
          ball(0.24, "#a9683c", X(0.65), 0.05, -0.35, 0.9),
          cyl(0.2, 0.2, 0.3, LIME, X(1.05), 0, -0.55, 9),
          ball(0.2, LIME, X(1.05), 0.3, -0.55, 0.9),
        ],
        0.1,
      ),
      village: put(
        [
          ...house(0.95, 0.62, 0.8, "#d6a066", X(-2.35), -0.75),
          ...house(0.9, 0.85, 0.8, "#dcb57f", X(-1.25), -1.65),
          ...house(1.05, 0.66, 0.8, MUD, X(0.5), -1.75),
          ...tree(X(-0.25), -1.35, 1),
          box(0.95, 0.75, 0.7, LIME, X(1.95), 0, -1.75),
          box(1.05, 0.1, 0.8, BLUE, X(1.95), 0.75, -1.75),
          box(0.28, 0.5, 0.04, DOOR, X(1.95), 0, -1.39),
          ...[-0.42, 0.42].flatMap((o) => [
            cyl(0.025, 0.02, 1.25, WOOD, X(1.95) + o, 0, -1.33, 5),
            box(0.22, 0.13, 0.02, o < 0 ? RED : BLUE, X(1.95) + o + 0.12, 1.08, -1.33),
          ]),
          model("palmC", 0.9, X(-2.5), 0, -1.9, 0.5),
          model("palmA", 0.8, X(1.2), 0, -2.3, 4),
        ],
        0.1,
      ),
      sheaves: put(
        [0, 1, 2, 3, 4].map((k) =>
          at(
            merge([
              cyl(0.07, 0.16, 0.34, "#e6bd62", 0, 0, 0, 7),
              cyl(0.085, 0.085, 0.05, RED, 0, 0.12, 0, 7),
            ]),
            X(0.1 + k * 0.33),
            0,
            1.0 - (k % 2) * 0.14,
          ),
        ),
        0.2,
      ),
      drift: put(
        [
          mound(0.75, "#e9c78f", X(-0.9), 0.62),
          mound(0.6, "#e6c188", X(0.55), 0.4),
          box(0.3, 0.44, 0.05, "#6d5230", X(-0.72), 0, 0.5),
        ],
        0,
        paint,
      ),
      ruin: put(
        [
          box(1.25, 0.5, 0.12, "#c49a62", X(-0.5), 0, -0.42),
          box(0.12, 0.62, 0.95, "#bd935c", X(-1.07), 0, 0),
          box(0.12, 0.26, 0.6, "#c49a62", X(0.07), 0, -0.15),
          box(0.4, 0.3, 0.12, "#c49a62", X(-0.9), 0, 0.42),
          at(box(0.07, 0.07, 1, WOOD), X(-0.5), 0.3, 0, 0.5, 0.4),
          at(box(0.07, 0.07, 0.8, WOOD), X(-0.2), 0.14, 0.1, 0.25, -0.7),
          box(0.24, 0.12, 0.2, MUD2, X(-0.35), 0, 0.62, 0.5),
          box(0.18, 0.1, 0.16, MUD2, X(0.35), 0, 0.35, 1),
          mound(0.8, "#e9c78f", X(-0.45), 0.1, 0.24),
          mound(0.9, "#e6c188", X(1.1), 0.1, 0.3),
          mound(0.6, "#e9c78f", X(-1.6), 0.3, 0.3),
        ],
        0,
        paint,
      ),
    };
  });
  const green = G.wheatB.clone();
  {
    const c = green.attributes.color.clone(),
      y = green.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = (c.getX(i) + c.getY(i)) / 2;
      c.setXYZ(i, l * 0.42 + 0.02, l * 0.75 + 0.05, l * 0.2);
    }
    green.setAttribute("color", c);
  }
  const wheat = [
    many(green, mat("#ffffff", { vertexColors: true }), crops.length, false),
    many(G.wheatB, mat("#ffd98a", { vertexColors: true }), crops.length, false),
  ];
  const weedMesh = many(G.grass, mat("#c9b268", { vertexColors: true }), wild.length, false);
  const SOIL = {
    wild: "#b99a62",
    tilled: "#6b5233",
    green: "#6a6a35",
    ripe: "#c39a4c",
    weeds: "#96905a",
    sand: "#d3b079",
  };

  /* ---------- the grain stores ---------- */
  const st = PLACES.stores,
    storeY = ground(st.x, st.z),
    stores = new THREE.Group();
  stores.position.set(st.x, storeY, st.z);
  scene.add(stores);
  const binAt = (i) => [((i % 5) - 2) * 1.22, i < 5 ? 0.55 : -0.72];
  add(
    merge([
      box(7.1, 0.12, 3.5, "#dcc090", 0, 0, -0.05),
      box(7.1, 0.5, 0.13, MUD2, 0, 0.1, -1.75),
      box(0.13, 0.5, 3.4, MUD2, -3.5, 0.1, -0.05),
      box(0.13, 0.5, 3.4, MUD2, 3.5, 0.1, -0.05),
      ...[-3.5, 3.5].flatMap((x) => [
        box(0.3, 0.72, 0.3, ROOF, x, 0.1, -1.75),
        box(0.3, 0.72, 0.3, ROOF, x, 0.1, 1.65),
        cyl(0.03, 0.025, 1.8, WOOD, x, 0.1, 1.85, 6),
        box(0.42, 0.24, 0.03, x < 0 ? BLUE : RED, x + 0.23, 1.62, 1.85),
      ]),
    ]),
    paint,
    0,
    0,
    0,
    stores,
  );
  const bins = Array.from({ length: R.BINS }, (_, i) => {
    const [x, z] = binAt(i),
      g = new THREE.Group();
    g.position.set(x, 0.12, z);
    stores.add(g);
    const w = 1.1,
      h = 0.92;
    add(
      merge([
        box(w, h, 0.1, LIME, 0, 0, w / 2 - 0.05),
        box(w, h, 0.1, "#e3d3ae", 0, 0, -w / 2 + 0.05),
        box(0.1, h, w, LIME, -w / 2 + 0.05),
        box(0.1, h, w, LIME, w / 2 - 0.05),
        box(w, 0.03, w, "#6b5233"),
        box(w + 0.02, 0.1, 0.12, RED, 0, 0.62, w / 2 - 0.05),
        box(0.26, 0.24, 0.03, WOOD, 0, 0.06, w / 2 + 0.005),
      ]),
      paint,
      0,
      0,
      0,
      g,
    );
    const grain = add(
      merge([box(w - 0.2, 0.05, w - 0.2, "#e6bd62"), at(cone(0.6, 0.22, "#f0cb70", 0, 0, 0, 8), 0, 0.04, 0)]),
      paint,
      0,
      0.05,
      0,
      g,
    );
    return { g: piece(g, 0.1), grain };
  });
  const treasure = Array.from({ length: 9 }, (_, i) =>
    piece(
      add(
        merge([cyl(0.17, 0.2, 0.16, "#b98a4e", 0, 0, 0, 9), ball(0.17, "#ffc23a", 0, 0.16, 0, 0.6)]),
        mat("#ffffff", { vertexColors: true, metalness: 0.2, roughness: 0.45 }),
        -4.35 - (i % 3) * 0.45,
        0.12,
        0.9 - Math.floor(i / 3) * 0.45,
        stores,
      ),
      (i % 3) * 0.1,
    ),
  );
  add(merge([box(1.7, 0.12, 1.7, LIME, -4.8, 0, 0.45)]), paint, 0, 0, 0, stores);

  /* ---------- the gold mine: the hill itself is cut away ---------- */
  const NX = 46,
    NZ = 40,
    HW = 9,
    HD = 7.4,
    hillGeo = new THREE.PlaneGeometry(HW, HD, NX, NZ).rotateX(-Math.PI / 2).toNonIndexed();
  hillGeo.setAttribute(
    "color",
    new THREE.BufferAttribute(new Float32Array(hillGeo.attributes.position.count * 3), 3),
  );
  const hill = add(hillGeo, paint, HILL.x, 0, HILL.z);
  const wall = (c) => 2.6 - 3.1 * c; // how far back the face has been cut
  const FLOOR = 0.3;
  function hillAt(x, z, c) {
    const e = Math.hypot(x / 3.9, z / 3.0),
      lump = Math.sin(x * 1.7 + 1) * 0.28 + Math.sin(z * 2.1 + x) * 0.22 + Math.sin(x * 3.1 - z * 2.3) * 0.12;
    let y = (2.75 + lump) * smooth((1 - e) * 1.55),
      raw = y;
    if (c > 0.01 && Math.abs(x) < 1.2 + c * 1.1) {
      const back = wall(c) - z;
      y = Math.min(y, FLOOR * smooth((1 - e) * 5) + (back > 0 ? 0.62 * Math.ceil(back / 0.5) : 0));
    }
    return [y, raw - y > 0.05];
  }
  function cutHill(c) {
    const p = hillGeo.attributes.position,
      k = hillGeo.attributes.color,
      q = new THREE.Color(),
      rock = new THREE.Color("#c4784a"),
      top = new THREE.Color("#a85f3a"),
      fresh = new THREE.Color("#f0d3a4"),
      step = new THREE.Color("#dcae78"),
      vein = new THREE.Color("#f2b52e");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      p.setY(i, ground(x + HILL.x, z + HILL.z) - 0.12 + hillAt(x, z, c)[0]);
    }
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3,
        z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3,
        y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      const steep =
        Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) -
          Math.min(p.getY(i), p.getY(i + 1), p.getY(i + 2)) >
        0.25;
      if (hillAt(x, z, c)[1]) {
        q.copy(steep ? fresh : step);
        if (steep && Math.sin(x * 5 + y * 7) * Math.sin(x * 2.3 - y * 4 + 1) > 0.8) q.copy(vein);
      } else {
        q.copy(rock).lerp(top, clamp((y - 1) * 0.45, 0, 1));
        if (Math.sin(x * 2.3 + z * 1.4 + 2) > 0.985 && Math.sin(x * 3 - z * 5) > 0.35) q.copy(vein);
      }
      for (let n = 0; n < 3; n++) k.setXYZ(i + n, q.r, q.g, q.b);
    }
    p.needsUpdate = k.needsUpdate = true;
    hillGeo.computeVertexNormals();
  }
  let cut = 0,
    cutWant = 0;
  cutHill(0);
  const my = ground(HILL.x, HILL.z + 3.2);
  const shaft = piece(
    add(
      merge([
        box(0.62, 0.72, 0.2, "#1d130c", 0, 0, -0.06),
        box(0.12, 0.8, 0.16, WOOD, -0.36),
        box(0.12, 0.8, 0.16, WOOD, 0.36),
        box(0.98, 0.13, 0.2, WOOD, 0, 0.78, 0),
      ]),
      paint,
      HILL.x + 0.5,
      0,
      HILL.z,
    ),
    0.3,
  );
  const shaft2 = piece(add(shaft.geometry, paint, HILL.x - 1, 0, HILL.z), 0.3);
  const tents = piece(
    add(
      merge([
        model("tent", 0.8, 3.1, 0, 3.3, 0.4),
        model("tent", 0.7, 4, 0, 2.7, -0.3),
        cyl(0.12, 0.12, 0.3, "#b5634c", 3.5, 0, 3.9, 7),
        cyl(0.1, 0.1, 0.24, "#b5634c", 3.75, 0, 3.95, 7),
      ]),
      paint,
      HILL.x,
      my - 0.05,
      HILL.z,
    ),
    0.2,
  );
  const stoneHuts = piece(
    add(
      merge([
        ...[
          [4.9, 1.4],
          [5.5, 2.5],
          [-3.7, 3.2],
        ].flatMap(([x, z]) => [
          box(0.95, 0.55, 0.8, "#b98a68", x, 0, z),
          box(1.02, 0.08, 0.88, "#8f8a55", x, 0.55, z),
          box(0.22, 0.38, 0.03, DOOR, x, 0, z + 0.41),
        ]),
        box(1.1, 0.18, 0.45, "#cdb084", 2.2, 0, 4.1),
        box(1, 0.04, 0.34, "#46a6b4", 2.2, 0.16, 4.1),
      ]),
      paint,
      HILL.x,
      my - 0.05,
      HILL.z,
    ),
    0.2,
  );
  const spoil = [
    [-2.7, 3.7, 0.7],
    [-1.9, 4.2, 0.55],
    [-3.4, 4.3, 0.85],
  ].map(([x, z, r], i) =>
    piece(
      add(
        merge([
          cone(r, r * 0.85, "#cfa980", 0, 0, 0, 8),
          cone(r * 0.6, r * 0.45, "#b98a62", r * 0.7, 0, 0.15, 7),
        ]),
        paint,
        HILL.x + x,
        my - 0.05,
        HILL.z + z,
      ),
      i * 0.1,
    ),
  );
  const sandIn = piece(
    add(
      merge([
        mound(1.5, "#e9c78f", 0.1, 2, 0.42),
        mound(1.1, "#e6c188", -1.2, 2.6, 0.36),
        mound(1, "#e9c78f", 1.5, 2.8, 0.35),
        mound(0.8, "#e6c188", 3.4, 3.1, 0.4),
      ]),
      paint,
      HILL.x,
      my - 0.05,
      HILL.z,
    ),
  );
  const pathPts = [
    [HILL.x + 1.2, HILL.z + 3.1],
    [HILL.x + 3, HILL.z + 2.4],
    [HILL.x + 4.2, HILL.z + 0.4],
    [HILL.x + 4.2, HILL.z - 2],
    [HILL.x + 3.9, river(HILL.x + 3.9) + BANK + 0.5],
  ];
  const curve = new THREE.CatmullRomCurve3(pathPts.map(([x, z]) => V3(x, 0, z)));
  const track = (() => {
    const n = 60,
      v = [],
      idx = [];
    for (let i = 0; i <= n; i++) {
      const c = curve.getPoint(i / n),
        t = curve.getTangent(i / n),
        w = 0.3 + 0.05 * Math.sin(i);
      for (const s of [-1, 1]) {
        const x = c.x - t.z * w * s,
          z = c.z + t.x * w * s;
        v.push(x, ground(x, z) + 0.05, z);
      }
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const o = add(
      g,
      new THREE.MeshStandardMaterial({
        color: "#a97c4c",
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      0,
      0,
      0,
    );
    o.castShadow = false;
    return o;
  })();
  const quayX = HILL.x + 3.9,
    quay = piece(
      add(
        merge([
          box(1.5, 0.14, 1, "#cdb084", 0, 0.26, 0),
          ...[-0.6, 0.6].flatMap((a) =>
            [-0.35, 0.35].map((b) => cyl(0.05, 0.05, 0.85, WOOD, a, -0.45, b, 6)),
          ),
          cyl(0.12, 0.14, 0.22, "#b98a4e", -0.4, 0.4, 0.1, 8),
          ball(0.11, "#ffc23a", -0.4, 0.63, 0.1, 0.6),
          cyl(0.12, 0.14, 0.22, "#b98a4e", -0.05, 0.4, 0.2, 8),
          ball(0.11, "#ffc23a", -0.05, 0.63, 0.2, 0.6),
        ]),
        paint,
        quayX,
        0,
        river(quayX) + BANK + 0.05,
      ),
      0.2,
    );
  const donkeys = [0, 1, 2, 3].map((i) => piece(add(donkeyGeo, paint), i * 0.15));

  /* ---------- the army's camp ---------- */
  const camp = PLACES.camp,
    campY = ground(camp.x, camp.z);
  const armyTents = Array.from({ length: R.ARMY_CAP }, (_, i) =>
    piece(
      add(
        merge([model("tent", 0.95, 0, 0, 0, 0.3)]),
        paint,
        camp.x - 2.6 + i * 1.35,
        campY - 0.03,
        camp.z - 0.4 + (i % 2) * 0.5,
      ),
      i * 0.12,
    ),
  );
  const banner = piece(
    add(
      merge([
        cyl(0.04, 0.03, 2, WOOD, 0, 0, 0, 6),
        box(0.6, 0.4, 0.03, RED, 0.32, 1.5, 0),
        box(0.18, 0.18, 0.035, GOLD, 0.3, 1.61, 0),
        box(1, 0.3, 0.08, WOOD, -0.2, 0, 0.5),
        box(0.06, 0.5, 0.06, WOOD, -0.6, 0, 0.5),
      ]),
      paint,
      camp.x - 3.6,
      campY,
      camp.z,
    ),
  );

  /* ---------- people ---------- */
  const SKIN = "#a9683c",
    bodyGeo = merge([
      cyl(0.05, 0.045, 0.13, SKIN, -0.06, 0, 0, 6),
      cyl(0.05, 0.045, 0.13, SKIN, 0.06, 0, 0, 6),
      cyl(0.14, 0.095, 0.17, "#fff8e8", 0, 0.1, 0, 9),
      cyl(0.09, 0.115, 0.17, SKIN, 0, 0.26, 0, 9),
      cyl(0.035, 0.03, 0.17, SKIN, -0.145, 0.25, 0.03, 6),
      ball(0.135, SKIN, 0, 0.53, 0),
      ball(0.142, "#1c1512", 0, 0.565, -0.03, 0.9),
    ]);
  const arm = (list) => merge([cyl(0.035, 0.03, 0.17, SKIN, 0, -0.15, 0.03, 6), ...list]);
  const TOOLS = {
    hoe: arm([
      at(cyl(0.014, 0.014, 0.5, WOOD, 0, 0, 0, 5), 0, -0.12, 0.1, 1.1),
      box(0.12, 0.03, 0.09, "#8a8f98", 0, 0.08, 0.5),
    ]),
    hammer: arm([
      at(cyl(0.014, 0.014, 0.36, WOOD, 0, 0, 0, 5), 0, -0.12, 0.08, 0.5),
      box(0.1, 0.09, 0.17, "#6d6a68", 0, 0.16, 0.25),
    ]),
    spear: arm([
      cyl(0.013, 0.013, 0.95, WOOD, 0.02, -0.38, 0.06, 5),
      cone(0.035, 0.12, "#dcd6c6", 0.02, 0.56, 0.06, 4),
      box(0.24, 0.34, 0.03, "#efe2c0", -0.26, -0.22, 0.13),
      box(0.09, 0.09, 0.034, "#a3341c", -0.26, -0.09, 0.13),
    ]),
  };
  const MAXP = 72,
    bodies = many(bodyGeo, paint, MAXP),
    hands = Object.fromEntries(Object.entries(TOOLS).map(([k, g]) => [k, many(g, paint, MAXP)]));
  const crowd = [];
  function posts(s, o) {
    // where each person should stand this season
    const list = [],
      hold = s.season === 0;
    o.fields.forEach((on, i) => {
      if (!on) return;
      const f = farms[i];
      for (let k = 0; k < 3; k++) {
        if (hold) list.push([f.p.x + (k - 1) * 0.55 + 0.2, f.p.homeZ + 1.15, 0, null]);
        else {
          const [x, z] = f.spot(0.2 + k * 0.29, 0.25 + ((k * 2 + i) % 3) * 0.24);
          list.push([x, z, k * 2, "hoe"]);
        }
      }
    });
    for (let i = 0; i < o.mine * 3; i++)
      list.push([
        HILL.x - 0.9 + (i % 3) * 0.95 + (i > 2 ? 0.45 : 0),
        HILL.z + wall(cutWant) + 0.45 + (i > 2 ? 0.65 : 0),
        Math.PI + ((i % 3) - 1) * 0.4,
        "hammer",
      ]);
    for (let i = 0; i < o.army * 3; i++)
      list.push([camp.x - 2.3 + (i % 8) * 0.68, camp.z + 1 + Math.floor(i / 8) * 0.6, 0, "spear"]);
    const free = s.people - R.used(o);
    for (let i = 0; i < free * 3; i++)
      list.push([
        st.x - 3.2 + (i % 15) * 0.42 + Math.sin(i * 5) * 0.1,
        st.z + 2.1 + Math.floor(i / 15) * 0.45,
        i * 2.1,
        null,
      ]);
    if (s.grain < 12)
      for (let i = 0; i < 14; i++)
        list.push([
          st.x + 0.6 + i * 0.36 - (i > 9 ? (i - 9) * 0.1 : 0),
          st.z + 2.75 + Math.sin(i * 1.3) * 0.08 + i * 0.02,
          -Math.PI / 2,
          null,
        ]);
    return list.slice(0, MAXP);
  }

  /* ---------- smoke, dust and boats ---------- */
  const puffs = many(
    new THREE.IcosahedronGeometry(0.16, 1),
    new THREE.MeshStandardMaterial({ color: "#efe6d6", transparent: true, opacity: 0.6, depthWrite: false }),
    40,
    false,
  );
  puffs.receiveShadow = false;
  const dustMat = new THREE.MeshStandardMaterial({
      color: "#f3dfb6",
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    }),
    dust = many(new THREE.IcosahedronGeometry(0.15, 1), dustMat, 90, false),
    bursts = [];
  dust.receiveShadow = false;
  const rings = Array.from({ length: 8 }, () => {
    const o = add(
      new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#a3341c", transparent: true, opacity: 0, depthWrite: false }),
    );
    o.castShadow = o.receiveShadow = false;
    o.userData.t = 9;
    o.renderOrder = 4;
    return o;
  });
  let ringN = 0;
  const boats = [0, 1].map((i) => {
    const o = add(G.boat, paint);
    o.scale.setScalar(0.34);
    o.userData = { x: i * 16 - 12, v: i ? -0.55 : 0.6 };
    return o;
  });

  function spotOf(k) {
    const p = PLACES[k];
    return k.startsWith("field")
      ? V3(p.x, 0.5, p.homeZ)
      : k === "stores"
        ? V3(p.x, 0.6, p.z)
        : V3(p.x, 0.5, p.z);
  }
  function pulse(where, good) {
    if (where === "river") return;
    const p = spotOf(where),
      o = rings[ringN++ % rings.length];
    o.position.set(p.x, p.y + 0.12, p.z);
    o.material.color.set(good ? "#fff3c9" : "#a3341c");
    o.userData.t = 0;
    o.userData.r = where === "stores" ? 4.2 : 2.6;
    if (good) {
      bursts.push({ x: p.x, y: p.y - 0.2, z: p.z, t: 0 });
      if (bursts.length > 9) bursts.shift();
    }
  }

  /* ---------- match the land to a state ---------- */
  let S = null,
    O = null,
    grain = 0,
    waterWant = -0.1;
  function sync(s, o) {
    S = s;
    O = o;
    waterWant = s.season === 0 ? WATER[s.flood] : -0.12;
    farms.forEach((f, i) => {
      const q = s.fields[i],
        stage = R.fieldStage(q),
        ruin = R.isRuin(q),
        on = o.fields[i],
        shut = q.idle >= R.SHUT && !on,
        lived = stage > 0 && !(ruin && !on);
      f.crop = s.season === 1 ? (on ? 0.62 : 0) : s.season === 2 && q.planted ? 1 : 0;
      f.crop *= { low: 0.6, fair: 0.92, good: 1.05, over: 0.8 }[s.flood];
      f.weedWant = on ? 0 : !q.age ? 0.35 : q.idle >= R.SHUT ? 1 : q.idle ? 0.7 : 0;
      f.soilWant = new THREE.Color(
        on
          ? s.season === 1
            ? SOIL.green
            : s.season === 2 && q.planted
              ? SOIL.ripe
              : SOIL.tilled
          : !q.age
            ? SOIL.wild
            : ruin
              ? SOIL.sand
              : q.idle
                ? SOIL.weeds
                : SOIL.tilled,
      );
      f.skinWant = new THREE.Color(shut ? "#9d8c7c" : "#ffffff");
      f.smoke = lived && !shut && q.idle < 2 ? stage : 0;
      show(f.furrows, ((on && s.season > 0) || q.age > 0) && !(ruin && !on));
      show(f.hut, on && (stage === 0 || ruin));
      show(f.house, lived);
      show(f.yard, lived && stage > 1);
      show(f.beasts, lived && stage > 1 && !shut);
      show(f.second, lived && stage > 2);
      show(f.village, lived && stage > 3);
      show(f.sheaves, on && s.season === 2 && q.planted);
      show(f.drift, lived && shut);
      show(f.ruin, ruin && !on);
    });
    bins.forEach((b, i) => show(b.g, i < Math.max(3, Math.ceil(s.peak / R.BIN))));
    treasure.forEach((t, i) => show(t, s.gold > i * 3));
    const stage = R.mineStage(s.mine),
      busy = o.mine > 0,
      sandy = s.mine.idle >= 3 && !busy;
    cutWant = s.mine.dug ? Math.min(1, 0.2 + s.mine.dug * 0.05) : busy ? 0.08 : 0;
    show(shaft, stage > 0 && !sandy);
    show(shaft2, stage > 2 && !sandy);
    show(tents, busy);
    show(stoneHuts, stage > 1);
    show(sandIn, sandy);
    spoil.forEach((x, i) => show(x, stage > i));
    show(quay, stage > 1);
    track.userData.want = stage > 1 ? (sandy ? 0.18 : 0.75) : stage || busy ? 0.35 : 0;
    donkeys.forEach((d, i) => show(d, busy && stage > 1 && i < (stage > 2 ? 4 : 2)));
    armyTents.forEach((t, i) => show(t, i < o.army));
    show(banner, o.army > 0);
    posts(s, o).forEach(([x, z, r, tool], i) => {
      const p = crowd[i] || (crowd[i] = { x: st.x - 4, z: st.z + 2.4 });
      p.gone = false;
      p.tx = x;
      p.tz = z;
      p.r = r;
      p.tool = tool;
    });
    for (let i = posts(s, o).length; i < crowd.length; i++) crowd[i].gone = true;
  }
  function settle() {
    // jump straight there, for the first frame and for scrubbing far
    for (const o of pieces) o.userData.v = o.userData.want;
    farms.forEach((f) => {
      f.growth = f.crop;
      f.weeds = f.weedWant;
      f.soil.material.color.copy(f.soilWant);
      f.skin.color.copy(f.skinWant);
    });
    crowd.forEach((p) => {
      if (!p.gone) {
        p.x = p.tx;
        p.z = p.tz;
      }
    });
    grain = S.grain;
    cut = cutWant;
    cutHill(cut);
    water.position.y = waterWant;
  }

  /* ---------- camera ---------- */
  const goal = { x: 0, z: 0, d: 40, el: 0.76 },
    view = { ...goal };
  let W = 1,
    H = 1;
  const narrow = () => W / H < 0.9;
  function size(w, h) {
    W = w;
    H = h;
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    cam.setViewOffset(w, h, 0, narrow() ? h * 0.07 : h * 0.05, w, h);
    cam.updateProjectionMatrix();
  }
  const maxD = () => (narrow() ? 92 : clamp(62 / cam.aspect, 40, 60));
  function home() {
    goal.d = narrow() ? 58 : clamp(58 / cam.aspect, 36, 48);
    goal.x = narrow() ? -4 : 0;
    goal.z = narrow() ? 0.3 : 1.1;
    goal.el = narrow() ? 0.85 : 0.76;
  }
  function pan(dx, dy) {
    const k = (goal.d * 2 * Math.tan((14 * Math.PI) / 180)) / H;
    goal.x = clamp(goal.x - dx * k, -14, 14);
    goal.z = clamp(goal.z - (dy * k) / Math.sin(goal.el), -8, 9);
  }
  function zoom(f) {
    goal.d = clamp(goal.d * f, 13, maxD());
  }
  function look(where) {
    const p = PLACES[where];
    goal.x = clamp(p.x, -11, 11);
    goal.z = clamp((p.homeZ ?? p.z) * 0.35, -4, 4);
  }
  function screen(where, lift = 1.5) {
    const v = spotOf(where);
    v.y += lift;
    v.project(cam);
    return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
  }
  const ray = new THREE.Raycaster(),
    flat = new THREE.Plane(V3(0, 1, 0), -0.3);
  function pick(px, py) {
    ray.setFromCamera(new THREE.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), cam);
    const p = ray.ray.intersectPlane(flat, V3(0, 0, 0));
    if (!p) return null;
    if (Math.abs(p.x - st.x) < 4 && Math.abs(p.z - st.z) < 2.6) return "stores";
    if (Math.hypot((p.x - HILL.x) / 4.6, (p.z - HILL.z - 0.6) / 3.8) < 1) return "mine";
    for (let i = 0; i < farms.length; i++) {
      const f = farms[i].p,
        d = (p.z - river(p.x)) * f.s;
      if (Math.abs(p.x - f.x) < 3 && d > BANK + 0.3 && d < 8.8) return "field" + i;
    }
    return null;
  }

  /* ---------- every frame ---------- */
  const m1 = new THREE.Matrix4(),
    m2 = new THREE.Matrix4();
  function frame(dt) {
    clock.value += dt;
    const T = clock.value,
      soft = (k) => 1 - Math.exp(-dt * k);
    for (const k in goal) view[k] = mix(view[k], goal[k], soft(5));
    cam.position.set(view.x, Math.sin(view.el) * view.d, view.z + Math.cos(view.el) * view.d);
    cam.lookAt(view.x, 0, view.z);
    scene.fog.near = view.d * 1.3 + 14;
    scene.fog.far = view.d * 2.6 + 60;
    water.position.y = mix(water.position.y, waterWant + Math.sin(T * 0.8) * 0.006, soft(1.8));

    for (const o of pieces) {
      const u = o.userData;
      if (u.wait > 0) {
        u.wait -= dt;
        continue;
      }
      if (u.v !== u.want) u.v = u.want ? Math.min(1, u.v + dt * 1.9) : Math.max(0, u.v - dt * 2.6);
      o.visible = u.v > 0.01;
      if (o.visible) {
        const k = Math.max(0.01, pop(u.v));
        if (o !== shaft && o !== shaft2)
          o.scale.set(mix(0.85, 1, Math.min(1, u.v)), k, mix(0.85, 1, Math.min(1, u.v)));
        else o.scale.y = k;
      }
    }

    farms.forEach((f) => {
      f.growth = mix(f.growth, f.crop, soft(f.crop ? 2.2 : 4));
      f.weeds = mix(f.weeds, f.weedWant, soft(2));
      f.soil.material.color.lerp(f.soilWant, soft(2.5));
      f.skin.color.lerp(f.skinWant, soft(2.5));
    });
    const ripe = S && S.season !== 1 ? 1 : 0;
    wheat[ripe].visible = true;
    wheat[1 - ripe].visible = false;
    let shown = 0; // only what is standing gets drawn
    for (const c of crops) {
      const g = farms[c.i].growth;
      if (g < 0.03 || (S.flood === "low" && c.wet < 0.45)) continue;
      dummy.position.set(c.x, c.y + 0.02, c.z);
      dummy.rotation.set(Math.sin(T * 1.3 + c.x) * 0.05, c.r, 0);
      dummy.scale.set(c.s, c.s * g, c.s);
      dummy.updateMatrix();
      wheat[ripe].setMatrixAt(shown++, dummy.matrix);
    }
    wheat[ripe].count = shown;
    wheat[ripe].instanceMatrix.needsUpdate = true;
    shown = 0;
    for (const w of wild) {
      const on = clamp((farms[w.i].weeds - w.k) * 5, 0, 1);
      if (on > 0.02) place(weedMesh, shown++, w.x, w.y, w.z, w.s * on, w.r);
    }
    weedMesh.count = shown;
    weedMesh.instanceMatrix.needsUpdate = true;

    grain = mix(grain, S.grain, soft(2.4));
    bins.forEach((b, i) => {
      const full = clamp(grain / R.BIN - i, 0, 1);
      b.grain.visible = full > 0.02;
      b.grain.position.y = 0.03 + full * 0.76;
      b.grain.scale.y = 0.3 + full * 0.7;
    });

    if (Math.abs(cut - cutWant) > 0.002) {
      cut = Math.abs(cut - cutWant) < 0.01 ? cutWant : mix(cut, cutWant, soft(2.5));
      cutHill(cut);
    }
    const face = HILL.z + wall(cut) + 0.12;
    shaft.position.set(HILL.x + 0.6, my + FLOOR - 0.12, face);
    shaft2.position.set(HILL.x - 0.8, my + FLOOR - 0.12, face);
    track.material.opacity = mix(track.material.opacity, track.userData.want, soft(1.5));
    donkeys.forEach((d, i) => {
      const u = (T * 0.035 + i / 4) % 1,
        out = u < 0.5,
        k = (out ? u * 2 : 2 - u * 2) * (S.season === 0 ? 0.62 : 0.97),
        c = curve.getPoint(k),
        t = curve.getTangent(k);
      d.position.set(
        c.x,
        ground(c.x, c.z) + Math.abs(Math.sin(T * 7 + i)) * 0.03,
        c.z + (out ? 0.14 : -0.14),
      );
      d.rotation.y = Math.atan2(-t.z, t.x) + (out ? 0 : Math.PI);
    });

    let n = 0;
    const used = { hoe: 0, hammer: 0, spear: 0 };
    crowd.forEach((p, i) => {
      if (p.gone) return;
      const dx = p.tx - p.x,
        dz = p.tz - p.z,
        far = Math.hypot(dx, dz),
        go = Math.min(far, dt * Math.max(2.4, far * 1.6)),
        walk = far > 0.1;
      if (far > 0.01) {
        p.x += (dx / far) * go;
        p.z += (dz / far) * go;
      }
      const beat = T * (walk ? 13 : 3.4) + i * 1.7,
        wade = Math.abs(p.z - river(p.x)) < BANK + 0.2,
        y = Math.max(ground(p.x, p.z), wade ? -0.25 : -1) + (walk ? Math.abs(Math.sin(beat)) * 0.08 : 0),
        work = !walk && p.tool && p.tool !== "spear";
      dummy.position.set(p.x, y + 0.03, p.z);
      dummy.rotation.set(0, walk ? Math.atan2(dx, dz) : p.r + (p.tool ? 0 : Math.sin(T * 0.5 + i) * 0.2), 0);
      dummy.rotateX(work ? 0.08 + Math.max(0, Math.sin(beat)) * 0.2 : 0);
      dummy.scale.setScalar(1.05);
      dummy.updateMatrix();
      bodies.setMatrixAt(n++, dummy.matrix);
      if (p.tool) {
        m1.makeRotationX(work ? -0.95 + Math.max(0, Math.sin(beat)) * 1.1 : 0);
        m1.setPosition(0.15, 0.42, 0.02);
        hands[p.tool].setMatrixAt(used[p.tool]++, m2.multiplyMatrices(dummy.matrix, m1));
      }
    });
    bodies.count = n;
    bodies.instanceMatrix.needsUpdate = true;
    for (const k in hands) {
      hands[k].count = used[k];
      hands[k].instanceMatrix.needsUpdate = true;
    }

    let q = 0;
    farms.forEach((f, i) => {
      if (!f.smoke || f.smoke < 2) return;
      for (let k = 0; k < 5 && q < 40; k++) {
        const u = (T * 0.17 + k / 5 + i * 0.13) % 1,
          fl = i % 2 ? -1 : 1;
        place(
          puffs,
          q++,
          f.p.x + 0.65 * fl + u * 0.7,
          0.8 + u * 2.1,
          f.p.homeZ - 0.35,
          (0.35 + u * 1.3) * (u > 0.75 ? (1 - u) * 4 : 1),
        );
      }
    });
    puffs.count = q;
    puffs.instanceMatrix.needsUpdate = true;
    q = 0;
    for (const b of bursts) {
      b.t += dt;
      const u = b.t / 0.8;
      if (u < 1)
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * TAU;
          place(
            dust,
            q++,
            b.x + Math.cos(a) * (0.8 + u * 1.3),
            b.y + 0.15 + Math.sin(u * 3) * 0.35,
            b.z + Math.sin(a) * (0.5 + u),
            (0.8 + u * 1.6) * (1 - u),
          );
        }
    }
    dust.count = q;
    dust.instanceMatrix.needsUpdate = true;
    for (const o of rings) {
      const u = o.userData;
      u.t += dt;
      const k = u.t / 1.5;
      o.visible = k < 1;
      if (o.visible) {
        o.scale.setScalar(u.r * (0.5 + 0.6 * smooth(k * 1.6)));
        o.material.opacity = (1 - k) * 0.95;
      }
    }
    boats.forEach((b, i) => {
      const u = b.userData;
      u.x += u.v * dt;
      if (Math.abs(u.x) > 30) {
        u.x = Math.sign(u.x) * 30;
        u.v = -u.v;
      }
      b.position.set(u.x, water.position.y + Math.sin(T * 1.5 + i) * 0.02, river(u.x) + (i ? 0.7 : -0.7));
      b.rotation.y = Math.atan2(u.v > 0 ? 1 : -1, (u.v > 0 ? 1 : -1) * (river(u.x + 0.1) - river(u.x)) * 10);
    });
    gl.render(scene, cam);
  }
  return { sync, settle, frame, size, pan, zoom, home, look, pulse, screen, pick, narrow, gl, view, goal };
}

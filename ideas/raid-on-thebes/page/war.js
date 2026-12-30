// The raid itself: who comes, who waits for them, what the general can choose, and how it ends. The numbers at the end are counted.
import { SHOT } from "./archer.js";
import { throwAway } from "./clash.js";
import { act } from "./soldier.js";
import { OURS, THEIRS, battle } from "./battle.js";
import { waysOver } from "./ways.js";

const WEST = -Math.PI / 2, EAST = Math.PI / 2;

export const GENERALS = {
  proud: { name: "Proud", about: "never gives ground" },
  careful: { name: "Careful", about: "counts his men twice" },
  greedy: { name: "Greedy", about: "thinks of the gold first" },
};

// What kind of men they are, which grew from how they were led and paid. The words are the ones the armies in the game will use.
export const NATURES = {
  vicious: { name: "Vicious", about: "best at rushing, bad at waiting" },
  brothers: { name: "Brothers", about: "look after each other" },
  paid: { name: "Paid men", about: "here for the gold" },
  late: { name: "Paid men, not paid lately", about: "here for gold they haven't seen" },
};

/** set: { guard: "none" | "few" | "many", nature: "" | one of NATURES, smiths: boolean, wall: boolean, general } */
export function raid(set, seed, tell, F, plan_ = null) {
  const LINE = F.line, WALL = F.wall.x, GRAIN = F.granary.bins, GATE = F.gate.x, W = F.road.half, HALL = F.hall;
  const many = set.guard === "many", none = set.guard === "none", nature = none ? "" : set.nature || "", solid = F.solids.slice();
  if (set.wall) for (const s of [-1, 1]) solid.push([WALL, (s * (F.wall.gap + F.wall.reach)) / 2, 0.4, 1.2, (F.wall.reach - F.wall.gap) / 2]);
  const shut = [GATE, 0, 0.4, 0.8, F.gate.half]; // the gate, once it is closed
  const ground = (x, z) => { const h = tell.height(x, z), T = F.wall.tower; if (set.wall && Math.abs(x - WALL) < 1.35 && Math.abs(z) > F.wall.gap && Math.abs(z) < T.to) return Math.max(h, T.high); return set.wall && Math.abs(x - WALL) < 1.25 && Math.abs(z) > F.wall.gap && Math.abs(z) < F.wall.reach ? Math.max(h, F.wall.high) : h; };
  const ways = plan_ && waysOver({ ...plan_, clear: F.clear }, solid);
  const b = battle({ seed, ground, solid, ways, happen: tell.happen, plan });
  const r = b.r, w = { b, set, phase: "coming", gate: 1, gateGoal: 1, grain: 5, gold: 0, burning: [], saved: 0, townDead: 0, choices: [], asked: 0, front: -200, contact: 0, over: 0, won: null, band: [], town: [], general: null, inside: 0, waves: [], ways, deserted: 0, prisoners: 0, solids: solid, field: F };
  b.press = [[LINE - 4, 0, 6, 16], [LINE + 2, 0, 8, 18]];

  // ---- our men
  const ours = many ? 128 : none ? 100 : 62, width = 15; let n = 0; const line = [];
  for (let rank = 0; n < ours; rank++) for (let k = 0; k < width + 6 && n < ours; k++) {
    let z, x; if (k < width) { z = (k - (width - 1) / 2) * 1.42 + r.between(-0.15, 0.15); x = LINE + rank * 1.55 + r.between(-0.2, 0.2); } else { const s = k % 2 ? 1 : -1; z = s * (F.road.rams + 4.1 + Math.floor((k - width) / 2) * 1.45); x = LINE + 1 + rank * 1.55 + r.between(-0.3, 0.3); }
    if (set.wall && rank === 0) x -= 1.5; const spear = rank < 2 ? r() < 0.8 : r() < 0.45;
    if (none) { x += r.between(-0.7, 0.7); z += r.between(-0.5, 0.5); }
    if (ways) [x, z] = ways.clearOf(x, z);
    const m = none ? b.add(OURS, x, z, WEST, { task: "hold", post: [x, z, WEST], kind: "townsman", weapon: r.pick(["axe", "club", "club", "spear", "torch"]), skill: r.between(0.45, 0.8) }) : b.add(OURS, x, z, WEST, { task: "hold", post: [x, z, WEST], weapon: spear ? "spear" : r.pick(["khopesh", "axe"]) }); if (none) { m.shield = null; m.cloth.setStyle(r.pick(["#e4d6b8", "#f1e9d6", "#cdb27c", "#b5553a", "#3f7391", "#d8c39a"])); } m.rank = rank; line.push(m); n++; if (none) { m.post[2] = WEST + r.between(-0.5, 0.5); m.leanTo = m.lean = r.between(0, 0.14); m.slack = true; }
  }
  const bows = many ? 40 : none ? 6 : 20;
  for (let k = 0; k < bows; k++) {
    let x, z; if (set.wall && k < bows * 0.7) { const s = k % 2 ? 1 : -1; x = WALL - 0.2 + r.between(-0.25, 0.25); z = s * (F.wall.gap + 1.2 + (k >> 1) * (17 / (bows * 0.35))); } else { const row = Math.floor(k / 14); x = LINE + 13 + row * 1.7 + r.between(-0.3, 0.3); z = ((k % 14) - 6.5) * 1.5; }
    const m = b.add(OURS, x, z, WEST, { role: "archer", task: "hold", post: [x, z, WEST], weapon: "bow", shield: null, ...(none ? { kind: "townsman" } : {}) }); m.shield = null; m.nextShot = r.between(0, 2); m.tempo = none ? r.between(0.72, 0.85) : r.between(0.92, 1.12); m.quiver = true; m.high = set.wall && x < WALL + 1;
  }
  w.general = b.add(OURS, LINE + 9, 1, WEST, { role: "general", kind: "officer", task: "hold", post: [LINE + 9, 1, WEST], weapon: "khopesh", skill: 2.2, wears: 2 }); w.general.shield = null;
  if (none) { w.general.skill = 1.1; w.general.weapon = "axe"; }
  // what they're like shows in how they fight, and changes with what they're told to do
  const spirit = (told) => { const n = { vicious: { charge: 1.6, hold: 0.95, now: w.told === "charge" ? 1.3 : 1 }, brothers: { charge: 0.82, hold: 1.06, now: w.told === "charge" ? 0.86 : 1 }, paid: { charge: 1.12, hold: 1.05, now: 1.06 }, late: { charge: 0.95, hold: 0.95, now: 0.95 } }[nature]; for (const m of b.men) if (m.side === OURS && m.role !== "town") m.might = n ? n[told] : 1; }; spirit("now");
  b.power[OURS] = (set.smiths && !none ? 1.3 : 1) * (set.wall ? 1.2 : 1);
  // the people who were still in the market when the horn blew
  for (let k = 0; k < 26; k++) { const x = r.between(F.market.x0, F.market.x1), z = r.between(F.market.z0, F.market.z1), m = b.add(OURS, x, z, EAST, { role: "town", kind: "townsman", task: "run" }); m.weapon = m.shield = null; m.start = r.between(2, 34); m.cloth.setStyle(r.pick(["#e4d6b8", "#f1e9d6", "#cdb27c", "#b5553a", "#3f7391"])); w.town.push(m); }

  // ---- theirs: they come off the boats in waves
  const total = 224; w.total = total; let landed = 0;
  const land = (count, x0, deep, band) => { for (let k = 0; k < count; k++) { const x = x0 - r() * deep, z = band ? F.flank[0][1] + r.between(-3, 3) : r.between(-W + 1.4, W - 1.4), m = b.add(THEIRS, x, z, EAST, band ? { weapon: r() < 0.6 ? "torch" : "axe" } : {}); if (!m) return; landed++; m.task = "charge"; m.band = band; if (band) { w.band.push(m); m.task = "band"; round(m, 0); } else run(m); } };
  const yard = (m, far = 10, pace = 2.6) => { m.goal = [F.granary.yard[0] + r.between(-2, 2), F.granary.yard[1] + r.between(-far, far), pace]; m.goal.done = () => (m.at_grain = true); };
  const round = (m, k) => { const p = F.flank[k]; if (!p) return yard(m); m.goal = [p[0] + r.between(-4, 4), p[1] + r.between(-3, 3), 3.9]; m.goal.done = () => round(m, k + 1); };
  const run = (m) => { m.goal = [(set.wall ? WALL - 3 : LINE - 1.5) + r.between(-2, 2), set.wall ? r.between(-3.4, 3.4) : Math.max(0.5 - W, Math.min(W - 0.5, m.z + r.between(-3, 3))), 4.4]; m.goal.done = () => { m.task = "seek"; m.goal = set.wall ? [WALL + 4, r.between(-3, 3), 3] : null; }; };
  const landChief = () => { const m = b.add(THEIRS, F.quay + 25, r.between(-3, 3), EAST, { role: "chief", weapon: "sword", shield: "round", skill: 1.9, wears: 3 }); if (!m) return; landed++; m.cloth.setStyle("#f3ead2"); m.task = "charge"; w.chief = m; run(m); };
  land(92, F.camp, 40); w.waves = [[5, () => land(60, F.quay + 25, 26)], [13, () => { land(49, F.quay + 25, 26); landChief(); }], [2.5, () => land(22, F.quay + 17, 12, true)]];
  w.arrived = () => w.waves.length === 0;

  // ---- what the general can say
  const alive = (f) => b.men.filter((m) => !m.fall && !m.gone && f(m));
  const fighters = () => alive((m) => m.side === OURS && (m.role === "fighter" || m.role === "archer"));
  const proud = set.general === "proud", greedy = set.general === "greedy";
  const FIRST = {
    hold: { say: "Hold the line. Let them come to us.", do() { b.power[OURS] *= 1.15; w.told = "hold"; spirit("hold"); if (nature === "vicious") w.restless = b.now + 2.5; w.words = "They stand where they are, shields together."; } },
    charge: { say: "Run at them before they’re ready.", do() { b.power[OURS] *= 1.3; w.told = "charge"; spirit("charge"); w.sobers = b.now + 16; for (const m of line) if (!m.fall && !m.fight && m.rank < 4) { m.task = "charge"; m.goal = [LINE - 20 + r.between(-4, 2) - (m.rank || 0), m.z * 0.9, 4.3]; m.goal.done = () => (m.task = "seek"); } w.general.post = [LINE - 6, 1, WEST]; } },
    shut: { say: "Get inside the temple and shut the gate.", do() { w.shutting = true; for (const m of alive((m) => m.side === OURS && m.role !== "town")) goIn(m); } },
  };
  const goIn = (m) => { if (m.fight) return; m.task = "inside"; const z = (m.seed - 0.5) * 5; m.goal = [GATE - 11, z, 4.2, 1.2]; m.goal.done = () => { m.goal = [HALL.x0 + ((m.seed * 13) % 1) * (HALL.x1 - HALL.x0), (((m.seed * 31) % 1) - 0.5) * 2 * HALL.half, 3.6, 0.8]; m.goal.done = () => { m.within = true; m.want = WEST; }; }; };
  const send = (count, where) => { if (nature === "vicious") count = Math.round(count * 0.5); const men = alive((m) => m.side === OURS && m.role === "fighter" && !m.fight && m.task !== "sent").sort((a, c) => c.x - a.x).slice(0, count); for (const m of men) { m.task = "sent"; m.goal = [LINE + 6 + r.between(-2, 2), F.shelter[0][1] + r.between(-3, 3), 4.4]; m.goal.done = () => { m.goal = [where[0] + r.between(-4, 4), where[1] + r.between(-5, 5), 4.4]; m.goal.done = () => (m.task = "seek"); }; } return men.length; };
  const SECOND = {
    grain: { say: "Send thirty men to save the grain.", do() { w.sent = send(30, [F.granary.door[0] + 4, F.granary.door[1] - 4]); } },
    people: { say: "Get the people inside first.", do() { w.sent = send(16, [F.market.x1 - 6, (F.market.z0 + F.market.z1) / 2]); w.shelter = true; } },
    stay: { say: "Nobody leaves this line.", do() { b.power[OURS] *= 1.1; } },
    gold: { say: "Carry the gold out of the temple.", do() { const men = alive((m) => m.side === OURS && m.role === "fighter" && !m.fight).sort((a, c) => c.x - a.x).slice(0, 14); for (const m of men) { m.task = "carry"; m.goal = [GATE - 10, m.seed * 4 - 2, 4.4]; m.goal.done = () => { m.goal = [HALL.x0 + 1, m.seed * 4 - 2, 4]; m.goal.done = () => { m.weapon = null; m.shield = null; m.load = true; const [t0, t1, t2] = F.treasure; m.goal = [t0[0], t0[1] - m.seed * 2, 3.3]; m.goal.done = () => { m.goal = [t1[0], t1[1] - m.seed * 5, 3.3]; m.goal.done = () => { w.gold++; if (nature === "late" && m.seed < 0.6) { w.gold--; w.stolen = (w.stolen || 0) + 1; } m.goal = [t2[0], t2[1], 3.3]; m.goal.done = () => { m.gone = true; }; }; }; }; }; } } },
    out: { say: "Open the gate and run out at them.", do() { w.gateGoal = 1; w.out = true; b.power[OURS] *= 0.95; for (const m of alive((m) => m.side === OURS && m.role === "fighter" && m.task === "inside")) { m.task = "charge"; m.within = false; m.goal = [GATE - 13, (m.seed - 0.5) * 5, 4.4, 1.2]; m.goal.done = () => { m.goal = [GATE - 31 - m.seed * 12, (((m.seed * 17) % 1) - 0.5) * 20, 4.4]; m.goal.done = () => (m.task = "seek"); }; } b.press[OURS] = [GATE - 37, 0, 20, 20]; for (const m of alive((m) => m.role === "archer" && m.task === "inside")) { m.within = false; m.goal = [GATE - 9, (m.seed - 0.5) * 6, 3, 1.2]; m.goal.done = () => { m.post = [m.x - m.seed * 3, m.z, WEST]; m.task = "hold"; }; } } },
    // against their chief
    duel: { say: "I’ll meet him myself.", do() { w.duel = true; const g = w.general, c = w.chief; for (const m of [g, c]) if (m.fight) b.parted(m.fight); g.task = "seek"; g.goal = null; c.goal = null; c.task = "stand"; } },
    arrows: { say: "Every bow on the white cloak.", do() { w.marked = b.now + 14; for (const m of b.men) if (m.role === "archer") m.nextShot = Math.min(m.nextShot, b.now + m.seed); } },
    ignore: { say: "Forget him, and watch the line.", do() { b.power[OURS] *= 1.05; } },
    // when they're too few
    back: { say: "Back to the temple gate, all of you.", do() { w.back = true; b.power[OURS] *= 1.22; const near = (m) => b.men.some((n) => n !== m && n.side === OURS && (n.down || n.fight) && !n.gone && Math.hypot(n.x - m.x, n.z - m.z) < 3); for (const m of alive((m) => m.side === OURS && ["fighter", "archer", "general"].includes(m.role) && !m.fight && m.task !== "sent" && m.task !== "carry")) { if (nature === "brothers" && m.role === "fighter" && near(m) && m.seed < 0.6) { w.stayed = (w.stayed || 0) + 1; continue; } const archer = m.role === "archer", spot = [GATE - (archer ? 11 : 17) - m.seed * 5, (((m.seed * 57) % 1) - 0.5) * 8.4, WEST]; m.task = "back"; m.goal = [spot[0], spot[1], 4.6]; m.goal.done = () => { m.task = "hold"; m.post = spot; m.want = WEST; }; } b.press = [[GATE - 24, 0, 5, 8], [GATE - 18, 0, 5, 8]]; } },
    axes: { say: "Archers, put down your bows and fight.", do() { for (const m of alive((m) => m.role === "archer")) { m.role = "fighter"; m.draw = 0; laysDownBow(m); m.weapon = r.pick(["axe", "khopesh"]); m.task = "seek"; m.near = null; } } },
    stand: { say: "We don’t move from here.", do() { b.power[OURS] *= 1.1; } },
    // when they run
    chase: { say: "After them, all the way to the boats.", do() { chase(1); } },
    captives: { say: "Take the last of them alive.", do() { const men = us_(); for (const m of alive((m) => m.side === THEIRS && m.task === "flee").sort((p, q) => q.x - p.x).slice(0, 14)) { if (!men.length) break; m.goal = null; m.task = "yield"; m.idle = "kneel"; m.shield = m.weapon = null; w.prisoners++; const by = men.sort((p, q) => Math.hypot(p.x - m.x, p.z - m.z) - Math.hypot(q.x - m.x, q.z - m.z)).splice(0, 2); by.forEach((g, k) => { g.task = "guard"; g.idle = null; g.goal = [m.x + (k ? 1.4 : -1.4), m.z + 0.9 * (k ? 1 : -1), 4.4]; g.goal.done = () => { g.want = Math.atan2(m.x - g.x, m.z - g.z); g.alert = b.now + 30; }; }); } } },
    letgo: { say: "Let them run. See to our own men.", do() { for (const m of b.men) if (m.side === OURS && m.down) m.upAt = b.now + 0.5; w.cared = true; } },
    wait: { say: "Stay inside until they’ve gone.", do() { w.waiting = b.now + 24; } },
  };
  const us_ = () => alive((m) => m.side === OURS && m.role === "fighter" && !m.fight && !["sent", "carry", "guard"].includes(m.task));
  const chase = (share) => { w.chasing = b.now; for (const m of us_()) if (m.seed < share) { m.task = "chase"; m.idle = null; m.goal = null; } };
  // who speaks: the general, or somebody else once he has fallen
  w.speaker = () => { const g = w.general; if (!g.fall && !g.gone) return g; return (w.second && !w.second.fall && !w.second.gone ? w.second : (w.second = us_().sort((p, q) => q.x - p.x)[0] || g)); };
  const title = () => (none ? (w.speaker() === w.general ? "The headman" : "A man from the town") : w.speaker() === w.general ? "The general" : "The captain of the guard");
  const ask = (text, list) => { w.asked++; w.askedAt = b.now; const title_ = title(); b.happen("asks", w.speaker()); tell.ask({ title: title_, text, options: list.map((k) => ({ say: ({ ...FIRST, ...SECOND })[k].say, key: k })) }, (k) => { w.choices.push(k); ({ ...FIRST, ...SECOND })[k].do(); }); };

  function plan(_, dt) {
    w.gate += Math.max(-dt * 0.35, Math.min(dt * 0.35, w.gateGoal - w.gate)); const closed = w.gate < 0.35, k = solid.indexOf(shut); if (closed && k < 0) solid.push(shut); else if (!closed && k >= 0) solid.splice(k, 1);
    for (const v of w.waves.slice()) if (b.now > v[0]) { w.waves.splice(w.waves.indexOf(v), 1); v[1](); }
    const foes = alive((m) => m.side === THEIRS), main = foes.filter((m) => !m.band && m.task !== "flee"); const xs = main.map((m) => m.x).sort((p, q) => q - p); w.front = xs[Math.min(6, xs.length - 1)] ?? w.front;
    if (!w.contact && b.fights.length > 3) { w.contact = b.now; tell.happen("contact"); }
    if (w.asked === 0 && w.front > LINE - 50) ask(set.wall ? "“They’re off the boats and coming up the road, more than I can count. We have the wall.”" : "“They’re off the boats and coming up the road, more than I can count. There’s no wall to stop them.”", proud ? ["hold", "charge"] : ["hold", "charge", "shut"]);
    if (w.restless && b.now > w.restless) for (const m of line) if (m.task === "hold" && !m.fight && m.rank < 3 && w.front > LINE - 40 && r() < dt * 0.22) { m.task = "charge"; m.goal = [LINE - 14 - m.seed * 8, m.z * 0.9, 4.4]; m.goal.done = () => (m.task = "seek"); w.broke = (w.broke || 0) + 1; }
    if (w.sobers && b.now > w.sobers) { b.power[OURS] /= 1.45; spirit("now"); w.sobers = 0; }
    // a trained line brings its shields and spears down together, one rank after the other, when the enemy is near
    if (w.front > LINE - 46 && !none) for (const m of line) if (m.task === "hold" && !m.fight && !(m.speed > 1.9)) { m.ordered ??= b.now + m.rank * 0.16; if (b.now > m.ordered) m.alert = b.now + 0.4; }
    // the line lets go of its places once it has met them
    if (w.contact && b.now > w.contact + 2.5) for (const m of line) if (m.task === "hold" && !m.fight && r() < dt * (0.12 + 0.3 / (1 + (m.rank || 0)))) m.task = "seek";

    { const g = w.general; if (!g.fall && !g.fight && !g.within && !["inside", "back"].includes(g.task) && !w.duel) { let best = null, far = 5; for (const n of foes) { if (n.fight || n.task === "flee") continue; const d = Math.hypot(n.x - g.x, n.z - g.z); if (d < far) { far = d; best = n; } } if (best) { b.pair(g, best); g.task = "fight"; } else if (g.task === "stand") g.task = "hold"; } }
    archers(dt); band(dt); people(dt); natures(dt); chief(dt); runners(dt); if (w.shutting) shutGate(dt, foes);
    // second choice
    const rested = !w.askedAt || b.now > w.askedAt + 7.5;
    if (!tell.waiting?.() && !w.asked2 && w.asked >= 1 && !w.over) {
      if (w.shutting) { if (w.gate < 0.1 && b.now > w.closedAt + 9) (w.asked2 = 1), ask("“They’re at the granary and they’re breaking the gate. My men can hear it all from in here.”", ["out", "wait"]); }
      else if (w.band.some((m) => !m.fall && m.x > -112) && w.contact && b.now > w.contact + 3) (w.asked2 = 1), ask("“Some of them have gone round us with torches. They’re making for the granary, and there are still people in the market.”", greedy ? ["grain", "stay", "gold"] : ["grain", "people", "stay"]);
    }
    const us = fighters(), start = ours + bows, late = b.now > 135; w.ours = us.length; w.theirs = foes.length;
    // two more, when there's a reason for them
    if (!tell.waiting?.() && !w.over && rested && w.contact && !w.shutting && w.asked) {
      const c = w.chief, seen = c && !c.fall && !c.gone && c.x > LINE - 20; if (!w.askedChief && seen && b.now > w.contact + 8 && us.length > start * 0.25) { w.askedChief = 1; w.askedChiefAt = b.now; const able = w.speaker() === w.general && !w.general.within; ask(none ? "“The man in the white cloak is their chief. They all look to him.”" : "“The one in the white cloak is their chief. His men go wherever he goes.”", [...(able && !greedy ? ["duel"] : []), ...(alive((m) => m.role === "archer").length > 3 ? ["arrows"] : []), "ignore"]); }
      else if (!w.askedFew && us.length < start * 0.5 && foes.length > us.length * 0.9) { w.askedFew = 1; ask("“Half of us are down, and they’re still coming.”", [...(proud ? [] : ["back"]), ...(alive((m) => m.role === "archer").length > 3 ? ["axes"] : []), "stand"]); }
    }
    if (!tell.waiting?.() && w.over && w.won && !w.askedRun && b.now > w.over + 1.2 && us.length > 10) { w.askedRun = 1; if (nature === "vicious") { w.wild = true; chase(0.75); } ask(nature === "vicious" ? "“They’re running, and our men are already after them. I don’t think they can hear me.”" : "“They’re running. We could catch some of them before they reach the river.”", ["chase", "captives", "letgo"]); }
    // who gives in first
    if (!w.over && w.arrived() && b.now > 24 && !(w.duel && b.now < w.askedChiefAt + 18)) { // everybody waits for those two
      if (foes.length < total * (w.chiefDown ? 0.46 : 0.3) || (late && us.length * 2 > foes.length) || (w.waiting && b.now > w.waiting)) { w.over = b.now; w.won = !w.waiting; for (const m of foes) flee(m); if (w.waiting) w.gateGoal = 1; tell.happen(w.won ? "won" : "left"); }
      else if (!(w.shutting && !w.out) && (late || us.length < start * 0.2)) { w.over = b.now; w.won = false; b.nobodySafe = true; tell.happen("lost"); for (const m of us) if (!m.fight) { m.task = "inside"; m.goal = [LINE - 32 + r.between(0, 60), -40 - r() * 30, 4.6]; m.goal.done = () => (m.gone = true); } b.press[THEIRS] = [GATE - 13, 0, 10, 10]; for (const m of foes) if (!m.band && !m.fight) { m.goal = [GATE - 9 + r.between(-6, 0), r.between(-6, 6), 3.8]; m.goal.done = () => { m.idle = "cheer"; m.time = 0; m.task = "cheer"; }; } w.burnTemple = b.now + 5; }
    }
    if (w.burnTemple && b.now > w.burnTemple) { w.burnTemple = 0; for (const [x, z] of F.ruin) w.burning.push({ at: [x, 1, z], size: 2.4, since: b.now }); }
    if (w.over) {
      if (w.won) for (const m of us) { if (m.fight || m.act) continue; if (m.task === "seek" || m.task === "charge" || m.task === "hold" || (m.task === "chase" && b.now > w.chasing + 12)) { if (!m.near && !m.cheers && b.now > w.over + 1 + m.seed * 3) { m.cheers = true; m.task = "cheer"; m.want = WEST; if (m.seed < 0.75) m.idle = "cheer"; } } }
      else for (const f of foes) { if (!w.waiting && f.task === "seek" && !f.fight && !f.goal && !f.cheers && r() < dt) { f.cheers = true; f.goal = [GATE - 11 - r() * 14, r.between(-9, 9), 3.4]; f.goal.done = () => { f.task = "cheer"; f.idle = "cheer"; }; } }
      if (b.now > (w.askedRun && w.askedAt > w.over ? w.askedAt + (w.chasing ? 15 : 10) : w.over + 11) && !w.done && !tell.waiting?.()) { w.done = true; tell.end(result()); }
    }
  }
  b.parted = (f) => { const k = b.fights.indexOf(f); if (k >= 0) b.fights.splice(k, 1); f.clash = null; for (const q of f.men) { q.fight = q.foe = q.look = null; q.leanTo = 0; if (q.hold) q.hold.on = false; if (!q.fall) q.task = q.role === "general" ? "hold" : "seek"; } };
  const each = (every, name) => (b.now > (w["t" + name] || 0) ? ((w["t" + name] = b.now + every), true) : false);
  /** What each kind of men does without being told */
  function natures(dt) {
    if (nature === "brothers" && each(0.3, "brothers")) for (const m of b.men) { // the man beside you
      if (m.side !== OURS || m.gone || (m.fall && !m.down) || !(m.fight || m.down) || m.role === "town") continue; const by = b.men.find((n) => n !== m && n.side === OURS && !n.fall && !n.gone && !n.within && n.role === "fighter" && Math.hypot(n.x - m.x, n.z - m.z) < 2.3 && (n.rescues || 0) < b.now); if (!by) continue;
      if (m.down) { m.upAt = Math.min(m.upAt, b.now + 0.5); if (!by.fight && m.fight) { const foe = m.foe; b.parted(m.fight); b.pair(by, foe); by.rescues = b.now + 4; b.count.rescued = (b.count.rescued || 0) + 1; } } else if (w.told !== "charge" && r() < 0.22) { m.guarded = b.now + 0.4; } }
    if (nature === "late" && !w.over && w.contact && b.men.length && b.lost[OURS] > (ours + bows) * 0.2) for (const m of us_()) if (r() < dt * 0.045) { m.task = "desert"; m.goal = [F.shelter[0][0], F.shelter[0][1] * (m.seed < 0.5 ? 1 : -1), 4.6]; m.goal.done = () => { m.goal = [F.away[0], F.away[1], 4.4]; m.goal.done = () => { m.gone = true; }; }; w.deserted++; }
    if (nature === "vicious" && each(0.4, "vicious")) for (const m of b.men) if (m.side === THEIRS && m.down) m.upAt += 0.25; // nobody gets up again beside them
  }
  function chief() {
    const c = w.chief, g = w.general; if (!c || c.gone) return; if (c.fall && !c.down && !w.chiefDown) { w.chiefDown = b.now; b.power[THEIRS] *= 0.86; tell.happen("chief", c); }
    if (g.fall && !g.down && !w.generalDown) { w.generalDown = b.now; b.power[OURS] *= 0.85; tell.happen("general", g); }
    if (w.duel && !c.fall && !g.fall) { if (w.over) { w.duel = false; return; } if (g.fight && g.foe !== c) b.parted(g.fight); if (c.fight && c.foe !== g) b.parted(c.fight); if (!g.fight) { const d = Math.hypot(c.x - g.x, c.z - g.z); if (d < 3.2) { const f = b.pair(g, c); f.sworn = f.mortal = true; tell.happen("duel", g, c); } else { const x = (c.x + g.x) / 2, z = (c.z + g.z) / 2; for (const m of [g, c]) { m.task = "meet"; m.goal = [x, z, 4.6, 0.6]; } } } } else if (w.duel) { w.duel = false; for (const m of [g, c]) if (!m.fall) m.task = m === g ? "hold" : "seek"; if (!g.fall) g.post = [g.x, g.z, WEST]; }
  }
  /** Those who chase, and those who run */
  function runners(dt) {
    // when hardly anybody is left standing below, the archers come down from the wall to help
    if (set.wall && !w.over && w.contact && alive((m) => m.high).length && alive((m) => m.side === OURS && m.role === "fighter" && !m.high).length < 6) for (const m of alive((m) => m.high && m.role === "archer")) { m.role = "fighter"; m.draw = 0; laysDownBow(m); m.weapon = r.pick(["axe", "khopesh"]); m.task = "seek"; m.near = null; }
    for (const m of b.men) if (m.high && !m.fall && (m.task !== "hold" || m.role !== "archer")) { m.x += dt * 2.4; if (m.x > WALL + 1.8) { m.high = false; m.way = null; } } // down from the wall, on its inner side
    if (w.chasing && b.now < w.chasing + 12) for (const m of b.men) { if (m.side !== OURS || m.task !== "chase" || m.fall || m.fight || m.act) continue; if (m.x < F.camp - 30) { m.task = "seek"; continue; }
      let best = null, far = 60; for (const n of b.men) { if (n.side !== THEIRS || n.fall || n.gone || n.fight || n.task !== "flee") continue; const d = Math.hypot(n.x - m.x, n.z - m.z); if (d < far) { far = d; best = n; } } if (!best) { m.goal = null; if (b.now > w.chasing + 4) m.task = "seek"; continue; }
      if (far < 1.9 && b.now > (m.next || 0)) { m.next = b.now + 1.4; if (r() < 0.45 && best.weapon) { best.goal = null; b.pair(m, best); } else b.strike(m, best); } else m.goal = [best.x + (best.vx || 0) * 0.4, best.z + (best.vz || 0) * 0.4, 6.1, 0.4]; }
    for (const m of b.men) { if (m.gone || m.fall) continue; if (w.over && w.won && m.side === THEIRS && m.task !== "flee" && m.task !== "yield" && !m.fight) flee(m);
      if (m.noWay && m.goal && m.side === THEIRS) { m.noWay = false; m.goal = null; if (m.task !== "band" && m.task !== "flee") m.task = "seek"; } else if (m.noWay && m.goal && m.role !== "town" && (m.task === "inside" || m.task === "carry")) { m.noWay = false; m.goal = null; m.task = "seek"; } else if (m.noWay && m.goal && m.role === "town") { m.noWay = false; m.goal = [F.away[0], F.away[1], 4]; m.goal.done = () => { w.saved++; m.gone = true; }; } }
  }
  function flee(m) { if (m.gone || m.fall) { if (m.down) m.upAt = Math.min(m.upAt, b.now + 0.6); return; } m.hold && (m.hold.on = false); m.leanTo = 0; if (m.fight) m.fight.clash = null; if (m.fight) { const f = m.fight, o = m.foe; b.fights.splice(b.fights.indexOf(f), 1); for (const q of [m, o]) { q.fight = null; q.foe = null; q.look = null; if (!q.fall) q.task = "seek"; } } m.task = "flee"; m.idle = null; m.goal = [F.camp - 18 + r.between(-15, 10), m.band ? F.flank[0][1] : r.between(-9, 9), 4.9]; m.goal.done = () => { m.goal = [F.quay, r.between(-8, 8), 4.6]; m.goal.done = () => b.leave(m); }; }

  const laysDownBow = (m) => { if (m.weapon === "bow") throwAway(b, m, "R", [0, 0.4, 0]); };
  const markOf = (m, t) => { const d = Math.hypot(t.x - m.x, t.z - m.z); return [t.x - m.x, d * Math.min(0.42, d * 0.005) + (m.high ? -1.5 : 0), t.z - m.z]; };
  function archers() {
    for (const m of b.men) {
      if (m.role !== "archer" || m.fall || m.gone) continue;
      if (m.draw > 0) {
        const t = m.target, before = m.draw; m.draw += b.step1 * m.tempo;
        if (before < SHOT.release && t && !t.fall && !t.gone) m.mark = markOf(m, t); // he follows his man while he draws
        if (before < SHOT.release && m.draw >= SHOT.release) {
          const d = Math.hypot(t.x - m.x, t.z - m.z), ahead = Math.min(1.6, d / 40), p = m.leaves || m.at.slice(3, 6);
          b.shoot(p[0], p[1], p[2], t.x + (t.vx || 0) * ahead + r.between(-1, 1) * d * 0.028, t.y + 1, t.z + (t.vz || 0) * ahead + r.between(-1, 1) * d * 0.028, OURS); tell.happen("bow", m, t, p.slice());
        }
        if (m.draw >= SHOT.lowered) { m.draw = 0; m.nextShot = b.now + r.between(0.1, 2.6); }
        continue;
      }
      if (m.task !== "hold" || m.speed > 0.6) continue;
      let close = null, far = 5; const reach = m.high ? 95 : 88, some = [];
      for (const n of b.men) { if (n.side !== THEIRS || n.fall || n.gone) continue; const d = Math.hypot(n.x - m.x, n.z - m.z); if (d < far && !m.high) { far = d; close = n; } if (d < reach && d > 6 && !n.fight) some.push(n); }
      if (close && !m.fight) { laysDownBow(m); m.weapon = r.pick(["axe", "khopesh"]); m.role = "fighter"; m.task = "seek"; m.draw = 0; continue; }
      if (some.length && b.now > m.nextShot) { const c = w.chief, aim = w.marked > b.now && c && !c.fall && !c.gone && Math.hypot(c.x - m.x, c.z - m.z) > 5; const t = aim ? c : some[Math.floor(r() * some.length)]; m.target = t; m.mark = markOf(m, t); m.taut = true; m.draw = 0.01; }
    }
  }
  function band() {
    for (const m of w.band) {
      if (m.fall || m.gone || m.fight || m.task === "flee" || m.task === "yield") continue;
      let near = null, far = 3; for (const n of b.men) { if (n.side !== OURS || n.fall || n.gone || n.fight || n.role === "general") continue; const d = Math.hypot(n.x - m.x, n.z - m.z); if (d < far) { far = d; near = n; } }
      if (near && near.role === "fighter") { m.goal = null; m.task = "seek"; b.pair(near, m); m.task = "fight"; continue; } if (near && near.role === "town" && !m.act && far < 1.7) { b.strike(m, near); w.townDead++; near.doomed = true; }
      if (m.task === "seek" && !m.goal) { m.task = "band"; yard(m, 10, 3); }
      if (m.at_grain && w.grain > 0 && r() < b.step1 * 0.13) { const g = GRAIN[5 - w.grain]; w.grain--; w.burning.push({ at: [g[0], 2, g[1]], size: 2.6, since: b.now }); act(m, "swing", {}); tell.happen("fire", m); }
      if (m.at_grain && w.grain === 0 && !m.goal) { m.goal = [F.flank[0][0] - 20 + r.between(-20, 20), F.flank[0][1] + r.between(-3, 3), 3.4]; m.goal.done = () => { m.load = true; m.at_grain = false; }; }
    }
  }
  function people() {
    for (const m of w.town) {
      if (m.fall || m.gone || m.off || m.doomed) continue; if (w.shelter) m.start = Math.min(m.start, b.now); if (b.now < m.start) continue; m.off = true;
      const [s0, s1] = F.shelter; m.goal = [s0[0], s0[1] + m.seed * 3, 4 + m.seed]; m.goal.done = () => { const inTemple = w.gate > 0.5 && (w.shelter || m.seed < 0.5); m.goal = inTemple ? [GATE - 10, m.seed * 4 - 2, 4] : [s1[0], s1[1], 4]; m.goal.done = () => { m.goal = inTemple ? [HALL.x0 + 3 + m.seed * 30, m.seed * 4 - 2, 3.4] : [F.away[0], F.away[1], 4]; m.goal.done = () => { w.saved++; m.gone = true; }; }; };
    }
  }
  function shutGate(dt, foes) {
    if (w.out) return; const late = alive((m) => m.side === OURS && m.role !== "town" && !m.within && !m.high); for (const m of late) if (!m.fight && m.task !== "inside") goIn(m);
    if (!w.closedAt) { const close = foes.some((m) => m.x > GATE - 16 && Math.abs(m.z) < 8), left = late.filter((m) => m.x < GATE + 2).length; if (left < 3 || close || b.now > 40) { w.gateGoal = 0; w.closedAt = b.now + 2.8; for (const m of late) if (m.x < GATE) { m.task = "seek"; m.goal = null; } } }
    b.press[THEIRS] = [GATE - 11, 0, 6, 9];
    for (const m of foes) { if (m.band || m.fight || m.act || m.task === "flee") continue; if (m.task === "charge" || (m.task === "seek" && !m.near)) { if (m.seed < 0.45) { if (!m.battering) { m.battering = true; m.goal = [GATE - 2.4 - ((m.seed * 97) % 1) * 5, (((m.seed * 41) % 1) - 0.5) * 7.4, 4]; m.goal.done = () => (m.want = EAST); } else if (!m.goal && m.x > GATE - 6 && r() < dt * 0.7) { m.want = EAST; const hit = act(m, r.pick(["chop", "chop2", "swing"]), {}); b.events.push({ at: b.now + hit, do: () => tell.happen("gate", m) }); } } else if (!m.loots) { m.loots = true; m.goal = [r.between(LINE, GATE - 27), r.between(-9, 9), 3.6]; m.goal.done = () => { m.goal = [r.between(F.market.x0, F.market.x1), r.between(F.market.z0, F.market.z1), 3.4]; }; } } }
  }
  function result() {
    const lost = b.men.length && [...b.men].filter((m) => m.side === OURS && m.fall && !m.down && m.role !== "town").length, start = ours + bows;
    return { won: w.won, waited: !!w.waiting, lost: Math.max(lost, b.lost[OURS] - w.townDead), start, killed: b.lost[THEIRS], total, grain: w.grain, deserted: w.deserted, stolen: w.stolen || 0, broke: w.broke || 0, stayed: w.stayed || 0, prisoners: w.prisoners, chief: w.chiefDown ? (w.chief.slainBy || "ours") : "", general: !!w.generalDown, none, wild: !!w.wild, chased: !!w.chasing, town: w.townDead, gold: w.gold, choices: w.choices };
  }
  const step = b.step; b.step = (dt) => { if (!(dt > 0)) return; b.step1 = dt; step(dt); }; return w;
}

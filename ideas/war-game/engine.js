// The war game's rules, with no drawing in them, so they can be tested and reused.
// The board is the senet board turned into a field: three lanes, ten squares long.
// Side 0 (you) marches from row 0 to row 9. Side 1 (them) marches the other way.
(function (root) {
  const ROWS = 10,
    LANES = 3,
    HEART = 7,
    SUNSET = 12;
  // attack, defence
  const TROOPS = {
    spear: { n: "Spearmen", atk: 2, def: 3 },
    bow: { n: "Archers", atk: 1, def: 1 },
    car: { n: "Chariots", atk: 4, def: 1 },
  };
  // s sand, h hill, m mud, r reeds
  const GROUND = {
    s: { n: "Open sand", cost: 1 },
    h: { n: "Hill", cost: 2, noCar: 1 },
    m: { n: "Mud", cost: 2, noCar: 1 },
    r: { n: "Reeds", cost: 2, noCar: 1 },
  };
  // Three wells in the middle. Whoever holds fewer of them loses heart at the end of each round: men need water.
  const other = (s) => 1 - s,
    fwd = (s) => (s ? -1 : 1);
  const inside = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < LANES;
  const ground = (st, r, c) => st.map[r][c];
  const live = (u) => !u.dead && !u.gone && !u.late;
  const at = (st, r, c) => st.u.find((u) => live(u) && !u.hid && u.r === r && u.c === c);

  // Two companies side by side cover each other (senet's pair rule).
  const paired = (st, u) =>
    st.u.some((v) => v !== u && live(v) && !v.hid && v.s === u.s && v.r === u.r && Math.abs(v.c - u.c) === 1);
  const helpers = (st, a, d) =>
    st.u.filter(
      (v) => v !== a && live(v) && !v.hid && v.s === a.s && Math.abs(v.r - d.r) + Math.abs(v.c - d.c) === 1,
    ).length;

  function strength(st, a, d) {
    const A = [["" + TROOPS[a.t].n, TROOPS[a.t].atk]],
      D = [[TROOPS[d.t].n, TROOPS[d.t].def]];
    if (a.t === "car" && ground(st, d.r, d.c) !== "s") A.push(["Wheels are no use there", -2]);
    if (a.t === "car" && d.t === "spear" && a.r !== d.r && !d.hurt) A.push(["Horses shy from spears", -1]);
    const h = helpers(st, a, d);
    if (h) A.push([h > 1 ? "Two more of yours beside them" : "Another company beside them", Math.min(h, 2)]);
    if (a.rise) A.push(["Out of hiding", 2]);
    if (a.hurt) A.push(["Already hurt", -1]);
    if (ground(st, a.r, a.c) === "m") A.push(["Attacking out of mud", -1]);
    if (paired(st, d)) D.push(["Shoulder to shoulder", 1]);
    if (ground(st, d.r, d.c) === "h") D.push(["On the hill", 1]);
    if (d.hurt) D.push(["Already hurt", -1]);
    const sum = (l) =>
      Math.max(
        0,
        l.reduce((x, y) => x + y[1], 0),
      );
    return { a: sum(A), d: sum(D), A, D };
  }
  // win: they are hurt and driven back. rout: they break. even: both hurt. lose: you are hurt.
  function outcome(st, a, d) {
    const s = strength(st, a, d),
      x = s.a - s.d;
    return Object.assign(s, { res: x >= 3 ? "rout" : x > 0 ? "win" : x === 0 ? "even" : "lose" });
  }
  const costOf = (st, u, r, c) => {
    const g = GROUND[ground(st, r, c)];
    return u.t === "car" && g.noCar ? 99 : g.cost;
  };
  const range = (st, u) => 2 + (ground(st, u.r, u.c) === "h" ? 1 : 0);

  function actions(st, s, steps) {
    const out = [];
    for (const u of st.u) {
      if (!live(u) || u.s !== s) continue;
      if (u.hid) {
        if (st.round >= 2 && !at(st, u.r, u.c)) out.push({ k: "rise", u: u.id, r: u.r, c: u.c, cost: 0 });
        continue;
      }
      const f = fwd(s);
      for (const [dr, dc] of [
        [f, 0],
        [0, 1],
        [0, -1],
        [-f, 0],
      ]) {
        const r = u.r + dr,
          c = u.c + dc;
        if (r === (s ? -1 : ROWS)) {
          out.push({ k: "camp", u: u.id, cost: 1 });
          continue;
        }
        if (!inside(r, c)) continue;
        const v = at(st, r, c);
        if (v) {
          if (v.s !== s && !u.done) out.push({ k: "hit", u: u.id, v: v.id, r, c, cost: 1 });
          continue;
        }
        const k = costOf(st, u, r, c);
        if (k < 99) out.push({ k: "go", u: u.id, r, c, cost: k });
        if (u.t === "car" && k < 99) {
          const r2 = r + dr,
            c2 = c + dc;
          if (inside(r2, c2) && !at(st, r2, c2) && costOf(st, u, r2, c2) < 99)
            out.push({ k: "go", u: u.id, r: r2, c: c2, via: [r, c], cost: 1 });
        }
      }
      if (u.t === "bow" && !u.done)
        for (const [dr, dc] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          for (let i = 1; i <= range(st, u); i++) {
            const r = u.r + dr * i,
              c = u.c + dc * i;
            if (!inside(r, c)) break;
            const v = at(st, r, c);
            if (!v) continue;
            if (v.s !== s && ground(st, r, c) !== "r" && !paired(st, v))
              out.push({ k: "shoot", u: u.id, v: v.id, r, c, cost: 2 });
            break;
          }
    }
    return out.filter((a) => a.cost <= steps);
  }
  const loseHeart = (st, s, n) => {
    st.heart[s] = Math.max(0, st.heart[s] - n);
  };
  function kill(st, u) {
    u.dead = 1;
    loseHeart(st, u.s, 2);
  }
  // Returns true if the company breaks.
  function hurt(st, u) {
    if (u.beer) {
      u.beer = 0;
      return false;
    }
    if (u.hurt) {
      kill(st, u);
      return true;
    }
    u.hurt = 1;
    return false;
  }

  // Does the action on st itself, and returns a short account of it for the screen.
  function act(st, a) {
    const u = st.u.find((x) => x.id === a.u),
      ev = { k: a.k, u: u.id };
    st.steps -= a.cost;
    if (a.k === "rise") {
      u.hid = 0;
      u.rise = 1;
    } else if (a.k === "camp") {
      u.gone = 1;
      ev.camp = 1;
      loseHeart(st, other(u.s), 3);
    } else if (a.k === "go") {
      for (const [r, c] of [...(a.via ? [a.via] : []), [a.r, a.c]]) {
        const h = st.u.find((v) => live(v) && v.hid && v.s !== u.s && v.r === r && v.c === c);
        if (h) {
          h.hid = 0;
          ev.trap = h.id;
          u.done = 1;
          ev.broke = hurt(st, u);
          break;
        }
        u.r = r;
        u.c = c;
      }
    } else if (a.k === "shoot") {
      const v = st.u.find((x) => x.id === a.v);
      u.done = 1;
      ev.v = v.id;
      ev.broke = hurt(st, v);
    } else if (a.k === "hit") {
      const v = st.u.find((x) => x.id === a.v),
        o = outcome(st, u, v);
      u.done = 1;
      ev.v = v.id;
      ev.res = o.res;
      ev.a = o.a;
      ev.d = o.d;
      const dr = v.r - u.r,
        dc = v.c - u.c,
        from = [v.r, v.c];
      u.rise = 0;
      if (o.res === "rout") {
        kill(st, v);
        ev.broke = true;
      } else if (o.res === "win") {
        ev.broke = hurt(st, v);
        if (!ev.broke) {
          const r = v.r + dr,
            c = v.c + dc;
          if (!inside(r, c) || at(st, r, c) || costOf(st, v, r, c) === 99) {
            kill(st, v);
            ev.broke = ev.cornered = true;
          } else {
            v.r = r;
            v.c = c;
          }
        }
      } else if (o.res === "even") {
        ev.broke = hurt(st, v);
        ev.self = hurt(st, u);
      } else ev.self = hurt(st, u);
      if ((o.res === "win" || o.res === "rout") && !(u.t === "car" && costOf(st, u, ...from) === 99)) {
        u.r = from[0];
        u.c = from[1];
      }
    }
    return ev;
  }
  const toss = (rng) => [0, 0, 0, 0].map(() => (rng() < 0.5 ? 1 : 0));
  const count = (t) => t.reduce((a, b) => a + b, 0) || 5;
  // How often the other side's commander misjudges. Small is sharp.
  const COMMANDERS = { green: 22, steady: 10, sharp: 1 };
  const OFFICERS = 2; // steps the officers manage whatever the sticks say

  function begin(st, s, steps) {
    st.turn = s;
    st.steps = steps;
    for (const u of st.u)
      if (u.s === s) {
        u.done = 0;
        u.rise = 0;
      }
  }
  // Companies that were sent the wrong way come back at the start of their side's turn.
  function arrive(st, s) {
    const back = [];
    for (const u of st.u)
      if (u.s === s && u.late && !u.dead && st.round >= u.late) {
        const home = s ? ROWS - 1 : 0;
        for (const c of [u.c, 1, 0, 2])
          if (!at(st, home, c) && costOf(st, u, home, c) < 99) {
            u.late = 0;
            u.r = home;
            u.c = c;
            back.push(u.id);
            break;
          }
      }
    return back;
  }
  function winner(st) {
    if (st.heart[1] <= 0) return 0;
    if (st.heart[0] <= 0) return 1;
    if (st.round > SUNSET) return st.heart[0] > st.heart[1] ? 0 : st.heart[1] > st.heart[0] ? 1 : 2;
    return -1;
  }
  const held = (st, s) =>
    st.wells.filter(([r, c]) => {
      const u = at(st, r, c);
      return u && u.s === s;
    }).length;
  // Call when both sides have moved. Says who went thirsty: 0, 1 or -1 for nobody.
  function endRound(st) {
    const a = held(st, 0),
      b = held(st, 1);
    st.round++;
    if (a === b) return -1;
    const s = a > b ? 1 : 0;
    loseHeart(st, s, 1);
    return s;
  }
  const copy = (st) => ({ ...st, heart: st.heart.slice(), u: st.u.map((u) => ({ ...u })) });

  function score(st, s) {
    let x = (st.heart[s] - st.heart[1 - s]) * 9;
    if (st.heart[1 - s] <= 0) x += 500;
    if (st.heart[s] <= 0) x -= 500;
    const wd = held(st, s) - held(st, 1 - s);
    x += wd * 3.2 + Math.sign(wd) * 4;
    for (const [r, c] of st.wells)
      for (const u of st.u)
        if (live(u) && !u.hid)
          x -= (u.s === s ? 1 : -1) * Math.min(4, Math.abs(u.r - r) + Math.abs(u.c - c)) * 0.22;
    for (const u of st.u) {
      if (!live(u) || u.hid) continue;
      const m = u.s === s ? 1 : -1,
        adv = u.s ? ROWS - 1 - u.r : u.r;
      x -= m * (u.hurt ? 4 : 0);
      x += m * adv * 0.12;
      if (paired(st, u)) x += m * 0.7;
      if (ground(st, u.r, u.c) === "h") x += m * 0.6;
      if (adv >= 6 && ![...Array(ROWS - 1 - adv)].some((_, i) => at(st, u.r + fwd(u.s) * (i + 1), u.c)))
        x += m * (adv - 5) * 1.6;
      for (const v of st.u)
        if (live(v) && !v.hid && v.s !== u.s) {
          const d = Math.abs(v.r - u.r) + Math.abs(v.c - u.c),
            reach = v.t === "car" ? 4 : 2;
          if (d > reach) continue;
          const o = outcome(st, v, u).res,
            w = (d === 1 ? 1 : 0.55) * (v.s === s ? 0.55 : 1); // the side about to move is the other one
          if (o === "rout") x -= m * 9 * w;
          else if (o === "win") x -= m * (u.hurt ? 8 : 4) * w;
          else if (o === "lose") x += m * 0.5 * w;
          if (v.t === "bow" && d <= 2 && (v.r === u.r || v.c === u.c) && !paired(st, u))
            x -= m * (u.hurt ? 7 : 2.5) * w;
        }
    }
    return x;
  }
  // Looks for the best use of a whole turn's steps. noise makes a weaker commander.
  function plan(st, s, rng = Math.random, width = 14, noise = 0.8) {
    // side s can't see the other side's hidden company
    const v = copy(st);
    v.u = v.u.filter((u) => !(u.hid && u.s !== s));
    let beam = [{ st: v, acts: [], x: score(v, s) }],
      best = beam[0];
    for (let i = 0; i < 9 && beam.length; i++) {
      const next = [],
        seen = new Set();
      for (const b of beam)
        for (const a of actions(b.st, s, b.st.steps)) {
          const n = copy(b.st);
          act(n, a);
          const key =
            n.steps +
            "|" +
            n.u.map((u) => [u.r, u.c, u.hurt, u.dead, u.gone, u.done, u.hid].join()).join(";");
          if (seen.has(key)) continue;
          seen.add(key);
          next.push({ st: n, acts: [...b.acts, a], x: score(n, s) + rng() * noise });
        }
      next.sort((a, b) => b.x - a.x);
      beam = next.slice(0, width);
      if (beam[0] && beam[0].x > best.x + 0.01) best = beam[0];
    }
    return best.acts;
  }

  // ---------- Fields, plans and the start of a battle ----------
  // Rows are written from their side (row 9) down to yours (row 0), as the board stands on a phone.
  const FIELDS = {
    wadi: {
      n: "The dry wadi",
      place: "Kush",
      who: "the men of Kush",
      map: ["sss", "shs", "sss", "hsr", "rss", "ssr", "rsh", "sss", "shs", "sss"],
      foe: ["spear", "bow", "spear", "bow", "bow"],
      plans: ["hide", "dawn"],
      wells: [
        [5, 0],
        [4, 1],
        [5, 2],
      ],
    },
    flood: {
      n: "The flooded fields",
      place: "Herakleopolis",
      who: "the rebel lords",
      map: ["sss", "rsm", "mmm", "mrs", "smm", "mms", "mrm", "mms", "msr", "sss"],
      foe: ["spear", "spear", "bow", "spear", "bow"],
      plans: ["hide", "boat"],
      wells: [
        [5, 0],
        [4, 1],
        [5, 2],
      ],
    },
    plain: {
      n: "The western plain",
      place: "Sais",
      who: "the Libyan chiefs",
      map: ["sss", "sss", "hss", "ssr", "sss", "sss", "rss", "ssh", "sss", "sss"],
      foe: ["car", "spear", "car", "bow", "spear"],
      plans: ["dawn", "hide"],
      wells: [
        [5, 0],
        [4, 1],
        [5, 2],
      ],
    },
  };
  const rowsOf = (f) => FIELDS[f].map.map((x) => x.split("")).reverse();
  // where the companies line up: spears in front, then the rest behind
  function lineup(ts, s, map) {
    const front = s ? 8 : 1,
      back = s ? 9 : 0,
      spots = [],
      out = [],
      ok = (t, r, c) => !(t === "car" && GROUND[map[r][c]].noCar);
    for (const r of [front, back]) for (const c of [1, 0, 2]) spots.push([r, c]);
    const order = ts
      .map((t, i) => i)
      .sort((a, b) => ({ spear: 0, car: 1, bow: 2 })[ts[a]] - { spear: 0, car: 1, bow: 2 }[ts[b]]);
    for (const i of order) {
      const k = spots.findIndex(([r, c]) => ok(ts[i], r, c));
      out[i] = spots.splice(k, 1)[0];
    }
    return out;
  }
  // how: "none" (no trick), "works", "betrayed" (they knew), "fooled" (they were told a lie)
  function setup({
    field,
    troops,
    plan: trick = null,
    how = "none",
    scout = 0,
    fires = 0,
    beer = 0,
    sulk = 0,
  }) {
    const map = rowsOf(field),
      wells = FIELDS[field].wells,
      foe = FIELDS[field].foe,
      u = [],
      st = {
        field,
        map,
        wells,
        u,
        heart: [HEART, HEART],
        round: 1,
        turn: 0,
        steps: 0,
        again: fires ? 1 : 0,
        first: 0,
        bonus: 0,
        notes: [],
      };
    wells.forEach(([r, c]) => {
      map[r][c] = "s";
    });
    lineup(troops, 0, map).forEach(([r, c], i) => u.push({ id: "a" + i, s: 0, t: troops[i], r, c }));
    lineup(foe, 1, map).forEach(([r, c], i) =>
      u.push({ id: "b" + i, s: 1, t: foe[i], r, c, seen: scout ? 1 : 0 }),
    );
    if (beer) for (const x of u) if (x.s === 0 && x.t === "spear") x.beer = 1;
    const pickOne = () =>
      u.find((x) => x.s === 0 && x.t === "spear" && !x.moved) ||
      u.find((x) => x.s === 0 && x.t === "bow") ||
      u[0];
    const good = how === "works" || how === "fooled";
    if (trick === "hide") {
      const x = pickOne(),
        reeds = [];
      map.forEach((l, r) =>
        l.forEach((g, c) => {
          if (g === "r" && r >= 4 && r <= 6) reeds.push([r, c]);
        }),
      );
      const [r, c] = reeds[reeds.length - 1];
      if (good) Object.assign(x, { r, c, hid: 1, moved: 1 });
      if (how === "betrayed") {
        const e = u.find((y) => y.s === 1 && y.t === "spear");
        x.moved = 1;
        x.beer = 0;
        x.r = r;
        x.c = c;
        x.hid = 0;
        kill(st, x);
        Object.assign(e, { r, c, seen: 1 });
      }
    }
    if (trick === "dawn") {
      if (good) st.bonus = 5;
      if (how === "betrayed") {
        st.first = 1;
        st.bonus = 5;
      }
    }
    if (trick === "boat") {
      for (const c of [0, 1]) {
        const x = pickOne();
        x.moved = 1;
        if (good) {
          x.r = 6;
          x.c = c;
        }
        if (how === "betrayed") {
          x.late = 4;
          if (!c) {
            x.hurt = 1;
            x.beer = 0;
          }
        }
      }
    }
    if (how === "fooled")
      u.filter((x) => x.s === 1)
        .slice(0, 2)
        .forEach((x) => {
          x.late = 5;
        });
    if (sulk) {
      const x = u.filter((y) => y.s === 0 && !y.moved && !y.hid).pop();
      x.late = 4;
    }
    return st;
  }

  // ---------- The spy ----------
  // Three things can be found out. Each fits two of the four people, and any two of them leave one name.
  const CLUES = ["pot", "gate", "boat"];
  const FITS = {
    pot: [
      [0, 1],
      [2, 3],
    ],
    gate: [
      [0, 2],
      [1, 3],
    ],
    boat: [
      [0, 3],
      [1, 2],
    ],
  };
  const clue = (k, spy) => FITS[k].find((p) => p.includes(spy));

  const api = {
    held,
    endRound,
    ROWS,
    LANES,
    HEART,
    SUNSET,
    OFFICERS,
    COMMANDERS,
    TROOPS,
    GROUND,
    FIELDS,
    CLUES,
    FITS,
    clue,
    ground,
    live,
    at,
    paired,
    strength,
    outcome,
    actions,
    act,
    toss,
    count,
    begin,
    arrive,
    winner,
    copy,
    score,
    plan,
    setup,
    range,
    inside,
  };
  if (typeof module !== "undefined") module.exports = api;
  else root.War = api;
})(typeof window === "undefined" ? globalThis : window);

{
  const $ = (id) => document.getElementById(id),
    W = window.War,
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const show = (id) => {
    for (const s of ["muster", "night", "war", "end"]) $(s).hidden = s !== id;
    if (id !== "war") scrollTo(0, 0);
  };
  const any = (l) => l[(Math.random() * l.length) | 0];

  // ---------- Drawing ----------
  // One painted man, feet at 0,0, facing right.
  const man = (x, skin, kilt, extra = "") =>
    `<g transform="translate(${x} 0)">${extra}<path d="M-3-18-9 0h-4M3-18 8-9 11 0H7" fill="none" stroke="${skin}" stroke-width="4.500" stroke-linejoin="round"/><path d="M-6-32H6L8-15H-8Z" fill="${kilt}"/><path d="M-9-47H9L5-31H-5Z" fill="${skin}"/><circle cx="1" cy="-54" r="6" fill="${skin}"/><path d="M-7-48C-9-63 5-65 7-56L1-57-1-48Z" fill="#1d1510"/></g>`;
  function men(t, side) {
    const skin = side ? "#5b3320" : "#a5512c",
      kilt = side ? "#c0432a" : "#fbf4e2",
      hide = side ? "#1d1510" : "#c9912a",
      shield = side ? "#d99a3a" : "#fbf4e2";
    if (t === "spear")
      return [-22, 0, 22]
        .map(
          (x) =>
            man(
              x,
              skin,
              kilt,
              `<path d="M12 4V-72" stroke="#5a3a1a" stroke-width="2.500"/><path d="M12-82 8.500-70h7Z" fill="#8c5a2b"/>`,
            ) +
            `<path d="M${x + 3}-12V-36q8-11 16 0V-12Z" fill="${shield}" stroke="${hide}" stroke-width="2.500"/><path d="M${x + 8}-30l3 5M${x + 14}-22l-3 5" stroke="#4a2a18" stroke-width="3"/>`,
        )
        .join("");
    if (t === "bow")
      return [-20, 8]
        .map(
          (x) =>
            man(x, skin, kilt) +
            `<path d="M${x + 4}-43H${x + 21}" stroke="${skin}" stroke-width="4"/><path d="M${x + 17}-70Q${x + 33}-43 ${x + 17}-16" fill="none" stroke="#6b3f1a" stroke-width="3.500"/><path d="M${x + 17}-70 ${x + 5}-43 ${x + 17}-16" fill="none" stroke="#2b1d10" stroke-width="1"/><path d="M${x + 5}-43H${x + 34}" stroke="#2b1d10" stroke-width="1.500"/>`,
        )
        .join("");
    return `<g>${man(-24, skin, kilt, "").replace("translate(-24 0)", "translate(-24 -13)")}<path d="M-40-14V-32Q-24-39-9-31V-14Z" fill="${side ? "#c0432a" : "#c9912a"}" stroke="#2b1d10" stroke-width="2"/><path d="M-10-18 26-30" stroke="#5a3a1a" stroke-width="3"/><circle cx="-24" cy="-11" r="12" fill="none" stroke="#2b1d10" stroke-width="3"/><path d="M-24-23V1M-36-11h24M-32-19l16 16M-16-19l-16 16" stroke="#2b1d10" stroke-width="1.500"/><path d="M6-34Q20-40 30-34L38-54 34-60 42-58 50-46 46-43 41-45Q41-27 33-22L38-10 34 0H31L31-10 26-20H12L6-10 8 0H4L1-11 5-22Z" fill="${side ? "#3b2416" : "#7b3b1f"}"/><path d="M36-58Q30-46 28-35" stroke="#1d1510" stroke-width="4" fill="none"/><path d="M36-61l3-11 5 10Z" fill="${side ? "#d99a3a" : "#24407c"}"/><path d="M-12-42Q12-52 44-47" fill="none" stroke="#2b1d10" stroke-width="1"/></g>`;
  }
  const icon = (t, side = 0) => `<svg viewBox="-52 -86 104 94" aria-hidden="true">${men(t, side)}</svg>`;

  let wide = false,
    CW = 130,
    CH = 84;
  const place = (r, c) => (wide ? [r * CW, c * CH] : [c * CW, (9 - r) * CH]);
  const setShape = (w) => {
    wide = w;
    CW = w ? 100 : 130;
    CH = w ? 116 : 84;
  };
  const seed = (n) => {
    let x = Math.sin(n * 91.7) * 9999;
    return x - Math.floor(x);
  };
  function groundArt(g, well, x, y, n) {
    const cx = x + CW / 2,
      cy = y + CH / 2,
      tint = ["#e6c98d", "#e2c384", "#e9ce95"][n % 3];
    let o = `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" fill="${g === "m" ? "#9a7446" : g === "r" ? "#b9b06a" : tint}"/>`;
    if (g === "s" && !well)
      o += `<path d="M${x + 14 + seed(n) * 30} ${y + 20 + seed(n + 7) * 30}q14-6 28 0M${x + 50 + seed(n + 3) * 25} ${y + 48 + seed(n + 5) * 22}q12-5 24 0" fill="none" stroke="#c9a463" stroke-width="2"/>`;
    if (g === "h")
      o += `<path d="M${x} ${y + CH}Q${x + CW * 0.16} ${y + CH * 0.3} ${cx - 8} ${y + 9}Q${x + CW * 0.86} ${y + CH * 0.28} ${x + CW} ${y + CH}Z" fill="#cf9f58"/><path d="M${cx - 8} ${y + 9}Q${x + CW * 0.86} ${y + CH * 0.28} ${x + CW} ${y + CH}H${cx + 12}Q${cx + 16} ${cy} ${cx - 8} ${y + 9}Z" fill="#a87637"/>`;
    if (g === "m")
      for (let i = 0; i < 3; i++)
        o += `<path d="M${x + 8 + (i % 2) * 14} ${y + CH * (0.24 + i * 0.27)}${"q8-6 16 0t16 0".repeat(wide ? 2 : 3)}" fill="none" stroke="${i % 2 ? "#6f9aa8" : "#8fb3b8"}" stroke-width="3"/>`;
    if (g === "r")
      for (let i = 0; i < 9; i++) {
        const a = x + 9 + (i * (CW - 18)) / 8,
          h = CH * (0.45 + seed(n + i) * 0.4),
          l = (seed(n * 3 + i) - 0.5) * 12;
        o += `<path d="M${a} ${y + CH}Q${a} ${y + CH - h / 2} ${a + l} ${y + CH - h}" stroke="#51692f" stroke-width="3" fill="none"/><path d="M${a + l - 8} ${y + CH - h - 8}Q${a + l} ${y + CH - h - 13} ${a + l + 8} ${y + CH - h - 8}L${a + l} ${y + CH - h + 3}Z" fill="#6f8a3a"/>`;
      }
    if (well)
      o += `<ellipse cx="${cx}" cy="${cy}" rx="${CW * 0.42}" ry="${CH * 0.4}" fill="#f4e3b8" stroke="#7a5424" stroke-width="3" stroke-dasharray="13 4"/><ellipse cx="${cx}" cy="${cy}" rx="${CW * 0.32}" ry="${CH * 0.29}" fill="#2f6f9c"/><path d="M${cx - 24} ${cy - 5}q8-6 16 0t16 0 16 0M${cx - 24} ${cy + 7}q8-6 16 0t16 0 16 0" fill="none" stroke="#a9d3e0" stroke-width="2.500"/>`;
    return (
      o +
      `<rect x="${x + 1}" y="${y + 1}" width="${CW - 2}" height="${CH - 2}" fill="none" stroke="#6d4a22" stroke-opacity=".5" stroke-width="2"/>`
    );
  }
  const isWell = (wells, r, c) => wells.some((w) => w[0] === r && w[1] === c);
  const boardArt = (map, wells) =>
    map
      .map((l, r) => l.map((g, c) => groundArt(g, isWell(wells, r, c), ...place(r, c), r * 3 + c)).join(""))
      .join("");
  const size = () => (wide ? [1000, CH * 3] : [CW * 3, 840]);

  // ---------- Before you march ----------
  const ARMY = [
    ["Thebes", "spear"],
    ["Memphis", "spear"],
    ["Abydos", "spear"],
    ["Hermopolis", "spear"],
    ["Edfu", "bow"],
    ["Elephantine", "bow"],
    ["Tanis", "car"],
    ["Bubastis", "car"],
  ];
  const ABOUT = {
    spear: "Spearmen. They hold.",
    bow: "Archers. They reach.",
    car: "Chariots. They need sand.",
  };
  const ABOUTF = {
    wadi: "Kush has archers, and hills to stand them on. It's mostly sand.",
    flood: "The river is up. It's mud and reeds, and no place for wheels.",
    plain: "The Libyans bring chariots, and the ground is wide open for them.",
  };
  const FN = {
    wadi: "The dry wadi, in Kush",
    flood: "The flooded fields, at Herakleopolis",
    plain: "The western plain, near Sais",
  };
  let G = { field: "wadi", men: [0, 1, 2, 4, 6] };
  function muster() {
    show("muster");
    $("fields").innerHTML = Object.keys(FN)
      .map(
        (k) =>
          `<button data-k="${k}" aria-pressed="${G.field === k}"><b>${FN[k]}</b><small>${ABOUTF[k]}</small></button>`,
      )
      .join("");
    $("men").innerHTML = ARMY.map(
      ([n, t], i) =>
        `<button data-i="${i}" aria-pressed="${G.men.includes(i)}">${icon(t)}<b>${n}</b><small>${ABOUT[t]}</small></button>`,
    ).join("");
    setShape(true);
    const st = W.setup({ field: G.field, troops: G.men.length ? G.men.map((i) => ARMY[i][1]) : ["spear"] }),
      [w, h] = size();
    $("mini").innerHTML =
      `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="The field, your end on the left">${boardArt(st.map, st.wells)}</svg><p><b>You come from the left.</b> The three wells in the middle decide the battle.</p>`;
    const n = G.men.length;
    $("march").disabled = n !== 5;
    $("need").textContent = n === 5 ? "" : n < 5 ? `Choose ${5 - n} more.` : `That's ${n - 5} too many.`;
  }
  $("fields").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      G.field = b.dataset.k;
      muster();
    }
  };
  $("men").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const i = +b.dataset.i;
    G.men = G.men.includes(i) ? G.men.filter((x) => x !== i) : [...G.men, i];
    muster();
  };
  document.querySelectorAll(".help").forEach((b) => (b.onclick = () => $("rules").showModal()));
  $("shut").onclick = () => $("rules").close();

  // ---------- The night before ----------
  // The order matters: engine FITS pairs people by these numbers.
  const TENT = [
    {
      n: "Yuput",
      r: "Commander",
      look: { hat: "libyan", skin: "#c98e5e", dark: "#a86f44", robe: "#7c3a2a" },
      f: ["Sleeps by the river", "Drinks beer", "Libyan by birth"],
      say: "My king. The men are ready. So am I.",
      caught: "I'd have won it for you. That's what I can't sleep for. I'd have won it anyway.",
    },
    {
      n: "Padiamun",
      r: "High priest",
      look: { hat: "bald", skin: "#b5774a", robe: "#f3ead3" },
      f: ["Sleeps by the river", "Drinks wine", "Egyptian to the bone"],
      say: "The god is content, my king. We all are.",
      caught: "I asked the god first. He didn't say no.",
    },
    {
      n: "Nakhtmin",
      r: "Governor",
      look: { hat: "wig", skin: "#9c5f36", robe: "#f3ead3" },
      f: ["Sleeps by the desert road", "Drinks beer", "Egyptian to the bone"],
      say: "Great lord. I've brought onions for the men.",
      caught: "They pay on time. I only mention it.",
    },
    {
      n: "Tefen",
      r: "Chief of the west",
      look: { hat: "libyan", skin: "#a8683c", dark: "#8a5330", robe: "#6b5c94" },
      f: ["Sleeps by the desert road", "Drinks wine", "Libyan by birth"],
      say: "My dear king! What a lovely tent.",
      caught: "Oh, don't look like that. You'd have done it for less.",
    },
  ];
  const PLANS = {
    hide: {
      t: "Hide a company in the reeds",
      s: "They rise from the second round, and hit hard",
      ok: "Your men are flat on their bellies in the reeds, and nobody has seen them.",
      bad: "They were waiting in the reeds. A hundred men lay down in there last night, and none of them got up.",
    },
    dawn: {
      t: "Attack before sunrise",
      s: "You go first, with five more steps",
      ok: "They're asleep. One of them is snoring. Go now.",
      bad: "Their fires are out, but nobody's asleep. They're already coming.",
    },
    boat: {
      t: "Land two companies behind them",
      s: "They start far up the field",
      ok: "The boats got through. Two hundred men are standing where nobody expects them.",
      bad: "They'd stretched a rope across the river. Both boats turned over. The men are walking back, soaked, and it will take them half the morning.",
    },
  };
  const FOUND = {
    pot: [
      "Look for tracks",
      "Senu goes out with a lamp",
      {
        "0,1":
          "Somebody's been creeping back and forth on the river side of the camp. Same sandals, three nights running.",
        "2,3": "Nothing on the river side. But there's a path worn to the desert road, and it's new.",
      },
    ],
    gate: [
      "Search the place they meet",
      "Behind the old boundary stone",
      {
        "0,2": "They sat down for it, my king. They had a drink. I found the jar. It's beer.",
        "1,3":
          "They sat down for it, my king. They had a drink. I found the cup. It's wine, and not the cheap one.",
      },
    ],
    boat: [
      "Ask the boy with the donkeys",
      "He sleeps outside. He hears things",
      {
        "0,3":
          "The boy heard two men talking low. He couldn't follow it. He says it sounded like his grandmother, and his grandmother's Libyan.",
        "1,2":
          "The boy heard two men talking low. One stubbed his toe and swore by Amun. In very good Egyptian.",
      },
    ],
  };
  const EXTRA = {
    scout: [
      "Count their men",
      "You'll see who stands where",
      "Senu's man is back. He's drawn it all in the sand for you, and he's proud of the horses.",
    ],
    fires: [
      "Walk among the fires",
      "You can call for one throw again tomorrow",
      "You sit with the men for a while. One of them teaches you to throw the sticks properly. You've been doing it wrong for years.",
    ],
    beer: [
      "Open the beer",
      "Your spearmen shrug off the first wound",
      "You have the good jars opened. The spearmen sing something about you. It doesn't rhyme.",
    ],
  };
  const say = (who, t) => `<p class="said"><b>${who}</b><br>${t}</p>`;
  $("march").onclick = () => {
    Object.assign(G, {
      level: $("level").value,
      spy: (Math.random() * 4) | 0,
      plan: null,
      did: [],
      left: 3,
      told: "",
      how: "none",
      sulk: 0,
      blame: null,
      jail: 0,
    });
    show("night");
    choosePlan();
  };
  function choosePlan() {
    $("nh").textContent = "The night before";
    $("nb").innerHTML =
      say(
        "Yuput",
        "Four of us know what you decide tonight, my king. So decide it quietly. What's the trick?",
      ) +
      `<div class="watch">${W.FIELDS[G.field].plans.map((k) => `<button data-p="${k}"><b>${PLANS[k].t}</b><small>${PLANS[k].s}</small></button>`).join("")}<button data-p=""><b>No tricks</b><small>There's nothing to betray</small></button></div>`;
    $("nb").onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      G.plan = b.dataset.p || null;
      G.told = say(
        "Senu, your spy",
        G.plan
          ? "One more thing. Somebody in this tent talks to the other side. I don't know who yet. If it isn't settled by morning, they'll know everything you just said."
          : "Somebody in this tent talks to the other side. Tonight you've given them nothing to sell. That's one way to do it.",
      );
      G.askAbout = null;
      watches();
    };
  }
  const possible = () =>
    [0, 1, 2, 3].filter((i) => W.CLUES.every((k) => !G.did.includes(k) || W.clue(k, G.spy).includes(i)));
  function tentArt(pick) {
    return `<ul id="tent">${TENT.map((p, i) => {
      const inn = possible().includes(i),
        asked = G.did.some((k) => W.CLUES.includes(k));
      return `<li class="${asked ? (inn ? "fit" : "out") : ""}">${face(p.look, i === 3 ? "pleased" : "calm")}<div><h3>${p.n}</h3><small>${p.r}</small></div><ul>${p.f
        .map((f, j) => {
          const k = W.CLUES[j];
          return `<li class="${G.did.includes(k) ? (W.clue(k, G.spy).includes(i) ? "y" : "n") : ""}">${f}</li>`;
        })
        .join("")}</ul></li>`;
    }).join("")}</ul>`;
  }
  function watches() {
    $("nh").textContent = G.left
      ? "You have time for " +
        ["", "one more thing", "two more things", "three things"][G.left] +
        " before dawn"
      : "It's getting light";
    const b = (k, a) =>
      `<button data-k="${k}" ${G.did.includes(k) || !G.left ? "disabled" : ""}><b>${a[0]}</b><small>${a[1]}</small></button>`;
    $("nb").innerHTML =
      `<p class="lamps" aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i > G.left ? "o" : ""}"></i>`).join("")}</p>` +
      G.told +
      tentArt() +
      (G.left
        ? `<div class="two"><div><h3>Find out who's talking</h3><div class="watch" style="grid-template-columns:1fr">${W.CLUES.map((k) => b(k, FOUND[k])).join("")}</div></div><div><h3>Get ready to fight</h3><div class="watch" style="grid-template-columns:1fr">${Object.keys(
            EXTRA,
          )
            .map((k) => b(k, EXTRA[k]))
            .join("")}</div></div></div>`
        : dawnArt());
    $("nb").onclick = (e) => {
      const x = e.target.closest("button");
      if (!x) return;
      if (x.dataset.k) {
        const k = x.dataset.k;
        G.did.push(k);
        G.left--;
        G.told = FOUND[k]
          ? say("Senu, your spy", FOUND[k][2][W.clue(k, G.spy).join()])
          : say(k === "scout" ? "Senu, your spy" : "The camp", EXTRA[k][2]);
        watches();
        scrollTo({ top: 0 });
      } else dawnDo(x.dataset);
    };
  }
  function dawnArt() {
    if (!G.plan) return `<div class="row"><button class="go" data-d="go">Line up the men</button></div>`;
    const names = TENT.map(
      (p, i) => `<option value="${i}" ${possible()[0] === i ? "selected" : ""}>${p.n}</option>`,
    ).join("");
    return `<h3>Your plan: ${PLANS[G.plan].t.toLowerCase()}. Do you trust everyone who heard it?</h3><div class="row gap"><label for="who">If it's anyone, it's</label><select id="who" style="color:var(--ink)">${names}</select></div>
  <div class="watch"><button data-d="arrest"><b>Lock him up</b><small>If you're right, the plan is safe. If you're wrong, it's sold, and his men won't fight</small></button><button data-d="lie"><b>Tell him a different plan</b><small>If you're right, they'll probably march the wrong way. If you're wrong, it's sold, and his men get lost</small></button>
  <button data-d="drop"><b>Forget the plan</b><small>Fight without a trick. Nothing to gain, nothing to sell</small></button><button data-d="trust"><b>Go ahead and trust them</b><small>The spy sells it</small></button></div>`;
  }
  function dawnDo({ d }) {
    const w = $("who") ? +$("who").value : null,
      right = w === G.spy;
    if (d === "go" || d === "drop") {
      G.how = "none";
      if (d === "drop") G.dropped = 1;
    }
    if (d === "trust") G.how = "betrayed";
    if (d === "arrest") {
      G.blame = w;
      G.how = right ? "works" : "betrayed";
      G.sulk = right ? 0 : 1;
      G.jail = 1;
    }
    if (d === "lie") {
      G.blame = w;
      G.how = right ? (Math.random() < 0.75 ? "fooled" : "seen") : "betrayed";
      G.sulk = right ? 0 : 1;
      G.jail = 0;
    }
    battle();
  }

  // ---------- The battle ----------
  let st, sel, busy, thrown, past, foeSeen, opening, over;
  const name = (u) => (u.s ? W.TROOPS[u.t].n.toLowerCase() : "the men of " + u.home),
    Cap = (s) => s[0].toUpperCase() + s.slice(1);
  // Yuput speaks for the army, unless you have locked him up.
  const officer = () => (G.jail && G.blame === 0 ? "Senu" : "Yuput");
  const line = (t) => {
    $("line").innerHTML = t;
  };
  const btns = (...l) => {
    $("btns").replaceChildren(
      ...l.filter(Boolean).map(([t, f, c]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.innerHTML = t;
        b.className = c || "";
        b.onclick = f;
        return b;
      }),
    );
  };
  function battle() {
    show("war");
    over = 0;
    sel = null;
    past = [];
    thrown = null;
    busy = true;
    const how = G.how === "seen" ? "betrayed" : G.how,
      on = (k) => (G.did.includes(k) ? 1 : 0);
    st = W.setup({
      field: G.field,
      troops: G.men.map((i) => ARMY[i][1]),
      plan: how === "none" ? null : G.plan,
      how,
      scout: on("scout"),
      fires: on("fires"),
      beer: on("beer"),
      sulk: G.sulk,
    });
    st.u.forEach((u) => {
      if (!u.s) u.home = ARMY[G.men[+u.id.slice(1)]][0];
    });
    st.s0 = st.first;
    look();
    draw();
    const P = PLANS[G.plan],
      bits = [];
    if (how === "works" || how === "fooled") bits.push(P.ok);
    if (how === "fooled")
      bits.push(
        "And two of their companies have marched off to guard the wrong place. They won't be back until the fifth round.",
      );
    if (G.how === "betrayed") bits.push(P.bad, "Somebody told them.");
    if (G.how === "seen")
      bits.push(P.bad, `${TENT[G.blame].n} told them your story, and they didn't believe a word of it.`);
    if (G.sulk)
      bits.push(
        `${TENT[G.blame].n} had nothing to do with it. A hundred of his men ${G.jail ? "won't march until someone says sorry" : "are off looking for the plan you made up"}.`,
      );
    if (how === "none")
      bits.push(
        `There they are, ${W.FIELDS[G.field].who}. Hold more wells than they do, and they'll lose heart.`,
      );
    line(`<b>${officer()}</b> ` + bits.join(" "));
    btns(
      ["Sound the horns", () => (st.first ? theirs() : mine()), "go"],
      ["How to fight", () => $("rules").showModal()],
    );
  }
  // Their companies stay covered until you come within three squares, or your spy has counted them.
  function look() {
    let n = 0;
    for (const e of st.u)
      if (
        e.s &&
        !e.seen &&
        W.live(e) &&
        st.u.some((u) => !u.s && W.live(u) && Math.abs(u.r - e.r) + Math.abs(u.c - e.c) <= 3)
      ) {
        e.seen = 1;
        n++;
      }
    return n;
  }
  function draw() {
    setShape(innerWidth > innerHeight * 1.15);
    const [w, h] = size(),
      my = sel && st.turn === 0 && !busy,
      opts = my ? options(sel) : {};
    const pips = (s) =>
      Array.from({ length: W.HEART }, (_, i) => `<i class="${i >= st.heart[s] ? "o" : ""}"></i>`).join("");
    $("top").innerHTML =
      `<div class="h"><span>Our wells: ${W.held(st, 0)}</span><em aria-label="Your heart: ${st.heart[0]}">${pips(0)}</em></div><div id="mid">Round ${Math.min(st.round, W.SUNSET)}<br><small>dark after ${W.SUNSET}</small></div><div class="h"><span>Their wells: ${W.held(st, 1)}</span><em aria-label="Their heart: ${st.heart[1]}">${pips(1)}</em></div>`;
    let o = boardArt(st.map, st.wells);
    for (const k in opts) {
      const a = opts[k];
      if (a.camp) continue;
      const [x, y] = place(a.r, a.c),
        hit = a.k !== "go";
      o += `<g class="u" data-t="${k}"><rect x="${x + 4}" y="${y + 4}" width="${CW - 8}" height="${CH - 8}" rx="6" fill="${hit ? "#c0280f" : "#fff8dc"}" fill-opacity="${hit ? 0.45 : 0.5}" stroke="${hit ? "#8d1c08" : "#24407c"}" stroke-width="4"/>${hit ? "" : `<text x="${x + CW - 14}" y="${y + 26}" text-anchor="end" font-size="21" font-weight="700" fill="#24407c">${a.cost}</text>`}</g>`;
    }
    const sc = wide ? 0.92 : 0.78;
    for (const u of [...st.u].sort((a, b) => place(a.r, a.c)[1] - place(b.r, b.c)[1])) {
      if (!W.live(u)) continue;
      const [x, y] = place(u.r, u.c),
        flip = wide && u.s ? -1 : 1,
        can = !u.s && st.turn === 0 && !busy && thrown,
        tgt = opts["u" + u.id];
      o += `<g class="mv" data-id="${u.id}" style="transform:translate(${x + CW / 2}px,${y + CH - 9}px)"><g class="u" data-u="${u.id}" ${can ? `tabindex="0" role="button" aria-label="${name(u)}"` : ""}><rect x="${-CW / 2 + 5}" y="${-CH + 14}" width="${CW - 10}" height="${CH - 10}" rx="6" fill="${u.s ? "#a3341c" : "#24407c"}" fill-opacity="${tgt ? 0.6 : u.done && !u.s ? 0.14 : 0.3}" stroke="${sel === u.id ? "#fff3a8" : tgt ? "#fff3a8" : u.s ? "#7a2210" : "#1b3166"}" stroke-width="${sel === u.id || tgt ? 6 : 3}"/>
    ${u.s && !u.seen ? `<text y="${-CH / 2 + 22}" text-anchor="middle" font-size="46" font-weight="700" fill="#fbf0d2">?</text>` : `<g transform="scale(${flip * sc} ${sc})" ${u.hid ? 'opacity=".55"' : ""}>${men(u.t, u.s)}</g>`}
    ${u.hurt ? `<g transform="translate(${CW / 2 - 20} ${-CH + 28})"><circle r="11" fill="#fbf0d2" stroke="#a3341c" stroke-width="2.500"/><path d="M-5-5 5 5M5-5-5 5" stroke="#a3341c" stroke-width="3.500"/></g>` : ""}${u.beer ? `<circle cx="${-CW / 2 + 18}" cy="${-CH + 27}" r="7" fill="#f3b13c" stroke="#5a3a1a" stroke-width="2"/>` : ""}</g></g>`;
    }
    $("field").innerHTML = `<svg id="bd" viewBox="0 0 ${w} ${h}">${o}</svg>`;
  }
  // Everywhere the chosen company can get to with the steps left, and everything it can fight from where it stands.
  function options(id) {
    const out = {},
      start = W.copy(st),
      q = [{ st: start, acts: [], cost: 0 }];
    for (const a of W.actions(st, 0, st.steps))
      if (a.u === id && a.k !== "go") {
        if (a.k === "camp") out.camp = { ...a, camp: 1, acts: [a] };
        else if (a.k === "rise") out.rise = { ...a, camp: 1, acts: [a] };
        else {
          const k = "u" + a.v;
          if (!out[k] || a.k === "hit") out[k] = { ...a, acts: [a], both: out[k] ? out[k].acts[0] : 0 };
          else out[k].both = a;
        }
      }
    while (q.length) {
      q.sort((a, b) => a.cost - b.cost);
      const n = q.shift();
      for (const a of W.actions(n.st, 0, n.st.steps)) {
        if (a.u !== id || a.k !== "go") continue;
        const k = a.r + "," + a.c,
          cost = n.cost + a.cost;
        if (out[k] && out[k].cost <= cost) continue;
        const u = st.u.find((x) => x.id === id);
        if (u.r === a.r && u.c === a.c) continue;
        const s2 = W.copy(n.st);
        const h = s2.u.find((x) => x.id === id);
        h.r = a.r;
        h.c = a.c;
        s2.steps -= a.cost;
        out[k] = { k: "go", r: a.r, c: a.c, cost, acts: [...n.acts, a] };
        q.push({ st: s2, acts: out[k].acts, cost });
      }
    }
    return out;
  }
  const sticks = () =>
    `<div id="sticks" aria-label="You threw ${W.count(thrown)}">${thrown.map((x) => `<i class="${x ? "r" : ""}"></i>`).join("")}<b>${st.steps}</b><small>step${st.steps === 1 ? "" : "s"}<br>left</small></div>`;
  function mine(msg = "") {
    const back = W.arrive(st, 0);
    W.begin(st, 0, 0);
    thrown = null;
    sel = null;
    busy = false;
    past = [];
    look();
    draw();
    line(
      (msg ? msg + " " : "") +
        (back.length ? "Your missing men are back. " : "") +
        "<b>Your move.</b> Throw the sticks to see how far the army can go.",
    );
    btns(["Throw the sticks", toss, "go"], ["Pull back", pull]);
  }
  async function toss() {
    if (busy) return;
    busy = true;
    btns();
    thrown = W.toss(Math.random);
    const n = W.count(thrown);
    st.steps = n + W.OFFICERS + (st.bonus && !st.first ? st.bonus : 0);
    const extra = st.bonus && !st.first ? ", and five for the surprise" : "";
    if (!st.first) ((st.bonusUsed = st.bonus), (st.bonus = 0));
    busy = false;
    draw();
    turnPanel(
      `You threw a ${["", "one", "two", "three", "four", "five"][n]}. Two more from your officers${extra}. Tap a company.`,
    );
  }
  function turnPanel(msg) {
    if (msg) line(msg);
    const o = sel ? options(sel) : {};
    btns(
      o.camp && ["Burn their camp", () => go(o.camp), "go"],
      o.rise && ["Rise out of the reeds", () => go(o.rise), "go"],
      ["End the turn", () => endMine(), st.steps ? "" : "go"],
      st.again &&
        !past.length &&
        !st.acted && [
          "Throw again, just this once",
          () => {
            st.again = 0;
            st.bonus = st.bonusUsed || 0;
            toss();
          },
        ],
      past.length && [
        "Take it back",
        () => {
          st = past.pop();
          sel = null;
          draw();
          turnPanel("As you were.");
        },
      ],
      !st.acted && !past.length && [`Let ${officer()} do it`, auto],
      ["Pull back", pull],
    );
    $("btns").insertAdjacentHTML("afterbegin", sticks());
  }
  $("field").onclick = (e) => {
    if (busy || over || st.turn !== 0 || !thrown) return;
    const g = e.target.closest("[data-u],[data-t]");
    if (!g) {
      sel = null;
      draw();
      return turnPanel("Tap a company.");
    }
    const id = g.dataset.u,
      o = sel ? options(sel) : {};
    if (g.dataset.t && o[g.dataset.t]) return go(o[g.dataset.t]);
    if (id && o["u" + id]) return ask(o["u" + id]);
    const u = st.u.find((x) => x.id === id);
    if (!u) return;
    if (u.s)
      return turnPanel(
        u.seen
          ? `${W.TROOPS[u.t].n}. ${u.hurt ? "They're hurt. One more and they break." : ABOUTE[u.t]}`
          : "Dust, and noise. You can't tell who they are from here.",
      );
    sel = id;
    draw();
    const h = u.hid
      ? st.round < 2
        ? "They'll rise in the second round."
        : "They're in the reeds, waiting for you."
      : u.done
        ? "They've fought this turn, but they can still march."
        : u.hurt
          ? "They're hurt. One more and they break."
          : "Tap a square to march, or an enemy beside them to fight.";
    turnPanel(`<b>${Cap(name(u))}</b>, ${W.TROOPS[u.t].n.toLowerCase()}. ${h}`);
  };
  $("field").onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const g = e.target.closest("[data-u]");
      if (g) {
        e.preventDefault();
        g.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    }
  };
  const ABOUTE = {
    spear: "They're hard to push. Come at them two at a time.",
    bow: "Get close, and they fall apart.",
    car: "Fast, and heavy. Stand on rough ground and they can't touch you properly.",
  };
  const WILL = {
    rout: "They'll break completely.",
    win: "They'll be hurt and pushed back.",
    even: "Both of you will be hurt.",
    lose: "They'll hold, and your men will be hurt.",
  };
  function ask(a) {
    const u = st.u.find((x) => x.id === a.u),
      v = st.u.find((x) => x.id === a.v),
      shot = a.k === "shoot" ? a : a.both;
    if (a.k === "hit") {
      const o = W.outcome(st, u, v),
        li = (l) => l.map(([t, n]) => `${t} ${n > 0 ? "+" + n : n}`).join("<br>"),
        r = o.res === "win" && v.hurt && !v.beer ? "They're already hurt, so they'll break." : WILL[o.res];
      line(
        `<b>${r}</b><div class="odds"><div><b>You: ${o.a}</b><br>${li(o.A)}</div><div><b>Them: ${o.d}</b><br>${li(o.D)}</div></div>`,
      );
    } else
      line(
        `<b>${v.hurt ? "They're already hurt. This will break them." : "They'll be hurt, and they can't hit back from there."}</b> Shooting takes two steps.`,
      );
    btns(
      a.k === "hit" && ["Attack", () => go(a), "go"],
      shot && ["Shoot, 2 steps", () => go({ ...shot, acts: [shot] }), a.k === "hit" ? "" : "go"],
      [
        "Not yet",
        () => {
          draw();
          turnPanel("Tap a company.");
        },
      ],
    );
  }
  function tell(ev, u, v) {
    const U = name(u),
      V = v && name(v),
      s = u.s;
    if (ev.k === "camp")
      return s
        ? "They're in our camp. They're burning the tents."
        : `${Cap(U)} are in their camp. It's on fire.`;
    if (ev.k === "rise") return `${Cap(U)} stand up out of the reeds, all at once.`;
    if (ev.trap)
      return s
        ? `They walked straight into the reeds, and into ${name(st.u.find((x) => x.id === ev.trap))}.`
        : "It's a trap.";
    if (ev.k === "shoot")
      return s
        ? `Arrows on ${V}. ${ev.broke ? "They break." : "They're hurt."}`
        : `${Cap(U)} shoot. ${ev.broke ? "The " + V + " break." : "The " + V + " are hurt."}`;
    if (ev.k === "hit") {
      const a = s ? "Their " + U : Cap(U),
        b = s ? V : "their " + V;
      return ev.broke && ev.self !== undefined
        ? `${a} and ${b} tear into each other. ${Cap(b)} break.`
        : ev.cornered
          ? `${a} push ${b} back, and there's nowhere to go. They break.`
          : ev.broke
            ? `${a} go right through ${b}. They're running.`
            : ev.res === "win"
              ? `${a} push ${b} back.`
              : ev.res === "even"
                ? `${a} and ${b} tear into each other. Nobody gives way.`
                : `${a} go at ${b}, and get nowhere. ${ev.self ? "They break." : "They're hurt."}`;
    }
    return "";
  }
  async function go(o) {
    if (busy) return;
    const snap = W.copy(st),
      before = st.u.filter((u) => u.seen).length;
    busy = true;
    let said = "",
      fight = false;
    btns();
    for (const a of o.acts) {
      const u = st.u.find((x) => x.id === a.u),
        v = a.v && st.u.find((x) => x.id === a.v),
        ev = W.act(st, a);
      if (a.k !== "go") fight = true;
      const t = tell(ev, u, v);
      if (t) said = t;
      slide();
      await wait(a.k === "go" ? 170 : 330);
    }
    look();
    if (fight || st.u.filter((u) => u.seen).length > before) {
      past = [];
      st.acted = 1;
    } else past.push(snap);
    const u = st.u.find((x) => x.id === sel);
    if (!u || !W.live(u)) sel = null;
    busy = false;
    draw();
    if (W.winner(st) >= 0) return finish(said);
    if (!st.steps) ((sel = null), draw());
    turnPanel((said || "They march.") + (st.steps ? "" : " That's all the steps you have."));
  }
  // Moves the drawn companies to where the rules now say they are.
  function slide() {
    for (const g of document.querySelectorAll("#bd .mv")) {
      const u = st.u.find((x) => x.id === g.dataset.id);
      if (!u) continue;
      const [x, y] = place(u.r, u.c);
      g.style.transform = `translate(${x + CW / 2}px,${y + CH - 9}px)`;
      if (!W.live(u)) {
        g.style.opacity = 0;
        g.style.transition = "opacity .4s";
      }
    }
  }
  async function run(s, noise, own) {
    const acts = W.plan(st, s, Math.random, 14, noise);
    let last = "";
    for (const a of acts) {
      const u = st.u.find((x) => x.id === a.u),
        v = a.v && st.u.find((x) => x.id === a.v);
      if (!W.live(u) || (v && !W.live(v))) continue;
      const ev = W.act(st, a),
        t = tell(ev, u, v);
      look();
      slide();
      if (t) {
        last = t;
        line(t);
        await wait(1250);
        draw();
        await wait(120);
      } else await wait(330);
      if (ev.trap || W.winner(st) >= 0) break;
    }
    draw();
    return last;
  }
  async function auto() {
    busy = true;
    sel = null;
    draw();
    btns();
    line(`<b>${officer()}</b> Leave it with me.`);
    await wait(500);
    const t = await run(0, 6);
    st.acted = 0;
    if (W.winner(st) >= 0) return finish(t);
    busy = false;
    endMine(true);
  }
  function endMine() {
    if (busy) return;
    busy = true;
    sel = null;
    st.acted = 0;
    st.first ? close(mine) : theirs();
  }
  async function theirs() {
    busy = true;
    const back = W.arrive(st, 1),
      t = W.toss(Math.random),
      n = W.count(t),
      extra = st.first && st.bonus ? st.bonus : 0;
    if (extra) st.bonus = 0;
    W.begin(st, 1, n + W.OFFICERS + extra);
    look();
    draw();
    btns();
    line(
      `${back.length ? "Their missing companies are back. " : ""}<b>They throw a ${["", "one", "two", "three", "four", "five"][n]}.</b>`,
    );
    await wait(900);
    const said = await run(1, W.COMMANDERS[G.level]);
    if (W.winner(st) >= 0) return finish(said);
    st.first ? mine(said) : close(mine, said);
  }
  // Both sides have moved: count the wells.
  async function close(next, said = "") {
    const dry = W.endRound(st),
      a = W.held(st, 0),
      b = W.held(st, 1);
    st.turn = -1;
    draw();
    const w =
      dry === 0
        ? `They hold more wells. Our men are thirsty, and losing heart.`
        : dry === 1
          ? `We hold more wells. They're losing heart.`
          : a
            ? "The wells are even. Nobody's drinking easy."
            : "Nobody has the wells yet.";
    if (W.winner(st) >= 0) return finish(w);
    if (st.first) {
      line(w);
      await wait(1300);
      return theirs();
    }
    next((said ? said + " " : "") + w);
  }
  function pull() {
    if (busy) return;
    line(
      `<b>${officer()}</b> We can still walk away with most of them, my king. But they'll keep the ground, and they'll tell everyone.`,
    );
    btns(
      ["Call them back", () => finish("", true), "go"],
      ["No. We stay", () => (thrown ? turnPanel("Tap a company.") : mine())],
    );
  }

  // ---------- Afterwards ----------
  async function finish(said, left) {
    over = 1;
    busy = true;
    sel = null;
    draw();
    const w = left ? "left" : ["won", "lost", "draw"][W.winner(st)];
    if (!left) {
      line(
        `${said} <b>${w === "won" ? "They're running." : w === "lost" ? "Our men are running." : "It's too dark to fight. Nobody won."}</b>`,
      );
      btns();
      await new Promise((r) => btns(["Go on", r, "go"]));
    }
    show("end");
    $("eh").textContent = {
      won: "The field is yours",
      lost: "The field is theirs",
      draw: "Nobody won",
      left: "You brought them home",
    }[w];
    const odds = w === "lost" ? 0.67 : 0.34,
      spy = TENT[G.spy],
      out = st.u
        .filter((u) => !u.s)
        .map((u) => {
          const gone = u.dead && Math.random() < odds;
          return { u, state: gone ? "dead" : u.dead ? "late" : "home" };
        });
    const T = {
      dead: (h) => `They won't be coming back. A hundred houses in ${h} will be told tonight.`,
      late: (h) =>
        `They scattered. They'll walk home to ${h} in ones and twos, too late for this season's work.`,
      home: (h, u) =>
        u.hurt ? `Home to ${h}, limping, and very proud of it.` : `Home to ${h}. Nobody has a scratch.`,
    };
    const S =
      G.how === "none"
        ? G.plan
          ? `It was ${spy.n}, by the way. Senu found the letter this morning. It had your plan in it, all of it.`
          : `It was ${spy.n}. He's still in the tent. He asked how you slept.`
        : G.blame === G.spy && G.jail
          ? `You had the right man. ${spy.n} asked to see you before they took him away.`
          : G.how === "fooled"
            ? `${spy.n} told them exactly what you wanted him to. He doesn't know yet.`
            : G.how === "seen"
              ? `You had the right man, but the lie didn't hold. ${spy.n} is still smiling at you.`
              : G.blame !== null
                ? `It wasn't ${TENT[G.blame].n}. It was ${spy.n}, the whole time.`
                : `It was ${spy.n}.`;
    $("eb").innerHTML =
      `<div class="two gap"><div><h2>Your men</h2><ul>${out.map(({ u, state }) => `<li>${icon(u.t)}<div><b>${u.home}</b><br>${T[state](u.home, u)}</div></li>`).join("")}</ul></div><div><h2>The one who talked</h2><div class="row" style="flex-wrap:nowrap;margin-top:8px"><div style="flex:0 0 110px">${face(spy.look, G.blame === G.spy && G.jail ? "hurt" : "pleased")}</div><div><p>${S}</p>${G.blame === G.spy && G.jail ? `<p style="margin-top:8px"><b>“${spy.caught}”</b></p>` : ""}</div></div><div class="row gap"><button class="go" id="again">Another battle</button><button id="same">Same field, new spy</button></div></div></div>`;
    $("again").onclick = muster;
    $("same").onclick = () => $("march").onclick();
  }
  addEventListener("resize", () => {
    if (!$("war").hidden) draw();
  });
  muster();
  window.__war = {
    get st() {
      return st;
    },
    get G() {
      return G;
    },
    get busy() {
      return busy;
    },
  };
}

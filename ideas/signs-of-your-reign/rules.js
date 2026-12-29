// The rules behind the marks on the land. No drawing in here, so the game can reuse it.
// One turn is one season. Orders go to hundreds of people, never to single ones.
const Rules = (() => {
  const SEASONS = ["Flood", "Planting", "Harvest"];
  const FLOODS = [
    "good",
    "fair",
    "good",
    "fair",
    "good",
    "low",
    "fair",
    "good",
    "over",
    "good",
    "fair",
    "low",
  ]; // one per year, then round again
  const FLOOD_YIELD = { low: 2.5, fair: 7, good: 9, over: 5 }; // grain from one field in one year
  const FIELDS = 6,
    MINE_CAP = 2,
    ARMY_CAP = 5,
    BIN = 12,
    BINS = 10;

  // How a field looks after so many seasons of work (planting and harvest both count, the flood does not).
  const STAGES = [
    { at: 0, name: "Bare land", mark: "" },
    { at: 1, name: "A farmhouse", mark: "A farmhouse went up" },
    { at: 2, name: "A farm with palms and animals", mark: "Palms and animals at the farm" },
    { at: 6, name: "Two houses and an oven", mark: "A second house, and an oven" },
    { at: 12, name: "A village", mark: "The farm is a village now" },
  ];
  const WEEDS = 1,
    SHUT = 3,
    RUIN = 6; // seasons left alone, not counting the flood
  const MINE = [
    { at: 0, name: "Untouched rock" },
    { at: 1, name: "A first cut in the rock", mark: "The first cut in the gold hill" },
    { at: 4, name: "A mine with huts and a donkey track", mark: "Huts and a donkey track at the mine" },
    { at: 10, name: "A deep mine", mark: "The mine goes deep into the hill" },
  ];

  const stageOf = (list, n) => list.reduce((s, x, i) => (n >= x.at ? i : s), 0);
  const fieldStage = (f) => stageOf(STAGES, f.age);
  const mineStage = (m) => stageOf(MINE, m.dug);
  const isRuin = (f) => f.age > 0 && f.idle >= RUIN;
  const count = (o) => o.fields.filter(Boolean).length;
  const used = (o) => count(o) + o.mine + o.army;

  const start = () => ({
    t: 0,
    year: 1,
    season: 0,
    flood: FLOODS[0],
    people: 6,
    grain: 24,
    peak: 24,
    gold: 0,
    hungry: false,
    fields: Array.from({ length: FIELDS }, () => ({ age: 0, idle: 0, planted: false })),
    mine: { dug: 0, idle: 0 },
    news: [],
  });

  // Never more hands than there are people: call them off the mine, then the army, then the last fields.
  function trim(orders, people) {
    const o = { fields: [...orders.fields], mine: orders.mine, army: orders.army };
    while (used(o) > people) {
      if (o.mine) o.mine--;
      else if (o.army) o.army--;
      else o.fields[o.fields.lastIndexOf(true)] = false;
    }
    return o;
  }

  // One season passes. Returns a new state; `news` holds what changed and where, for the end-of-turn look.
  function step(s, orders) {
    const o = trim(orders, s.people),
      n = structuredClone(s),
      news = (n.news = []);
    const say = (where, text, good) => news.push({ where, text, good });

    n.fields.forEach((f, i) => {
      const was = fieldStage(f),
        ruin = isRuin(f),
        at = "field" + i;
      if (s.season === 0) return; // the river covers the fields, nobody is missed
      if (o.fields[i]) {
        if (ruin) {
          f.age = 0;
          say(at, "The ruined farm is rebuilt", true);
        }
        f.age++;
        f.idle = 0;
        if (s.season === 1) f.planted = true;
        const now = fieldStage(f);
        if (now > was && !ruin) say(at, STAGES[now].mark, true);
      } else {
        if (f.planted) say(at, "The crop was left to rot", false);
        f.planted = false;
        if (f.age) {
          f.idle++;
          if (f.idle === WEEDS) say(at, "Weeds in the field", false);
          if (f.idle === SHUT) say(at, "The farmhouse is shut up", false);
          if (f.idle === RUIN) say(at, "The roof has fallen in", false);
        }
      }
    });

    if (s.season === 2) {
      const cut = n.fields.filter((f) => f.planted).length,
        got = Math.round(cut * FLOOD_YIELD[s.flood]);
      n.grain = Math.min(BIN * BINS, n.grain + got);
      n.peak = Math.max(n.peak, n.grain); // new bins are built when the old ones are full
      n.fields.forEach((f) => (f.planted = false));
      if (got) say("stores", got + " grain brought in", true);
    }

    const m = n.mine,
      had = mineStage(m);
    if (o.mine) {
      if (m.idle >= 3) say("mine", "The mine is dug clear of sand", true);
      m.dug += o.mine;
      m.idle = 0;
      n.gold += o.mine;
      if (mineStage(m) > had) say("mine", MINE[mineStage(m)].mark, true);
    } else if (m.dug) {
      m.idle++;
      if (m.idle === 3) say("mine", "Sand is filling the mine", false);
    }

    const before = n.grain;
    n.grain -= Math.round(s.people * 0.9) + o.mine + Math.round(o.army / 2); // the mine and the army eat more
    n.hungry = n.grain < 0;
    if (n.hungry) {
      n.grain = 0;
      if (n.people > 3) {
        n.people--;
        say("stores", "The stores are empty. People are leaving", false);
      }
    } else if (n.grain < 12 && before >= 12) say("stores", "People are queuing for grain", false);

    n.t++;
    n.season = n.t % 3;
    n.year = 1 + Math.floor(n.t / 3);
    if (n.season === 0) {
      n.flood = FLOODS[(n.year - 1) % FLOODS.length];
      if (n.flood === "low") say("river", "The river came up short", false);
      if (n.flood === "over") say("river", "The river came too high", false);
      if (n.grain > n.people * 2 && n.people < 12) n.people++;
    }
    return n;
  }

  // What to call a place when the king asks about it.
  function describe(s, where) {
    if (where === "mine") {
      const m = s.mine,
        st = MINE[mineStage(m)];
      if (!m.dug) return [st.name, "There is gold under it. Nobody has dug here."];
      return [
        st.name,
        `${m.dug} gold taken out so far.` +
          (m.idle >= 3 ? " Sand is filling it." : m.idle ? " Nobody is digging now." : ""),
      ];
    }
    if (where === "stores")
      return [
        "The grain stores",
        `${s.grain} grain. The people eat ${Math.round(s.people * 0.9)} each season.`,
      ];
    const f = s.fields[+where.slice(5)],
      st = STAGES[fieldStage(f)];
    if (!f.age) return [st.name, "Black mud after every flood, and nobody working it."];
    if (isRuin(f)) return ["An abandoned farm", `Nobody has worked it for ${f.idle} working seasons.`];
    return [
      st.name,
      `Worked for ${f.age} season${f.age > 1 ? "s" : ""}.` +
        (f.idle >= SHUT ? " Shut up and dark." : f.idle ? " Going to weeds." : ""),
    ];
  }

  return {
    SEASONS,
    FLOODS,
    STAGES,
    MINE,
    FIELDS,
    MINE_CAP,
    ARMY_CAP,
    BIN,
    BINS,
    WEEDS,
    SHUT,
    RUIN,
    fieldStage,
    mineStage,
    isRuin,
    count,
    used,
    start,
    trim,
    step,
    describe,
  };
})();
if (typeof module !== "undefined") module.exports = Rules;

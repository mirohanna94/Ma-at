// The rules. No screen code in here, so the game can use it as it is.
const POWER = 2.2,
  SCAR = 18,
  QUIET = 12,
  FOOLED = 8;
const STATIONS = [
  { n: "Wants you gone", to: -60 },
  { n: "Turned against you", to: -35 },
  { n: "Cooling", to: -12 },
  { n: "Waiting to see", to: 12 },
  { n: "Warm", to: 35 },
  { n: "Stands by you", to: 60 },
  { n: "Would die for you", to: 101 },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const byId = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
const station = (v) => STATIONS.findIndex((s) => v < s.to);
const feeling = (S, id) => clamp(byId[id].base + S.mem[id].reduce((a, m) => a + m.v, 0), -100, 100);
// A dishonest person looks warmer than they are, but only once they have something to hide.
const shown = (S, id) => {
  const v = feeling(S, id);
  return Math.round(v + (1 - byId[id].honest) * 0.95 * Math.max(0, 25 - v));
};
const newState = () => ({
  turn: 0,
  mem: Object.fromEntries(PEOPLE.map((p) => [p.id, []])),
  lies: [],
  last: null,
  done: [],
});

// How one person takes one deed: each tag times how much they care, plus anything aimed at them.
function react(p, tags, aimed = 0) {
  let sum = 0,
    top = null,
    best = 0;
  for (const k in tags) {
    const part = (p.care[k] || 0) * tags[k];
    sum += part;
    if (Math.abs(part) > Math.abs(best)) {
      best = part;
      top = k;
    }
  }
  const v = Math.round(clamp(sum * POWER + aimed, -40, 40));
  if (!v) return { v: 0, why: null, line: "" };
  // The words follow the strongest reason that agrees with how they feel overall.
  if (top && Math.sign(best) !== Math.sign(v))
    top = Object.keys(tags).find((k) => Math.sign((p.care[k] || 0) * tags[k]) === Math.sign(v)) || null;
  return { v, why: top, line: top ? p.say[top][v > 0 ? 0 : 1] : "" };
}
function remember(S, id, text, v, extra) {
  if (v) S.mem[id].push({ t: S.turn, text, v, first: v, ...extra });
}
// Time passes. Memories fade at each person's own speed. A deep one leaves a scar that stays.
function fade(S) {
  for (const p of PEOPLE) {
    for (const m of S.mem[p.id]) {
      const next = m.v * p.keep[m.v > 0 ? 0 : 1];
      m.v =
        Math.abs(m.first) >= SCAR ? Math.sign(m.v) * Math.max(Math.abs(next), Math.abs(m.first) / 2) : next;
    }
    S.mem[p.id] = S.mem[p.id].filter((m) => Math.abs(m.v) >= 1);
  }
}
// Anyone who knows about a lie and is no longer warm toward you tells one friend.
function gossip(S) {
  const out = [];
  for (const lie of S.lies) {
    for (const id of [...lie.knows]) {
      if (feeling(S, id) >= QUIET) continue;
      const friend = TALK.filter((t) => t.includes(id))
        .map((t) => t.find((x) => x !== id))
        .find((x) => !lie.knows.includes(x));
      if (!friend) continue;
      lie.knows.push(friend);
      const p = byId[friend],
        was = feeling(S, friend),
        saw = shown(S, friend);
      S.mem[friend] = S.mem[friend].filter((m) => m.lie !== lie.id);
      // Being fooled hurts on top of the deed itself, unless you're the sort who enjoys a secret.
      const r = react(p, lie.real, p.care.truth < 0 ? 0 : -FOOLED);
      remember(S, friend, lie.found, r.v);
      out.push({
        id: friend,
        from: id,
        v: Math.round(feeling(S, friend) - was),
        sv: shown(S, friend) - saw,
        line: p.fooled,
      });
    }
  }
  return out;
}
// One choice, start to finish.
function act(S, deed) {
  S.turn++;
  fade(S);
  const word = gossip(S),
    out = [];
  for (const p of PEOPLE) {
    const knows = deed.lie && deed.lie.includes(p.id);
    const r = react(p, knows ? deed.real : deed.tags, (deed.to || {})[p.id]);
    const was = feeling(S, p.id),
      saw = shown(S, p.id);
    remember(S, p.id, deed.m, r.v, deed.lie && !knows ? { lie: S.turn } : {});
    const now = feeling(S, p.id);
    out.push({
      id: p.id,
      v: Math.round(now - was),
      sv: shown(S, p.id) - saw,
      line: (deed.say || {})[p.id] || r.line,
      a: station(was),
      b: station(now),
    });
  }
  if (deed.lie) S.lies.push({ id: S.turn, real: deed.real, found: deed.found, knows: [...deed.lie] });
  S.last = { deed: deed.m, out: out.filter((r) => r.v).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)), word };
  return S;
}

// Mines that are found, dug out and left, and what becomes of the roads to them.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { crewPlacesNow } = await import("../src/rules/orders.js");
const { chance, laterPassesMonth, stillToCome } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { march, setOut } = await import("../src/invasion/enemies.js");
const { warnPharaoh } = await import("../src/invasion/warning.js");
const { makeGuildOf, crewOfGuild, guildsOf } = await import("../src/guilds/guilds.js");
const { passSeason } = await import("../src/rules/season.js");
const { mineDeaths, mineGold } = await import("../src/rules/mine.js");
const { landMemory } = await import("../src/rules/land.js");
const { inUnits } = await import("../src/text/amounts.js");
const { workSpot, riverZ } = await import("../src/map/geography.js");
const { mayBeCity } = await import("../src/map/growing-cities.js");
const { allWays, neighboursOf, SEAM_IDS, SEAMS } = await import("../src/map/mine-spots.js");
const { alongTrack } = await import("../src/map/desert-spots.js");
const { isDry: isLand } = await import("../src/map/waters.js");
const { directRoad, MINE_ROADS, roadOnward } = await import("../src/map/mine-road-ids.js");
const { roadPieces } = await import("../src/map/road-lines.js");
const { comeByMineRoad, roadTemptsThem } = await import("../src/mines/enemies-by-mine-road.js");
const { roadsWanted, waysIn } = await import("../src/mines/mine-roads.js");
const { minesPassSeason } = await import("../src/mines/mines-season.js");
const mines = await import("../src/mines/mines.js");
const scenes = await import("../src/mines/scenes.js");
const words = await import("../src/mines/text.js");
const { askAboutRoads } = await import("../src/roads/scenes.js");
const { PLANS } = await import("../src/roads/text.js");
const roads = await import("../src/roads/roads.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const rich = () => Object.assign(now(), { gold: 60, grain: 200, stone: 80, wine: 20, linen: 20 });
const seam = (left, metal = "gold") => ({ metal, left, was: 40, guess: left });
function digAt(id, left = 40) {
  now().mines = { at: { gold: id }, seams: { [id]: seam(left) } };
  mines.settleMines();
}
function start(id = "thebes") {
  newGame();
  beginTowns();
  cityCrews();
  rich();
  Object.assign(now(), { q: [], turn: 10, season: 1, log: [] });
  digAt(id);
}
const finish = (id) => {
  now().roads ??= { list: [], now: null, offered: 1 };
  now().roads.list.push({ id, done: 1, sand: 0, begun: 1, finished: 9, reign: 1, king: "Ramses" });
  return roads.roadOf(id);
};
const season = (dug = {}) => {
  now().turn++;
  minesPassSeason({ gold: 0, copper: 0, ...dug });
};
const option = (scene, t) => {
  const found = scene.opts.find((one) => one.t.startsWith(t));
  assert.ok(found, `no “${t}” in: ${scene.opts.map((one) => one.t).join(" / ")}`);
  return found;
};

beforeEach(() => {
  chance.begins = chance.goesOn = 1;
  start();
});

test("every place is dry land, away from the cities, and there is a way to it", () => {
  for (const id of SEAM_IDS) {
    const { x, z, track } = SEAMS[id];
    assert.ok(isLand(x, z, 1) && z > riverZ(x) + 8, id);
    assert.ok(!mayBeCity(x, z), id);
    assert.ok(neighboursOf(id).length, id + " has nothing near it");
    assert.ok(track.length > 1);
  }
  for (const way of allWays()) {
    assert.ok(alongTrack(way, 0.5).every((spot) => isLand(spot.x, spot.z, 0.1)));
  }
  for (const id in MINE_ROADS) {
    assert.ok(roadPieces(id).length > 5, id);
  }
});

test("a mine gives less when it gets thin, then nothing, and everybody goes home", () => {
  const full = mineGold(2);
  cityCrews()[0].place = "mine";
  now().at.mine = 2;
  season({ gold: 29 });
  assert.ok(mineGold(2) < full && mineGold(2) > 0);
  assert.match(now().q.at(-1).text, /used to be as wide as my hand/);
  assert.ok(crewPlacesNow().includes("mine"));
  season({ gold: 20 });
  assert.ok(mines.isDry("gold"));
  assert.equal(mineGold(2), 0);
  assert.match(now().q.at(-1).text, /It’s finished, Pharaoh/);
  assert.equal(cityCrews()[0].place, null);
  assert.equal(now().at.mine, 0);
  assert.ok(!crewPlacesNow().includes("mine"));
});

test("foremen are often wrong, and nobody hears the true number", () => {
  const wrong = [];
  for (let i = 0; i < 300; i++) {
    newGame();
    const { left, guess } = now().mines.seams[now().mines.at.gold];
    wrong.push(guess / left);
  }
  assert.ok(wrong.some((share) => share < 0.6) && wrong.some((share) => share > 1.6));
  assert.doesNotMatch(words.GUESS.join(), /\d/);
});

test("games begin with their mine in different places, and people who look near find something near", () => {
  const places = new Set();
  const near = [0, 0];
  for (let i = 0; i < 300; i++) {
    newGame();
    const from = now().mines.at.gold;
    places.add(from);
    const id = mines.findSeam("gold", i % 2 ? "near" : "far");
    assert.notEqual(id, from);
    near[i % 2] += neighboursOf(from).includes(id) ? 1 : 0;
  }
  assert.ok(places.size >= 4, [...places].join());
  assert.ok(near[1] > 140 && near[0] < 10, near.join());
});

test("a road is carried on to the next mine, takes less time, and is worth nothing without the piece before it", () => {
  const without = [mineDeaths(5), mineGold(5)];
  finish(directRoad("thebes"));
  assert.ok(mineDeaths(5) < without[0] && mineGold(5) > without[1]);
  now().mines.seams.south = seam(40);
  makeGuildOf(
    cityCrews().find(({ guild }) => !guild),
    "builders",
  );
  const on = roadOnward("thebes", "south");
  scenes.goTo("gold", "south");
  assert.deepEqual([mineDeaths(5), mineGold(5)], without, "the road ends at the old mine");
  assert.deepEqual(roadsWanted(), [on]);
  assert.ok(MINE_ROADS[on].long < MINE_ROADS[directRoad("south")].long);
  finish(on);
  assert.ok(mineDeaths(5) < without[0]);
  assert.deepEqual(roadsWanted(), []);
  scenes.startTearing(directRoad("thebes"));
  assert.deepEqual([mineDeaths(5), mineGold(5)], without);
  season();
  assert.equal(roads.roadOf(directRoad("thebes")), undefined);
  assert.ok(roads.roadOf(on), "the other piece is still out there");
});

test("tearing up a road gives stone back, and the miners who lost it say so months later", () => {
  const id = directRoad("thebes");
  finish(id);
  now().at.mine = 2;
  const { stone } = now();
  option(scenes.askToTearUp(id), "Yes").f();
  assert.ok(roads.roadOf(id).going);
  assert.equal(mines.roadHelps("gold"), 0);
  season();
  assert.ok(now().stone > stone);
  assert.ok(stillToCome().length);
  for (let month = 0; month < 9; month++) {
    matterStore().month++;
    laterPassesMonth(false);
  }
  assert.ok(now().q.some(({ text }) => text.includes("It was nineteen this time")));
});

test("an enemy comes down the road, faster than by the border, and guards make that rare", () => {
  const come = (guard, foe = "kush") => {
    let came = 0;
    for (let i = 0; i < 200; i++) {
      start();
      Object.assign(finish(directRoad("thebes")), { guard });
      setOut();
      Object.assign(march(), { foe, byRoad: undefined, at: now().turn + 3 });
      if (comeByMineRoad()) {
        came++;
        assert.equal(march().at, now().turn + 1);
        assert.equal(march().mineRoad, directRoad("thebes"));
        warnPharaoh();
        assert.match(now().q.at(-1).text, /They’re on your road/);
      }
    }
    return came;
  };
  const open = come(undefined);
  assert.ok(open > 80 && open < 140, String(open));
  const guarded = come(1);
  assert.ok(guarded > 5 && guarded < 60, String(guarded));
  assert.equal(come(undefined, "libya"), 0, "they live on the other side of the river");
  start();
  assert.equal(roadTemptsThem(), 0);
  setOut();
  assert.equal(comeByMineRoad(), false);
  Object.assign(finish(directRoad("thebes")), { sand: 1 });
  assert.equal(waysIn().length, 0);
});

test("the camp moves with the miners, and the old one is left as ruins where it was", () => {
  landMemory().crafts.mine = { work: 20, idle: 0 };
  assert.deepEqual(mines.leftBehind(), []);
  now().mines.seams.south = seam(40);
  scenes.goTo("gold", "south");
  assert.equal(workSpot("mine").x, SEAMS.south.x);
  assert.deepEqual(
    mines.leftBehind().map(({ id, work }) => [id, work]),
    [["thebes", 20]],
  );
  assert.equal(landMemory().crafts.mine.work, 0);
  now().mines.seams.thebes.dry = undefined;
  scenes.goTo("gold", "thebes");
  assert.equal(landMemory().crafts.mine.work, 20);
});

test("older saves keep both mines where they were, and go on", () => {
  delete now().mines;
  mines.settleMines();
  assert.deepEqual(workSpot("mine").x, SEAMS.first.x);
  assert.equal(mines.isDry("gold"), false);
  assert.ok(mineGold(2) > 0);
  now().metals = undefined;
  passSeason();
  assert.ok(now().mines.seams.first.left > 0);
  assert.equal(now().mines.at.gold, "first");
});

test("everything about the mines can be heard to the end, and nothing that was written is never said", () => {
  const heard = new Set();
  const hear = (scene, depth = 0) => {
    if (!scene) {
      return;
    }
    for (const text of [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub ?? ""])]) {
      assert.doesNotMatch(text, /undefined|NaN|\[object|[{}]|—|camel|\bking/, text);
      heard.add(inUnits(text));
    }
    const open = (scene.opts || []).filter((one) => !one.ok || one.ok());
    if (depth < 14 && open.length) {
      hear(open[Math.floor(Math.random() * open.length)].f(), depth + 1);
    }
  };
  const hearAll = () => {
    while (now().q.length) {
      hear(now().q.shift());
    }
  };
  // While people are still digging.
  for (let game = 0; game < 60; game++) {
    start();
    now().at.mine = 2;
    const road = directRoad("thebes");
    finish(road);
    setOut();
    Object.assign(march(), { foe: "coast", byRoad: undefined });
    if (comeByMineRoad()) {
      now().invasion.over = "won";
    } else {
      scenes.startTearing(road);
    }
    for (let month = 0; month < 14; month++) {
      matterStore().month++;
      laterPassesMonth(false);
      hearAll();
    }
  }
  start();
  makeGuildOf(
    cityCrews().find(({ guild }) => !guild),
    "builders",
  );
  now().metals = { ...(now().metals ?? { loads: [], store: {}, heap: 0, arms: { men: 0, q: 0 } }), found: 1 };
  mines.copperIsFound();
  for (let i = 0; i < 30; i++) {
    hear(askAboutRoads());
    now().roads = undefined;
    rich();
  }
  for (let game = 0; game < 700; game++) {
    start(["thebes", "west", "south"][game % 3]);
    const metal = game % 4 === 3 ? "copper" : "gold";
    if (metal === "copper") {
      now().metals = {
        ...(now().metals ?? { loads: [], store: {}, heap: 0, arms: { men: 0, q: 0 } }),
        found: 1,
      };
      mines.copperIsFound();
    }
    const here = now().mines.at[metal];
    const road = directRoad(here);
    finish(road);
    makeGuildOf(
      cityCrews().find(({ guild }) => !guild),
      "builders",
    );
    crewOfGuild(guildsOf("builders")[0]);
    const mine = now().mines.seams[here];
    Object.assign(mine, { left: 40, was: 40, guess: [5, 30, 90][game % 3] });
    hear(askAboutRoads());
    hear(scenes.whereToLook(metal));
    season({ [metal]: 29 });
    hearAll();
    if (now().mines.at[metal] === here) {
      season({ [metal]: 99 });
      hearAll();
    }
    for (let i = 0; i < 12; i++) {
      season();
      hearAll();
      for (let month = 0; month < 4; month++) {
        matterStore().month++;
        laterPassesMonth(false);
        hearAll();
      }
    }
    hear(scenes.theyFoundNothing(metal));
    if (roads.roadOf(road) && !roads.roadOf(road).going) {
      setOut();
      Object.assign(march(), { foe: "kush", byRoad: undefined });
      if (comeByMineRoad()) {
        warnPharaoh();
        hearAll();
        now().invasion.over = "won";
      }
      for (let month = 0; month < 12; month++) {
        matterStore().month++;
        laterPassesMonth(false);
        hearAll();
      }
      if (roads.roadOf(road) && !roads.roadOf(road).going) {
        hear(scenes.askToTearUp(road));
      }
    }
    // A deeper seam under an old one.
    now().turn += 30;
    Object.keys(SEAMS).forEach((id) => (now().mines.seams[id] ??= { ...seam(0, metal), dry: 1 }));
    now().mines.looking = { metal, where: game % 2 ? "near" : "far", back: now().turn };
    season();
    hearAll();
  }
  const lines = (value) =>
    typeof value === "string" ? [value] : value ? Object.values(value).flatMap(lines) : [];
  const known = (line) => line.split(/\{\w+\}/).sort((one, other) => other.length - one.length)[0];
  const all = [...heard].join("\n");
  const { NOTES, WINDOW, WHERE, METAL, FOREMAN, LOOKER, RUNNER, ...said } = words;
  const silent = [said, RUNNER.open, PLANS.whichMine, PLANS.onward]
    .flatMap(lines)
    .filter((line) => !/^(Soldier|Water carrier|calm)/.test(line) && !all.includes(inUnits(known(line))));
  assert.deepEqual([...new Set(silent)], []);
  assert.ok(NOTES && WINDOW && WHERE && METAL && FOREMAN && LOOKER);
});

test("no mine and no road to one lies along a canal, though a road may cross one", async () => {
  const { CANAL_LINES } = await import("../src/map/canal-lines.js");
  const far = (spot, line) => Math.min(...line.map(({ x, z }) => Math.hypot(spot.x - x, spot.z - z)));
  for (const [canal, corners] of Object.entries(CANAL_LINES)) {
    const line = alongTrack(corners, 0.2);
    // The old copper mine's track was there first, and the canal opposite Memphis goes over the end of it.
    for (const id of SEAM_IDS.filter((one) => one !== "copper")) {
      assert.ok(far(SEAMS[id], line) > 5, `${canal} is too close to ${id}`);
      for (const spot of [SEAMS[id].well, SEAMS[id].depot]) {
        assert.ok(far(spot, line) > 1, `${canal} is in the camp of ${id}`);
      }
    }
    for (const way of allWays().filter((one) => one !== SEAMS.copper.track)) {
      const beside = alongTrack(way, 0.2).filter((spot) => far(spot, line) < 0.8).length * 0.2;
      assert.ok(beside < 3, `${canal} has ${beside} of a road along it`);
    }
  }
});

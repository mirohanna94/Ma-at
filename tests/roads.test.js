// The roads that a builders' guild lays: how long they take, what they cost, what each is good for, who minds, and the sand.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { addCompany } = await import("../src/army/companies.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { march, marching, setOut, ENEMIES } = await import("../src/invasion/enemies.js");
const { warnPharaoh } = await import("../src/invasion/warning.js");
const { mineCost, mineDeaths, mineGold } = await import("../src/rules/mine.js");
const { crewOfGuild, guildsOf, makeGuildOf } = await import("../src/guilds/guilds.js");
const { passSeason } = await import("../src/rules/season.js");
const { inUnits } = await import("../src/text/amounts.js");
const { isDry } = await import("../src/map/waters.js");
const { roadPieces, sphinxPairs } = await import("../src/map/road-lines.js");
const { CITIES } = await import("../src/text/cities.js");
const { cityPlans } = await import("../src/map/growing-cities.js");
const { FAR_WOOD_IDS } = await import("../src/map/far-woods.js");
const { GROWN, woods } = await import("../src/rules/acacia.js");
const roads = await import("../src/roads/roads.js");
const { roadsPassSeason } = await import("../src/roads/roads-season.js");
const { askAboutRoads, heirFindsRoad, noCarvers, theyCarvedDogs, theyCarvedYourFace } =
  await import("../src/roads/scenes.js");
const { chanceOfStopping, meetOnTheRoad } = await import("../src/roads/enemies-on-the-road.js");
const words = await import("../src/roads/text.js");
const { settleMines } = await import("../src/mines/mines.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const builders = () => crewOfGuild(guildsOf("builders")[0]);
const rich = () => Object.assign(now(), { gold: 60, grain: 200, stone: 80, wine: 20, linen: 20 });
function start() {
  newGame();
  beginTowns();
  cityCrews();
  rich();
  Object.assign(now(), { q: [], turn: 10, season: 1, log: [] });
  delete now().mines; // the gold is where older saves have it
  settleMines();
}
function seasons(count) {
  for (let i = 0; i < count; i++) {
    now().turn++;
    now().season = (now().season + 1) % 3;
    roadsPassSeason();
  }
}
const carversCome = () =>
  makeGuildOf(
    cityCrews().find(({ guild, city }) => !guild && city === 4),
    "artists",
  );
const finish = (id) => {
  now().roads ??= { list: [], now: null, offered: 1 };
  now().roads.list.push({ id, done: 1, sand: 0, begun: 1, finished: 9, reign: 1, king: "Ramses" });
};

beforeEach(() => {
  chance.begins = chance.goesOn = 1;
  start();
});

test("a road takes a builders' guild, costs something every season, and stops while there's nothing to build with", () => {
  assert.ok(roads.canLay("mine"));
  roads.layRoad("mine");
  assert.equal(roads.canLay("libya"), false, "one at a time");
  const { stone } = now();
  seasons(1);
  assert.ok(now().stone < stone);
  const { done } = roads.roadOf("mine");
  assert.ok(done > 0.1 && done < 1);
  now().stone = 0;
  seasons(1);
  assert.equal(roads.roadOf("mine").done, done);
  rich();
  seasons(8);
  assert.equal(roads.roadOf("mine").done, 1);
  assert.equal(now().roads.now, null);
  assert.ok(now().q.some(({ text }) => text.startsWith("I walked in from the mine")));
  now().guilds.list = [];
  assert.equal(roads.canLay("libya"), false);
});

test("builders who can't stand you, or who are busy with a building, take longer", () => {
  roads.layRoad("mine");
  const road = roads.roadOf("mine");
  builders().love = 55;
  const usual = roads.paceOf(road);
  builders().love = 80;
  assert.ok(roads.paceOf(road) > usual);
  builders().love = 20;
  assert.ok(roads.paceOf(road) < usual);
  builders().love = 55;
  builders().place = "site";
  assert.ok(roads.paceOf(road) < usual && roads.paceOf(road) > 0);
  builders().place = "delta";
  assert.equal(roads.paceOf(road), 0);
});

test("with a road, half as many die at the mine, nobody has to carry water, and more of the gold gets home, until the sand covers it", () => {
  const before = [mineDeaths(5), mineGold(5)];
  finish("mine");
  assert.deepEqual([mineDeaths(5), mineGold(5)], [before[0] / 2, Math.round((before[1] + 1) * 115) / 100]);
  assert.match(mineCost(5), /About 30 will die/);
  now().guilds.list = [];
  seasons(12);
  assert.equal(roads.roadOf("mine").sand, 1);
  assert.deepEqual([mineDeaths(5), mineGold(5)], before);
  assert.ok(now().log.some(({ t }) => t.includes("desert has taken back")));
});

test("a builders' guild keeps the sand off by itself", () => {
  finish("mine");
  seasons(30);
  assert.equal(roads.roadOf("mine").sand, 0);
});

// Sends somebody down the road again and again.
function comingBy(foe, n, prepare) {
  const ended = { stopped: 0, through: 0, empty: 0 };
  for (let i = 0; i < 200; i++) {
    start();
    finish(foe);
    prepare?.();
    setOut();
    Object.assign(march(), { foe, n, at: now().turn + 2, seenBy: "eyes" });
    if (meetOnTheRoad()) {
      ended.stopped++;
      assert.ok(!marching());
      hearAll();
    } else {
      ended[march().byRoad]++;
      assert.ok(marching());
      warnPharaoh();
      assert.match(now().q.at(-1).text, march().byRoad === "empty" ? /broken foot/ : /broken through/);
    }
  }
  return ended;
}

test("soldiers on the border usually stop an enemy on the road, a big army can break through, and empty forts only watch", () => {
  const put = (count) => () =>
    cityCrews()
      .slice(0, count)
      .forEach((crew) => (crew.place = "border"));
  assert.equal(comingBy("libya", 2).empty, 200);
  const small = comingBy("libya", 2, put(2));
  assert.ok(small.stopped > 150, JSON.stringify(small));
  const big = comingBy("kush", 5, put(1));
  assert.ok(big.stopped < 60 && big.through > 100, JSON.stringify(big));
  const elephantine = CITIES.findIndex(({ id }) => id === "ele");
  const companies = comingBy("kush", 2, () => {
    addCompany("spear", elephantine, { q: 0.8 });
    addCompany("bow", elephantine, { q: 0.8 });
  });
  assert.ok(companies.stopped > 100, JSON.stringify(companies));
  assert.ok(chanceOfStopping(9, 1) < 1);
});

test("without a road, or under the sand, an enemy comes as before", () => {
  setOut();
  const at = march().at;
  assert.equal(meetOnTheRoad(), false);
  assert.equal(march().at, at);
  assert.equal(march().byRoad, undefined);
});

// Everything that's said, whatever is chosen.
const heard = new Set();
function hear(scene, depth = 0) {
  if (!scene) {
    return;
  }
  for (const text of [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub ?? ""])]) {
    assert.equal(typeof text, "string");
    assert.doesNotMatch(text, /undefined|NaN|\[object|[{}]|—|camel/, text);
    heard.add(inUnits(text));
  }
  const open = (scene.opts || []).filter((option) => !option.ok || option.ok());
  if (scene.opts) {
    assert.ok(open.length, "no way out of: " + scene.text);
  }
  if (depth < 14 && open.length) {
    hear(open[Math.floor(Math.random() * open.length)].f(), depth + 1);
  }
}
function hearAll() {
  while (now().q.length) {
    hear(now().q.shift());
  }
}

test("everything about the roads can be heard to the end, and nothing that was written is never said", () => {
  for (let game = 0; game < 260; game++) {
    start();
    carversCome();
    for (const wood of FAR_WOOD_IDS.slice(0, 1 + (game % 4))) {
      woods().valleys[wood] = { since: 1 };
      woods().trees[wood] = Array(12).fill(GROWN);
    }
    hear(noCarvers({ id: "thebes" }));
    hear(askAboutRoads(game % 2 === 0));
    hear(askAboutRoads());
    for (const id of roads.ROAD_IDS) {
      if (!roads.roadOf(id)) {
        roads.stopLaying();
        roads.layRoad(id);
      }
      Object.assign(roads.roadOf(id), { done: Math.random() * 0.98, name: undefined });
      hear(heirFindsRoad(roads.roadOf(id)));
      roads.roadStore().now = id;
      roads.roadOf(id).done = 0.99;
      seasons(1);
      hearAll();
      rich();
      for (let month = 0; month < 18; month++) {
        matterStore().month++;
        laterPassesMonth(false);
        hearAll();
      }
    }
    hear(theyCarvedYourFace({}));
    hear(theyCarvedDogs({}));
    now().guilds.list = [];
    now().roads = undefined;
    hear(askAboutRoads()); // people who dig a canal by hand
  }
  for (const foe of Object.keys(ENEMIES)) {
    comingBy(foe, 3, () =>
      cityCrews()
        .slice(0, 2)
        .forEach((crew) => (crew.place = "border")),
    );
  }
  const lines = (value) =>
    typeof value === "string" ? [value] : value ? Object.values(value).flatMap(lines) : [];
  const known = (line) => line.split(/\{\w+\}/).sort((one, other) => other.length - one.length)[0];
  const all = [...heard].join("\n");
  const { cost, firstCost, ...talk } = words.TALK;
  const { through, empty, byMine, ...scenes } = words.SCENES;
  const word = /^[a-z]+$|^[A-Z][^.!?“”]*$/; // what an answer does, and who is speaking
  const { whichMine, onward, ...plans } = words.PLANS; // these and byMine are heard in mines.test.js
  const silent = [talk, plans, scenes]
    .flatMap(lines)
    .filter((line) => !word.test(line) && !all.includes(inUnits(known(line))));
  assert.deepEqual([...new Set(silent)], []);
  assert.ok(cost && firstCost && through && empty && byMine && whichMine && onward);
});

test("an heir is asked once about a road that isn't finished", () => {
  carversCome();
  roads.layRoad("thebes");
  seasons(2);
  now().reign++;
  now().q = [];
  seasons(1);
  assert.equal(now().q.filter(({ text }) => text.includes("whether it’s your road too")).length, 1);
  now().q = [];
  seasons(1);
  assert.equal(now().q.length, 0);
});

test("builders who love you carve your face, and those who don't carve a dog", () => {
  for (const [love, line] of [
    [90, "third pair on the left"],
    [20, "look like dogs"],
  ]) {
    start();
    carversCome();
    roads.layRoad("thebes");
    roads.roadOf("thebes").done = 0.5;
    builders().love = love;
    seasons(2);
    assert.ok(now().q.some(({ text }) => text.includes(line)));
  }
});

test("without artists a god gets a road and no sphinxes, and the work goes on by itself once they come", () => {
  roads.layRoad("thebes");
  seasons(9);
  const road = roads.roadOf("thebes");
  assert.equal(road.done, roads.PAVED);
  assert.equal(now().roads.now, null, "the builders are free for something else");
  assert.equal(now().q.filter(({ text }) => text.includes("can’t make it look back at you")).length, 1);
  assert.equal(roads.canLay("thebes"), false);
  assert.ok(roads.canLay("mine"));
  assert.ok(
    now().log.some(({ t }) => t.includes("nothing standing beside it")),
    "the god is carried along it anyway",
  );
  carversCome();
  rich();
  seasons(1);
  assert.equal(now().roads.now, "thebes");
  rich();
  seasons(12);
  assert.equal(road.done, 1);
});

test("the rams of Ramses have to be dragged here, and need no carvers", () => {
  roads.takeOldSphinxes("thebes");
  seasons(1);
  const road = roads.roadOf("thebes");
  assert.ok(road.done > 0.1 && road.done < 1);
  seasons(5);
  assert.equal(road.done, 1);
  assert.equal(now().q.length, 0);
});

test("every sphinx comes as a rough block, is half carved and then finished, one after the other", async () => {
  const { sphinxAges, stageOf } = await import("../src/roads/sphinx-stages.js");
  const order = [null, "rough", "half", "finished"];
  let last = sphinxAges(20, 0).map(stageOf);
  assert.ok(last.every((stage) => stage === null));
  for (let share = 0; share <= 1; share += 0.005) {
    const stages = sphinxAges(20, share).map(stageOf);
    stages.forEach((stage, i) => {
      const step = order.indexOf(stage) - order.indexOf(last[i]);
      assert.ok(step === 0 || step === 1);
    });
    last = stages;
  }
  assert.ok(sphinxAges(20, 1).every((age) => stageOf(age) === "finished"));
});

test("the master builder comes once by himself, and older saves have no roads and go on", () => {
  delete now().roads;
  passSeason();
  assert.equal(roads.allRoads().length, 0);
  start();
  now().roads = undefined;
  seasons(1);
  assert.ok(now().q.some(({ text }) => text.startsWith("When my grandfather")));
  now().q = [];
  seasons(6);
  assert.equal(now().q.length, 0);
});

test("every road begins in a city and runs over dry land, and sphinxes stand beside the two that have them", () => {
  for (const id of roads.ROAD_IDS) {
    assert.ok(
      roadPieces(id).length >
        (roads.ROADS[id].wood ? 4 : roads.ROADS[id].on ? 7 : roads.ROADS[id].town ? 9 : 10),
      id,
    ); // a road that is carried on can be short
    assert.ok(
      // A canal begins in the river, and one of them ends in the water that runs to the Fayum.
      roadPieces(id)
        .slice(...(roads.ROADS[id].kind === "canal" ? [3, -4] : [0]))
        .filter(({ x, z }) => !isDry(x, z, 0.1)).length <=
        (id === "coast" ? 3 : roads.ROADS[id].wood ? 2 : 0), // it goes over an arm on a bridge
      id,
    );
  }
  for (const id of ["mine", "libya", "coast", "kush"]) {
    const home = cityPlans[roads.ROADS[id].from];
    const [start] = roadPieces(id);
    const near = home.plots
      .filter(({ from }) => from < 0.26)
      .map(({ x, z }) => Math.hypot(x - start.x, z - start.z));
    const across = id === "kush" ? 2.4 : 0; // the river, because Elephantine stands on an island
    assert.ok(
      Math.min(...near) < 1.8 + across,
      id + " begins at the edge of a small town: " + Math.min(...near),
    );
    const inTheWay = cityPlans.flatMap(({ plots }) =>
      plots.filter((plot) => roadPieces(id).some(({ x, z }) => Math.hypot(plot.x - x, plot.z - z) < 0.4)),
    );
    assert.equal(inTheWay.length, 0, id + " has houses on it");
  }
  assert.ok(sphinxPairs("thebes").length > 20 && sphinxPairs("abydos").length > 9);
});

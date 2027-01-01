// The canals that the builders' guild digs, and what they do for dry land.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { chance } = await import("../src/rules/later.js");
const { landYield } = await import("../src/rules/farmland.js");
const { canalGreens, wateredBy } = await import("../src/canals/canals.js");
const { CANAL_LINES, insideCanal } = await import("../src/map/canal-lines.js");
const { roadPieces } = await import("../src/map/road-lines.js");
const { askAboutRoads, heirFindsRoad } = await import("../src/roads/scenes.js");
const { roadsPassSeason } = await import("../src/roads/roads-season.js");
const { laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { CANAL_PLANS, CANAL_SCENES } = await import("../src/canals/text.js");
const { inUnits } = await import("../src/text/amounts.js");
const roads = await import("../src/roads/roads.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const [HERAKLEOPOLIS, HERMOPOLIS, THEBES, ABYDOS, EDFU] = [2, 3, 4, 6, 7];

const rich = () => Object.assign(now(), { gold: 60, grain: 200, stone: 80, wine: 20, linen: 20 });
function season() {
  rich();
  now().turn++;
  now().season = (now().season + 1) % 3;
  roadsPassSeason();
}

beforeEach(() => {
  chance.begins = chance.goesOn = 1;
  newGame();
  now().soil = undefined; // the land as it really was, and not as green as it can get
  beginTowns();
  cityCrews();
  rich();
  Object.assign(now(), { q: [], turn: 10, season: 1, log: [] });
});

test("the land turns green city by city as the water comes, and dries out again under the mud", () => {
  roads.layRoad("arm");
  const reached = {};
  for (let i = 0; i < 30 && roads.roadOf("arm").done < 1; i++) {
    season();
    for (const city of wateredBy("arm")) {
      if (canalGreens(city) && reached[city] === undefined) {
        reached[city] = i;
      }
    }
  }
  assert.equal(roads.roadOf("arm").done, 1);
  assert.ok(reached[ABYDOS] < reached[HERMOPOLIS] && reached[HERMOPOLIS] < reached[HERAKLEOPOLIS]);
  const halfway = canalGreens(ABYDOS);
  assert.ok(halfway > 0 && halfway < 1, "most of the fields still have to be made");
  for (let i = 0; i < 12; i++) {
    season();
  }
  assert.ok(wateredBy("arm").every((city) => canalGreens(city) === 1));
  assert.equal(canalGreens(EDFU), 0);
  assert.equal(canalGreens(THEBES), 0);
  assert.equal(now().log.filter(({ t }) => t.includes("the land there is turning green")).length, 3);

  // Whoever has a field there clears some of the mud, so it takes ten years until nothing is left.
  now().guilds.list = [];
  for (let i = 0; i < 32; i++) {
    season();
  }
  assert.equal(roads.roadOf("arm").sand, 1);
  assert.equal(canalGreens(ABYDOS), 0);
});

test("a canal brings more grain, and helps most in a bad flood", () => {
  const harvests = () =>
    ["good", "low", "over"].map((flood) => {
      now().flood = flood;
      return [landYield("middle"), landYield("thebes"), landYield("delta")];
    });
  const before = harvests();
  roads.roadStore().list.push({ id: "arm", done: 1, sand: 0, begun: 1, reign: 1 });
  const after = harvests();
  const [good, low, over] = after.map(([middle], i) => middle / before[i][0]);
  assert.ok(good > 1.1 && low > good && over > good, [good, low, over].join());
  assert.ok(after[1][1] > before[1][1], "Abydos is farmed with Thebes");
  after.forEach(([, , delta], i) => assert.equal(delta, before[i][2]));
  const add = (id) => roads.roadStore().list.push({ id, done: 1, sand: 0, begun: 1, reign: 1 });
  ["sais", "fayum", "karnak"].forEach(add);
  const more = harvests();
  more.forEach((all, i) =>
    all.forEach((grain, field) => assert.ok(grain > after[i][field], i + " " + field)),
  );
});

test("the extra grain comes in with the fields that people have made", () => {
  now().flood = "good";
  const road = { id: "arm", done: 1, sand: 0, begun: 1, reign: 1, fields: 0 };
  const before = landYield("middle");
  roads.roadStore().list.push(road);
  assert.equal(landYield("middle"), before);
  const grains = [0.25, 0.5, 1].map((fields) => {
    road.fields = fields;
    return landYield("middle");
  });
  assert.ok(grains[0] > before && grains[1] > grains[0] && grains[2] > grains[1]);
});

test("builders do one thing at a time, and digging takes no stone", () => {
  assert.equal(roads.buildersAreLaying(), false);
  roads.layRoad("edfu");
  assert.equal(roads.buildersAreLaying(), true);
  assert.equal(roads.canLay("mine"), false);
  const { stone } = now();
  now().turn++;
  roadsPassSeason();
  assert.ok(roads.roadOf("edfu").done > 0);
  assert.equal(now().stone, stone);
});

test("a game saved before there were roads has no canals and the harvest it always had", () => {
  now().flood = "good";
  const before = landYield("middle");
  delete now().roads;
  assert.equal(landYield("middle"), before);
  assert.equal(canalGreens(ABYDOS), 0);
});

test("the cities lie between their canal and the river", async () => {
  const { cityPlans } = await import("../src/map/growing-cities.js");
  for (const id in CANAL_LINES) {
    // Those in the Delta run from one of its arms into the desert, and Memphis is on the other bank.
    for (const city of ["arm", "edfu"].includes(id) ? wateredBy(id) : []) {
      const { x, z } = cityPlans[city].toMap(0, 3);
      assert.ok(insideCanal(id, x, z), id + " " + city);
    }
    const inTheWater = cityPlans.flatMap(({ plots }) =>
      plots.filter((plot) => roadPieces(id).some(({ x, z }) => Math.hypot(plot.x - x, plot.z - z) < 0.6)),
    );
    assert.equal(inTheWater.length, 0, id);
  }
  assert.ok(insideCanal("karnak", 66, 14), "the land behind Thebes");
});

test("every tree in the way comes down before anybody digs, and none grows there again", async () => {
  const { cutSoFar, cuttingTakes, isUnderCanal, treesInTheWay } =
    await import("../src/canals/woods-in-the-way.js");
  const { GROWN, placesToPlant, treesAt, woods } = await import("../src/rules/acacia.js");
  woods();
  now().acacia = 0;
  roads.layRoad("edfu");
  const trees = treesInTheWay("edfu");
  const grown = trees.filter(({ wood, place }) => treesAt(wood)[place] >= GROWN).length;
  assert.ok(trees.length > 5);
  const takes = cuttingTakes("edfu");
  assert.deepEqual(
    [0, takes / 2, takes].map((share) => cutSoFar(share).standing.length),
    [trees.length, trees.length - Math.floor(trees.length / 2), 0],
  );
  const { nextShare, roadOf } = roads;
  const slow = nextShare(roadOf("edfu"));
  season();
  assert.ok(Math.abs(roadOf("edfu").done - slow) < 1e-9);
  assert.ok(nextShare(roadOf("edfu")) > slow * 1.3, "digging goes faster once the trees are gone");
  assert.equal(now().acacia, grown);
  assert.equal(treesInTheWay("edfu").length, 0);
  for (const { wood, place } of trees) {
    assert.equal(treesAt(wood)[place], -1);
    assert.ok(isUnderCanal(wood, place) && !placesToPlant(wood, "few").includes(place));
  }
  assert.ok(now().log.some(({ t }) => t.includes("cut down every tree")));
});

test("the builders name three places at a time, and the Fayum only once the old arm is there", () => {
  const all = Object.keys(CANAL_LINES);
  const offered = () => {
    const names = [];
    let scene = askAboutRoads()
      .opts.find(({ t }) => t.startsWith("A canal"))
      .f();
    while (scene) {
      const here = all.filter((id) => scene.opts.some(({ t }) => t === CANAL_PLANS[id].pick + "."));
      assert.ok(here.length <= 3);
      names.push(...here);
      scene = scene.opts.find(({ t }) => t === CANAL_PLANS.elsewhere.pick)?.f();
    }
    return names.sort();
  };
  assert.deepEqual(offered(), all.filter((id) => id !== "fayum").sort());
  roads.roadStore().list.push({ id: "arm", done: 1, sand: 0, begun: 1, reign: 1 });
  assert.deepEqual(offered(), all.filter((id) => id !== "arm").sort());
});

test("everything about the canals can be heard to the end, and nothing that was written is never said", () => {
  const heard = new Set();
  const hear = (scene, depth = 0) => {
    if (!scene) {
      return;
    }
    for (const text of [scene.text, ...(scene.opts || []).map(({ t }) => t)]) {
      assert.doesNotMatch(text, /undefined|NaN|\[object|[{}]|—|camel/);
      heard.add(inUnits(text.replaceAll("Miam", "{town}")));
    }
    const open = (scene.opts || []).filter((option) => !option.ok || option.ok());
    if (depth < 14 && open.length) {
      hear(open[Math.floor(Math.random() * open.length)].f(), depth + 1);
    }
  };
  for (let game = 0; game < 200; game++) {
    now().roads = undefined;
    now().woods = undefined;
    if (game % 2) {
      roads.roadStore().list.push({ id: "arm", done: 1, sand: 0, begun: 1, reign: 1, king: "Pinedjem" });
    }
    rich();
    for (let talk = 0; talk < 4 && !roads.roadBeingLaid(); talk++) {
      hear(askAboutRoads());
    }
    roads.stopLaying();
    const { list } = now().guilds;
    now().guilds.list = []; // people who dig by hand, and a village in the desert that has no water
    now().growingTowns = { list: { "stop:kush": { size: 6 } }, used: {} };
    hear(askAboutRoads());
    now().guilds.list = list;
    for (const id of Object.keys(CANAL_LINES)) {
      if (!roads.roadOf(id)) {
        roads.stopLaying();
        roads.layRoad(id);
      }
      hear(heirFindsRoad(roads.roadOf(id)));
      roads.roadStore().now = id;
      roads.roadOf(id).done = 0.99;
      now().q = [];
      season();
      for (let month = 0; month < 12; month++) {
        matterStore().month++;
        laterPassesMonth(false);
        while (now().q.length) {
          hear(now().q.shift());
        }
      }
    }
  }
  const lines = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(lines));
  const all = [...heard].join("\n");
  const silent = lines([CANAL_PLANS, CANAL_SCENES]).filter(
    (line) => /[.?!]$/.test(line) && !all.includes(inUnits(line)),
  );
  assert.deepEqual(silent, []);
});

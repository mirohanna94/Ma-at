// The towns that grow by themselves: what starts one, how it fills up and empties, what it gives, and who governs it.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 7;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { passSeason } = await import("../src/rules/season.js");
const { landPassesSeason } = await import("../src/rules/land.js");
const { chance } = await import("../src/rules/later.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const guilds = await import("../src/guilds/guilds.js");
const { settleMines, seamIdOf } = await import("../src/mines/mines.js");
const { directRoad } = await import("../src/map/mine-road-ids.js");
const { march } = await import("../src/invasion/enemies.js");
const { GROWING_IDS, GROWING_SPOTS } = await import("../src/map/growing-town-spots.js");
const { outInRedSea } = await import("../src/map/waters.js");
const { mineGold } = await import("../src/rules/mine.js");
const store = await import("../src/growing-towns/store.js");
const { townsAreInTheWay, growingTownsPassSeason } = await import("../src/growing-towns/season.js");
const scenes = await import("../src/growing-towns/scenes.js");
const { labelOf, nameOf, whyItGrew } = await import("../src/growing-towns/text.js");
const { chooseGod, cityOfSettlers, WHOLE_TEMPLE } = await import("../src/growing-towns/gods.js");
const { banGod } = await import("../src/gods/followings.js");
const { faith } = await import("../src/gods/faith.js");
const { townsAskForWater, waterScene } = await import("../src/growing-towns/water.js");
const { STORIES } = await import("../src/growing-towns/governor-text.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const finish = (id) =>
  (now().roads ??= { list: [], now: null }).list.push({
    id,
    done: 1,
    sand: 0,
    begun: 0,
    reign: 1,
    king: "x",
  });
const grow = (seasons) => {
  for (let i = 0; i < seasons; i++) {
    now().turn++;
    now().season = (now().season + 1) % 3;
    now().last[now().season] = { ...now().at };
    landPassesSeason(now().at);
  }
};
const put = (id, size, more = {}) =>
  (store.growingStore().list[id] = { size, most: size, idle: 0, since: 1, ...more });

beforeEach(() => {
  chance.begins = chance.goesOn = 1;
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], turn: 20, season: 1, log: [], gold: 50, grain: 200 });
});

test("every place has room for a town, and no two towns stand in each other", () => {
  for (const id of GROWING_IDS) {
    assert.ok(GROWING_SPOTS[id].houses.length >= (store.canBecomeCity(id) ? 22 : 8), id);
  }
  for (const id of GROWING_IDS) {
    for (const other of GROWING_IDS.filter((one) => one > id)) {
      const [a, b] = [GROWING_SPOTS[id], GROWING_SPOTS[other]];
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 5, id + " and " + other);
    }
  }
});

test("no town and no pool stands in the Red Sea", () => {
  for (const id of GROWING_IDS) {
    const { houses, pool, x, z, front } = GROWING_SPOTS[id];
    for (const at of [...houses, { x, z: z + front }, ...(pool ? [pool] : [])]) {
      assert.ok(outInRedSea(at.x, at.z) < -0.4, id + " at " + at.x + ", " + at.z);
    }
    for (const other of pool ? GROWING_IDS : []) {
      const away = Math.min(
        ...GROWING_SPOTS[other].houses.map((plot) => Math.hypot(plot.x - pool.x, plot.z - pool.z)),
      );
      assert.ok(away > 1.4, `the pool of ${id} is among the houses of ${other}`);
    }
    assert.equal(!!pool, store.canBecomeCity(id) && !/^(canal|wood)/.test(id), id);
  }
});

test("a guild that is kept busy gets a town beside its city, which makes it better and is the first to empty", () => {
  const guild = guilds.guildsOf("soldiers")[0];
  const crew = guilds.crewOfGuild(guild);
  crew.men = guilds.FULL_GUILD;
  const id = "helper:" + guild.city;
  crew.place = "barracks";
  const alone = guilds.strengthOf(guild);
  grow(30);
  const { size } = store.growingTown(id);
  assert.ok(size > 7 && size <= 10.01, String(size));
  assert.ok(guilds.strengthOf(guild) > alone * 1.15);
  assert.match(labelOf(id), /Soldiers’ town/);
  assert.match(whyItGrew(id), /because .*Its people are good at training young soldiers/);
  assert.equal(store.canBecomeCity(id), false);
  growingTownsPassSeason();
  assert.equal(now().q.length, 0, "it never asks for a governor");
  crew.place = null;
  grow(1);
  assert.ok(now().land.news.some(({ t, bad }) => bad && /Something is wrong with the work/.test(t)));
  grow(6);
  assert.equal(store.growingTown(id).size, 0);
  assert.ok(store.growingTown(id).most > 7, "its walls are still there");
});

test("a canal, a soldiers' road and its border each grow a town, one after another", () => {
  finish("wadi");
  finish("kush");
  const [crew] = cityCrews();
  crew.place = "border";
  grow(9);
  const living = store.livingGrowingTowns();
  for (const id of ["canal:wadi", "stop:kush", "fort:kush"]) {
    assert.ok(living.includes(id), id + " of " + living);
  }
  assert.equal(
    new Set(["canal:wadi", "stop:kush", "fort:kush"].map((id) => store.growingTown(id).since)).size,
    3,
  );
});

test("a mine grows a town only with a road, and the town digs and melts all year", () => {
  settleMines();
  now().at.mine = 2;
  grow(12);
  const id = "mine:" + seamIdOf("gold");
  assert.equal(store.growingTown(id), undefined);
  const slow = mineGold(2);
  finish(directRoad(seamIdOf("gold")));
  assert.ok(mineGold(2) > slow * 2);
  const road = mineGold(2);
  grow(5);
  store.growingTown(id).water = { dug: 3 };
  grow(9);
  assert.ok(store.growingTown(id).size > 8);
  assert.ok(mineGold(2) > road);
});

test("a far town stops growing until it has a governor, and each kind of governor makes another city", () => {
  finish("wadi");
  const id = "canal:wadi";
  const sizes = {};
  for (const kind of ["liked", "yours"]) {
    put(id, 13);
    now().q = [];
    grow(8);
    assert.ok(store.growingTown(id).size < 16);
    growingTownsPassSeason();
    const [scene] = now().q;
    const answers = scene.opts.filter(({ asking }) => !asking);
    assert.equal(answers.length, 3);
    const candidate = answers[Object.keys(STORIES.canal.people).indexOf(kind)].f();
    assert.ok(findPerson(candidate.who).n);
    candidate.opts.at(-2).f();
    assert.equal(store.growingTown(id).governor.kind, kind);
    grow(4);
    sizes[kind] = store.growingTown(id).size;
    assert.ok(now().later.due.some(({ name }) => name === "growing-town-passed-over"));
  }
  assert.ok(sizes.liked > sizes.yours + 1);
  grow(30);
  assert.ok(store.growingTown(id).size >= 22);
  now().roads.list = [];
  grow(30);
  assert.equal(store.growingTown(id).size, store.GOVERNORS.yours.stay);
});

test("every story can be played to every end, with no name left out", () => {
  const seen = (text) => assert.doesNotMatch(text, /[{}]|undefined/);
  for (const [way, id] of [
    ["mine", "mine:far"],
    ["stop", "stop:libya"],
    ["fort", "fort:coast"],
    ["canal", "canal:sais"],
    ["wood", "wood:valley9"],
  ]) {
    for (const kind of Object.keys(STORIES[way].people)) {
      put(id, 15);
      now().later = undefined;
      const walk = (scene) => {
        seen(scene.text);
        scene.opts?.filter(({ asking }) => asking).forEach((ask) => seen(ask.f().text));
      };
      const scene = scenes.governorScene(id);
      walk(scene);
      const candidate = scene.opts
        .filter(({ asking }) => !asking)
        [Object.keys(STORIES[way].people).indexOf(kind)].f();
      walk(candidate);
      walk(candidate.opts.at(-1).f());
      walk(candidate.opts.at(-2).f());
      seen(nameOf(id) + whyItGrew(id));
      const talk = scenes.governorTalks(id);
      walk(talk);
      talk.opts.filter(({ asking }) => !asking).forEach((option) => seen(option.f().text));
    }
  }
});

test("a fort town holds an army up, and pays for it", () => {
  put("fort:kush", 16);
  now().invasion = { foe: "kush", n: 3, at: 22 };
  townsAreInTheWay();
  assert.deepEqual([march().at, march().n], [23, 2]);
  assert.ok(store.growingTown("fort:kush").size < 10);
});

test("old saved games have none, and whole seasons can pass with them", () => {
  assert.deepEqual(store.growingTowns(), {});
  put("canal:fayum", 12);
  put("stop:coast", 20, { governor: { kind: "liked", person: { n: "Hori", r: "x", look: {} } } });
  put("mine:" + seamIdOf("gold"), 20);
  for (let i = 0; i < 6; i++) {
    now().q = [];
    passSeason();
  }
  assert.ok(Number.isFinite(now().gold) && Number.isFinite(now().grain));
});

test("a far town prays to its people’s old god, or to one of its own, and builds the temple by itself", () => {
  finish("wadi");
  const id = "canal:wadi";
  const home = cityOfSettlers(id);
  faith().cities[home].follow = 80;
  grow(19);
  const town = store.growingTown(id);
  assert.deepEqual(town.god, { name: chooseGod(id).name, from: home });
  assert.equal(town.temple, WHOLE_TEMPLE);
  assert.match(whyItGrew(id), /They pray to .*, as they did at /);
  assert.ok(town.size < 16, "all of it before there is a governor");

  faith().cities[home].follow = 20;
  assert.deepEqual(chooseGod(id), { name: "khnum" });

  put(id, 8, { god: town.god });
  banGod(town.god.name);
  grow(5);
  assert.equal(store.growingTown(id).temple, undefined);
  assert.match(whyItGrew(id), /won’t say whom/);
  put("helper:7", 8, { trade: "soldiers" });
  grow(1);
  assert.equal(store.growingTown("helper:7").god, undefined);
});

test("a town that isn’t on a canal stays a village until water has been dug for it, and nobody leaves", () => {
  finish("coast");
  const id = "stop:coast";
  grow(24);
  const town = store.growingTown(id);
  assert.equal(town.size, store.VILLAGE);
  assert.match(whyItGrew(id), /village grew .*carry their water/);
  townsAskForWater();
  const [first] = now().q;
  assert.equal(now().q.length, 1);
  const answers = (scene) => scene.opts.filter(({ asking }) => !asking);
  const { grain } = now();
  answers(first)
    .find(({ t }) => t.includes("food"))
    .f();
  assert.equal(now().grain, grain - 4);
  now().q = [];
  townsAskForWater();
  assert.equal(now().q.length, 0, "they don’t come again at once");
  grow(9);
  townsAskForWater();
  assert.match(now().q[0].text, /grain that you sent us/);
  answers(now().q[0])[0].f();
  now().q = [];
  grow(2);
  assert.equal(town.size, store.VILLAGE);
  assert.match(whyItGrew(id), /digging for water/);
  grow(5);
  assert.ok(town.size > store.VILLAGE + 2);
  assert.match(whyItGrew(id), /They pray to/);
  townsAskForWater();
  assert.match(now().q[0].text, /They found it/);
  answers(now().q[0])[1].f();
  assert.equal(town.water.name, "theirs");

  put("mine:west", 15);
  now().q = [];
  assert.doesNotMatch(waterScene("mine:west").text, /[{}]/);
  put("fort:kush", 15);
  for (const option of waterScene("fort:kush").opts) {
    assert.doesNotMatch(option.f().text + (option.sub ?? ""), /[{}]|undefined/);
  }
});

test("a canal can be dug to a dry village instead, by anybody, and builders are about five times as fast", async () => {
  const roads = await import("../src/roads/roads.js");
  const { roadsPassSeason } = await import("../src/roads/roads-season.js");
  const { WATER } = await import("../src/growing-towns/water-text.js");
  const { TOWN_CANALS, canalTo } = await import("../src/map/town-canal-lines.js");
  const { roadPieces } = await import("../src/map/road-lines.js");
  const { SEAMS, SHAFTS } = await import("../src/map/mine-spots.js");
  const { costOf } = await import("../src/roads/scenes.js");
  const id = "mine:first";
  const dig = (withGuild) => {
    put(id, 6);
    now().roads = undefined;
    if (!withGuild) {
      now().guilds.list = [];
    }
    now().grain = 500;
    const choice = waterScene(id).opts.find(({ t }) => t === WATER.canal);
    assert.equal(/by hand/.test(choice.sub), !withGuild, choice.sub);
    assert.ok(choice.ok());
    choice.f();
    assert.match(whyItGrew(id), /canal is being dug/);
    let seasons = 0;
    for (; !store.hasWater(id) && seasons < 60; seasons++) {
      now().q = [];
      now().grain = 500;
      now().turn++;
      roadsPassSeason();
    }
    assert.ok(now().q.some(({ text }) => text.startsWith("It came in the evening")));
    return seasons;
  };
  const fast = dig(true);
  const slow = dig(false);
  assert.ok(slow / fast > 3 && slow < 40, `${fast} seasons with builders and ${slow} without`);
  assert.equal(roads.canLay("mine"), false, "but nobody else can lay a road");

  // Where there's rock in the way nobody is offered one, and one that branches off another has to wait for it.
  put("mine:kush", 6);
  assert.ok(!waterScene("mine:kush").opts.some(({ t }) => t === WATER.canal));
  put("mine:thebes", 6);
  assert.match(waterScene("mine:thebes").opts.find(({ t }) => t === WATER.canal).sub, /no water in that/);

  // No house of any town stands in the water, and a longer one costs more time.
  for (const canal of Object.keys(TOWN_CANALS)) {
    const pieces = roadPieces(canal);
    for (const { houses, x, z } of Object.values(GROWING_SPOTS)) {
      const near = [...houses, { x, z }].some((one) =>
        pieces.some((piece) => Math.hypot(piece.x - one.x, piece.z - one.z) < 1),
      );
      assert.ok(!near, canal);
    }
    // Nor does a mine, however many people have dug there.
    for (const seam of Object.values(SEAMS)) {
      const mined = (piece) =>
        SHAFTS.some(([along, away]) => Math.hypot(seam.x + along - piece.x, seam.z + away - piece.z) < 1.3);
      assert.ok(!pieces.some(mined), canal + " and the mine " + seam.id);
    }
    assert.doesNotMatch(costOf(canal), /undefined|NaN/);
  }
  assert.ok(roads.ROADS[canalTo("mine:far")].long > roads.ROADS[canalTo("stop:kush")].long);
});

test("a road to a far wood makes it quicker to cut there, and brings a town that plants more than it cuts", async () => {
  const { FAR_WOOD_IDS, FAR_WOODS, woodRoad } = await import("../src/map/far-woods.js");
  const { WOODS, TENDED_TREES } = await import("../src/map/wood-spots.js");
  const { DESERT_PLACES } = await import("../src/map/desert-spots.js");
  const { OASES } = await import("../src/map/waters.js");
  const acacia = await import("../src/rules/acacia.js");
  const { acaciaPassesSeason } = await import("../src/rules/acacia-season.js");
  const { askAboutRoads, roadIsFinished } = await import("../src/roads/scenes.js");
  for (const wood of FAR_WOOD_IDS) {
    assert.equal(WOODS[wood].length, TENDED_TREES, wood);
    const { houses, x, z } = GROWING_SPOTS["wood:" + wood];
    assert.deepEqual([x, z], FAR_WOODS[wood].town);
    const near = Math.min(
      ...WOODS[wood].flatMap((tree) => houses.map((plot) => Math.hypot(tree.x - plot.x, tree.z - plot.z))),
    );
    assert.ok(near > 0.8 && near < 5, wood + " " + near);
    for (const place of [...DESERT_PLACES, ...OASES]) {
      assert.ok(Math.hypot(place.x - x, place.z - z) > 6, wood + " stands among other people");
    }
  }
  const wood = "valley9";
  const id = "wood:" + wood;
  acacia.woods().valleys[wood] = { since: 1 };
  acacia.woods().trees[wood] = Array.from({ length: 12 }, (_, i) => (i < 10 ? acacia.GROWN : -1));
  const crew = { city: 6, place: "wood", men: 200, love: 60 };
  now().cityCrews.push(crew);
  assert.equal(acacia.woodOf(crew), 6);
  grow(8);
  assert.equal(store.growingTown(id), undefined);
  finish(woodRoad(wood));
  assert.equal(acacia.woodOf(crew), wood);
  assert.equal(acacia.woodWork(crew).cut, 2);
  now().cityCrews = now().cityCrews.filter((one) => one !== crew);
  grow(5);
  assert.ok(store.growingTown(id).size > 0);
  assert.ok(store.hasWater(id));
  now().acacia = 0;
  for (let i = 0; i < 60; i++) {
    acaciaPassesSeason();
    growingTownsPassSeason();
    grow(1);
    now().q = [];
  }
  assert.ok(acacia.wildStanding(wood) > 28, String(acacia.wildStanding(wood)));
  assert.ok(store.growingTown(id).brought.acacia > 20);
  assert.match(whyItGrew(id), /your road reaches the trees/);
  // Once the sand has the road, nobody comes for the wood any more.
  now().roads.list[0].sand = 1;
  const { size } = store.growingTown(id);
  grow(4);
  assert.ok(store.growingTown(id).size < size);
  // What the master builder and those who came along the road say.
  now().roads = { list: [], now: null };
  acacia.woods().valleys = { [wood]: { since: 1 } };
  guilds.makeGuildOf(Object.assign(now().cityCrews[0], { place: "site", men: 200 }), "builders");
  const scene = askAboutRoads();
  const plan = scene.opts.find(({ t }) => t.includes("wood that stands far out")).f();
  assert.match(plan.text, /good trees standing at Ished/);
  assert.doesNotMatch(plan.text + JSON.stringify(plan.opts), /[{}]town|undefined/);
  finish(woodRoad(wood));
  assert.match(roadIsFinished(now().roads.list[0]).text, /trunk on a sledge/);
});

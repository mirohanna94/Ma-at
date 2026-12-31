// Statues that the pharaoh puts exactly where they want: what ground is open, pairs and squares, giants, and what people say.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { landMemory } = await import("../src/rules/land.js");
const { fleet } = await import("../src/rules/boats.js");
const { cityForStatues, placeStatue, putUpStatue } = await import("../src/rules/city-growth.js");
const statues = await import("../src/rules/statues.js");
const { statuesPassSeason } = await import("../src/rules/statues-season.js");
const { MUCH, namesFor, placedStatues, spotsFor, standAt, statueById, tidyName } =
  await import("../src/rules/placed-statues.js");
const ground = await import("../src/map/statue-ground.js");
const { cityPlans } = await import("../src/map/growing-cities.js");
const { putThere, whereToStand } = await import("../src/events/statues.js");
const talk = await import("../src/events/placed-statues.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const { CITIES } = await import("../src/text/cities.js");
const { inUnits } = await import("../src/text/amounts.js");
const now = () => stateModule.state;
const stateModule = await import("../src/rules/state.js");

const ABYDOS = 6;
const THEBES = CITIES.findIndex(({ n }) => n === "Thebes");
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
function start(guild = true) {
  dice = 5;
  newGame();
  beginTowns();
  cityCrews();
  landMemory();
  if (guild) {
    makeGuildOf(crewFrom(ABYDOS), "artists");
  }
  Object.assign(now(), { q: [], grain: 100, gold: 6, stone: 20, log: [] });
}
const made = (what, city = ABYDOS) => {
  const store = statues.carving();
  const piece = { id: ++store.id, what, city, done: 99, by: now().king.n, reign: now().reign };
  store.made.push(piece);
  return piece;
};

test("every city has open ground for a small statue and for a giant", () => {
  start();
  CITIES.forEach((_, index) => {
    for (const what of ["pharaoh", "giant"]) {
      const spots = spotsFor(index, what);
      assert.ok(spots.length, CITIES[index].n + " " + what);
      for (const { x, z } of spots) {
        assert.equal(ground.inTheWay(cityForStatues(index), x, z, MUCH[what]), null);
      }
    }
  });
});

test("nothing can stand in the river, on a house, or on another statue", () => {
  start();
  const city = cityForStatues(THEBES);
  const plan = cityPlans[THEBES];
  const house = plan.plots.find((plot) => plot.from < city.size && plot.until > city.size);
  assert.equal(ground.inTheWay(city, house.x, house.z, MUCH.pharaoh), "house");
  const wet = plan.toMap(0, -4);
  assert.equal(ground.inTheWay(city, wet.x, wet.z, MUCH.pharaoh), "water");
  const [spot] = spotsFor(THEBES, "pharaoh");
  const work = placeStatue(THEBES, "pharaoh", spot, MUCH.pharaoh);
  assert.equal(ground.inTheWay(city, spot.x, spot.z, MUCH.pharaoh), "statue");
  assert.equal(ground.inTheWay(city, spot.x, spot.z, MUCH.pharaoh, work), null);
});

test("statues line up beside each other, and four make a square", () => {
  start();
  const much = MUCH.pharaoh;
  const apart = 0.4;
  const spot = (x, z) => ({ x, z, size: much });
  const four = [spot(0, 0), spot(apart, 0), spot(apart, apart), spot(0, apart)];
  assert.equal(ground.groupOf(four.slice(0, 1), four[0]), 1);
  assert.equal(ground.groupOf(four.slice(0, 2), four[0]), 2);
  assert.equal(ground.groupOf(four, four[2]), 4);
  const lined = CITIES.some((_, index) =>
    spotsFor(index, "pharaoh").some((one) => {
      const work = placeStatue(index, "pharaoh", one, much);
      const city = cityForStatues(index);
      const found = ground.inLine(city, one.x + 0.35, one.z + 0.03, much);
      city.works.splice(city.works.indexOf(work), 1);
      return found && Math.abs(found.z - one.z) < 0.01;
    }),
  );
  assert.ok(lined);
});

test("houses that aren't built yet keep off a statue, and may come back when it's gone", () => {
  start();
  const plan = cityPlans[THEBES];
  const plot = plan.plots.find(({ from, until }) => from > 0.6 && until > 1);
  const { until } = plot;
  assert.ok(ground.makeWayFor(THEBES, [{ x: plot.x, z: plot.z, size: 0.26 }]));
  assert.equal(plot.until, 0);
  assert.equal(ground.makeWayFor(THEBES, [{ x: plot.x, z: plot.z, size: 0.26 }]), false);
  ground.makeWayFor(THEBES, []);
  assert.equal(plot.until, until);
});

test("what the pharaoh gave a city is never cleared away", () => {
  start();
  const [spot] = spotsFor(0, "pharaoh");
  const { work } = standAt(made("pharaoh"), 0, spot, "Ruler of Rulers");
  for (let i = 0; i < 12; i++) {
    putUpStatue(0, "victoryStela", { given: 1, reign: 1, king: "Psusennes" });
  }
  const { works } = cityForStatues(0);
  assert.ok(works.includes(work));
  assert.equal(works.filter(({ kind }) => kind === "victoryStela").length, 12);
  const theirs = works.filter(({ list }) => list === "statues");
  assert.equal(new Set(theirs.map(({ place }) => place)).size, theirs.length);
});

test("only a whole guild of artisans carves giants, and small statues are much quicker", () => {
  start(false);
  const crew = crewFrom(ABYDOS);
  statues.carveNext("giant");
  assert.equal(statues.beginBlock(crew).what, "pharaoh");
  start();
  statues.carveNext("giant");
  const artisans = crewFrom(ABYDOS);
  const giant = statues.beginBlock(artisans);
  assert.equal(giant.what, "giant");
  assert.ok(statues.seasonsLeft(artisans, giant) >= 6);
});

test("a giant is left lying when its guild is gone, and others can go on with it", () => {
  start();
  statues.carveNext("giant");
  sendCrew(crewFrom(ABYDOS), "statues");
  statuesPassSeason();
  const block = statues.blockOf(crewFrom(ABYDOS));
  assert.ok(block.done > 0);
  const { guild } = crewFrom(ABYDOS);
  delete crewFrom(ABYDOS).guild;
  statuesPassSeason();
  assert.deepEqual(statues.giantsLeft(), [block]);
  assert.equal(statues.giantsLying()[0], block);
  crewFrom(ABYDOS).guild = guild;
  delete statues.carving().blocks[crewFrom(ABYDOS).id];
  statues.carveNext("giant");
  statuesPassSeason();
  assert.equal(statues.blockOf(crewFrom(ABYDOS)), block);
  assert.equal(statues.giantsLeft().length, 0);
});

test("a giant can't leave its city without a big boat, and the boat is away with it", () => {
  start();
  const piece = made("giant");
  fleet().boats = [];
  const stuck = whereToStand(piece.id);
  assert.equal(stuck.opts.length, 2);
  stuck.opts[1].f();
  assert.ok(piece.waits > now().turn);
  makeGuildOf(crewFrom(0), "boatmen");
  fleet().boats = [{ id: 1, n: "Heron", built: now().turn }];
  assert.ok(whereToStand(piece.id).opts.length > 2);
  putThere(piece, 0, spotsFor(0, "giant")[0]);
  assert.equal(fleet().boats[0].sent, now().turn);
  assert.ok(fleet().boats[0].away > 0);
  assert.equal(placedStatues()[0].work.giant, 1);
});

test("a market shows a statue to more people, for better and for worse", () => {
  globalThis.maatTrying = { citySize: 0.6 }; // young cities have no market yet
  const change = (you, wanted) => {
    start();
    for (let index = 0; index < CITIES.length; index++) {
      const city = cityForStatues(index);
      const spot = ground
        .goodSpots(city, MUCH.pharaoh)
        .find(({ x, z }) => ground.meaningOf(cityForStatues(index), x, z, MUCH.pharaoh) === wanted);
      if (spot) {
        now().cities[index].you = you;
        putThere(made("pharaoh"), index, spot);
        return now().cities[index].you - you;
      }
    }
    return assert.fail(wanted);
  };
  assert.ok(change(60, "market") > change(60, "river"));
  assert.ok(change(20, "market") < change(20, "beside") + 0.01 && change(20, "market") < 0);
  delete globalThis.maatTrying;
});

test("the people who come say it properly, whatever is answered", () => {
  const check = (make) => {
    const walk = (path) => {
      let scene = make();
      for (const step of path) {
        scene = scene.opts[step].f();
        now()
          .q.filter(({ kind }) => kind === "place")
          .forEach((request) => request.pick(request.list[0].id));
      }
      const lines = [scene.text, ...(scene.asks ?? []).flatMap(({ t, text }) => [t, text])];
      lines.push(...(scene.opts ?? []).flatMap(({ t, sub }) => [t, sub ?? ""]));
      for (const line of lines) {
        assert.doesNotMatch(inUnits(line), /undefined|NaN|\{|\bking\b|—|camel/i, line);
      }
      scene.opts?.forEach((_, i) => walk([...path, i]));
    };
    walk([]);
  };
  const stands = (index = 0) => {
    start();
    now().reign = 2;
    const piece = made("pharaoh");
    piece.reign = 1;
    const { work } = standAt(piece, index, spotsFor(index, "pharaoh")[0], "Ruler of Rulers");
    return { city: index, id: work.id };
  };
  check(() => talk.breadForAStatue(stands()));
  check(() => talk.marketLaughs(stands()));
  check(() => {
    const { city, id } = stands();
    return talk.statueOfTheOneBefore(city, id);
  });
  check(() => {
    // In the middle of the god's way, wherever there's room for it.
    const { city, id } = stands(THEBES);
    const [x, z] = [cityPlans[THEBES].toMap(0, 3).x, cityPlans[THEBES].toMap(0, 3).z];
    statueById(city, id).spot = [x, z, 0];
    return talk.godCantPass({ city, id });
  });
  check(() => {
    start();
    now().reign = 2;
    statues.carving().left = [{ id: 77, what: "giant", city: ABYDOS, done: 5, by: "Smendes", reign: 1 }];
    return talk.unfinishedGiant(77);
  });
  assert.equal(talk.breadForAStatue({ city: 0, id: 999 }), null);
});

test("an heir can put their own name on it, turn it away or move it", () => {
  start();
  const piece = made("pharaoh");
  const [spot] = spotsFor(0, "pharaoh");
  const { work } = standAt(piece, 0, spot, "Ruler of Rulers");
  const before = work.king;
  now().reign = 2;
  now().king.n = "Amenemope";
  const answer = (number) => talk.statueOfTheOneBefore(0, piece.id).opts[number].f();
  answer(3);
  assert.deepEqual([work.king, work.was], ["Amenemope", before]);
  const [, , turn] = work.spot;
  answer(2);
  assert.ok(Math.abs(work.spot[2] - turn - Math.PI) < 0.01);
  answer(1);
  const request = now().q.find(({ kind }) => kind === "place");
  assert.equal(request.statue.moves, work);
  request.pick(request.list[0].id);
  assert.equal(work.spot.length, 3);
});

test("a name has no more than forty letters, and there is always one to begin with", () => {
  start();
  assert.equal(tidyName("  Ruler   of Rulers "), "Ruler of Rulers");
  assert.equal(tidyName("x".repeat(90)).length, 40);
  for (const what of ["pharaoh", "giant", "god"]) {
    CITIES.forEach((_, index) =>
      namesFor(what, index).forEach((name) => {
        assert.doesNotMatch(name, /\{|undefined/);
        assert.ok(name.length <= 40, name);
      }),
    );
  }
});

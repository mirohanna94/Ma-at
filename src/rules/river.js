// The river drying up or moving away from a city, digging it out, and moving the city.
import { clamp } from "../lib/maths.js";
import { RIVERSIDE_CITIES, SITE_BY_ID, SITES } from "../map/sites.js";
import { note, queueScene, recordDeed, shiftBond, shiftLoyalty } from "./chronicle.js";
import { answer } from "./family.js";
import { cheerEveryone } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { godOf } from "./temples.js";
import { fitWorkers } from "./work.js";
import { CITIES } from "../text/cities.js";

export const DIG_NEEDED = 10;

function dryCityName() {
  return state.river && CITIES[state.river.i].n;
}

function dryNoble() {
  return "noble" + state.river.i;
}

function dryCity() {
  return state.cities[state.river.i];
}

export function sitesTaken() {
  return [
    ...state.built.map((building) => building.at),
    state.site && state.site.at,
    ...state.cities.map((city) => city.at),
  ].filter(Boolean);
}

export function siteHasWater(siteId) {
  const site = SITE_BY_ID[siteId];
  return site.on == null || (state.cities[site.on].water ?? 1) > 0.05;
}

export function freeSites(type) {
  return SITES.filter(
    (site) => site.k.includes(type) && !sitesTaken().includes(site.id) && siteHasWater(site.id),
  );
}

function moveDistance(site) {
  return Math.round(Math.abs(CITIES[state.river.i].x - site.x) / 4);
}

export function riverPasses(canalWorkers) {
  const river = state.river;
  if (!river) {
    if (state.turn > 7 && state.turn - (state.lastRiver ?? -3) > 14 && random() < 0.05) {
      const cityIndexs = RIVERSIDE_CITIES.filter(
        (cityIndex) =>
          !state.cities[cityIndex].dead && !state.cities[cityIndex].at && !state.cities[cityIndex].dug,
      );
      if (cityIndexs.length) {
        state.river = {
          i: pick(cityIndexs),
          t: 0,
          dig: 0,
          work: 0,
          doomed: random() < 0.55,
          known: 0,
        };
        state.lastRiver = state.turn;
      }
    }
    return;
  }
  if (state.q.some((scene) => scene.river)) {
    return;
  }
  const city = dryCity();
  if (river.dig) {
    river.work += canalWorkers;
  }
  river.t += river.dig && canalWorkers ? 0.5 : 1;
  city.water = clamp(1 - river.t / 10, 0.06, 1);
  city.folk = clamp(city.folk - (river.t > 4 ? 1.6 : 0.6), 0, 100);
  if (river.dig && river.work >= DIG_NEEDED) {
    return river.doomed ? diggingFailed() : riverSaved();
  }
  if (river.t >= 1 && !river.s1) {
    river.s1 = 1;
    return riverFirstSign();
  }
  if (river.t >= 4 && !river.s2) {
    river.s2 = 1;
    return riverShrinks();
  }
  if (river.t >= 7 && !river.s3) {
    river.s3 = 1;
    return riverNearlyGone();
  }
  if (river.t >= 10) {
    abandonCity(0);
  }
}

function riverScene(scene) {
  return queueScene({
    ...scene,
    river: 1,
  });
}

function riverSceneFirst(scene) {
  queueScene(scene);
  state.q.unshift(state.q.pop());
}

function digChoice() {
  return {
    t: "Dig it out.",
    sub: "Costs 4 stone. Then it needs people on the canals. 300 for a year should do it",
    ok: () => state.stone >= 4,
    f: () => {
      state.stone -= 4;
      state.river.dig = 1;
      shiftBond(state.river.i, 8);
      return answer("pleased", "Then there’s a chance. Send me people who don’t mind being wet to the neck.");
    },
  };
}

function measureChoice() {
  return {
    t: "Have it measured first.",
    sub: "Costs 1 gold",
    ok: () => state.gold >= 1 && !state.river.known,
    f: () => {
      state.gold--;
      const river = state.river;
      river.known = 1;
      const found = random() < Math.min(0.95, 0.7 + (state.life || 0) * 0.08);
      const doomed = found ? river.doomed : !river.doomed;
      return {
        who: "scribe",
        mood: doomed ? "hurt" : "calm",
        text: doomed
          ? "They went out with rods and rope and sat in the mud for nine days. They say that the river has made up its mind. We can dig, and it’ll fill up again behind us. They could be wrong. They said that quietly."
          : "They went out with rods and rope and sat in the mud for nine days. They say it’s a sandbar, a big one, and that the water’s still pushing at it from behind. Dig, and it’ll come. They think it’ll come.",
        opts: [
          ...(river.dig
            ? []
            : [
                {
                  ...digChoice(),
                  t: "Then dig it out.",
                },
              ]),
          {
            t: "I’ll think about it.",
            f: () => null,
          },
        ],
      };
    },
  };
}

function riverFirstSign() {
  const cityName = dryCityName();
  riverScene({
    who: dryNoble(),
    mood: "afraid",
    text:
      "The ferry scraped the bottom this morning. In front of the gate, at " +
      cityName +
      ", in the deep part. My grandfather drowned in the deep part. This morning a dog walked across it.",
    opts: [
      digChoice(),
      measureChoice(),
      {
        t: "It’s one low year. Wait.",
        f: () => {
          shiftBond(state.river.i, -6);
          return answer("hurt", "That’s what we said last year. I didn’t want to bother you with it.");
        },
      },
    ],
  });
}

function riverShrinks() {
  const river = state.river;
  const cityName = dryCityName();
  riverScene({
    who: dryNoble(),
    mood: "hurt",
    text: river.dig
      ? river.work > 3
        ? "They’ve dug down past the reeds. Every night some of it comes back in, and every morning they take it out again."
        : "You said that we’d dig. There’s nobody here digging. It’s only me and the dog."
      : "You can walk from " +
        cityName +
        " to the far bank and only get your knees wet. The boats have stopped coming. A woman tried to sell me a fish today, and it was last week’s.",
    opts: [
      ...(river.dig
        ? [
            {
              t: "I’ll send more people to the canals.",
              f: () =>
                answer("calm", "I’ll tell them that you said so. I’ll tell them today, while it’s true."),
            },
          ]
        : [digChoice()]),
      measureChoice(),
      {
        t: "Start asking who’d be willing to leave.",
        f: () => {
          dryCity().folk = clamp(dryCity().folk + 3, 0, 100);
          river.asked = 1;
          return answer(
            "hurt",
            "I’ve asked. The young ones have already packed. The old ones want to know who’ll feed the dead.",
          );
        },
      },
    ],
  });
}

function diggingFailed() {
  const river = state.river;
  river.dig = 0;
  river.known = 2;
  river.t = Math.max(river.t, 6);
  cheerEveryone(-1);
  riverScene({
    who: dryNoble(),
    mood: "hurt",
    text: "We dug it. All of it, to the depth you asked for. It ran for eleven days, and the children swam in it. Then it slowed down, and we watched it fill. It isn’t coming back, my king. It’s found somewhere it likes better.",
    opts: riverChoices(),
  });
}

function riverNearlyGone() {
  riverScene({
    who: dryNoble(),
    mood: "afraid",
    text:
      "It’s green, and it smells, and it doesn’t move. There’s one more season of water here, maybe two. After that " +
      dryCityName() +
      " is a wall with some sand behind it. So I’m asking you now. What do you want us to do?",
    opts: riverChoices(),
  });
}

function riverChoices() {
  const river = state.river;
  return [
    ...(river.dig || river.known === 2 ? [] : [digChoice()]),
    {
      t: "We’ll move the city.",
      sub: "Choose the place. It costs grain and stone, and more the further it goes",
      ok: () => freeSites("city").some((site) => state.grain >= 8 + moveDistance(site) && state.stone >= 5),
      f: () => {
        askWhereToMove();
        return null;
      },
    },
    {
      t: "Let everyone go where they like.",
      sub: "The city ends. Brings 100 people",
      f: () => {
        abandonCity(1);
        return null;
      },
    },
    {
      t: "Hold on a little longer.",
      f: () => answer("hurt", "Yes, my king. We’re very good at that."),
    },
  ];
}

function askWhereToMove() {
  riverSceneFirst({
    river: 1,
    kind: "place",
    type: "city",
    who: dryNoble(),
    text: "Where will " + dryCityName() + " stand?",
    list: freeSites("city").map((site) => ({
      id: site.id,
      cost: 8 + moveDistance(site) + " grain and 5 stone",
      ok: () => state.grain >= 8 + moveDistance(site) && state.stone >= 5,
    })),
    pick: (siteId) => {
      const site = SITE_BY_ID[siteId];
      state.grain -= 8 + moveDistance(site);
      state.stone -= 5;
      askAboutTheGod(siteId);
    },
    back: () => riverNearlyGone(),
  });
}

function askAboutTheGod(siteId) {
  const river = state.river;
  const cityName = dryCityName();
  const god = godOf(river.i);
  const city = dryCity();
  const then = (after, z) => () => {
    z();
    moveCity(siteId);
    return after;
  };
  riverSceneFirst({
    river: 1,
    who: dryNoble(),
    mood: "hurt",
    text: "There are enough boats for one more thing. Only one, my king. The water won’t wait for a second trip. What do we carry?",
    opts: [
      {
        t: "The temple of " + god.g + ", stone by stone.",
        f: then(
          answer(
            "calm",
            "They’ve numbered every block. The god went on the first boat, with a cloth over " +
              (god.f ? "her" : "his") +
              " face so that " +
              (god.f ? "she" : "he") +
              " wouldn’t see. The old people are sitting by the gate. They said to go on ahead.",
          ),
          () => {
            river.god = 1;
            city.god = clamp(city.god + 30, 0, 100);
            shiftLoyalty("priests", 9);
            state.people = Math.max(7, state.people - 1);
            fitWorkers();
            recordDeed("leftbehind");
          },
        ),
      },
      {
        t: "Everyone who can’t walk.",
        f: then(
          answer(
            "pleased",
            "We carried them down on doors. My aunt’s a hundred and four, or she says that she is, and she shouted at the rowers the whole way. We left the god’s house standing there with the door open.",
          ),
          () => {
            city.folk = clamp(city.folk + 24, 0, 100);
            city.you = clamp(city.you + 20, 0, 100);
            cheerEveryone(3);
            city.god = clamp(city.god - 22, 0, 100);
            shiftLoyalty("priests", -7);
            recordDeed("carried", 1);
          },
        ),
      },
      {
        t: "The grain, the looms and the tools.",
        sub: "Brings 10 grain",
        f: then(
          answer(
            "calm",
            "We’ll have bread on the first night. That matters more than people say. There was some shouting at the gate, about what we’d left. I didn’t turn around.",
          ),
          () => {
            state.grain += 10;
            river.tools = 1;
            city.folk = clamp(city.folk - 4, 0, 100);
            city.god = clamp(city.god - 12, 0, 100);
            state.people = Math.max(7, state.people - 1);
            fitWorkers();
            recordDeed("leftbehind");
          },
        ),
      },
    ],
  });
}

function moveCity(siteId) {
  const river = state.river;
  const city = dryCity();
  const cityName = dryCityName();
  city.at = siteId;
  city.water = 0;
  city.stage = 0;
  city.hot = 0;
  city.calm = 5;
  city.spoil = 0;
  city.moved = {
    y: state.year,
    r: state.reign,
    god: river.god || 0,
  };
  if (city.statue && !river.god) {
    city.left = city.statue;
    city.statue = null;
  }
  state.river = null;
  state.lastRiver = state.turn;
  note(cityName + " has moved. It stands at " + lowerFirst(SITE_BY_ID[siteId].n) + " now.", "odd");
  shiftLoyalty("gov", 4);
  queueScene({
    who: "scribe",
    mood: "calm",
    text: "It isn’t the first time, my king. When the river left Pi-Ramesses, the greatest city in the world, nobody wept over it for long. They put it on boats, the statues and the obelisks and the doorposts, and they built Tanis out of it. You’re sitting in it. Half the walls in this palace have somebody else’s name on them.",
    opts: [
      {
        t: "And in " + cityName + "?",
        f: () =>
          answer("calm", "I’ve written down what was carried and who wasn’t. They’re on the same page."),
      },
      {
        t: "Whose name’s behind my chair?",
        f: () => answer("pleased", "Ramesses. It’s always Ramesses."),
      },
    ],
  });
}

function lowerFirst(text) {
  return text[0].toLowerCase() + text.slice(1);
}

function abandonCity(how) {
  const river = state.river;
  const cityIndex = river.i;
  const city = dryCity();
  const cityName = dryCityName();
  city.water = 0;
  city.dead = {
    y: state.year,
    r: state.reign,
  };
  city.stage = 0;
  city.hot = 0;
  city.wait = 0;
  city.kin = 0;
  if (city.statue) {
    city.left = city.statue;
    city.statue = null;
  }
  for (const relative of [...state.kin, ...state.kids]) {
    if (relative.city === cityIndex) {
      relative.city = null;
    }
  }
  if (how) {
    state.people++;
    fitWorkers();
  } else {
    cheerEveryone(-4);
    shiftLoyalty("gov", -8);
  }
  recordDeed("water");
  state.river = null;
  state.lastRiver = state.turn;
  note(cityName + " is empty. The sand is in the streets.", "bad");
  queueScene({
    who: nobleWho(cityIndex),
    mood: "hurt",
    text: how
      ? "I locked the gate. I don’t know why. Then I didn’t know what to do with the key, so I’ve brought it to you."
      : "There was no last day. One morning I went out to do the count, and I was the whole count. I’ve brought you the key.",
    opts: [
      {
        t: "Keep it. You were its leader.",
        f: () => {
          shiftLoyalty("gov", 3);
          return answer("hurt", "Then I’m the governor of a key.");
        },
      },
      {
        t: "Hang it in the hall, where I’ll have to see it.",
        f: () => {
          recordDeed("heard", 1);
          return answer("calm", "Next to the lamp. I’ll show you which hook.");
        },
      },
    ],
  });
}

function nobleWho(cityIndex) {
  return "noble" + cityIndex;
}

function riverSaved() {
  const river = state.river;
  const city = dryCity();
  const cityName = dryCityName();
  city.water = 1;
  city.dug = {
    k: state.king.n,
    r: state.reign,
  };
  city.folk = clamp(city.folk + 22, 0, 100);
  city.you = clamp(city.you + 26, 0, 100);
  shiftBond(river.i, 12);
  cheerEveryone(3);
  recordDeed("dug2", 1);
  state.river = null;
  state.lastRiver = state.turn;
  note("The water has come back to " + cityName + ". They’ve named the canal after you.", "good");
  queueScene({
    who: "noble" + river.i,
    mood: "pleased",
    text: "It’s running! It’s running, it’s over my knees! The whole city’s in it! The dog’s in it!",
    opts: [
      {
        t: "Tell the dog he can’t walk across any more.",
        f: () => answer("pleased", "He knows. He’s furious."),
      },
      {
        t: "What’ll you call it?",
        f: () =>
          answer(
            "pleased",
            "We’ve already carved it. It’s your name. It’s slightly spelled wrong. Please don’t come and look for a while.",
          ),
      },
    ],
  });
}

export function visitRuins(cityIndex) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const parts = [];
  if (!city.picked) {
    parts.push({
      t: "Take the good stone. Nobody’s using it.",
      sub: "Brings 9 stone",
      f: () => {
        city.picked = 1;
        state.stone += 9;
        recordDeed("strip");
        return answer(
          "hurt",
          "That one’s the bakery. You can have that one. No, wait. Leave that one until last.",
        );
      },
    });
  }
  parts.push(
    {
      t: "Why did you stay?",
      f: () =>
        answer(
          "calm",
          pick([
            "My wife’s here. She’s under that tree. I’m not walking to " +
              CITIES[1].n +
              " every time I want to tell her something.",
            "Somebody has to be from here.",
            "I like the quiet. And I’ve got the best house now. It was the governor’s. It’s got a bath.",
          ]),
        ),
    },
    {
      t: "Come back with me.",
      f: () => {
        recordDeed("mercy", 1);
        return answer("pleased", "Me? What would I do at a palace? ... Is there a dog?");
      },
    },
    {
      t: "Back to the boat.",
      f: () => null,
    },
  );
  return {
    who: "folk",
    mood: "calm",
    text:
      "Mind the step. It’s sand all the way down, there isn’t a step any more. This was " +
      place.n +
      ". I’m the last one. I do the greeting now.",
    opts: parts,
  };
}

export function wetQuays() {
  return state.built.filter((building) => building.type === "quay" && siteHasWater(building.at)).length;
}

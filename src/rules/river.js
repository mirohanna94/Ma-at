// The river drying up or moving away from a city, digging it out, and moving the city.
import { comeBackLater } from "./later.js";
import { clamp } from "../lib/maths.js";
import { RIVERSIDE_CITIES, SITE_BY_ID, SITES } from "../map/sites.js";
import { note, queueScene, recordDeed, shiftBond, shiftLoyalty } from "./chronicle.js";
import { answer } from "./family.js";
import { remembers } from "./city-moods.js";
import { cheerEveryone } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { stillServes } from "./upkeep.js";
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
          !state.cities[cityIndex].dead &&
          !state.cities[cityIndex].held &&
          !state.cities[cityIndex].at &&
          !state.cities[cityIndex].dug,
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
      return answer(
        "pleased",
        "Then we’ve got a chance, Pharaoh. I’ll have the baskets and ropes ready before your people come. Send me ones who can swim, if there are any, because they’ll be working up to their necks.",
      );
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
          ? "They went out with rods and rope, Pharaoh, and they measured in the mud for nine days. They say that the river is cutting itself a new bed further off, so that if we dig, it will only fill up again behind us. When I asked them whether they were certain, one of them said yes and the other one looked at his feet."
          : "They went out with rods and rope, Pharaoh, and they measured in the mud for nine days. They say that it’s a sandbar, although it’s a very big one, and that the water is still pushing at it from behind. If we dig through it, they believe that the river will come back by itself, but they asked me to write “believe”.",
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
      "The ferry scraped the bottom this morning, Pharaoh, right in front of the gate at " +
      cityName +
      ", where the river has always been deepest. My grandfather was drowned in that place, and we were never allowed to swim there. While we were all standing on the bank and talking about it, a dog walked across the riverbed.",
    asks: [
      {
        t: "What do the boatmen say?",
        mood: "afraid",
        text: "I asked the two oldest, Pharaoh. One of them says that it’s only a bank of sand, and that he saw the same thing as a boy and it was gone in a year. The other says that the river is leaving us, and he’s been trying to sell me his boat. They’re brothers, and they’ve never agreed about anything, so I came to you.",
      },
    ],
    opts: [
      digChoice(),
      measureChoice(),
      {
        t: "It’s one low year. Wait.",
        f: () => {
          shiftBond(state.river.i, -6);
          return answer(
            "hurt",
            "We told each other the same thing last year, Pharaoh, and that’s why I didn’t send word to you then. I’ll put a marked pole in the water, so that next time I can tell you how much it’s fallen and not only that I’m worried.",
          );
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
        ? "They’ve dug down past the roots of the reeds, Pharaoh. Some of the sand slides back in every night, so the first part of every morning goes on taking out what they took out the day before. But they do get a little further each day than they lose."
        : "You told us that we’d dig, Pharaoh, and I had baskets made for three hundred people. Nobody has come. I go down there most mornings in case they’ve arrived in the night, and so far I’ve only met the dog."
      : "You can walk from " +
        cityName +
        " to the far bank now and only get your knees wet. The boats have stopped coming, because the captains are afraid of being stuck here. A woman in the market tried to sell me a fish today, and when I said that it was a week old, she told me that it was the last one.",
    opts: [
      ...(river.dig
        ? [
            {
              t: "I’ll send more people to the canals.",
              f: () =>
                answer(
                  "calm",
                  "I’ll tell them today, Pharaoh. They’ve been asking me every evening, and I’d run out of ways to say that I didn’t know.",
                ),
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
            "I’ve asked them, Pharaoh. The young ones would go tomorrow, and some of them had packed before I’d finished speaking. The old ones asked me who’d bring bread to the tombs when everybody has gone, and I couldn’t answer them.",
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
    text: "We dug it to the depth that you asked for, Pharaoh, and it ran for eleven days. The children swam in it, and I let myself write to my sister that we were saved. Then it began to slow down, and we stood on the bank and watched the sand come back faster than anybody could carry it away. The river isn’t coming back.",
    asks: [
      {
        t: "Did we dig it in the wrong place?",
        mood: "hurt",
        text: "I don’t believe so, Pharaoh. The men who measured it stood in the water with us, and one of them wept when it stopped. There’s a new green line on the other side of the valley, and that’s where the river has gone. Nobody could have dug it back from there.",
      },
    ],
    opts: riverChoices(),
  });
}

function riverNearlyGone() {
  riverScene({
    who: dryNoble(),
    mood: "afraid",
    text:
      "What’s left of the water has turned green, Pharaoh, and it doesn’t move any more. We’re boiling it and giving it to the children first. I think that there’s enough for one more season, or for two if we’re careful, and after that nobody will be able to live at " +
      dryCityName() +
      ". I’d rather ask you now, while we can still choose, than when we can’t. What do you want us to do?",
    asks: [
      {
        t: "What do your people want?",
        mood: "hurt",
        text: state.river.asked
          ? "Most of them would go, Pharaoh, if they could all go to the same place. I asked them at each door, as you told me to. What frightens them is being scattered, so that nobody knows whose children are whose."
          : "I haven’t dared to ask them, Pharaoh, because once I’ve asked, they’ll know that it’s true. They see the water as well as I do. But they still sweep their steps every morning, and I took that to be their answer.",
      },
    ],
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
      f: () =>
        answer(
          "hurt",
          "Yes, Pharaoh. I’ll tell them to hold on. I’ve told them that three times this year, and each time there are fewer people standing there to hear it.",
        ),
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
    text: "We’ve loaded the families and their beds, Pharaoh, and there’s room in the boats for one thing more. The water’s so low that they won’t get back here for a second load, so whatever we leave behind now stays behind. What should we take?",
    asks: [
      {
        t: "What would you take?",
        mood: city.noble.greed > 0.5 ? "calm" : "hurt",
        text:
          city.noble.greed > 0.5
            ? "I’d take the grain and the tools, Pharaoh. I know how that sounds. But we’ll be building on bare sand, and if we arrive with nothing to eat and nothing to work with, then we’ll have carried everybody there to be hungry."
            : "I’d take the people, Pharaoh. My aunt is one of them, so perhaps you shouldn’t ask me. But I’ve told them for years that this city would look after them, and I’d have to walk past them to get to the boat.",
      },
      {
        t: "What do the priests say?",
        mood: "calm",
        text:
          "They say that a city can’t begin without its god, and that if we leave " +
          god.g +
          " here in the dark, we shouldn’t be surprised by what happens to us. They haven’t shouted at anybody. They’ve only sat down in the doorway, and they say that they’ll wait for your answer there.",
      },
    ],
    opts: [
      {
        t: "The temple of " + god.g + ", stone by stone.",
        f: then(
          answer(
            "calm",
            "The masons have painted a number on every block, so that it can be put back as it was. The god went on the first boat, with a cloth over " +
              (god.f ? "her" : "his") +
              " face so that " +
              (god.f ? "she" : "he") +
              " wouldn’t have to see the city like this. The ones who couldn’t walk are sitting by the gate, Pharaoh. They told us to go on ahead, and they said it as though they’d be coming later.",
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
        unlike: "very harsh",
        f: then(
          answer(
            "pleased",
            "We took the doors off the houses and carried them down on those. My aunt says that she’s a hundred and four, and she told the rowers what they were doing wrong from the quay until it was dark. We had to leave the god’s house as it stood, and the priests walked behind the rest of us and wouldn’t speak.",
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
            "We’ll be able to bake on the first night, and weave before the winter, and people will be glad of that when they’ve stopped being angry. They were shouting at the gate about who had been left. I heard some of the names, and I kept walking, because I didn’t know what I would do if I turned round.",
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
  const took = river.god ? "god" : river.tools ? "tools" : "people";
  comeBackLater("new-city-three-months", 3, { city: river.i, took });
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
    text: "It isn’t the first time that this has happened, Pharaoh. Pi-Ramesses was the greatest city in the world until the river left it, and then they loaded the statues and the obelisks and even the doorposts onto boats, and they built Tanis out of them. That’s why half the walls in this palace have somebody else’s name on them. If you move your chair, you’ll find one.",
    opts: [
      {
        t: "And in " + cityName + "?",
        f: () =>
          answer(
            "calm",
            "I’ve made a list of what was carried and a list of who was left. There was only room for one roll in the boat, so they’re both on the same page.",
          ),
      },
      {
        t: "Whose name’s behind my chair?",
        f: () =>
          answer(
            "pleased",
            "That one’s Ramesses, Pharaoh. I’ve checked eleven walls so far to see whose they were, and I’ve stopped expecting to find anybody else.",
          ),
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
      ? "I waited until the last family had gone, Pharaoh, and then I locked the gate, although there’s nothing left inside that anybody would steal. I’d walked half a day before I noticed that I was still holding the key. It belongs to you, so I’ve brought it."
      : "They didn’t all leave at once, Pharaoh. It was a family one week and two the next, and nobody said goodbye, because they were ashamed to be going. Then one morning I went out to do the count, and there was nobody to count except me. I’ve brought you the key.",
    asks: [
      {
        t: "Where did they all go?",
        mood: "hurt",
        text: how
          ? "Some of them came north with me, Pharaoh, and they’re looking for work here. The rest went to wherever they had a cousin. I wrote down every name and where they said that they were going, in case anybody ever comes to ask after them."
          : "I don’t know, Pharaoh. I’d hear that one family had been seen at Memphis, and that another was on the road with their beds on their backs. I used to be able to tell you the name of every child in that city.",
      },
    ],
    opts: [
      {
        t: "Keep it. You were its leader.",
        f: () => {
          shiftLoyalty("gov", 3);
          return answer(
            "hurt",
            "Then I’ll keep it with my mother’s things. My children were born behind that gate, and one day I’d like to be able to show them that I didn’t make it up.",
          );
        },
      },
      {
        t: "Hang it in the hall, where I’ll have to see it.",
        unlike: "very guarded",
        f: () => {
          recordDeed("heard", 1);
          comeBackLater("may-i-borrow-the-key", 9, { city: cityIndex });
          return answer(
            "calm",
            "I’ll hang it beside the lamp, Pharaoh, where the light falls on it in the evening. People will ask you what it opens.",
          );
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
  remembers(river.i, "canalDug", 1);
  shiftBond(river.i, 12);
  cheerEveryone(3);
  recordDeed("dug2", 1);
  state.river = null;
  state.lastRiver = state.turn;
  note("The water has come back to " + cityName + ". They’ve named the canal after you.", "good");
  queueScene({
    who: "noble" + river.i,
    mood: "pleased",
    text: "It’s running, Pharaoh! It came through at sunrise with a noise like a cart on stones, and it was over my knees before I could get out of the way. The whole city’s standing in it, and the old women are in it with their clothes on, and nobody has done any work today, and I haven’t asked them to!",
    opts: [
      {
        t: "Tell the dog he can’t walk across any more.",
        f: () =>
          answer(
            "pleased",
            "He stood on the bank this morning and barked at it until the children came to look. He’s crossed there every day since the spring, and I don’t think that he believes it yet.",
          ),
      },
      {
        t: "What’ll you call it?",
        f: () =>
          answer(
            "pleased",
            "It has your name, Pharaoh, and it’s already carved. The man who carved it was so happy that he began before anybody had written it out for him, and there’s a bird in it that shouldn’t be there. We’d be grateful if you didn’t visit us until he’s had time to put it right.",
          ),
      },
    ],
  });
}

export function visitRuins(cityIndex) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const parts = [];
  const comeBack = {
    t: "Come back with me.",
    unlike: "very harsh",
    f: () => {
      recordDeed("mercy", 1);
      city.empty = 1;
      comeBackLater("last-one-at-the-palace", 1, { city: cityIndex });
      return answer(
        "pleased",
        "With you, to the palace? I wouldn’t know what to do all day in a place where the roof doesn’t need mending. Do you keep a dog? I had one here until the winter, and I’ve found that I go on talking to it.",
        {
          opts: [
            {
              t: "There are several, and nobody has time for them.",
              f: () =>
                answer(
                  "pleased",
                  "Then I’ll come. Give me a moment to shut the door, because I’ve never left it open, and I don’t want to begin today.",
                ),
            },
            {
              t: "You could tell my children what this place was like.",
              f: () =>
                answer(
                  "hurt",
                  "I could do that. I know who lived in every house, and I’ve been saying the names over to myself so that I wouldn’t lose any. I’d like somebody else to know them. I’ll get my other shirt.",
                ),
            },
          ],
        },
      );
    },
  };
  const leave = {
    t: "Back to the boat.",
    f: () => null,
  };
  if (!city.picked) {
    parts.push({
      t: "Take the good stone. Nobody’s using it.",
      unlike: "very devout",
      sub: "Brings 9 stone",
      f: () => {
        city.picked = 1;
        state.stone += 9;
        recordDeed("strip");
        return answer(
          "hurt",
          "I can’t stop you, and I don’t suppose that anybody else will want it. But you’ve started with the bakery. I’d be glad if they could take the governor’s house first, and leave the bakery until the end.",
        );
      },
    });
  }
  if (city.empty) {
    return {
      who: "scribe",
      mood: "calm",
      text: "There’s nobody left to greet us here, Pharaoh, since the old man came away with you. He asked me to look at his roof if we ever passed, and it’s still up. I don’t think that anything else is.",
      opts: [...parts, leave],
    };
  }
  parts.push(
    {
      t: "Why did you stay?",
      f: () =>
        answer(
          "calm",
          pick([
            "My wife’s buried under that tree. If I went to live at " +
              CITIES[1].n +
              ", I’d have to walk for days whenever I wanted to tell her something, and I tell her most things.",
            "I was born here, and so was everybody that I ever knew. If I left too, then people would say that there used to be a city somewhere about here, and after a while they wouldn’t be sure of that.",
            "I meant to go with the others, but I wanted to finish mending the roof first, and by then they’d gone. After that I moved into the governor’s house, because nobody else was using it. It has a bath, although I have to carry the water a long way to fill it.",
          ]),
          { opts: [comeBack, leave] },
        ),
    },
    comeBack,
    leave,
  );
  return {
    who: "folk",
    mood: "calm",
    text:
      "Be careful there, because there’s a step under the sand and nobody can see it now except me. This was " +
      place.n +
      ". I’m the last one who lives here. The leader used to come down to the quay to greet visitors, so when I saw your boat, I thought that somebody ought to.",
    opts: parts,
  };
}

export function wetQuays() {
  return state.built.filter(
    (building) => building.type === "quay" && siteHasWater(building.at) && stillServes(building),
  ).length;
}

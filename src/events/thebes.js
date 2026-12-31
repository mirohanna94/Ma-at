// What Thebes adds to a stay in a city. Here the city itself is what you choose from (src/cities/), so each place has a sign
// (`at` and `sign` on an option), and some of them can be looked into without spending a week: the granary and the two quarters
// for guilds. Without the picture of the city it all works as an ordinary list.
import { harbourIsClosed } from "../guilds/harbours.js";
import { fill } from "../guilds/scenes.js";
import { clamp } from "../lib/maths.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { addBond, addFolk, addTrust, canPay, costText, feedCity, payOrGain } from "../rules/cities.js";
import { remembers } from "../rules/city-moods.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { pleaseCity } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { guildsBySide, SIDES, THEBES, thebes } from "../rules/thebes.js";
import { CITIES } from "../text/cities.js";
import { QUARTERS } from "../text/guild-quarters.js";
import { BYBLOS, FREE, GRANARY, PAINTERS, SIGNS, STILL_TIME, STREET, STREETS_PLACE } from "../text/thebes.js";
import { quarterName, visitEmptyQuarter, visitGuild } from "./guild-quarter.js";
import { playThen } from "./play-then.js";
import { bins, comeAshore, today, weekPasses } from "./thebes-look.js";
import { visitStreet } from "./thebes-street.js";

const SENT = 8; // grain
const PAINT = { gold: 3 };
const BOAT = { gold: 3 };
const CEDAR = 5;
const SAFE = 0.85; // how often the boat from Byblos gets home
const NEW_HOUSES = { stone: 3, acacia: 1 };

const city = () => state.cities[THEBES];
const leave = (t, more = {}) => ({ t, ...more, f: () => null });

// `scenes` are what every city has: house, market, temple, quay, lessons, streets, life.
export function visitThebes(scenes) {
  const seen = {};
  const free = {
    granary: { about: () => FREE.granary, sign: () => SIGNS.granary, scene: () => granary(seen) },
    ...Object.fromEntries(
      SIDES.map((side) => [
        side,
        { about: () => quarterWords(side), sign: () => quarterSign(side), scene: () => intoQuarter(side) },
      ]),
    ),
  };
  return {
    city: comeAshore(),
    signs: "thebes",
    weekPasses,
    places: {
      ...scenes,
      house: () => {
        const waiting = theStreet();
        return waiting ? playThen(waiting, scenes.house) : scenes.house();
      },
      temple: () => atTheTemple(scenes.temple()),
      quay: () => atTheQuay(scenes.quay()),
      streets: () => visitStreet(scenes.streets, today),
    },
    names: { streets: STREETS_PLACE },
    signFor: (key) => (key === "house" && !decided() ? SIGNS.houseNeeds : SIGNS[key]),
    needs: (key) => key === "house" && !decided(),
    stillTime: () => pick(STILL_TIME),
    // the options that don't take a week
    looks: (next) =>
      Object.entries(free).map(([at, { about, sign, scene }]) => ({
        at,
        sign: sign(),
        needs: needsYou(at),
        t: about()[0],
        sub: about()[1],
        f: () => playThen(scene(), next),
      })),
  };
}

const guildAt = (side) => guildsBySide()[side];
const quarterWords = (side) => {
  const guild = guildAt(side);
  return guild ? [fill(FREE.quarter[0], { trade: quarterName(guild) }), FREE.quarter[1]] : FREE.empty;
};
const quarterSign = (side) => {
  const guild = guildAt(side);
  return guild ? fill(SIGNS.quarter, { trade: QUARTERS[guild.trade].sign }) : SIGNS.empty;
};
const needsYou = (side) => {
  const guild = SIDES.includes(side) && guildAt(side);
  return !!guild && ["struggling", "fading"].includes(guild.how);
};
const intoQuarter = (side) => {
  const guild = guildAt(side);
  return guild ? visitGuild(guild) : visitEmptyQuarter(THEBES);
};

// ---------- The granary ----------

const hungriest = () =>
  state.cities
    .map((one, index) => ({ one, index }))
    .filter(({ one, index }) => index !== THEBES && !one.dead && !one.held && one.stage !== 2)
    .sort((a, b) => a.one.folk - b.one.folk)[0]?.index;

function granary(seen) {
  const who = (seen.keeper ??= newGuest(GRANARY.scribe, { f: 0, old: 1 }));
  const goal = hungriest();
  const enough = () => state.grain >= SENT;
  return withQuestions({
    who,
    mood: "calm",
    text: bins() ? GRANARY.look(bins()) : GRANARY.bare,
    opts: [
      ...(goal !== undefined && !seen.sent
        ? [
            {
              t: GRANARY.send.replace("{city}", CITIES[goal].n),
              sub: costText({ grain: SENT }),
              ok: enough,
              f: () => {
                seen.sent = 1;
                today.donkeys = 1;
                today.sentTo = CITIES[goal].n;
                feedCity(state.cities[goal], SENT);
                addTrust(city(), -3);
                return { who, mood: "calm", text: GRANARY.sent.replace("{city}", CITIES[goal].n) };
              },
            },
          ]
        : []),
      ...(seen.opened
        ? []
        : [
            {
              t: GRANARY.open,
              sub: costText({ grain: SENT }),
              ok: enough,
              f: () => {
                seen.opened = 1;
                today.opened = 1;
                feedCity(city(), SENT);
                return { who, mood: "pleased", text: GRANARY.opened };
              },
            },
          ]),
      leave(GRANARY.leave),
    ],
    asks: GRANARY.asks.map((ask) => ({ mood: "calm", ...ask })),
  });
}

// ---------- The temple and the harbour ----------

const PAINT_LASTS = 24; // seasons
function atTheTemple(scene) {
  const { painted } = thebes();
  if (painted !== undefined && state.turn - painted < PAINT_LASTS) {
    return scene;
  }
  const paint = {
    t: PAINTERS.t,
    sub: costText(PAINT),
    ok: () => canPay(PAINT),
    f: () => {
      payOrGain(PAINT, -1);
      thebes().painted = state.turn;
      today.paint = 1;
      city().god = clamp(city().god + 12, 0, 100);
      shiftLoyalty("priests", 4);
      pleaseCity(THEBES, 4);
      note(PAINTERS.note, "good");
      return { mood: "pleased", text: PAINTERS.text };
    },
  };
  return { ...scene, opts: [...scene.opts.slice(0, -1), paint, scene.opts.at(-1)] };
}

function atTheQuay(scene) {
  if (thebes().byblos !== undefined || harbourIsClosed(THEBES)) {
    return scene;
  }
  const boat = {
    t: BYBLOS.t,
    sub: costText(BOAT),
    ok: () => canPay(BOAT),
    f: () => {
      payOrGain(BOAT, -1);
      thebes().byblos = state.turn;
      today.cedar = 1;
      note(BYBLOS.note);
      comeBackSurely("thebes-byblos", [6, 9], { heir: 1, safe: random() < SAFE });
      return { mood: "pleased", text: BYBLOS.text };
    },
  };
  return { ...scene, opts: [boat, ...scene.opts] };
}

// ---------- The street that the priests want ----------

const decided = () => !!thebes().street || !!city().noble.plain;

function theStreet() {
  if (decided()) {
    return null;
  }
  const who = "noble" + THEBES;
  const decide = (how, change) => {
    thebes().street = { how, turn: state.turn };
    today.street = 1;
    change();
    note(STREET[how].note, how === "god" ? "bad" : "good");
    comeBackLater("thebes-street", [9, 14], { how });
    return { who, mood: how === "god" ? "hurt" : "calm", text: STREET[how].text };
  };
  return withQuestions({
    who,
    mood: "hurt",
    text: STREET.text,
    opts: [
      {
        t: STREET.keep.t,
        unlike: "very harsh, very devout",
        sub: STREET.keep.sub,
        f: () =>
          decide("keep", () => {
            addFolk(city(), 7);
            addTrust(city(), 9);
            shiftLoyalty("priests", -8);
            remembers(THEBES, "streetKept", 1);
            doDeed("You let sixty families at Thebes keep their homes", { mercy: 2, gods: -1 });
          }),
      },
      {
        t: STREET.build.t,
        unlike: "very harsh",
        sub: costText(NEW_HOUSES),
        ok: () => canPay(NEW_HOUSES),
        f: () =>
          decide("build", () => {
            payOrGain(NEW_HOUSES, -1);
            addFolk(city(), 9);
            addTrust(city(), 11);
            addBond(city(), 3);
            shiftLoyalty("priests", 2);
            remembers(THEBES, "streetKept", 1);
            doDeed("You built sixty families at Thebes new homes before you took their old ones", {
              mercy: 2,
              justice: 1,
            });
          }),
      },
      {
        t: STREET.god.t,
        unlike: "very gentle, very doubting",
        sub: STREET.god.sub,
        f: () =>
          decide("god", () => {
            addFolk(city(), -10);
            addTrust(city(), -14);
            shiftLoyalty("priests", 9);
            city().god = clamp(city().god + 8, 0, 100);
            remembers(THEBES, "streetKept", 0);
            doDeed("You pulled down a street at Thebes to make room for the god’s boat", {
              gods: 2,
              mercy: -2,
            });
          }),
      },
    ],
    asks: STREET.asks.map((ask) => ({ mood: "calm", ...ask })),
  });
}

// ---------- What comes back ----------

onLater({
  "thebes-street": ({ how }) => {
    if (city().dead || city().held) {
      return null;
    }
    const { text, ask, answer, give, gave } = STREET.later[how];
    const who = newGuest(STREET.later.who[how], { f: how === "build" ? 1 : 0 });
    const mood = { keep: "calm", build: "pleased", god: "hurt" }[how];
    return withQuestions({
      who,
      mood,
      text,
      opts: [
        ...(give
          ? [
              {
                t: give,
                sub: costText({ stone: 1 }),
                ok: () => state.stone >= 1,
                f: () => {
                  state.stone--;
                  addTrust(city(), 5);
                  return { who, mood: "calm", text: gave };
                },
              },
            ]
          : []),
        {
          t: STREET.later.leave,
          f: () => {
            if (how !== "god") {
              addTrust(city(), 3);
            }
            return null;
          },
        },
      ],
      asks: [{ t: ask, mood, text: answer }],
    });
  },
  "thebes-byblos": ({ safe }) => {
    delete thebes().byblos;
    const who = newGuest(BYBLOS.master, { f: 0 });
    if (safe) {
      state.cedar = (state.cedar || 0) + CEDAR;
      note(BYBLOS.cameNote.replace("{cedar}", CEDAR), "good");
      return {
        who,
        mood: "pleased",
        text: BYBLOS.came,
        opts: [leave(BYBLOS.store, { sub: `Brings ${CEDAR} cedar` })],
      };
    }
    note(BYBLOS.lostNote, "bad");
    const [go, bread, sea] = BYBLOS.told;
    const says = ({ t, text }, does, more = {}) => ({
      t,
      ...more,
      f: () => (does(), { who, mood: "hurt", text }),
    });
    return {
      who,
      mood: "hurt",
      text: BYBLOS.lost,
      opts: [
        says(go, () => {
          addTrust(city(), 8);
          doDeed("You went to the mothers of drowned sailors yourself", { mercy: 2, truth: 1 });
        }),
        says(
          bread,
          () => {
            state.grain -= 3;
            addTrust(city(), 6);
            doDeed("You fed the families of drowned sailors", { mercy: 1, bread: 1 });
          },
          { sub: costText({ grain: 3 }), ok: () => state.grain >= 3 },
        ),
        says(sea, () => {
          addTrust(city(), -6);
          doDeed("You sent the news of drowned men away without a word", { mercy: -1 });
        }),
      ],
    };
  },
});

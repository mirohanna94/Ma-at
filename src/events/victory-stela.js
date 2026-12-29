// The victory stela. A month after a battle is won, the master carver brings the drawing that has always been used: the
// pharaoh, with a mace, holding the enemy by the hair. The pharaoh decides what is written under it and where it stands,
// and it stays there on the map. Months later somebody comes to talk about it. The words are in src/text/victory-stela.js.
import { putUpStatue } from "../rules/city-growth.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { addLove, kidsAtHome, whoIs } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { landMemory } from "../rules/land.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { standing } from "../rules/statues.js";
import { CITIES } from "../text/cities.js";
import { DRAWING, FOES, LATER_STELA, PLACES, STELA_NOTES } from "../text/victory-stela.js";
import { smitingWall } from "../text/walls.js";
import { master } from "./statues.js";

const STONE = { plain: 2, general: 2, names: 3 }; // hundreds of blocks
const cityOf = (id) => CITIES.findIndex((city) => city.id === id);
// The city on the road to each enemy's country.
const BORDER = { kush: "ele", libya: "sai", coast: "bub" };
const PROUD = 1.2; // a commander with more ambition than this minds being left out

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const childWhoLooks = () => kidsAtHome().find((child) => child.age >= 4 && child.age <= 11);

// Called when a battle has been won. `foe` is kush, libya or coast. `led` is 1 if the pharaoh was there. For a battle in
// Egypt, `city` is where it was, and `fate` is what became of their chief: land, home or dead, with him as the `guest`.
export function victoryStela(facts) {
  comeBackSurely("victory-stela", 1, facts);
}

function drawingFor(facts) {
  const { foe, led, fate } = facts;
  const guest = master();
  const words = { ...FOES[foe] };
  const child = childWhoLooks();
  const ask = ({ t, text }, more = {}) => ({
    t: fill(t, { ...words, child: child?.n }),
    mood: "calm",
    text,
    ...more,
  });
  const option = (key) => ({
    ...DRAWING.opts[key],
    ok: () => state.stone >= STONE[key],
    f: () => whereItStands(key, facts, guest),
  });
  return {
    who: guest,
    mood: "pleased",
    wall: smitingWall(foe),
    text: foe === "coast" ? DRAWING.openCoast : fill(DRAWING.open, words),
    asks: [
      ask(led ? DRAWING.led : DRAWING.sent),
      ...(fate === "land" || fate === "home" ? [ask(DRAWING[fate])] : []),
      ...(child ? [ask(DRAWING.child, { who: whoIs(child) })] : []),
    ],
    opts: [
      option("plain"),
      ...(led ? [] : [option("general")]),
      option("names"),
      {
        ...DRAWING.opts.none,
        f: () => {
          note(STELA_NOTES.none);
          return { mood: "calm", text: DRAWING.none };
        },
      },
    ],
  };
}

function whereItStands(written, facts, guest) {
  const { foe, city } = facts;
  const places = [
    ["battle", city],
    ["border", cityOf(BORDER[foe])],
    ["thebes", cityOf("wst")],
  ].filter(
    ([, index], i, all) =>
      index !== undefined && standing(index) && all.findIndex((other) => other[1] === index) === i,
  );
  // Every one of the three can be lost, and then it goes wherever Egypt still stands.
  if (!places.length) {
    places.push(["battle", state.cities.findIndex((one, index) => standing(index))]);
  }
  const look = {};
  return {
    who: guest,
    mood: "calm",
    text: DRAWING.where[written],
    look,
    opts: places.map(([why, index]) => ({
      t: CITIES[index].n + ".",
      sub: fill(PLACES[why].sub, FOES[foe]),
      f: () => {
        setUp(written, why, index, facts);
        look.sentTo = index;
        return {
          who: guest,
          mood: "pleased",
          text: (foe === "coast" && PLACES[why].textCoast) || PLACES[why].text,
        };
      },
    })),
  };
}

function setUp(written, why, index, { foe, led, fate, guest, chief }) {
  state.stone = Math.round((state.stone - STONE[written]) * 10) / 10;
  landMemory();
  putUpStatue(index, "victoryStela", { given: 1, reign: state.reign, king: state.king.n });
  note(fill(STELA_NOTES.up, { city: CITIES[index].n }), "good");
  if (why === "thebes") {
    shiftLoyalty("priests", 4);
  } else {
    pleaseCity(index, why === "battle" ? 6 : 3);
  }
  if (written === "names") {
    recordDeed("names", 1);
    doDeed("You had the names of the dead cut under your victory", { soldiers: 2, mercy: 1 });
    comeBackLater("stela-names", [3, 6]);
  } else if (written === "general") {
    shiftLoyalty("army", 5);
    doDeed("You put Yuput’s name on your victory stela", { truth: 1, soldiers: 1 });
  } else if (led) {
    shiftLoyalty("army", 3);
  } else {
    comeBackLater("stela-general", [2, 4]);
  }
  if (fate === "land") {
    comeBackLater("stela-settler", [4, 7], { guest, chief });
  } else if (why === "border") {
    comeBackLater("stela-border", [5, 9], { foe });
  } else if (childWhoLooks()) {
    comeBackLater("stela-child", [2, 4]);
  }
}

// ---- What comes of it months later ----

function comesTo(
  words,
  facts,
  who,
  acts,
  { moods = ["pleased", "calm"], open = words.open, mood = "calm" } = {},
) {
  return {
    who,
    mood,
    text: fill(open, facts),
    opts: ["first", "second"].map((key, i) => ({
      t: fill(words[key], facts),
      f: () => {
        acts[i]();
        return { who, mood: moods[i], text: fill(words[key + "Answer"], facts) };
      },
    })),
  };
}

onLater({
  "victory-stela": (facts) => drawingFor(facts),

  "stela-border": ({ foe }) => {
    const words = LATER_STELA.border;
    return comesTo(
      words,
      FOES[foe],
      newGuest(fill(words.role, FOES[foe]), { f: 0 }),
      [
        () => doDeed("You listened to a trader from the country that you had beaten", { mercy: 1 }),
        () => shiftLoyalty("army", 2),
      ],
      { moods: ["calm", "hurt"] },
    );
  },

  "stela-settler": ({ guest, chief }) =>
    comesTo(LATER_STELA.settler, { chief }, guest, [
      () => doDeed("You had it written down that the man on your stela is alive", { truth: 2, mercy: 1 }),
      () => cheerEveryone(1),
    ]),

  "stela-general": () => {
    const proud = state.fac.army.amb > PROUD;
    return comesTo(
      LATER_STELA.general,
      {},
      "general",
      [
        () => {
          shiftLoyalty("army", 6);
          doDeed("You put the names of the men on your victory stela", { truth: 1, soldiers: 1 });
        },
        () => shiftLoyalty("army", proud ? -6 : -2),
      ],
      {
        open: LATER_STELA.general[proud ? "proud" : "easy"],
        mood: proud ? "hurt" : "calm",
        moods: ["pleased", "hurt"],
      },
    );
  },

  "stela-names": () =>
    comesTo(
      LATER_STELA.names,
      {},
      newGuest(LATER_STELA.names.role, { f: 1, old: 1 }),
      [
        () => cheerEveryone(1),
        () => doDeed("You gave every dead soldier a picture beside his name", { mercy: 1, soldiers: 1 }),
      ],
      { mood: "hurt", moods: ["calm", "pleased"] },
    ),

  "stela-child": () => {
    const child = childWhoLooks();
    return (
      child &&
      comesTo(LATER_STELA.child, { child: child.n }, newGuest(LATER_STELA.child.role, { f: 0, old: 1 }), [
        () => addLove(child, 4),
        () => doDeed("You taught your child that the man on your stela was a real man", { mercy: 1, kin: 1 }),
      ])
    );
  },
});

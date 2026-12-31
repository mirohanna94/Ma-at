// Scenes about linen: who it's for, a widow whose husband was wrapped in a sail, a ship that wants linen for cedar, and a
// village that would rather sow barley. Most of them are heard of again some months later.
import { cedarFor } from "../guilds/benefits.js";
import { note, shiftBond } from "../rules/chronicle.js";
import { cityName } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, guestPerson, newGuest, onLater } from "../rules/later.js";
import { weaving } from "../rules/linen.js";
import { cheerEveryone } from "../rules/moods.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { FIRST, FLAX, LATER_FIRST, LATER_FLAX, LATER_SAIL, LATER_SHIP, SAIL, SHIP } from "../text/linen.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const says = (who, mood, text, opts) => ({ who, mood, text, ...(opts ? { opts } : {}) });
const scribe = (mood, text) => says("scribe", mood, text);

// The same woman runs the weaving house for as long as it stays in one city, and nobody has put somebody else there.
function headWeaver(city) {
  const store = weaving();
  const guest = newGuest(fill(FIRST.weaver, { city: cityName({ city }) }), { f: 1, old: 1 });
  if (store.head?.city === city) {
    Object.assign(guestPerson(guest), store.head.person);
  } else {
    store.head = { city, person: { ...guestPerson(guest) } };
  }
  return guest;
}

// ---- The first cloth ----

export function firstCloth(city, sendTo) {
  const guest = headWeaver(city);
  const choose = (goal, tags, did) => ({
    t: FIRST[goal],
    f: () => {
      sendTo(goal);
      if (tags) {
        doDeed(did, tags);
      }
      comeBackLater("linen-weaver-again", [2, 4], { guest, goal, city });
      return says(guest, goal === "dead" ? "pleased" : "calm", FIRST[goal + "Answer"]);
    },
  });
  return {
    who: guest,
    mood: "pleased",
    text: FIRST.open,
    asks: FIRST.asks.map((ask) => ({ mood: "calm", ...ask })),
    opts: [
      choose("palace"),
      choose("abroad"),
      choose(
        "dead",
        { mercy: 1, bread: 1 },
        "You promised your linen to people too poor to buy any for their dead",
      ),
    ],
  };
}

// ---- Wrapped in a sail ----

const SUSPECTS = ["embalmer", "weaver", "son"];
const GIVEN_BACK = 1;

export function wrappedInASail(city, truth = pick(SUSPECTS)) {
  const guests = {
    widow: newGuest(SAIL.widow, { f: 1, old: 1 }),
    embalmer: newGuest(SAIL.embalmer, { f: 0 }),
    weaver: headWeaver(city),
    son: newGuest(SAIL.son, { f: 0, young: true }),
  };
  const husband = guestPerson(newGuest("", { f: 0 })).n;
  const facts = { truth, city, husband, embalmer: guestPerson(guests.embalmer).n };
  const blame = { embalmer: SAIL.blameEmbalmer, weaver: SAIL.blameWeaver, son: SAIL.blameSon };
  return {
    who: guests.widow,
    mood: "hurt",
    text: SAIL.open,
    asks: SAIL.asks.map((ask) => ({ t: ask.t, mood: "calm", text: fill(ask[truth], facts) })),
    opts: [
      ...SUSPECTS.map((who) => ({ t: blame[who], f: () => sentFor(who, facts, guests) })),
      {
        t: SAIL.comfort,
        sub: `Costs ${GIVEN_BACK} linen`,
        ok: () => (state.linen || 0) >= GIVEN_BACK,
        f: () => {
          state.linen -= GIVEN_BACK;
          comeBackLater("linen-still-going", 2, facts);
          return says(guests.widow, "calm", SAIL.comfortAnswer);
        },
      },
    ],
  };
}

function sentFor(role, facts, guests) {
  const who = guests[role];
  const blamed = { ...facts, role, blamed: guestPerson(who).n };
  if (facts.truth !== role) {
    return says(who, "afraid", SAIL.innocent[role], [
      {
        t: SAIL.sure,
        f: () => {
          doDeed("You punished somebody for linen that was stolen from the dead", { justice: 1 });
          comeBackLater("linen-wrong-person", 3, blamed);
          return says(who, "hurt", SAIL.sureAnswer);
        },
      },
      {
        t: SAIL.sorry,
        f: () => {
          comeBackLater("linen-still-going", 2, facts);
          return says(who, "calm", SAIL.sorryAnswer);
        },
      },
    ]);
  }
  const widow = { ...facts, guest: guests.widow };
  return says(who, "afraid", SAIL.guilty[role], [
    {
      t: SAIL.mercy[role],
      unlike: "very harsh",
      ...(role === "son" ? { sub: "Costs 1 gold", ok: () => state.gold >= 1 } : {}),
      f: () => {
        state.gold -= role === "son" ? 1 : 0;
        doDeed("You found out who had cheated the dead, and let them put it right", { mercy: 2, justice: 1 });
        comeBackLater("linen-widow-thanks", [2, 3], widow);
        return says(who, "hurt", SAIL.mercyAnswer[role]);
      },
    },
    {
      t: SAIL.harsh[role],
      f: () => {
        doDeed("You punished the one who had cheated the dead", { justice: 2, mercy: -1, gods: 1 });
        if (role === "weaver") {
          delete weaving().head;
        }
        comeBackLater("linen-widow-asks", [2, 4], widow);
        return says(who, "afraid", SAIL.harshAnswer);
      },
    },
  ]);
}

// ---- The ship from Byblos ----

const LINEN_FOR_CEDAR = 3;
const CEDAR = 5;

export function shipFromByblos(honest = random() < 0.7) {
  const guest = newGuest(SHIP.captain, { f: 0 });
  const later = { guest, honest };
  return {
    who: guest,
    mood: "pleased",
    text: SHIP.open,
    asks: [
      { ...SHIP.asks[0], mood: "calm" },
      {
        t: SHIP.asks[1].t,
        mood: honest ? "calm" : "afraid",
        text: SHIP.asks[1][honest ? "honest" : "cheat"],
      },
    ],
    opts: [
      {
        t: SHIP.send,
        sub: fill(SHIP.sendSub, { linen: LINEN_FOR_CEDAR }),
        ok: () => (state.linen || 0) >= LINEN_FOR_CEDAR,
        f: () => {
          state.linen -= LINEN_FOR_CEDAR;
          comeBackSurely("linen-cedar-comes", [3, 5], later); // it has been paid for
          return says(guest, "pleased", SHIP.sent);
        },
      },
      {
        t: SHIP.first,
        f: () => {
          comeBackLater("linen-cedar-first", [4, 6], later);
          return says(guest, "calm", SHIP.firstAnswer);
        },
      },
      { t: SHIP.no, f: () => says(guest, "calm", SHIP.noAnswer) },
    ],
  };
}

function cedarArrives() {
  const cedar = cedarFor(CEDAR);
  state.cedar = (state.cedar || 0) + cedar;
  note(`A ship from Byblos has brought ${cedar} cedar.`, "good");
}

// ---- Barley or flax ----

const BARLEY = 3; // grain at once
const FROM_THE_STORE = 4;
const A_YEAR = 3;

export function barleyOrFlax(city) {
  const guest = newGuest(fill(FLAX.headman, { city: cityName({ city }) }), { f: 0, old: 1 });
  const facts = { guest, city };
  return {
    who: guest,
    mood: "hurt",
    text: FLAX.open,
    asks: FLAX.asks.map((ask) => ({ mood: "calm", ...ask })),
    opts: [
      {
        t: FLAX.barley,
        unlike: "very grasping",
        sub: fill(FLAX.barleySub, { grain: BARLEY }),
        f: () => {
          weaving().barley = state.turn + A_YEAR;
          state.grain += BARLEY;
          shiftBond(city, 5);
          doDeed("You let a hungry village sow barley where your flax had been", { bread: 2 });
          comeBackLater("linen-barley-bread", [3, 4], facts);
          return says(guest, "pleased", FLAX.barleyAnswer);
        },
      },
      {
        t: FLAX.feed,
        unlike: "very grasping",
        sub: `Costs ${FROM_THE_STORE} grain`,
        ok: () => state.grain >= FROM_THE_STORE,
        f: () => {
          state.grain -= FROM_THE_STORE;
          shiftBond(city, 4);
          doDeed("You fed a hungry village from your own store", { bread: 2, mercy: 1 });
          comeBackLater("linen-village-fed", [2, 3], facts);
          return says(guest, "pleased", FLAX.feedAnswer);
        },
      },
      {
        t: FLAX.no,
        unlike: "very generous",
        f: () => {
          shiftBond(city, -4);
          doDeed("You kept your flax growing beside a hungry village", { bread: -2 });
          comeBackLater("linen-field-burnt", [2, 3], facts);
          return says(guest, "hurt", FLAX.noAnswer);
        },
      },
    ],
  };
}

// ---- What comes of it months later ----

const foundOut = (facts) => fill(LATER_SAIL.found[facts.truth], facts);
const HALF_BACK = 1;

onLater({
  "linen-weaver-again": ({ guest, goal, city }) => ({
    who: guest,
    mood: "pleased",
    text: LATER_FIRST[goal],
    opts: [
      {
        t: LATER_FIRST.yes[goal],
        f: () => {
          shiftBond(city, 3);
          return says(guest, "pleased", LATER_FIRST.yesAnswer[goal]);
        },
      },
      {
        t: LATER_FIRST.no[goal],
        f: () => {
          shiftBond(city, -1);
          return says(guest, "hurt", LATER_FIRST.noAnswer[goal]);
        },
      },
    ],
  }),
  "linen-wrong-person": (facts) => ({
    who: "scribe",
    mood: "hurt",
    text: fill(LATER_SAIL.wrong, { ...facts, found: foundOut(facts) }),
    opts: [
      {
        t: fill(LATER_SAIL.restore, facts),
        unlike: "very guarded",
        f: () => {
          doDeed("You said in front of everybody that you had blamed the wrong person", {
            justice: 2,
            truth: 2,
          });
          return scribe("pleased", fill(LATER_SAIL.restored, facts));
        },
      },
      {
        t: LATER_SAIL.quietly,
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          doDeed("You tried to pay somebody not to speak of your mistake", { truth: -1 });
          return scribe("hurt", LATER_SAIL.quiet); // and the gold came back
        },
      },
    ],
  }),
  "linen-still-going": (facts) => ({
    who: "scribe",
    mood: "calm",
    text: fill(LATER_SAIL.still, { found: foundOut(facts) }),
    opts: [
      {
        t: LATER_SAIL.stop,
        sub: `Brings back ${HALF_BACK} linen for the dead`,
        f: () => {
          weaving().given += HALF_BACK;
          doDeed("You put a stop to stealing from the dead", { justice: 2, gods: 1 });
          return scribe("pleased", LATER_SAIL.stopped);
        },
      },
      {
        t: LATER_SAIL.leave,
        unlike: "very devout",
        f: () => {
          doDeed("You knew that the dead were being robbed, and let it go on", { justice: -2, gods: -1 });
          return scribe("hurt", LATER_SAIL.left);
        },
      },
    ],
  }),
  "linen-widow-thanks": (facts) => ({
    who: facts.guest,
    mood: "calm",
    text: fill(LATER_SAIL.thanks[facts.truth], facts),
    opts: [
      {
        t: LATER_SAIL.thanked,
        f: () => {
          cheerEveryone(2);
          return says(facts.guest, "pleased", fill(LATER_SAIL.name, facts));
        },
      },
    ],
  }),
  "linen-widow-asks": (facts) => ({
    who: facts.guest,
    mood: "hurt",
    text: fill(LATER_SAIL.gone[facts.truth], facts),
    opts: [
      {
        t: LATER_SAIL.relent,
        unlike: "very harsh",
        f: () => {
          doDeed("You took back a punishment when a widow told you what it had done", { mercy: 2 });
          return says(facts.guest, "pleased", LATER_SAIL.relented);
        },
      },
      {
        t: LATER_SAIL.firm,
        unlike: "very gentle",
        f: () => {
          doDeed("You wouldn’t soften a punishment, even for the widow who had asked for the truth", {
            justice: 1,
            mercy: -2,
          });
          return says(facts.guest, "calm", LATER_SAIL.stayed);
        },
      },
    ],
  }),
  "linen-cedar-comes": ({ guest, honest }) => {
    if (honest) {
      cedarArrives();
      return {
        who: guest,
        mood: "pleased",
        text: fill(LATER_SHIP.came, { cedar: CEDAR }),
        opts: [{ t: LATER_SHIP.take, f: () => says(guest, "pleased", LATER_SHIP.taken) }],
      };
    }
    return {
      who: guest,
      mood: "hurt",
      text: LATER_SHIP.nothing,
      opts: [
        {
          t: LATER_SHIP.demand,
          sub: LATER_SHIP.demandSub,
          f: () => {
            comeBackSurely("linen-cedar-demanded", 3, { guest, gives: random() < 0.55 });
            return says(guest, "calm", LATER_SHIP.demanded);
          },
        },
        { t: LATER_SHIP.forget, f: () => says(guest, "hurt", LATER_SHIP.forgotten) },
      ],
    };
  },
  "linen-cedar-demanded": ({ guest, gives }) => {
    if (gives) {
      cedarArrives();
    }
    return {
      who: guest,
      mood: gives ? "pleased" : "calm",
      text: gives ? fill(LATER_SHIP.gaveIn, { cedar: CEDAR }) : LATER_SHIP.wouldnt,
      opts: [{ t: LATER_SHIP.good, f: () => says(guest, "pleased", LATER_SHIP.ate) }],
    };
  },
  "linen-cedar-first": ({ guest }) => {
    cedarArrives();
    return {
      who: guest,
      mood: "calm",
      text: fill(LATER_SHIP.cameFirst, { cedar: CEDAR }),
      opts: [
        {
          t: LATER_SHIP.give,
          sub: fill(LATER_SHIP.giveSub, { linen: LINEN_FOR_CEDAR }),
          ok: () => (state.linen || 0) >= LINEN_FOR_CEDAR,
          f: () => {
            state.linen -= LINEN_FOR_CEDAR;
            doDeed("You kept your word to a foreign prince", { truth: 1 });
            return says(guest, "pleased", LATER_SHIP.given);
          },
        },
        {
          t: LATER_SHIP.keep,
          unlike: "open",
          f: () => {
            doDeed("You took a prince’s cedar and didn’t pay for it", { truth: -2, justice: -1 });
            return says(guest, "hurt", LATER_SHIP.kept);
          },
        },
      ],
    };
  },
  "linen-barley-bread": ({ guest }) => ({
    who: guest,
    mood: "pleased",
    text: LATER_FLAX.barley,
    opts: [
      {
        t: LATER_FLAX.eat,
        f: () => {
          cheerEveryone(2);
          return says(guest, "pleased", LATER_FLAX.ate);
        },
      },
    ],
  }),
  "linen-village-fed": ({ guest }) => ({
    who: guest,
    mood: "pleased",
    text: LATER_FLAX.fed,
    opts: [{ t: LATER_FLAX.fedAnswer, f: () => says(guest, "pleased", LATER_FLAX.told) }],
  }),
  "linen-field-burnt": ({ guest, city }) => {
    weaving().barley = Math.max(weaving().barley ?? -1, state.turn + 1);
    note("A field of flax has burned, so there’ll be less linen for a while.", "bad");
    return {
      who: guest,
      mood: "hurt",
      text: LATER_FLAX.burnt,
      opts: [
        {
          t: LATER_FLAX.forgive,
          unlike: "very harsh",
          f: () => {
            shiftBond(city, 6);
            doDeed("You forgave hungry boys who had burned your field", { mercy: 2, bread: 1 });
            return says(guest, "calm", LATER_FLAX.forgiven);
          },
        },
        {
          t: LATER_FLAX.punish,
          unlike: "very gentle",
          f: () => {
            shiftBond(city, -5);
            doDeed("You had hungry boys beaten for burning your field", { mercy: -2, justice: 1 });
            return says(guest, "hurt", LATER_FLAX.punished);
          },
        },
      ],
    };
  },
});

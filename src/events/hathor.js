// Sailing to Edfu to ask Hathor for a child. It costs a month, and it can happen once in a reign.
//
// After a child dies, it's too soon to speak of another one for two seasons. After that the pharaoh can suggest the trip, or
// the great wife asks for it. What is prayed for shows where the two of them stand, and what is said once the pharaoh has
// gone is always true. Nothing that is given or promised changes how likely a child is.
import { cannotHaveChild, rulesAlone, secondIsHere } from "../marriage/store.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { addLove, heirsAlive } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { FACTION_LEADER } from "../rules/factions.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { kingsFaith } from "../rules/nature.js";
import { nameOfPost } from "../rules/people-names.js";
import { heShe, HeShe, himHer, hisHer } from "../rules/pronouns.js";
import { random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { canSailTo, spendMonth } from "../rules/time.js";
import { mattersPassMonth } from "../matters/matters.js";
import { stranger } from "../matters/tools.js";
import { CITIES } from "../text/cities.js";
import * as say from "../text/hathor.js";
import { ask, enough } from "./asking.js";
import { keepFace } from "./hear-later.js";

const EDFU = CITIES.findIndex((city) => city.id === "edf");
const TOO_SOON = 2; // seasons after a child has died
const STILL_NEAR = 9; // seasons in which that child is still what they'd go there for
const MOST_CHILDREN = 5;
const LITTLE = 4; // younger than this, there were no words yet, and no sitting by the rail
const LOVES = 60;
const TURNED = 36;
const PLOTTING = 12;
const STATUE = { gold: 4, stone: 3 };
const ALREADY = 0.2; // how often a child they'll have is on its way before they leave

const words = (person) => ({
  n: person.n,
  f: person.f,
  he: heShe(person),
  him: himHer(person),
  his: hisHer(person),
  He: HeShe(person),
  little: person.age < LITTLE,
});

// Saves made before this existed only know the year in which a child died.
const seasonsSince = (child) => state.turn - (child.diedTurn ?? state.turn - (state.year - child.died) * 3);

function lostChild() {
  return state.kids
    .filter((child) => child.at === "dead" && seasonsSince(child) <= STILL_NEAR)
    .sort((one, other) => seasonsSince(one) - seasonsSince(other))[0];
}

// Everything the words need to know. `trip` is kept in king.edfu, so that it can still be told months later.
function about(trip) {
  const lost = state.kids.find((child) => child.id === trip.lost);
  return {
    lost: lost && { ...words(lost), child: lost.f ? "girl" : "boy" },
    ruler: words(state.king),
    spouse: state.king.f ? "husband" : "wife",
    parent: state.king.f ? "father" : "mother",
    boat: trip.boat,
    crown: trip.crown,
  };
}

const canHaveMore = () =>
  !cannotHaveChild() &&
  !secondIsHere() &&
  !rulesAlone() &&
  !state.due &&
  state.king.age < 56 &&
  state.kids.filter((child) => child.at !== "dead").length < MOST_CHILDREN;
const canGo = () => canSailTo(EDFU) && !state.cities[EDFU].dead;
const mayAskHathor = () => !state.king.edfu && !state.childhood && canHaveMore();

// ---- At home

// True while nobody in the palace could bear to hear about another child.
export function tooSoonForAnother() {
  const lost = lostChild();
  return !!lost && seasonsSince(lost) < TOO_SOON;
}

export function refusesAnother() {
  const words2 = say.TOO_SOON({ lost: words(lostChild()) });
  return {
    mood: "hurt",
    text: words2.text,
    opts: [
      ask(words2.sorry, words2.waits, { does: () => shiftLoyalty("family", 5) }),
      ask(words2.miss, words2.missed, { mood: "hurt", does: () => shiftLoyalty("family", 7) }),
      ask(words2.heirs, words2.cold, {
        mood: "angry",
        does: () => {
          state.king.edfuCold = 1;
          shiftLoyalty("family", -12);
        },
      }),
    ],
  };
}

// What can be suggested during an evening at home.
export function edfuOptions() {
  if (!mayAskHathor() || tooSoonForAnother()) {
    return [];
  }
  return [
    ask(say.YOU_ASK.t, lostChild() ? say.YOU_ASK.grieving : say.YOU_ASK.any, {
      mood: "pleased",
      sub: "Takes another month",
      ok: canGo,
      does: setOut,
    }),
  ];
}

// Once a season. She only asks if nobody told her that Egypt needs heirs.
export function edfuPassesSeason() {
  const lost = lostChild();
  const waited = state.turn - (state.king.edfuAsked ?? -9) >= 3;
  if (!lost || tooSoonForAnother() || state.king.edfuCold || !waited || !mayAskHathor() || !canGo()) {
    return;
  }
  if (random() < 0.6) {
    queueScene(sheAsks());
  }
}

function sheAsks() {
  const text = say.SHE_ASKS;
  state.king.edfuAsked = state.turn;
  const decide = [
    ask(text.sail, text.sails, { mood: "pleased", sub: "Takes a month", ok: canGo, does: setOut }),
    ask(text.priests, text.refused, { mood: "hurt", does: () => shiftLoyalty("family", -6) }),
  ];
  return {
    who: "queen",
    mood: "calm",
    text: text.text,
    opts: [decide[0], ask(text.sure, text.unsure, { opts: decide }), decide[1]],
  };
}

// ---- The trip

function setOut() {
  const lost = lostChild();
  spendMonth();
  state.TK.baby = 1;
  state.king.edfu = { lost: lost ? lost.id : null, turn: state.turn, heart: heartNow(!!lost) };
  queueScene({ kind: "sail", city: EDFU, reign: state.reign, arrive: onTheBoat });
}

// Where the two of them stand before they leave. The words on the night all come from this.
function heartNow(grieving) {
  const { L, plot } = state.fac.family;
  if (L < TURNED) {
    return plot >= PLOTTING ? "plotting" : "turned";
  }
  if (!grieving && heirsAlive().length >= 3) {
    return "enough";
  }
  return L >= LOVES ? "loves" : "apart";
}

const queen = (mood, text, opts) => ({ who: "queen", mood, text, opts });

export function onTheBoat() {
  mattersPassMonth();
  const trip = state.king.edfu;
  const facts = about(trip);
  const text = say.BOAT[!facts.lost ? "none" : facts.lost.little ? "little" : "lost"](facts);
  trip.guest = stranger(say.DOOR.title, { f: 1, old: 1 });
  const priestess = keepFace(trip.guest);
  const choose = (key, reply, love, mood) => ({
    t: text[key],
    f: () => {
      trip.boat = key;
      shiftLoyalty("family", love);
      return queen(mood, text[reply], [{ t: "Go on.", f: () => atTheDoor(priestess) }]);
    },
  });
  return queen(trip.lost == null ? "pleased" : "hurt", text.text, [
    choose("sit", "sat", 5, "pleased"),
    choose("ask", "told", 4, "calm"),
    choose("quiet", "hushed", 1, "calm"),
  ]);
}

function atTheDoor(priestess) {
  const trip = state.king.edfu;
  const inside = (who, mood, text) => ({
    who,
    mood,
    text,
    opts: [{ t: "Go in.", f: () => herPrayer(priestess) }],
  });
  const crown = queen("calm", say.DOOR.crown, [
    {
      t: say.DOOR.off,
      f: () => {
        trip.crown = 1;
        shiftLoyalty("family", 3);
        return inside(priestess, "pleased", say.DOOR.taken);
      },
    },
    { t: say.DOOR.on, f: () => inside("queen", "afraid", say.DOOR.kept) },
  ]);
  return { who: priestess, mood: "calm", text: say.DOOR.text, opts: [{ t: "Go on.", f: () => crown }] };
}

function herPrayer(priestess) {
  const trip = state.king.edfu;
  const facts = about(trip);
  const grand = trip.heart === "plotting" || trip.heart === "turned";
  const aloud = say.PRAYS_ALOUD[grand ? (state.king.f ? "turnedHer" : "turned") : trip.heart](facts);
  return queen(facts.lost ? "hurt" : "calm", say.PRAYS_FIRST(facts), [
    {
      t: "Listen.",
      f: () => queen("calm", aloud, [{ t: "Go on.", f: () => yourTurn(priestess) }]),
    },
  ]);
}

function yourTurn(priestess) {
  const trip = state.king.edfu;
  const facts = about(trip);
  const text = say.YOUR_TURN;
  const then = [{ t: "Go on.", f: () => yourGift(priestess) }];
  const pray = (t, reply, more) => ask(t, reply, { who: priestess, opts: then, ...more });
  return {
    who: priestess,
    mood: "calm",
    text: text.text(facts),
    opts: [
      pray(text.child, text.childHeard),
      ...(facts.lost
        ? [
            pray(text.lost(facts), text.lostHeard(facts), {
              who: "queen",
              mood: "hurt",
              does: () => shiftLoyalty("family", 6),
            }),
          ]
        : []),
      pray(text.hers(facts), text.hersHeard, { who: "queen", does: () => shiftLoyalty("family", 3) }),
      ...(kingsFaith() === "unsure" || kingsFaith() === "doubting"
        ? [pray(text.doubt, text.doubtHeard)]
        : []),
    ],
  };
}

function yourGift(priestess) {
  const trip = state.king.edfu;
  const text = say.GIFT;
  const give = (key, reply, more, pay) => ({
    t: text[key],
    ...more,
    f: () => {
      trip.gift = key;
      if (pay) {
        pay();
      }
      doDeed("You sailed to Edfu to ask Hathor for a child", { gods: 1, kin: 1 }, { to: { family: 4 } });
      note("You went to Edfu, and asked Hathor for a child.");
      return {
        who: priestess,
        mood: key === "nothing" ? "calm" : "pleased",
        text: text[reply],
        opts: [{ t: "Go back to the boat.", f: () => comingBack(priestess) }],
      };
    },
  });
  return {
    who: priestess,
    mood: "calm",
    text: text.text,
    opts: [
      give("wine", "wineGiven", { sub: "Costs 2 wine", ok: () => state.wine >= 2 }, () => (state.wine -= 2)),
      give("gold", "goldGiven", { sub: "Costs 3 gold", ok: () => state.gold >= 3 }, () => (state.gold -= 3)),
      give("statue", "statuePromised", { sub: "Costs nothing tonight. It’s a promise" }),
      give("nothing", "nothingGiven"),
    ],
  };
}

function comingBack(priestess) {
  const trip = state.king.edfu;
  const facts = about(trip);
  const text = say.COMING_BACK;
  // Whether there will be a child is as likely as it is at home, and it's settled before anybody listens at a door.
  if (random() < (state.king.age > 46 ? 0.45 : 0.75)) {
    trip.child = 1;
    trip.already = !state.king.f && trip.heart !== "enough" && random() < ALREADY ? 1 : 0;
  }
  return {
    who: priestess,
    mood: "calm",
    text: text[trip.crown ? "crown" : "cloak"](facts),
    opts: [
      { t: text.listen, f: () => overheard() },
      { t: text.leave, f: () => goHome() },
    ],
  };
}

// The one who follows now, if there's another child that she would rather see there.
function wouldRather() {
  const heir = state.heir == null ? null : state.kids[state.heir];
  const other = heir && heirsAlive().find((child) => child !== heir && child.tr[1] <= 1);
  return other && heir.tr[1] >= 2 ? { heir: words(heir), other: words(other) } : null;
}

function overheard() {
  const trip = state.king.edfu;
  const rather = wouldRather();
  const facts = { ...about(trip), ...rather };
  const caring = trip.heart === "loves" || trip.heart === "apart";
  const secret = !caring
    ? trip.heart
    : trip.already
      ? "expecting"
      : rather && random() < 0.5
        ? "other"
        : trip.heart;
  const text = say.THEN_YOU;
  trip.secret = secret;
  const line = say.OVERHEARD[secret](facts);
  return queen(secret === "expecting" ? "afraid" : "hurt", line, [
    { t: text.quiet, f: () => goHome("quiet") },
    { t: text.in, f: () => goHome("in") || goIn(facts) },
    ask(text.tell, text.told, {
      mood: "hurt",
      does: () => {
        shiftLoyalty("family", -4);
        goHome("told");
      },
    }),
    ...(secret === "plotting"
      ? [
          ask(text.watch, text.watched, {
            does: () => {
              state.fac.family.exposed = 1;
              state.fac.family.door = 0;
              goHome("watched");
            },
          }),
        ]
      : []),
  ]);
}

function goIn(facts) {
  const { secret } = state.king.edfu;
  const text = say.WENT_IN[secret];
  shiftLoyalty("family", secret === "plotting" ? 22 : secret === "turned" ? 14 : 8);
  return queen(
    secret === "plotting" || secret === "turned" ? "hurt" : "calm",
    typeof text === "string" ? text : text(facts),
    secret === "plotting"
      ? [
          { t: say.ASK_WHO.t, f: whoAsked },
          ask(say.DONT_ASK.t, say.DONT_ASK.text, { does: () => endPlot(10) }),
        ]
      : secret === "enough"
        ? [
            ask(say.NOT_ANOTHER.t, say.NOT_ANOTHER.text, {
              mood: "pleased",
              does: () => {
                state.king.edfu.enough = 1;
                state.due = 0;
                shiftLoyalty("family", 10);
              },
            }),
            enough("Let’s see what happens."),
          ]
        : [enough("Stay there until it’s light.")],
  );
}

function endPlot(love) {
  state.fac.family.plot = 0;
  shiftLoyalty("family", love);
}

function whoAsked() {
  const { friends } = state.fac.family;
  endPlot(4);
  if (friends) {
    state.fac[friends].exposed = 1;
    state.fac[friends].plot = Math.max(state.fac[friends].plot, 30);
  }
  return queen(
    "hurt",
    friends ? say.ASK_WHO.friends.replace("{who}", nameOfPost(FACTION_LEADER[friends])) : say.ASK_WHO.nobody,
    [enough("Come home with me.")],
  );
}

// The night is over, and what comes of it is on its way. Returns nothing, so that the scene can end with it.
function goHome(heard) {
  const trip = state.king.edfu;
  trip.heard = heard || "no";
  if (trip.child) {
    state.due = state.turn + (trip.already ? 2 : 3);
  }
  comeBackLater("edfu-heir", [1, 2]);
  if (trip.gift === "statue") {
    comeBackLater("edfu-statue", [4, 6]);
  }
  if (heard === "quiet") {
    comeBackLater("edfu-knows", [6, 9]);
  }
  if (heard === "watched") {
    comeBackLater("edfu-watched", [3, 5]);
  }
  comeBackLater("edfu-no-child", [13, 15]);
  return null;
}

// ---- Months later

const trip = () => state.king.edfu;
const letter = (text, opts) => ({
  who: keepFace(trip().guest),
  mood: "calm",
  letter: 1,
  text,
  opts,
});

function statueLetter(text, last) {
  if (trip().sent || trip().gift !== "statue") {
    return null;
  }
  const words2 = say.STATUE;
  return letter(text, [
    ask(words2.send, words2.sent, {
      who: "vizier",
      sub: `Costs ${STATUE.gold} gold and ${STATUE.stone} stone`,
      ok: canPay,
      does: sendStatue,
    }),
    ask(words2.soon, words2.soonSaid, {
      who: "vizier",
      does: () => {
        if (!last) {
          comeBackLater("edfu-statue-again", [5, 8]);
        }
      },
    }),
    ask(words2.never, words2.neverSaid, {
      who: "vizier",
      mood: "hurt",
      does: () => {
        trip().gift = "broken";
        doDeed("You broke a promise to Hathor", { gods: -2, truth: -1 });
      },
      unlike: "devout",
    }),
  ]);
}

const canPay = () => state.gold >= STATUE.gold && state.stone >= STATUE.stone;

function sendStatue() {
  state.gold -= STATUE.gold;
  state.stone -= STATUE.stone;
  trip().sent = 1;
  doDeed("You sent Hathor the statue that you’d promised", { gods: 2, truth: 1 });
}

onLater({
  "edfu-heir": () => {
    const child =
      state.heir == null
        ? heirsAlive()
            .filter((item) => item.at === "home")
            .sort((one, other) => other.age - one.age)[0]
        : state.kids[state.heir];
    if (!child || child.at !== "home" || child.age < 8 || !trip()) {
      return null;
    }
    const facts = about(trip());
    const text = say.HEIR_ASKS;
    const older = facts.lost && state.kids.find((item) => item.id === trip().lost).age < child.age;
    const howTheyTakeIt =
      facts.lost && (facts.lost.little ? text.lostLittle : text[older ? "lostOlder" : "lostYounger"](facts));
    const love = (change) => () => addLove(child, change);
    return {
      who: "kid" + state.kids.indexOf(child),
      mood: "calm",
      text: is(child, "open")
        ? text.open({ named: state.heir != null && !child.f })
        : text[child.age >= 14 ? "grown" : "young"],
      opts: [
        ...(facts.lost
          ? [
              ask(text.lost(facts), howTheyTakeIt, {
                mood: "hurt",
                does: love(3),
              }),
            ]
          : []),
        ask(text.child, text.childHeard, { does: love(is(child, "open") ? 2 : -2) }),
        ask(text.parent(facts), text.parentHeard, { mood: "pleased", does: love(4) }),
      ],
    };
  },
  "edfu-statue": () => trip() && statueLetter(say.STATUE.letter),
  "edfu-statue-again": () => trip() && statueLetter(say.STATUE.again, true),
  "edfu-born": () => trip() && letter(say.BABY_LETTER, [enough("Keep that one.")]),
  "edfu-no-child": () => {
    if (!trip() || trip().born || trip().enough || state.due) {
      return null;
    }
    const text = say.NO_BABY_ANSWERS;
    return queen("calm", say.NO_BABY(about(trip())), [
      ask(text.again, text.againHeard, { mood: "pleased", does: () => shiftLoyalty("family", 6) }),
      ask(text.sorry, text.sorryHeard, { does: () => shiftLoyalty("family", 5) }),
    ]);
  },
  "edfu-knows": () => {
    if (!trip()) {
      return null;
    }
    const facts = about(trip());
    const text = say.SHE_KNOWS;
    const plotting = trip().secret === "plotting";
    return queen("calm", text.text(facts), [
      ask(text.heard, plotting ? text.plotting : facts.lost ? text.lamp(facts) : text.any, {
        mood: plotting ? "hurt" : "pleased",
        does: () => (plotting ? endPlot(18) : shiftLoyalty("family", 10)),
      }),
      ask(text.only(facts), text.onlyHeard, { does: () => shiftLoyalty("family", 2) }),
    ]);
  },
  "edfu-watched": () => {
    if (!trip()) {
      return null;
    }
    const text = say.SHE_IS_WATCHED;
    return queen("hurt", text.text, [
      ask(text.yes, text.yesHeard, { mood: "hurt", does: () => shiftLoyalty("family", 4) }),
      ask(text.no, text.noHeard, { mood: "angry", does: () => shiftLoyalty("family", -14) }),
    ]);
  },
  "edfu-lie": () => {
    if (!trip() || trip().sent) {
      return null;
    }
    const text = say.LIE_FOUND;
    shiftLoyalty("family", -10);
    return queen("angry", text.text, [
      ask(text.why, text.whyHeard, { mood: "hurt", does: () => shiftLoyalty("family", 3) }),
      ask(text.send, text.sendHeard, {
        mood: "hurt",
        sub: `Costs ${STATUE.gold} gold and ${STATUE.stone} stone`,
        ok: canPay,
        does: sendStatue,
      }),
    ]);
  },
});

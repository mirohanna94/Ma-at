// What it does to be somebody's relative: news of what the pharaoh did to one reaches the other, a spymaster may cover for
// his own family, and people at court can be asked about it. The words are in text.js.
import {
  closeness,
  familiesNow,
  familyDice,
  hiddenTie,
  holderKey,
  idOf,
  isCity,
  personById,
  relativesOf,
  setFate,
  writeDown,
} from "./families.js";
import { CANDIDATE, FOUND, LATER, NOTES, REASONS, RELATION, SPY, TALK } from "./text.js";
import { guildPower } from "../guilds/guilds.js";
import { fill } from "../guilds/scenes.js";
import { note, queueScene, shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { FACTION_OF } from "../rules/factions.js";
import { doDeed } from "../rules/feelings.js";
import { partnerIs } from "../marriage/store.js";
import { comeBackLater, comeBackSurely, onLater } from "../rules/later.js";
import { formerly } from "../rules/people-names.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

const HEARD = { killed: -18, exile: -10, dismiss: -6, raised: 5 }; // for a brother; less for a cousin
const COLD_ONES_ARE_GLAD = -0.35;
const PLOTS = 22; // as everywhere: a plot bigger than this is a real one
const HONEST = 0.5;
const SCRIBE_ALONE = 0.12; // the chance each season that something hidden is found
const SCRIBES_GUILD = 0.75;
const BODY_ASKED_FOR = 0.6; // how close somebody has to be to come and ask for the body

const JOBS = {
  king: "the pharaoh",
  priest: "your high priest",
  general: "your commander",
  governor: "your governor",
  vizier: "your vizier",
  eyes: "your spymaster",
  doctor: "the palace doctor",
  scribe: "your scribe",
};
export const placeOf = (key) =>
  isCity(key) ? "who leads " + CITIES[+key.slice(4)].n : key === "queen" ? "your " + partnerIs() : JOBS[key];

export const relationWord = (is, female) => RELATION[is][female ? 1 : 0];
export const whoSpeaks = (key) => (isCity(key) ? "noble" + key.slice(4) : key);

const he = (person) => (person.f ? "she" : "he");
const him = (person) => (person.f ? "her" : "him");
const his = (person) => (person.f ? "her" : "his");

// "Their fathers were brothers", in the people's own names.
export function howRelated(item) {
  const { people } = state.families;
  const one = people[item.a];
  const anchor = people[item.b];
  const [cutId, link] = item.cut;
  const inBetween = people[link === "wed" ? people[cutId].wed : cutId];
  const parentOf = (person) => {
    const id = person.up.find((up) => people[up].up?.includes(inBetween.up[0]));
    return { person: people[id], word: people[id].f ? "mother" : "father" };
  };
  if (item.kind === "brother") {
    return `${one.n} and ${anchor.n} have the same father, ${people[one.up[0]].n}.`;
  }
  if (item.kind === "cousin") {
    const parent = parentOf(anchor);
    const other = inBetween.f ? "mother" : "father";
    return inBetween.f === parent.person.f
      ? `${one.n}’s ${other} and ${anchor.n}’s ${parent.word} were ${inBetween.f ? "sisters" : "brothers"}, ${inBetween.n} and ${parent.person.n}.`
      : `${one.n}’s ${other}, ${inBetween.n}, was the ${inBetween.f ? "sister" : "brother"} of ${parent.person.n}, ${anchor.n}’s ${parent.word}.`;
  }
  if (item.kind === "nephew") {
    return `${one.n} is the ${one.f ? "daughter" : "son"} of ${inBetween.n}, ${anchor.n}’s ${inBetween.f ? "sister" : "brother"}.`;
  }
  if (item.kind === "uncle") {
    const id = anchor.up.find((up) => people[up].up?.includes(one.up[0]));
    return `${one.n} is the ${one.f ? "sister" : "brother"} of ${people[id].n}, ${anchor.n}’s ${people[id].f ? "mother" : "father"}.`;
  }
  const family = item.kind === "inlaw" ? ["brother", "sister"] : ["son", "daughter"];
  return `${one.n} married ${inBetween.n}, ${anchor.n}’s ${family[inBetween.f ? 1 : 0]}.`;
}
export const whyTheyFeelSo = (item) => REASONS[item.cold ? "cold" : "warm"][item.why];

// { name, relation, other ... } for a line that is said about `own` by or to somebody.
function facts(own, relative) {
  const person = personById(own);
  const other = personById(relative.id);
  return {
    name: person.n,
    other: other.n,
    place: placeOf(relative.key),
    relation: relationWord(relative.is, other.f),
    how: howRelated(relative.tie),
    why: whyTheyFeelSo(relative.tie),
    he: he(person),
    him: him(person),
    his: his(person),
  };
}

function shiftFor(key, change) {
  if (isCity(key)) {
    shiftBond(+key.slice(4), change);
  } else if (FACTION_OF[key] || key === "queen") {
    shiftLoyalty(FACTION_OF[key] || "family", change);
  } else {
    return false;
  }
  return true;
}

const FATES = { dismiss: "dismiss", exile: "exile", execute: "killed" };

// The pharaoh sent somebody away or had them put to death. Call it before anybody else has the place.
export function familyHears(key, fate) {
  const what = FATES[fate];
  for (const relative of relativesOf(key)) {
    const { tie } = relative;
    const change = HEARD[what] * closeness[relative.is] * (tie.cold ? COLD_ONES_ARE_GLAD : 1);
    if (!shiftFor(relative.key, change)) {
      continue;
    }
    const own = facts(idOf(key), relative);
    const other = personById(relative.id);
    const person = personById(idOf(key));
    const from = isCity(relative.key) ? " of " + CITIES[+relative.key.slice(4)].n : "";
    const words = {
      name: own.name,
      other: own.other + from,
      his: his(other),
      relation: relationWord(sameFromTheOtherSide(relative.is), person.f),
    };
    if (tie.known) {
      note(fill(tie.cold ? NOTES.glad : NOTES.mourning[what], words), tie.cold ? "" : "odd");
    } else if (!tie.cold) {
      note(fill(NOTES.strange[what], words), "odd");
    }
    if (what === "killed" && !tie.cold && closeness[relative.is] >= BODY_ASKED_FOR) {
      comeBackLater("askForTheBody", [1, 2], {
        key: relative.key,
        other: own.other,
        name: formerly(own.name), // so that nobody puts the next one's name there
        relation: words.relation,
        known: tie.known || 0,
        f: person.f || 0,
      });
    }
  }
  setFate(key, what);
}
const TURNED = { uncle: "nephew", nephew: "uncle", soninlaw: "fatherinlaw", fatherinlaw: "soninlaw" };
const sameFromTheOtherSide = (is) => TURNED[is] || is;

// Somebody was given a place at court, and has a relative who is glad of it.
export function familyIsRaised(post) {
  for (const relative of relativesOf(post)) {
    if (relative.tie.cold || !shiftFor(relative.key, HEARD.raised) || !relative.tie.known) {
      continue;
    }
    const other = personById(relative.id);
    const person = personById(idOf(post));
    note(
      fill(NOTES.raised, {
        other: other.n,
        name: person.n,
        his: his(other),
        relation: relationWord(sameFromTheOtherSide(relative.is), person.f),
      }),
    );
  }
}

// Somebody who asks for a place is asked about their family. Those who aren't honest leave something out.
export function candidateFamily(family) {
  if (!family) {
    return CANDIDATE.none;
  }
  return fill(family.known ? CANDIDATE.tells : CANDIDATE.hides, {
    other: family.name,
    place: placeOf(family.with),
    relation: relationWord(sameFromTheOtherSide(family.kind), family.f),
  });
}

// ---- The spymaster ----

const spyTie = (post) => relativesOf("eyes").find(({ key, tie }) => key === post && !tie.cold);

// He is asked to watch somebody who is really plotting, and is related to them. Null if he isn't, or `lies` and what he says.
export function spysOwnFamily(post) {
  const relative = spyTie(post);
  if (!relative) {
    return null;
  }
  const lies = (state.pers.eyes?.honest ?? 1) < HONEST;
  const other = personById(relative.id);
  if (!lies) {
    writeDown(relative.tie);
  }
  return {
    lies,
    text: fill(lies ? SPY.covers : SPY.honest, {
      name: other.n,
      relation: relationWord(relative.is, other.f),
      him: him(other),
      his: his(other),
    }),
  };
}

// The other leaders at court who would sooner join this one than somebody else.
export const familyAtCourt = (post) =>
  relativesOf(post)
    .filter(({ tie }) => !tie.cold)
    .map(({ key }) => key);

// ---- The scribes ----

export function familiesPassSeason() {
  const families = familiesNow();
  if (!families) {
    return;
  }
  const { asking } = families;
  if (asking) {
    delete families.asking;
    const item = hiddenTie(asking);
    if (item) {
      writeDown(item);
      queueScene(theyFoundIt(item));
    }
    return;
  }
  const item = hiddenTie();
  const guild = Math.min(1, guildPower("scribes"));
  if (item && familyDice() < Math.max(SCRIBE_ALONE, SCRIBES_GUILD * guild)) {
    writeDown(item);
    note(NOTES.written);
  }
}

function theyFoundIt(item) {
  const key = holderKey(item.a);
  const relative = relativesOf(key).find(({ tie }) => tie === item);
  const words = { ...facts(item.a, relative), one: personById(item.a).n };
  return {
    who: "scribe",
    mood: "pleased",
    text: fill(FOUND.tells, words),
    asks: FOUND.asks.map(({ t, text }) => ({ t: fill(t, words), mood: "calm", text })),
    opts: [{ t: FOUND.thanks, f: () => ({ mood: "pleased", text: FOUND.thanksAnswer }) }],
  };
}

// ---- Talking about it at court ----

const natureOf = (key) =>
  key === "doctor" || key === "scribe"
    ? null
    : state.pers[key]?.tr || state.pers[key]?.kind
      ? state.pers[key]
      : null;
const says = (key, lines) => (natureOf(key) ? lineFor(natureOf(key), lines) : lines.any);
const factionBehind = (key) => state.fac[FACTION_OF[key] || (key === "queen" ? "family" : "")];

// What can be said to somebody at court about a relative that the scroll has. Each is only spoken of once.
export function familyOptions(key) {
  return relativesOf(key)
    .filter(({ tie, key: other }) => tie.known && !tie.said && other !== "king")
    .map((relative) => ({
      t: fill(relative.tie.secret ? TALK.askSecret : TALK.ask, facts(idOf(key), relative)),
      f: () => talkAboutFamily(key, relative),
    }));
}

function talkAboutFamily(key, relative) {
  const { tie } = relative;
  const words = facts(idOf(key), relative);
  tie.said = 1;
  const faction = factionBehind(key);
  const plotting = faction?.plot > PLOTS;
  const later = { key, other: relative.key, name: words.name, otherName: words.other };
  const choices = [
    ...(!tie.cold && isCity(relative.key)
      ? [
          {
            t: TALK.praise,
            sub: fill(TALK.praiseSub, words),
            f: () => {
              const fond = (faction?.L ?? 60) >= 45;
              comeBackSurely("familyLetter", [1, 2], { ...later, fond });
              return { mood: "calm", text: fill(fond ? TALK.praiseAnswer : TALK.praiseCool, words) };
            },
          },
        ]
      : []),
    ...(tie.cold
      ? [
          {
            t: TALK.peace,
            sub: TALK.peaceSub,
            ok: () => state.gold >= 2,
            f: () => {
              state.gold -= 2;
              comeBackSurely("familyFeast", [2, 3], later);
              return { mood: "pleased", text: fill(TALK.peaceAnswer, words) };
            },
          },
        ]
      : [
          {
            t: TALK.forbid,
            f: () => {
              shiftFor(key, -8);
              shiftFor(relative.key, -4);
              if (faction) {
                faction.plot *= 0.75;
              }
              comeBackLater("hiddenLetter", [2, 4], later);
              return { mood: "hurt", text: TALK.forbidAnswer };
            },
          },
        ]),
    {
      t: TALK.watched,
      f: () => {
        shiftFor(key, -2);
        if (faction) {
          faction.plot *= 0.85; // whoever is watched is more careful
        }
        return { mood: plotting ? "afraid" : "calm", text: TALK.watchedAnswer };
      },
    },
  ];
  const guarded = natureOf(key) && is(natureOf(key), "guarded");
  const hides = plotting && !tie.cold;
  return {
    mood: tie.secret ? (guarded ? "angry" : "afraid") : "calm",
    text: fill(says(key, tie.secret ? TALK.secret : TALK.known), words),
    opts: [
      {
        t: TALK.letters,
        f: () => ({
          mood: hides ? "afraid" : "calm",
          text: fill(tie.cold ? TALK.cold : hides ? TALK.plotting : TALK.warm, words),
          opts: choices,
        }),
      },
      ...choices,
    ],
  };
}

// ---- What comes of it, months later ----

const stillThere = ({ key, name, other, otherName }) => {
  const { holders, people } = familiesNow();
  return people[holders[key]]?.n === name && people[holders[other]]?.n === otherName;
};
const answered = (t, mood, text, act, more) => ({
  t,
  ...more,
  f: () => {
    act?.();
    return { mood, text };
  },
});
const calmly = (asks, words) =>
  asks.map(({ t, text }) => ({ t: fill(t, words), mood: "calm", text: fill(text, words) }));

onLater({
  familyLetter(story) {
    if (!stillThere(story)) {
      return null;
    }
    const person = personById(idOf(story.key));
    const words = {
      name: story.name,
      other: story.otherName,
      he: he(person),
      him: him(person),
      his: his(person),
    };
    if (story.fond) {
      const say = LATER.praiseWarm;
      shiftFor(story.other, 7);
      return {
        who: whoSpeaks(story.key),
        mood: "pleased",
        text: fill(say.text, words),
        asks: calmly(say.asks, words),
        opts: [
          answered(
            fill(say.gift, words),
            "pleased",
            say.giftAnswer,
            () => {
              state.gold -= 1;
              shiftFor(story.other, 5);
            },
            { sub: say.giftSub, ok: () => state.gold >= 1 },
          ),
          answered(say.end, "pleased", say.endAnswer),
        ],
      };
    }
    const say = LATER.praiseCold;
    shiftFor(story.other, -4);
    return {
      who: story.key === "vizier" ? "eyes" : "vizier",
      mood: "afraid",
      text: fill(say.text, words),
      asks: calmly(say.asks, words),
      opts: [
        answered(say.laugh, "calm", say.laughAnswer, () => {
          shiftFor(story.key, 4);
          shiftFor(story.other, 3);
        }),
        answered(fill(say.angry, words), "calm", fill(say.angryAnswer, words), () => shiftFor(story.key, -5)),
      ],
    };
  },

  familyFeast(story) {
    const relative = stillThere(story) && relativesOf(story.key).find(({ key }) => key === story.other);
    if (!relative) {
      return null;
    }
    delete relative.tie.cold;
    shiftFor(story.key, 7);
    shiftFor(story.other, 7);
    const say = LATER.peace;
    const words = { name: story.name, other: story.otherName };
    return {
      who: whoSpeaks(story.key),
      mood: "pleased",
      text: fill(say.text, words),
      asks: calmly(say.asks, words),
      opts: [answered(say.end, "pleased", say.endAnswer)],
    };
  },

  hiddenLetter(story) {
    if (!stillThere(story) || story.key === "vizier" || story.key === "eyes") {
      return null;
    }
    const person = personById(idOf(story.key));
    const words = {
      name: story.name,
      other: story.otherName,
      he: he(person),
      him: him(person),
      his: his(person),
    };
    const say = LATER.hidden;
    const faction = factionBehind(story.key);
    const plotting = faction?.plot > PLOTS;
    return {
      who: "vizier",
      mood: "afraid",
      text: fill(say.text, words),
      opts: [
        {
          t: say.open,
          f: () => ({
            mood: plotting ? "afraid" : "hurt",
            text: fill(plotting ? say.plot : say.harmless, words),
            opts: [
              plotting
                ? answered(say.enough, "calm", say.enoughAnswer, () => (faction.exposed = 1))
                : answered(say.sorry, "calm", say.sorryAnswer, () => shiftFor(story.key, 6)),
            ],
          }),
        },
        answered(fill(say.return, words), "calm", fill(say.returnAnswer, words), () => {
          shiftFor(story.key, plotting ? 2 : 9);
        }),
      ],
    };
  },

  askForTheBody(story) {
    if (personById(idOf(story.key))?.n !== story.other || (state.away && state.away.king)) {
      return null;
    }
    const say = LATER.body;
    const dead = { f: story.f };
    const words = {
      name: story.name,
      relation: story.relation,
      told: story.known ? say.toldKnown : say.toldHidden,
      heB: he(dead),
      HeB: story.f ? "She" : "He",
      himB: him(dead),
      hisB: his(dead),
    };
    const decide = (key, change, tags, did) =>
      answered(
        fill(say[key], words),
        key === "refuse" ? "angry" : "hurt",
        fill(say[key + "Answer"], words),
        () => {
          shiftFor(story.key, change);
          doDeed(did + story.name, tags);
        },
      );
    return {
      who: whoSpeaks(story.key),
      mood: "hurt",
      text: fill(say.text, words),
      asks: calmly(say.asks, words),
      opts: [
        decide("give", 11, { mercy: 2, gods: 1, kin: 1 }, "You let the family bury "),
        decide("quiet", 4, { mercy: 1 }, "You let the family bury, without a name, "),
        decide("refuse", -9, { mercy: -2, gods: -1, kin: -2 }, "You refused a burial to "),
      ],
    };
  },
});

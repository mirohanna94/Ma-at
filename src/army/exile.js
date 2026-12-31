// Somebody who left Egypt with a part of your army, and what is heard of them afterwards: a soldier who comes back, a letter,
// and then the whole army, walking in step. All of it is forgotten when the reign ends.
import { addCompany, armyStore, companiesAt, isStanding, leaderOf, THEBES } from "./companies.js";
import { LATER } from "./standoff-text.js";
import { fill, nameOfCity, withCapitals } from "./words.js";
import { ENEMIES } from "../invasion/enemies.js";
import { armyStrength, callBattle } from "../rules/battle.js";
import { queueScene, note, shiftLoyalty } from "../rules/chronicle.js";
import { peopleDie } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";

const NEW_FRIENDS = 60; // men whom they're given over there
const BREAD = 4;

export function exileBegins(leader, { gone, kinds, skill, foe }) {
  armyStore().left = {
    n: leader.n,
    f: leader.f ? 1 : 0,
    who: leader.who === "general" ? "general" : "noble",
    city: leader.city,
    person: { n: leader.n, look: leader.who === "general" ? null : leader.person.look, tr: leader.person.tr },
    gone,
    kinds,
    skill,
    foe,
    reign: state.reign,
  };
  comeBackLater("soldier-who-left-comes-back", [2, 4]);
  comeBackLater("letter-from-the-one-who-left", [5, 8]);
  comeBackSurely("the-one-who-left-returns", [13, 20]);
}

const gone = () => {
  const left = state.armies?.left;
  return left && left.reign === state.reign && left.gone >= 25 ? left : null;
};

function factsOfExile(left, more = {}) {
  const her = left.f;
  return withCapitals({
    leader: left.n,
    city: nameOfCity(left.city),
    he: her ? "she" : "he",
    him: her ? "her" : "him",
    his: her ? "her" : "his",
    gone: left.gone,
    road: ENEMIES[left.foe].road,
    ...more,
  });
}

// Puts men back into your army, where they were before if they can be. They've been away, and they know how it was.
export function menCameHome(men, city) {
  const at = isStanding(city) ? city : THEBES;
  const kinds = armyStore().left?.kinds || { spear: men };
  const [kind] = Object.entries(kinds).sort(([, one], [, other]) => other - one)[0];
  for (let still = men; still >= 20; still -= 100) {
    addCompany(kind, at, { men: Math.min(100, still), fights: 1, you: 46, back: 1 });
  }
  if (armyStore().left) {
    armyStore().left.gone = Math.max(0, armyStore().left.gone - men);
  }
}

const calm = (asks, say) =>
  asks.map(({ who, t, text, any }) => ({
    ...(who ? { who } : {}),
    mood: "calm",
    t: say(t),
    text: say(text ?? any),
  }));

onLater({
  "soldier-who-left-comes-back"() {
    const left = gone();
    if (!left) {
      return null;
    }
    const { cameBack } = LATER;
    const say = (text) => fill(text, factsOfExile(left));
    const who = newGuest(cameBack.role, { f: 0 });
    const more = left.pardon ? 25 : 13;
    const answer = (option, mood, does) => ({
      t: option.t,
      f: () => {
        does();
        return { mood, text: say(option.text) };
      },
    });
    return withQuestions({
      who,
      mood: "afraid",
      text: say(cameBack.open),
      asks: calm(cameBack.asks, say),
      opts: [
        answer(cameBack.take, "pleased", () => {
          menCameHome(Math.max(25, more), left.city);
          doDeed("You took back soldiers who had left you", { mercy: 2, soldiers: 1 });
        }),
        answer(cameBack.work, "calm", () => {
          left.gone -= more;
          doDeed("You let soldiers who had left you live as farmers", { mercy: 1, justice: 1 });
        }),
        {
          ...answer(cameBack.beat, "hurt", () => {
            left.gone -= more;
            left.angry = 1;
            doDeed("You beat soldiers who had come home to you", { mercy: -3, justice: -1 });
          }),
          f: () => {
            left.gone -= more;
            left.angry = 1;
            doDeed("You beat soldiers who had come home to you", { mercy: -3, justice: -1 });
            return { who: "general", mood: "hurt", text: say(cameBack.beat.text) };
          },
        },
      ],
    });
  },

  "letter-from-the-one-who-left"() {
    const left = gone();
    if (!left) {
      return null;
    }
    const { letter } = LATER;
    const say = (text, more) => fill(text, factsOfExile(left, more));
    return withQuestions({
      who: "vizier",
      letter: 1,
      mood: "calm",
      text: say(letter.open),
      asks: calm(letter.asks, say),
      opts: [
        {
          t: letter.home.t,
          unlike: "harsh",
          f: () => {
            comeBackSurely("they-came-home-from-abroad", [1, 2], { how: "homeCame" });
            doDeed(say("You gave {leader} your word, and asked {him} to come home"), { mercy: 3, truth: 1 });
            return { mood: "calm", text: say(letter.home.text) };
          },
        },
        {
          t: say(letter.men.t),
          sub: letter.men.sub,
          ok: () => state.grain >= BREAD,
          f: () => {
            state.grain -= BREAD;
            comeBackSurely("they-came-home-from-abroad", [1, 3], { how: "menCame" });
            return { mood: "calm", text: say(letter.men.text) };
          },
        },
        { t: letter.no.t, f: () => ({ mood: "calm", text: say(letter.no.text) }) },
      ],
    });
  },

  "they-came-home-from-abroad"({ how }) {
    const left = gone();
    if (!left) {
      return null;
    }
    const all = how === "homeCame";
    const back = Math.max(25, Math.round(left.gone * (all ? 0.9 : left.angry ? 0.3 : 0.5)));
    const facts = factsOfExile(left, { back });
    menCameHome(back, left.city);
    if (all) {
      delete armyStore().left;
    }
    return {
      who: "vizier",
      mood: "pleased",
      text: fill(LATER.letter[how], facts),
      opts: [{ t: LATER.letter.fine, f: () => null }],
    };
  },

  "the-one-who-left-returns"() {
    const left = gone();
    if (!left) {
      return null;
    }
    if (!isStanding(left.city) || state.away) {
      comeBackSurely("the-one-who-left-returns", 4);
      return null;
    }
    const { returns } = LATER;
    const say = (text) => fill(text, factsOfExile(left));
    return withQuestions({
      who: "eyes",
      mood: "afraid",
      text: say(returns.open),
      asks: calm(returns.asks, say),
      opts: [
        { ...returns.fight, t: say(returns.fight.t), f: () => meetThem(left, say) },
        ...(left.who === "noble"
          ? [
              {
                t: say(returns.talk.t),
                unlike: "very harsh",
                f: () => {
                  leadsAgain(left);
                  shiftLoyalty("gov", -4);
                  doDeed(say("You gave {city} back to {leader}"), { mercy: 2, old: -1 });
                  return { who: "vizier", mood: "calm", text: say(returns.talk.text) };
                },
              },
            ]
          : []),
      ],
    });
  },

  "child-of-the-traitor"({ leader, f }) {
    const { child } = LATER;
    const who = newGuest(fill(child.role, { leader }), { young: 1 });
    const answer = ({ t, sub, text }, mood, does, ok) => ({
      t,
      ...(sub ? { sub } : {}),
      ...(ok ? { ok } : {}),
      f: () => {
        does();
        return { mood, text };
      },
    });
    return withQuestions({
      who,
      mood: "hurt",
      text: f ? child.openF : child.open,
      asks: child.asks.map((ask) => ({ mood: "hurt", ...ask })),
      opts: [
        answer(child.find, "hurt", () =>
          doDeed("You found a dead traitor’s ring for the family", { mercy: 2, kin: 2 }),
        ),
        answer(
          child.gold,
          "calm",
          () => (state.gold -= 1),
          () => state.gold >= 1,
        ),
        answer(child.no, "hurt", () =>
          doDeed("You sent a traitor’s child away with nothing", { mercy: -2, kin: -1 }),
        ),
      ],
    });
  },
});

// They lead the city again, with the men who came back with them.
function leadsAgain(left) {
  const { person } = left;
  const city = state.cities[left.city];
  const { r } = city.noble;
  city.noble = { ...city.noble, ...person, look: person.look ?? city.noble.look, f: left.f || undefined, r };
  city.bond = 44;
  menCameHome(left.gone, left.city);
  companiesAt(left.city).forEach((company) => {
    company.led = leaderOf(left.city).n;
    company.his = company.back ? 70 : 30;
  });
  delete armyStore().left;
}

function meetThem(left, say) {
  const { returns } = LATER;
  const ours = [...new Set([...companiesAt(left.city), ...companiesAt(THEBES)])];
  callBattle({
    me: armyStrength(undefined, ours),
    foe: Math.max(1, Math.min(5, Math.round(1 + ((left.gone + NEW_FRIENDS) / 100) * 0.75 * left.skill))),
    companies: ours,
    place: nameOfCity(left.city),
    text: say(returns.battle),
    done: (won) => {
      peopleDie(won ? 20 : 50, state.at.barracks ? "barracks" : null);
      const place = state.cities[left.city];
      if (won) {
        shiftLoyalty("army", 6);
        note(say("{Leader} came back to {city} with an army, and lost."), "good");
        menCameHome(Math.round(left.gone * 0.3), left.city);
        delete armyStore().left;
        queueScene({
          who: "general",
          mood: "hurt",
          text: say(returns.won),
          opts: [{ t: returns.wonAnswer, f: () => null }],
        });
        return;
      }
      state.grain = Math.max(0, state.grain - 8);
      state.gold = Math.max(0, state.gold - 3);
      shiftLoyalty("army", -8);
      place.folk = Math.min(100, place.folk + 8);
      place.you = Math.max(0, place.you - 12);
      note(say("{Leader} came back to {city} with an army, and won."), "bad");
      const again = left.who === "noble";
      if (again) {
        leadsAgain(left);
      } else {
        delete armyStore().left;
      }
      queueScene({
        who: "vizier",
        mood: "hurt",
        text: say(again ? returns.lost : returns.lostGeneral),
        opts: [{ t: returns.lostAnswer, f: () => null }],
      });
    },
  });
  return null;
}

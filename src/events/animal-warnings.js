// Wild animals that are only gathering so far. Whoever likes the pharaoh comes and says so in time: the headman of the river
// for the crocodiles and the hippos, and the leader of the nearest city for hyenas and lions. Whoever doesn't like the pharaoh
// says nothing, and then it can only be seen on the map, where a tap on the animals asks the commander about them.
import {
  allAreOut,
  canKeepAway,
  canPayHunters,
  canSendSoldiers,
  driveOff,
  fillAttack,
  gatherings,
  HUNTERS,
  huntersGo,
  keepAway,
  onWarned,
  payHunters,
  STAYING_HOME,
} from "../rules/animal-attacks.js";
import { tellOfHunt } from "../rules/animal-hunts.js";
import { note } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { attitude, likes } from "../rules/feluccas.js";
import { state } from "../rules/state.js";
import { ANSWERS, ASK, EARLY, NOTICED, TOLD, WARNINGS } from "../text/animal-attacks.js";
import { heComes, way } from "./headman.js";

const SPEAKS = 42; // how much a city's leader has to think of the pharaoh to come all this way

const fromTheRiver = ({ kind }) => kind === "crocodile" || kind === "hippo";
const wouldSay = (gathering) =>
  fromTheRiver(gathering) ? attitude() !== "silent" : state.cities[gathering.city].bond >= SPEAKS;
const comes = (gathering) => (fromTheRiver(gathering) ? heComes() : "noble" + gathering.city);
const inHisWords = (said) => (typeof said === "string" ? said : said[way()]);

// Call once a month. Returns whether somebody has come.
export function animalsAreSeen(queue) {
  for (const gathering of gatherings()) {
    if (gathering.told || gathering.silent || gathering.kept) {
      continue;
    }
    if (!wouldSay(gathering)) {
      gathering.silent = 1;
      continue;
    }
    gathering.told = 1;
    queue(theyWarn(gathering));
    return true;
  }
  return false;
}

export function theyWarn(gathering) {
  const text = fillAttack(inHisWords(WARNINGS[gathering.kind]), gathering);
  return whatToDo(gathering, comes(gathering), text, (who) => {
    doDeed(fillAttack(EARLY.leave.deed, gathering), { mercy: -1 });
    return { who, mood: "hurt", text: fromTheRiver(gathering) ? EARLY.leave.river : EARLY.leave.land };
  });
}

// The pharaoh has seen them on the map.
export function askAbout(gathering) {
  const what = fillAttack(NOTICED[gathering.kind], gathering);
  const text = (canSendSoldiers() ? NOTICED.text : NOTICED.empty).replace("{what}", what);
  const who = state.away ? "vizier" : "general";
  return whatToDo(gathering, who, text, () => ({ who, mood: "calm", text: NOTICED.leave }));
}

function whatToDo(gathering, who, text, leave) {
  // Something may have happened while the scene was waiting to be heard.
  const still = () => gatherings().some(({ id }) => id === gathering.id);
  const said = (words) => fillAttack(words, gathering);
  const theirs = () => fromTheRiver(gathering) && gathering.told && likes(5);
  const { pay, keep } = ANSWERS;
  const answers = [
    {
      t: EARLY.soldiers.t,
      sub: EARLY.soldiers.sub,
      ok: () => canSendSoldiers() && still(),
      f: () => {
        driveOff(gathering);
        theirs();
        doDeed(said(EARLY.soldiers.deed), { mercy: 1, justice: 1 });
        note(said(EARLY.soldiers.note), "good");
        return { who, mood: "pleased", text: EARLY.soldiers.text };
      },
    },
    {
      t: pay.t,
      sub: `Costs ${HUNTERS.gold} gold`,
      ok: () => canPayHunters() && still(),
      f: () => {
        const hunted = payHunters(gathering);
        theirs();
        doDeed(said(EARLY.payDeed), { mercy: 1 });
        // If it goes wrong, there is still time to try something else.
        const again = (done) =>
          answers.map((answer) => ({
            ...answer,
            f: () => {
              done();
              return answer.f();
            },
          }));
        state.q.unshift(tellOfHunt(who, hunted, said, again));
        return { who, mood: "calm", text: said(huntersGo(gathering)) };
      },
    },
    {
      t: keep.t,
      sub: `Costs ${STAYING_HOME} grain`,
      ok: () => canKeepAway() && !gathering.kept && still(),
      f: () => {
        keepAway(gathering);
        doDeed(said(keep.deed), { mercy: 1 });
        note(said(keep.note));
        return { who, mood: "calm", text: keep.text };
      },
    },
    { t: EARLY.leave.t, f: () => leave(who) },
  ];
  const back = (words) => ({ who, mood: "calm", text: words, opts: answers });
  const questions = [
    { t: ASK.long.t, f: () => back(ASK.long.text) },
    {
      t: ASK.nobody.t,
      ok: () => !canSendSoldiers(),
      f: () => back(allAreOut() ? ASK.nobody.out : ASK.nobody.none),
    },
  ];
  return { who, mood: "afraid", text, opts: [...questions, ...answers] };
}

// It has happened after all, and whoever had warned the pharaoh comes back.
onWarned((attack) => {
  if (fromTheRiver(attack)) {
    likes(-8);
  }
  return { who: comes(attack), text: inHisWords(TOLD[attack.kind]) };
});

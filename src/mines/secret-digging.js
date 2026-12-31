// The master of the miners has called a good mine finished, and goes on digging it for himself. There's something to see on the
// map (src/movement/secret-miners.js), the spymaster may hear of it, a woman who sells lamp oil may wonder, and the pharaoh can send
// somebody to look. Then it's for the pharaoh to say what becomes of him.
import { fill, masterOf, says } from "../guilds/scenes.js";
import { crewOfGuild } from "../guilds/guilds.js";
import { newMaster } from "../guilds/teaching.js";
import { spymasterIs } from "../army/spy.js";
import { note, queueScene, recordDeed } from "../rules/chronicle.js";
import { crewsFeel } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { bringGold } from "../rules/metals.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { foremanWonders, hasOutlivedIt, nobodyToAsk } from "./miners-word.js";
import { minesNow } from "./mines.js";
import {
  CAUGHT,
  COUNTED,
  HALF_SEEN,
  LOOK_THERE,
  MINER_NOTES,
  OIL,
  PATROL,
  REOPENED,
  REPORT,
  SPY_HEARD,
} from "./miners-text.js";
import {
  calledFinished,
  digSecretly,
  guildThatSaid,
  mayBeLookedAt,
  natureOfMaster,
  openMine,
  seamAt,
  secretAt,
  secretlyDug,
} from "./shut-mines.js";
import { goldForeman } from "./scenes.js";
import { WHERE } from "./text.js";

const SPY_HEARS = 0.2; // each season, once there's something to hear
const SPY_AFTER = 2; // seasons
const SEEN_COMING = 0.35;
const FLEES = 0.3;
const GIVEN_BACK = { any: 0.75, counted: 1, fled: 0.4 }; // of what was taken
const HALF = 0.75; // gold a season

const factsOf = (id) => ({ where: WHERE[id] });
const goldBack = (id, share) => Math.max(1, Math.round(secretAt(id).taken * share));

export function secretDiggingPassesSeason() {
  digSecretly().forEach((id) => comeBackLater("oil-is-bought", [12, 20], { id }));
  for (const id of secretlyDug()) {
    const secret = secretAt(id);
    if (secret.half) {
      bringGold(HALF);
    } else if (!secret.heard && state.turn - secret.since >= SPY_AFTER && random() < SPY_HEARS) {
      spymasterHears(id);
    }
  }
  for (const id in minesNow().seams) {
    if (hasOutlivedIt(id)) {
      queueScene(foremanWonders(id, goldForeman()));
    }
  }
}

// Somebody who has been bought says nothing, and somebody who has made a mistake doesn't know that there's anything to say.
function spymasterHears(id) {
  const how = spymasterIs(true);
  if (how === "mis") {
    return;
  }
  secretAt(id).heard = 1;
  if (how === "true") {
    queueScene(somebodySawThem(id, "eyes", fill(SPY_HEARD.found, factsOf(id))));
  } else if (how === "afraid") {
    queueScene(says("eyes", "afraid", fill(SPY_HEARD.hint, factsOf(id)), whoGoes(id, "eyes")));
  }
}

// ---- Sending somebody to look ----

function whoGoes(id, who) {
  const goes = (name, months, cost) => ({
    ok: () => Object.entries(cost).every(([thing, amount]) => state[thing] >= amount),
    f: () => {
      Object.entries(cost).forEach(([thing, amount]) => (state[thing] -= amount));
      seamAt(id).said.sent = state.turn + 1;
      comeBackSurely("somebody-looked", months, { id, name });
      return says(who, "calm", LOOK_THERE.sent);
    },
  });
  return [
    { t: LOOK_THERE.medjay, sub: LOOK_THERE.medjaySub, ...goes("medjay", [1, 2], { grain: 1 }) },
    { t: LOOK_THERE.spy, sub: LOOK_THERE.spySub, ...goes("spy", [2, 4], { gold: 1 }) },
    { t: LOOK_THERE.no, f: () => says(who, "calm", LOOK_THERE.noAnswer) },
  ];
}
// Asked for by the pharaoh, from the map.
export function lookAtOldMine() {
  const id = mayBeLookedAt();
  return says("vizier", "calm", fill(LOOK_THERE.open, factsOf(id)), whoGoes(id, "vizier"));
}

function whatTheyFind(id, name) {
  const secret = secretAt(id);
  if (name === "spy" && secret && spymasterIs(true) !== "true") {
    return "empty";
  }
  if (secret?.over) {
    return "emptied";
  }
  return !secret ? "empty" : name === "medjay" && random() < SEEN_COMING ? "warned" : "caught";
}

function somebodyLooked({ id, name }) {
  const said = seamAt(id)?.said;
  if (!said || said.known || !calledFinished().includes(id)) {
    return null; // people are digging there again, so there's nothing to find out
  }
  delete said.sent;
  const who = name === "medjay" ? newGuest(PATROL, { f: 0 }) : "eyes";
  const found = whatTheyFind(id, name);
  const text = REPORT[name][found];
  if (found === "empty") {
    return says(who, "calm", text, [{ t: REPORT.thanks, f: () => null }]);
  }
  if (found !== "warned") {
    return somebodySawThem(id, who, text);
  }
  const [, spy] = whoGoes(id, who);
  return says(who, "calm", text, [
    { ...spy, t: REPORT.again },
    { t: REPORT.bring, f: () => heIsCaught(id) },
    { t: REPORT.leave, f: () => says(who, "calm", REPORT.leaveAnswer) },
  ]);
}

function somebodySawThem(id, who, text) {
  const secret = secretAt(id);
  return says(who, "calm", text, [
    { t: REPORT.bring, f: () => heIsCaught(id) },
    ...(secret.over
      ? []
      : [
          {
            t: REPORT.wait,
            sub: REPORT.waitSub,
            f: () => {
              secret.heard = 1;
              comeBackSurely("gold-is-counted", [5, 8], { id });
              return says(who, "calm", REPORT.waitAnswer);
            },
          },
        ]),
    { t: REPORT.leave, f: () => says(who, "calm", REPORT.leaveAnswer) },
  ]);
}

const stillHidden = (id) => !!secretAt(id) && !seamAt(id).said.known && !!guildThatSaid(id);

function goldIsCounted({ id }) {
  if (!stillHidden(id)) {
    return null;
  }
  const who = newGuest(COUNTED.who, { f: 0 });
  if (random() >= FLEES) {
    return says(who, "calm", COUNTED.ready, [
      { t: REPORT.bring, f: () => heIsCaught(id, GIVEN_BACK.counted) },
    ]);
  }
  return says(who, "calm", COUNTED.fled, [
    {
      t: COUNTED.fledAnswer,
      f: () => {
        bringGold(goldBack(id, GIVEN_BACK.fled));
        note(MINER_NOTES.fled, "bad");
        newMaster(guildThatSaid(id));
        itIsOver(id);
        return null;
      },
    },
  ]);
}

// ---- What becomes of him ----

// The mine is the pharaoh's again, with whatever is left in it.
function itIsOver(id) {
  seamAt(id).said.known = 1;
  openMine(id);
}

export function heIsCaught(id, share = GIVEN_BACK.any) {
  const guild = guildThatSaid(id);
  if (!guild) {
    return nobodyToAsk(id);
  }
  const who = masterOf(guild);
  const nature = natureOfMaster(guild);
  const facts = { gold: goldBack(id, share) };
  const feel = (change) => crewOfGuild(guild) && crewsFeel(crewOfGuild(guild), change);
  const givesBack = () => {
    bringGold(facts.gold);
    note(MINER_NOTES.caught, "bad");
    itIsOver(id);
  };
  const { over, half } = secretAt(id);
  return withQuestions(
    says(
      who,
      nature.tr[0] > 1 ? "afraid" : "calm",
      lineFor(nature, CAUGHT.open),
      [
        {
          t: CAUGHT.forgive,
          sub: fill(CAUGHT.brings, facts),
          f: () => {
            givesBack();
            feel(4);
            doDeed("You forgave a master of the miners who had stolen from you", { mercy: 2, justice: -1 });
            return says(who, "pleased", CAUGHT.forgiveAnswer);
          },
        },
        {
          t: CAUGHT.dismiss,
          sub: fill(CAUGHT.brings, facts),
          f: () => {
            givesBack();
            feel(-3);
            doDeed("You sent away a master of the miners who had stolen from you", { justice: 2 });
            const { n: next } = newMaster(guild);
            return says(who, "hurt", fill(CAUGHT.dismissAnswer, { next }));
          },
        },
        {
          t: CAUGHT.kill,
          sub: fill(CAUGHT.killSub, facts),
          f: () => {
            givesBack();
            feel(-10);
            recordDeed("kill");
            doDeed("You had a master of the miners put to death for stealing gold", {
              mercy: -3,
              justice: 1,
              wealth: 1,
            });
            newMaster(guild);
            return says(who, "hurt", CAUGHT.killAnswer);
          },
        },
        ...(over || half
          ? []
          : [
              {
                t: CAUGHT.half,
                sub: CAUGHT.halfSub,
                f: () => {
                  secretAt(id).half = 1;
                  doDeed("You shared stolen gold with the man who had stolen it", { wealth: 2, truth: -2 });
                  comeBackSurely("half-is-seen", [10, 20], { id });
                  return says(who, "afraid", CAUGHT.halfAnswer);
                },
              },
            ]),
      ],
      [
        { t: CAUGHT.why.t, mood: "calm", text: CAUGHT.why[guild.how === "thriving" ? "fed" : "hungry"] },
        { mood: "hurt", ...CAUGHT.who },
        { mood: "calm", ...CAUGHT.where },
      ],
    ),
  );
}

// The pharaoh sends people back to a mine that he had closed.
export function peopleGoBack(id) {
  openMine(id);
  note(fill(MINER_NOTES.opened, factsOf(id)), "good");
  const secret = secretAt(id);
  if (!secret || secret.over || seamAt(id).said.known || !guildThatSaid(id)) {
    return null;
  }
  return says(goldForeman(), "afraid", REOPENED.open, [{ t: REPORT.bring, f: () => heIsCaught(id) }]);
}

onLater({
  "somebody-looked": somebodyLooked,
  "gold-is-counted": goldIsCounted,
  "oil-is-bought": ({ id }) => {
    if (!stillHidden(id) || secretAt(id).heard || secretAt(id).over || secretAt(id).half) {
      return null;
    }
    const who = newGuest(OIL.who, { f: 1 });
    const [medjay, spy] = whoGoes(id, who);
    return says(who, "calm", OIL.open, [
      medjay,
      spy,
      { t: OIL.leave, f: () => says(who, "calm", OIL.leaveAnswer) },
    ]);
  },
  "half-is-seen": ({ id }) => {
    if (!stillHidden(id) || secretAt(id).over) {
      return null;
    }
    const who = newGuest(HALF_SEEN.who, { f: 0 });
    const guild = guildThatSaid(id);
    return says(who, "hurt", HALF_SEEN.open, [
      {
        t: HALF_SEEN.truth,
        f: () => {
          itIsOver(id);
          doDeed("You owned up to digging in a mine that you had said was finished", {
            truth: 2,
            justice: 1,
          });
          return says(who, "calm", HALF_SEEN.truthAnswer);
        },
      },
      {
        t: HALF_SEEN.pay,
        sub: HALF_SEEN.paySub,
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          doDeed("You paid a miner to forget what he had seen", { truth: -2, wealth: 1 });
          return says(who, "calm", HALF_SEEN.payAnswer);
        },
      },
      {
        t: HALF_SEEN.lie,
        f: () => {
          doDeed("You told a miner that he hadn’t seen what he saw", { truth: -3, justice: -2 });
          crewOfGuild(guild) && crewsFeel(crewOfGuild(guild), -10);
          return says(who, "hurt", HALF_SEEN.lieAnswer);
        },
      },
    ]);
  },
});

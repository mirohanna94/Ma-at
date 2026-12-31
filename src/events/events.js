// Events that can come up in any season, and the draw that picks one. Never change an event's id:
// saved games remember them.
import { MORE_EVENTS } from "./court-events.js";
import { TRIALS } from "./from-writings.js";
import { clamp } from "../lib/maths.js";
import { MONUMENTS } from "../map/sites.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { writeInBook } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { forebearDefaced } from "../rules/legacy.js";
import { oathProgress } from "../rules/king.js";
import { randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { fitWorkers } from "../rules/work.js";

const EVENTS = [
  {
    id: "hunt",
    w: 3,
    max: 2,
    ok: () =>
      state.kids.some((child) => child.age >= 8 && child.at === "home" && !child.scar && !child.hunted),
    run() {
      const childIndex = state.kids.findIndex(
        (child) => child.age >= 8 && child.at === "home" && !child.scar && !child.hunted,
      );
      const child = state.kids[childIndex];
      child.hunted = 1;
      return {
        who: childWho(childIndex),
        mood: "pleased",
        text:
          "The men are going out to the marsh after hippo. " +
          (child.tr[0] < 2
            ? "I have my own spear now. Can I come? Please?"
            : "They said I should come this time. Do I have to?"),
        opts: [
          {
            t: "Come in my boat.",
            f: () => {
              if (random() < 0.42) {
                child.scar = 1;
                writeInBook(
                  child,
                  "Was taken by a hippo, and given back.",
                  "Was in a hippo’s mouth and lived to be embarrassed about it. I’d have died of the first part.",
                  "Was in a hippo’s mouth. The hippo changed its mind.",
                );
                child.tr[0] = clamp(child.tr[0] + 2, 0, 3);
                child.nick = "the one the hippo spat out";
                child.love += 4;
                if (random() < 0.25) {
                  state.king.left -= 3;
                  state.king.hurt = 1;
                }
                note(
                  child.n + " was pulled out of the marsh, alive. The river laughed about it for a month.",
                  "bad",
                );
                return {
                  mood: "afraid",
                  text: "It came up under us. I was in its mouth. I was in its mouth, father, and then I wasn’t.",
                };
              }
              child.tr[0] = clamp(child.tr[0] - 1, 0, 3);
              child.love += 8;
              child.fav += 8;
              child.nick = child.nick || "who stood up in the boat";
              return {
                mood: "pleased",
                text: "Did you see me? I stood up! Everybody else sat down and I stood up!",
              };
            },
          },
          {
            t: "Go with Yuput and the men.",
            f: () => {
              shiftLoyalty("army", 4);
              child.fav += 5;
              if (random() < 0.3) {
                child.scar = 1;
                child.tr[0] = clamp(child.tr[0] + 1, 0, 3);
                child.nick = "the one the hippo spat out";
                return {
                  mood: "hurt",
                  text: "You weren’t there. I looked for you and you weren’t there.",
                };
              }
              return {
                mood: "calm",
                text: "Yuput let me steer. He’s funny when you’re not around.",
              };
            },
          },
          {
            t: "Stay home and learn your letters.",
            f: () => {
              child.love -= 4;
              child.tr[4] = clamp(child.tr[4] - 1, 0, 3);
              return {
                mood: child.tr[0] < 2 ? "angry" : "pleased",
                text: child.tr[0] < 2 ? "I already know my letters!" : "I did all of them. I did them twice.",
              };
            },
          },
        ],
      };
    },
  },
  {
    id: "tombs",
    w: 2,
    max: 1,
    ok: () => state.year > 1,
    run() {
      return {
        who: "vizier",
        wall: "heart-old",
        mood: "afraid",
        text: "They have been inside the royal tombs at Thebes, Pharaoh. They burned a coffin to get at the gold leaf. We have the stonecutters who did it. We also have the name of the man who bought it, and he is a priest of Amun.",
        opts: [
          {
            t: "Try them all, the priest first.",
            unlike: "devout",
            sub: "Brings back 2 gold",
            f: () => {
              doDeed(
                "You put a priest on trial for robbing tombs",
                { justice: 3, truth: 1, gods: -2 },
                { to: { priests: -6 } },
              );
              recordDeed("just", 1);
              state.gold += 2;
              return {
                mood: "calm",
                text: "It will be written down exactly as it happened. I’ll see to it myself.",
              };
            },
          },
          {
            t: "Punish the stonecutters. Leave the temple out of it.",
            unlike: "very devout, very generous, open",
            f: () => {
              doDeed(
                "You punished the stonecutters and let the priest go",
                { justice: -2, truth: -2, gods: 1 },
                { to: { priests: 4 } },
              );
              recordDeed("robbers");
              return {
                mood: "hurt",
                text: "Yes, Pharaoh. Shall I burn the other page?",
              };
            },
          },
          {
            t: "Keep the gold. Say nothing.",
            unlike: "very devout, very generous, open",
            sub: "Brings 4 gold",
            f: () => {
              state.gold += 4;
              recordDeed("robbers");
              recordDeed("greed");
              doDeed("You kept the gold from the robbed tombs", { justice: -2, truth: -2, gods: -1 });
              return {
                mood: "afraid",
                text: "It is still warm, Pharaoh.",
              };
            },
          },
        ],
      };
    },
  },
  {
    id: "libyans",
    w: 2,
    max: 1,
    ok: () => !state.court.general,
    run() {
      return {
        who: "general",
        mood: "calm",
        text: "Four hundred families of my people are camped at the edge of the Delta with their herds and their grandmothers. They want land. They will work it, and they will fight for whoever gives it to them.",
        opts: [
          {
            t: "Give them land. They’re Egyptians now.",
            unlike: "very harsh, grasping",
            sub: "Brings 100 people",
            f: () => {
              state.people += 1;
              fitWorkers();
              doDeed(
                "You gave the Libyan families land",
                { mercy: 2, bread: 1, soldiers: 1, wealth: -2 },
                { to: { army: 5 } },
              );
              state.fac.army.amb = Math.min(1.6, state.fac.army.amb + 0.12);
              return {
                mood: "pleased",
                text: "They will name their sons after you. Badly spelled, but after you.",
              };
            },
          },
          {
            t: "Give them bread, not land.",
            unlike: "very grasping",
            sub: "Costs 6 grain",
            f: () => {
              state.grain = Math.max(0, state.grain - 6);
              doDeed("You fed the Libyan families", { bread: 1, mercy: 1 });
              recordDeed("fed", 1);
              return {
                mood: "calm",
                text: "That’s fair. They’ll remember which one it was, though.",
              };
            },
          },
          {
            t: "Send them back to the desert.",
            unlike: "very generous, gentle",
            f: () => {
              doDeed(
                "You sent the Libyan families back to the desert",
                { mercy: -3, soldiers: -1, wealth: 1, old: 1 },
                { to: { army: -10 } },
              );
              recordDeed("hunger");
              return {
                mood: "angry",
                text: "My mother walked here from that desert. I’ll tell them you said so.",
              };
            },
          },
        ],
      };
    },
  },
  {
    id: "cedar",
    w: 1.6,
    max: 1,
    ok: () => 1,
    run() {
      return {
        who: "scribe",
        mood: "hurt",
        text: "Your envoy is back from Byblos, Pharaoh, without the cedar. They robbed him on the way there. When he arrived, the prince told him to go home, every single day, for twenty-nine days. He says they asked him who Egypt was.",
        opts: [
          {
            t: "Send gold this time.",
            sub: "Costs 2 gold",
            ok: () => state.gold >= 2,
            f: () => {
              state.gold -= 2;
              state.stone += 4;
              shiftLoyalty("priests", 8);
              return {
                mood: "pleased",
                text: "They found the cedar right away, funnily enough. The god’s boat will be mended.",
              };
            },
          },
          {
            t: "Then we build with what we have.",
            f: () => {
              shiftLoyalty("priests", -5);
              recordDeed("humble", 1);
              return {
                mood: "calm",
                text: "My grandfather’s grandfather saw cedar come up this river a hundred ships at a time.",
              };
            },
          },
          {
            t: "Tell the court it was a great success.",
            unlike: "very open",
            f: () => {
              recordDeed("lie");
              shiftLoyalty("gov", -3);
              return {
                mood: "calm",
                text: "I’ll write it in large letters.",
              };
            },
          },
        ],
      };
    },
  },
  {
    id: "locust",
    w: 1.6,
    max: 1,
    ok: () => state.season !== 0,
    run() {
      const amount = randInt(5, 10);
      return {
        who: "governor",
        mood: "afraid",
        text:
          "Locusts, great lord. The sky went brown at noon and we lost " +
          amount +
          " measures before we got the fires lit. The villages are looking at each other. They want to know if the pharaoh will stand with them or send a scribe.",
        opts: [
          {
            t: "Open the royal stores to them.",
            unlike: "very grasping",
            sub: "Costs " + (amount + 4) + " grain",
            f: () => {
              state.grain = Math.max(0, state.grain - amount - 4);
              shiftLoyalty("gov", 14);
              recordDeed("fed", 1);
              return {
                mood: "pleased",
                text: "An old woman said to me: For thou art the father of the orphan, the husband of the widow. She meant you. She’s never met you.",
              };
            },
          },
          {
            t: "Take the loss and carry on.",
            sub: "Costs " + amount + " grain",
            f: () => {
              state.grain = Math.max(0, state.grain - amount);
              shiftLoyalty("gov", -4);
              return {
                mood: "calm",
                text: "We will, great lord. We always do.",
              };
            },
          },
          {
            t: "You were careless. Make it up from your share.",
            unlike: "very generous",
            sub: "Costs 3 grain",
            f: () => {
              state.grain = Math.max(0, state.grain - 3);
              shiftLoyalty("gov", -16);
              recordDeed("greed");
              return {
                mood: "angry",
                text: "I will tell them it was carelessness that ate the barley.",
              };
            },
          },
        ],
      };
    },
  },
  {
    id: "daughter",
    w: 1.6,
    max: 1,
    ok: () => childrenAtHome().length > 0 && state.year > 1,
    run() {
      const child = childrenAtHome().sort((child2, otherChild) => otherChild.fav - child2.fav)[0];
      return {
        who: "priest",
        mood: "calm",
        text:
          "The god has noticed " +
          child.n +
          ", Pharaoh. Give " +
          (child.f ? "her" : "him") +
          " to the temple for a year. " +
          (child.f ? "She" : "He") +
          " will learn the hymns, and Thebes will feel that the palace has not forgotten it.",
        opts: [
          {
            t: child.n + " may go, for a year.",
            f: () => {
              child.tr[2] = clamp(child.tr[2] - 1, 0, 3);
              child.love -= 5;
              child.fav += 6;
              shiftLoyalty("priests", 14);
              return {
                mood: "pleased",
                text:
                  "We’ll take good care of " +
                  (child.f ? "her" : "him") +
                  ". " +
                  (child.f ? "She" : "He") +
                  " will come back knowing who " +
                  (child.f ? "her" : "his") +
                  " friends are.",
              };
            },
          },
          {
            t: "My children stay where I can see them.",
            f: () => {
              child.love += 5;
              shiftLoyalty("priests", -8);
              return {
                mood: "hurt",
                text: "The god is patient. The god has been patient for some time.",
              };
            },
          },
        ],
      };
    },
  },
  {
    id: "tooth",
    w: 1.4,
    max: 1,
    ok: () => state.king.left < 14,
    run() {
      return {
        who: "queen",
        mood: "afraid",
        text: "You have not slept in four nights, and don’t tell me it’s the tooth. The doctor says you should put down the work for a season. He’s too frightened to say it to you, so I’m saying it.",
        opts: [
          {
            t: "Then I’ll rest.",
            sub: "One month at court this season, and no sailing",
            f: () => {
              state.aud = 1;
              state.barge = 0;
              state.king.left += 4;
              shiftLoyalty("family", 9);
              return {
                mood: "pleased",
                text: "Good. Lie down. The Two Lands were here before you, and they’ll be here after your nap.",
              };
            },
          },
          {
            t: "I’ll rest when I’m in the west.",
            f: () => {
              state.king.left -= 2;
              shiftLoyalty("family", -4);
              return {
                mood: "hurt",
                text: "That isn’t as funny as you think it is.",
              };
            },
          },
        ],
      };
    },
  },
  {
    id: "erase",
    w: 4,
    max: 1,
    ok: () =>
      state.reign > 1 &&
      state.king.from !== "heir" &&
      (state.built.some(
        (building) => building.r === state.reign - 1 && !building.cut && MONUMENTS.includes(building.type),
      ) ||
        state.cities.some((city) => city.statue && city.statue.r === state.reign - 1 && !city.statue.cut)),
    run() {
      return {
        who: "scribe",
        mood: "afraid",
        text:
          "The masons are asking, Pharaoh. The name of " +
          state.ends[state.reign - 2].king +
          " is on everything. They have their chisels with them. They would like to know whose name should be there.",
        opts: [
          {
            t: "Mine.",
            f: () => {
              const before = state.ends[state.reign - 2].king;
              state.built.forEach((building) => {
                if (building.r === state.reign - 1) {
                  building.cut = 1;
                  building.king = state.king.n;
                }
              });
              state.cities.forEach((city) => {
                if (city.statue && city.statue.r === state.reign - 1) {
                  city.statue.cut = 1;
                }
              });
              recordDeed("name");
              forebearDefaced(before, "legacy", {
                did: "You cut " + before + "’s name out of the stone",
              });
              if (state.king.oath === "builder") {
                oathProgress("build");
              }
              return {
                mood: "hurt",
                text: "They’ll be done by the new moon. They are very neat. I will miss a few for them, up high.",
              };
            },
          },
          {
            t: "Leave him his name.",
            f: () => {
              recordDeed("left", 1);
              doDeed("You left the old pharaoh his name", { kin: 2, old: 1 });
              return {
                mood: "pleased",
                text: "I’ll tell them to go and have their lunch.",
              };
            },
          },
        ],
      };
    },
  },
  ...MORE_EVENTS,
  ...TRIALS,
  {
    id: "quiet",
    w: 1.6,
    max: 9,
    ok: () => 1,
    run: () => null,
  },
];

export function childWho(index) {
  return "kid" + index;
}

export function childrenAtHome() {
  return state.kids.filter((child) => child.at === "home");
}

export function drawEvent() {
  if (state.q.length > 2) {
    return;
  }
  const events = EVENTS.filter((event) => (state.evN[event.id + state.reign] || 0) < event.max && event.ok());
  const total = events.reduce((soFar, event) => soFar + event.w, 0);
  let left = random() * total;
  for (const event of events) {
    left -= event.w;
    if (left <= 0) {
      state.evN[event.id + state.reign] = (state.evN[event.id + state.reign] || 0) + 1;
      const scene = event.run();
      if (scene) {
        scene.opts = scene.opts.filter((option) => !option.ok || option.ok());
        queueScene(scene);
      }
      return;
    }
  }
}

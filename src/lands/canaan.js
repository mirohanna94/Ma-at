// Canaan, the coast to the north-east: walled towns that each have a king, and Byblos, which sells the cedar. Its prince
// trades hard, its Lady is a goddess whom Egypt calls Hathor, and a governor at Gaza can hold it for the pharaoh.
import { stoneOnVisit } from "../events/enemy-stone.js";
import { ENEMIES } from "../invasion/enemies.js";
import { CANAAN_TOWNS } from "../map/foreign-lands.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { clearHeir } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { spendWholeSeason } from "../rules/time.js";
import { makeNeighbour } from "./neighbour.js";
import { candidates, close, greediest, introduce, kindest, say, thingsToDo } from "./telling.js";

const [BRAVE, GENTLE, DEVOUT, , OPEN] = [0, 1, 2, 3, 4];
const TRADE = { give: ["gold", 2], get: ["cedar", 3] };
const TRIBUTE = ["cedar", 4];
const UPKEEP = 3;
const BYBLOS = { x: CANAAN_TOWNS.byblos.x, z: CANAAN_TOWNS.byblos.z, d: 24 };
const GAZA = { x: CANAAN_TOWNS.gaza.x, z: CANAAN_TOWNS.gaza.z + 3, d: 24 };
const CANAANITE = ENEMIES.coast.look;

const rules = makeNeighbour({
  id: "canaan",
  foe: "coast",
  place: "Byblos",
  firstRuler: "Zakar-Baal",
  trade: TRADE,
  tribute: TRIBUTE,
  upkeep: UPKEEP,
  godsUnrest: { ours: 1.2, torn: 2.2 },
});
export const canaan = rules.store;
export const canaanKeepsPeace = rules.keepsPeace;
export const canConquerCanaan = rules.canConquer;
const { shiftTie } = rules;

export function canaanPerson(who) {
  const land = canaan();
  const gov = land.under?.gov;
  return {
    landcprince: {
      n: land.king.n,
      r: "Prince of Byblos",
      look: { ...CANAANITE, old: land.king.age > 50 ? 1 : 0 },
    },
    landcenvoy: { n: "Abibaal", r: "Harbour master of Byblos", look: { ...CANAANITE, robe: "#3f6a78" } },
    landcpriestess: {
      n: "Batnoam",
      r: "She serves the Lady of Byblos",
      look: { ...CANAANITE, hat: "girl", robe: "#f3ead3" },
    },
    landcwright: {
      n: "Hanno",
      r: "A shipwright at the harbour",
      look: { ...CANAANITE, hat: "short", robe: "#8c5a2a" },
    },
    landcgov: gov && {
      n: gov.n,
      r: gov.own ? "Prince of Byblos, under you" : "Governor at Gaza",
      look: gov.look,
    },
  }[who];
}

export function canaanStanding() {
  const land = canaan();
  if (land.under) {
    const { gov } = land.under;
    return gov.own
      ? `${gov.n} is prince of Byblos, and he has bowed to you.`
      : `${gov.n} of ${gov.from} governs it for you from Gaza.`;
  }
  const shown = land.king.tr[OPEN] >= 2 ? Math.min(60, Math.max(40, land.tie)) : land.tie;
  const manner =
    shown >= 68
      ? "loads your boats before anybody else’s"
      : shown >= 45
        ? "sells to you at the price that everybody pays"
        : shown >= 28
          ? "keeps your captains waiting in the harbour"
          : "has told your captains to leave his harbour";
  return `${land.king.n} is prince of Byblos, and he ${manner}.`;
}
export const canaanOtherWords = () => [
  ...(canaan().deal && !canaan().under
    ? ["Your gold goes to Byblos every year, and cedar comes back for your boats."]
    : []),
  ...(canaan().wed ? [canaan().wed.words] : []),
];

// ---- The harbour master comes, and trading

function envoyArrives() {
  const prince = canaan().king;
  return withQuestions({
    who: "landcenvoy",
    mood: "calm",
    look: BYBLOS,
    text: `${prince.n}, prince of Byblos, greets the pharaoh, and he has sent his harbour master, because this is about ships. Your fathers’ boats were built of our cedar for two thousand years, and their own doors and coffins too. In those days a pharaoh sent six ships of gifts and we sent the timber. My lord has the accounts, and he has asked me to say that he would like to open them again.`,
    asks: [
      {
        t: "What does he want for it?",
        text: `${TRADE.give[1]} gold every year, my lord, for ${TRADE.get[1]} cedar, cut and dragged to the sea and loaded. He’d also take linen, or papyrus, or ox-hides, or rope, because we use all of them. He won’t take a blessing, or the name of Amun, or a promise. The last Egyptian who came to us had brought only those.`,
      },
      {
        t: "My fathers were sent it as tribute.",
        mood: "pleased",
        text: "My lord thought that you might say that, and he had the old rolls brought out to be certain. They paid, my lord, every one of them, and they paid well. They only called it tribute in the writing on their own walls at home. We’ve never minded what it’s called there.",
      },
    ],
    opts: [
      {
        t: "Open the accounts again.",
        sub: `Every harvest: gives ${TRADE.give[1]} gold, brings ${TRADE.get[1]} cedar`,
        f: () => {
          canaan().deal = state.turn;
          shiftTie(8);
          note("You agreed to buy the cedar of Byblos with gold every year.", "good");
          return say(
            "landcenvoy",
            "pleased",
            "Then three hundred men and three hundred oxen will go up the mountain this winter, my lord, and the logs will lie on our beach by spring. My lord will be pleased. A prince of Byblos who doesn’t sell to Egypt feels like a baker with nobody to feed.",
          );
        },
      },
      {
        t: "Not this year.",
        f: () =>
          say(
            "landcenvoy",
            "calm",
            "The trees will wait, my lord, as they’ve waited before. Your boats may not. I’m told that cedar lasts forty years in the water, and that acacia doesn’t.",
          ),
      },
      {
        t: "Byblos was Egypt’s servant. It will send the wood.",
        f: () => {
          shiftTie(-18);
          return say(
            "landcenvoy",
            "hurt",
            "I’ll carry that home, my lord. I ought to tell you what my lord said to the last man who spoke so. He said: I am not your servant, and I am not the servant of him who sent you. Then he let him sit on the beach for a month.",
          );
        },
      },
    ],
  });
}

const childrenToWed = (girl) =>
  state.kids.filter((child) => !!child.f === girl && child.at === "home" && child.age >= 14 && !child.spouse);

export function writeToCanaan() {
  const land = canaan();
  const son = childrenToWed(false)[0];
  const daughter = childrenToWed(true)[0];
  const willing = land.tie >= 44;
  const refusal = () =>
    say(
      "vizier",
      "hurt",
      `I’ll write it, Pharaoh, on good papyrus. But ${land.king.n} sells to whoever pays, and gives his children to whoever he trusts, and at present we’re only the first of those. If you went there yourself, and sat through one of his dinners, it might change.`,
    );
  const wed = (words, change, heir) => {
    land.wed = { turn: state.turn, words, ...(heir ? { heir: 1 } : {}) };
    shiftTie(change);
    comeBackLater("canaan-wedding", [2, 4], {}, { sure: true });
  };
  return withQuestions({
    who: "vizier",
    mood: "calm",
    text: "A letter to Byblos goes by sea, Pharaoh, and comes back within the month if the wind allows. Their prince can read ours, and he keeps every letter that we’ve ever sent him, so I’ll write nothing that we’d mind having read back to us in thirty years. What shall I say?",
    asks: [
      {
        t: "What do we know of him?",
        text: `${land.king.n} is a merchant who happens to have a throne, Pharaoh. He’s polite, and he forgets nothing. He prays to Baal for his ships and to the Lady of Byblos for everything else. The other towns along that coast each have a king of their own, and each of them hates the next one, which has always been useful to us.`,
      },
    ],
    opts: [
      ...(land.deal
        ? [
            {
              t: "Tell him that we need no more cedar.",
              f: () => {
                land.deal = 0;
                shiftTie(-8);
                note("You stopped buying cedar from Byblos.");
                return say(
                  "vizier",
                  "calm",
                  "I’ll write it warmly, Pharaoh. He’ll understand it as a matter of money, which he respects.",
                );
              },
            },
          ]
        : [
            {
              t: "Offer him gold for cedar, every year.",
              sub: `Gives ${TRADE.give[1]} gold, brings ${TRADE.get[1]} cedar`,
              f: () => {
                if (land.tie < 26) {
                  shiftTie(3);
                  return say(
                    "vizier",
                    "hurt",
                    "He’ll answer that he’ll load when the gold is lying on his beach, Pharaoh, and not before. He’s been treated as a servant by us too recently to give credit.",
                  );
                }
                land.deal = state.turn;
                shiftTie(6);
                note("You agreed to buy the cedar of Byblos with gold every year.", "good");
                return say(
                  "vizier",
                  "pleased",
                  "He’ll agree before the ink is dry, Pharaoh. The first logs will be on the beach by spring.",
                );
              },
            },
          ]),
      ...(!land.wed
        ? [
            {
              t: "Ask for his daughter, for my own house.",
              f: () => {
                if (!willing) {
                  return refusal();
                }
                wed("A daughter of the prince of Byblos lives in your house.", 15);
                shiftLoyalty("family", -4);
                note("A daughter of the prince of Byblos is to come and live in your house.", "odd");
                return say(
                  "vizier",
                  "pleased",
                  "Princesses from that coast have come to pharaohs before, Pharaoh, and they’ve always brought their own goddess along in a box. I’d tell the great wife before the ship is sighted, and I’d find the girl a room that faces the water.",
                );
              },
            },
            ...(son
              ? [
                  {
                    t: `Ask for his daughter, for ${son.n}.`,
                    f: () => {
                      if (!willing) {
                        return refusal();
                      }
                      son.spouse = { n: "a daughter of the prince of Byblos" };
                      wed(`${son.n} is married to a daughter of the prince of Byblos.`, 17);
                      note(`${son.n} is to marry a daughter of the prince of Byblos.`, "good");
                      return say(
                        "vizier",
                        "pleased",
                        `I’ll write today, Pharaoh. ${son.n} should know that she’ll be able to read three kinds of writing, and to check a bill of lading.`,
                      );
                    },
                  },
                ]
              : []),
            ...(daughter
              ? [
                  {
                    t: `Offer ${daughter.n} to his son, who will be prince after him.`,
                    sub: "No pharaoh has done this before",
                    f: () => {
                      if (!willing) {
                        return refusal();
                      }
                      daughter.at = "wed";
                      daughter.spouse = { n: "the son of the prince of Byblos" };
                      clearHeir(daughter);
                      wed(
                        `${daughter.n}, your daughter, is married to the prince’s son at Byblos.`,
                        24,
                        true,
                      );
                      shiftLoyalty("priests", -9);
                      shiftLoyalty("family", -5);
                      note(
                        `${daughter.n} sailed to Byblos to marry the prince’s son. The priests say that no daughter of Egypt was ever given away before.`,
                        "odd",
                      );
                      return say(
                        "vizier",
                        "afraid",
                        "He’ll have the letter read to him twice, Pharaoh, and then he’ll put it in the chest with the two thousand years of accounts, on top. He won’t have dreamed of it. The high priest will come to see you before evening.",
                      );
                    },
                  },
                ]
              : []),
          ]
        : []),
      close("Write nothing yet."),
    ],
  });
}

// ---- Sailing to Byblos

const guide = () => (canaan().under && !canaan().under.gov.own ? "landcgov" : "landcenvoy");
const between = (left) =>
  say(
    guide(),
    "calm",
    left
      ? "There’s time for one more thing, my lord, before the wind turns and shuts you in here until spring."
      : "The wind is turning, my lord, and your captain wants to be past the cape before dark.",
  );

export function visitCanaan() {
  const land = canaan();
  spendWholeSeason();
  land.seen = state.turn;
  note("You sailed along the coast to Byblos.");
  const things = [
    land.under && !land.under.gov.own
      ? { t: `Hear ${land.under.gov.n}, your governor.`, go: withTheGovernor }
      : { t: "Dine with the prince.", go: withThePrince },
    { t: "Go up to the house of the Lady of Byblos.", go: atTheTemple },
    { t: "Walk through the shipyard.", go: atTheShipyard },
    ...stoneOnVisit("coast"),
  ];
  return {
    who: guide(),
    mood: "calm",
    look: BYBLOS,
    text:
      land.under && !land.under.gov.own
        ? "I’ve come up from Gaza to meet you here, Pharaoh, because this is the town that matters. Gaza is where the soldiers are. Byblos is where the cedar comes down from the mountain, and every king on this coast watches what happens in it."
        : land.tie >= 45
          ? `That’s the mountain, my lord, with the snow on it, and those dark trees are what you came for. ${land.king.n} has had the harbour cleared so that your ship can come in first, and he’s waiting in his upper room with his back to the window, as he likes to, so that the sea is behind him when he bargains.`
          : `That’s Byblos, my lord. ${land.king.n} has sent word that you may tie up, and that he’ll see you when he has finished with a captain from Cyprus. I wouldn’t take it badly. He once kept an envoy of Amun waiting for twenty-nine days. You have time for two things before the wind turns.`,
    opts: thingsToDo(2, things, between, "Sail home."),
  };
}

function withThePrince() {
  const land = canaan();
  const prince = land.king;
  const warm = land.tie >= 45;
  shiftTie(6);
  return withQuestions({
    who: "landcprince",
    mood: warm ? "pleased" : "calm",
    text: warm
      ? "Sit, and try the wine, because it’s better than yours and we both know it. My grandfather used to say that Egypt was where every craft was born, and that we’re all its pupils. I believe that. I also keep a book of what the teacher owes. Let’s eat, and I’ll show you the book afterwards."
      : "A pharaoh, in my own upper room. When your father’s envoy came, he stood where you’re sitting and told me that the sea was Amun’s and the mountain was Amun’s, and that I should load his ship for nothing. I asked him where his gold was. Have you brought yours, or have you come to tell me whose mountain it is?",
    asks: [
      {
        t: "What do the other kings on this coast think of Egypt?",
        text:
          prince.tr[OPEN] >= 2
            ? "They think of you with great respect, as I do. More wine?"
            : "They remember your governors at Gaza, and they aren’t sorry that they’ve gone. But each of them would have you back tomorrow if you’d promise to burn his neighbour’s town. That’s how you held us for four hundred years. You never needed many soldiers, because you had our quarrels.",
      },
      {
        t: "How is the cedar brought down?",
        mood: "pleased",
        text: "Three hundred men go up in the winter with three hundred oxen, and they fell them and leave them to lie in the snow for a season. In spring they drag them to the beach. A tree that you’ll make a mast from was standing before the pyramids were. I tell my sons to plant, and they laugh, because none of us will be alive to sell it.",
      },
    ],
    opts: [
      ...(!land.deal
        ? [
            {
              t: "I’ve brought gold. I want cedar every year.",
              sub: `Every harvest: gives ${TRADE.give[1]} gold, brings ${TRADE.get[1]} cedar`,
              f: () => {
                land.deal = state.turn;
                shiftTie(7);
                note("At Byblos you agreed to buy cedar with gold every year.", "good");
                return say(
                  "landcprince",
                  "pleased",
                  "Then we understand each other, and it took one dinner. I’ll have it written twice, in your writing and in ours. I’ve found that friends stay friends longer when it’s written down.",
                );
              },
            },
          ]
        : []),
      {
        t: "Show me the old accounts with my fathers.",
        f: () => {
          shiftTie(prince.tr[DEVOUT] >= 2 ? 8 : 5);
          return say(
            "landcprince",
            "pleased",
            "Gladly. This one is from a pharaoh who built pyramids, and he paid in oil. My family has kept every roll. I think that we’re the only people in the world who know what you’ve really spent, and it has never once been used against you. I’d like you to remember that.",
          );
        },
      },
      {
        t: "The mountain was Egypt’s once, and it can be again.",
        f: () => {
          const bows = prince.tr[BRAVE] >= 2;
          shiftTie(bows ? -6 : -20);
          return say(
            "landcprince",
            bows ? "afraid" : "angry",
            bows
              ? "It can, my lord, and I’m a merchant and no soldier. If your ships come, I’ll open the gate and keep the accounts for you as I kept them for myself. I only ask you not to say it where my captains can hear, because they have less to lose than I have."
              : "Then come and fetch it. I’m not your servant, and I’m not the servant of him who sent you. If I shout to the mountain, the logs lie on the beach, and if I don’t, your boats rot. You may finish your wine.",
          );
        },
      },
    ],
  });
}

function atTheTemple() {
  const land = canaan();
  if (land.gods === "torn") {
    return say(
      "landcpriestess",
      "hurt",
      "You’ve come to see what’s left, my lord. Your men took the gold from Baal’s house and the cedar from its roof, and they left the Lady’s alone because your priests said that she was one of yours. She’s the same as she always was, and she isn’t yours. The sailors pray to her now for what they used to ask of him, and they ask her as well what should be done about you.",
      { opts: [close("Go back down.")] },
    );
  }
  return withQuestions({
    who: "landcpriestess",
    mood: "calm",
    text: "This is the house of the Lady of Byblos, my lord, and it’s older than the town wall. Your people have brought her gifts for as long as there’s been an Egypt, and they’ve always called her Hathor, because she wears the horns and the sun as yours does. We’ve never corrected them. Baal’s house is the tall one by the harbour. He has the storms, and she has everything that matters.",
    asks: [
      {
        t: "Is she Hathor?",
        mood: "pleased",
        text: "She’s the Lady, my lord. If Hathor is the one who’s looked after sailors and women in childbirth here since before anybody wrote, then yes, she is, and you’ve been praying to ours all along. Your wife would know. It’s the women who can tell with her.",
      },
      {
        t: "And Baal?",
        text: "He rides the clouds, my lord, and he throws the thunder. Every captain in the harbour gives to him before he sails, and gives again if he comes back. He’s a loud god. I serve the other one.",
      },
    ],
    opts: [
      {
        t: "Pray to her as Hathor, and let them see it.",
        f: () => {
          shiftTie(8);
          shiftLoyalty("family", 3);
          if (land.under) {
            land.under.unrest = Math.max(0, land.under.unrest - 10);
          }
          comeBackLater("canaan-lady", [3, 5]);
          return say(
            "landcpriestess",
            "pleased",
            "You used the Egyptian words, my lord, and she’s heard those for longer than any others except ours. The harbour will know of it by tonight. A pharaoh hasn’t stood in this court since the one whose name is on that broken jar.",
          );
        },
      },
      {
        t: "Give gold to Baal, for the safety of your ships.",
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          shiftTie(5);
          if (state.fleet) {
            state.fleet.calm = Math.max(state.fleet.calm || 0, state.turn + 6);
          }
          return say(
            "landcpriestess",
            "calm",
            "Then I’ll take you down to his door, my lord, although I don’t go in. The captains will like you for it. They say that he keeps the ships of those who’ve paid, at least for a year or two.",
          );
        },
      },
      close("Look, and leave."),
    ],
  });
}

function atTheShipyard() {
  const land = canaan();
  const prince = land.king;
  const gov = land.under?.gov;
  land.heard = state.turn;
  const truth =
    gov && !gov.own
      ? gov.greed > 0.6
        ? `Your governor has a mark put on every log for you, my lord, and a different mark on one log in four. Those go to a yard in Gaza that belongs to his brother. We all know both marks.`
        : gov.tr[GENTLE] >= 2
          ? `He hanged two men at Gaza for selling to a ship from Cyprus, my lord, and every king along the coast has been told about it by now. They don’t agree about anything else, but they’ve begun to send each other messengers.`
          : land.under.cold
            ? `He’s built himself a house at Gaza with cedar that was meant for you, my lord, and he hears the town kings from a chair with lions on it.`
            : `He’s a foreigner with soldiers, my lord, and nobody loves that. But he pays the yards on time, and he let the old prince’s family keep their house.`
      : land.tie < 35
        ? `The prince has been selling pitch and timber to the kings south of here, my lord, at less than it costs him.${prince.tr[BRAVE] <= 1 ? " He never gives anything away. I think that he’s buying their ships for a season." : " They asked him for it, and he’s afraid to refuse them."}`
        : prince.greed > 0.6
          ? "He charges you for the long logs and loads the short ones on top where your captain can see them, my lord. Have somebody measure them on the beach."
          : "He drives a hard bargain and then he keeps it, my lord. I’ve built for him for twenty years, and I’ve never been paid late.";
  return withQuestions({
    who: "landcwright",
    mood: "calm",
    text: "Mind the adze, my lord. This one’s for a merchant of Tyre, and that long keel is cedar of forty cubits, the kind that your fathers used for the boat of Amun. We don’t build as you do. You sew your planks together, and we pin ours to a frame, which is why ours go to sea and yours stay on a river.",
    asks: [
      {
        t:
          gov && !gov.own
            ? "How does my governor deal with the yards?"
            : "Is your prince an honest man to trade with?",
        mood: "afraid",
        text: truth,
      },
    ],
    opts: [
      {
        t: "Hire him for a season, to teach your boat builders.",
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          shiftTie(3);
          comeBackLater("canaan-wright", [6, 9]);
          return say(
            "landcwright",
            "pleased",
            "To Egypt? My wife will say that I’ve been sold. But I’d like to see a river that’s wider than this harbour, and I’d like to see what your men do with good wood when they’re shown how. I’ll come after the launch.",
          );
        },
      },
      close("Let him get on."),
    ],
  });
}

function withTheGovernor() {
  const land = canaan();
  const { gov } = land.under;
  const hides = gov.honest < 0.5;
  land.under.unrest = Math.max(0, land.under.unrest - 4);
  return withQuestions({
    who: "landcgov",
    mood: hides ? "pleased" : "calm",
    text: hides
      ? "The coast is quiet, Pharaoh, and the cedar is on time, and the town kings send me their greetings every month. I’ve had it all written up for you. I think that you’ll agree that it has seldom been governed so cheaply."
      : land.under.unrest > 50
        ? "I’ll tell you what I’d tell nobody else, Pharaoh. I get a letter from a different king every week, swearing that he’s loyal and that his neighbour is a traitor, and I’ve begun to think that for once they’re all lying about the same thing. If they ever agree, I’ve four hundred men."
        : "It governs itself, Pharaoh, as long as I don’t let any of them grow bigger than the others. I spend my days reading letters in which each king accuses the next. It’s tiresome, and it’s exactly how it should be.",
    asks: [
      {
        t: "What do you need from me?",
        text:
          gov.greed > 0.6
            ? "Leave to trade a little on my own account, Pharaoh. Everybody here does, and a governor who doesn’t is thought a fool."
            : "Archers, Pharaoh, in the years when they’re asked for. Every king here will tell you that fifty archers at the right moment save a war.",
      },
    ],
    opts: [
      {
        t: "Go on as you are.",
        f: () =>
          say(
            "landcgov",
            "pleased",
            "I will, Pharaoh. I’ll tell them at Gaza that you came. It’s worth a year of letters.",
          ),
      },
      {
        t: "I’m calling you home. Gaza will have another governor.",
        f: () => {
          note(`You called ${gov.n} home from Gaza.`);
          queueScene(chooseWhoGoverns("recall"));
          return say(
            "landcgov",
            "hurt",
            "Then I’ll bring my papers, Pharaoh. Whoever follows me should read the letters from Tyre first.",
          );
        },
      },
    ],
  });
}

// ---- Taking it, and governing from Gaza

export function canaanIsTaken() {
  canaan().tie = 20;
  queueScene(chooseWhoGoverns("war"));
}

function chooseWhoGoverns(why) {
  const land = canaan();
  const prince = land.king;
  const three = candidates("Governor at Gaza");
  const kneels = why === "war" && prince.tr[BRAVE] >= 2;
  const honest = (state.pers.vizier?.honest ?? 1) > 0.5;
  return withQuestions({
    who: "vizier",
    mood: "calm",
    look: GAZA,
    text:
      (why === "war"
        ? "Gaza has opened its gate, Pharaoh, and the kings up the coast have each written to say that they were always on our side. Your fathers ruled all of it from the governor’s house at Gaza, with very few soldiers and a great many letters. That house is standing empty. "
        : "The governor’s house at Gaza is empty, Pharaoh. ") +
      `Three men have asked for it. ${introduce(three)}` +
      (kneels
        ? ` Or ${prince.n} of Byblos has offered to bow, and to send the cedar as a gift, if we leave a governor out of it.`
        : ""),
    asks: [
      {
        t: "Whom would you send?",
        text: honest
          ? `${kindest(three).n}, Pharaoh. He’ll be offered a bribe by a different king every week. I’d want a man who’d find that tiring.`
          : `${greediest(three).n}, Pharaoh. He’s my wife’s cousin, and he has a head for trade, which is what that coast respects.`,
      },
      {
        t: "How did my fathers hold it with so few men?",
        text: "With letters, Pharaoh. Every king there wrote to the pharaoh, and every one of them accused his neighbour. We’ve still got a prince of Byblos who wrote sixty times to beg for archers. The pharaoh sent them to whoever was losing. As long as none of them won, all of them needed us.",
      },
    ],
    opts: [
      ...three.map((one) => ({
        t: `${one.n} of ${one.from}.`,
        f: () => {
          const { life, ...gov } = one;
          rules.install(gov, `${gov.n} of ${gov.from} sailed to Gaza to govern Canaan for you.`);
          queueScene(theirGods());
          return say(
            "vizier",
            "calm",
            `I’ll have his seal cut, Pharaoh. He’ll send ${TRIBUTE[1]} cedar every harvest from the mountain, and his garrison will eat ${UPKEEP} grain a year of ours. He’ll be a month’s sail from anybody who could correct him. I’d have Senu make a friend in the shipyards.`,
          );
        },
      })),
      ...(kneels
        ? [
            {
              t: `Leave ${prince.n} at Byblos, under me.`,
              f: () => {
                rules.install(
                  {
                    n: prince.n,
                    from: "Byblos",
                    tr: prince.tr,
                    honest: prince.honest,
                    greed: prince.greed,
                    look: CANAANITE,
                    own: 1,
                  },
                  `${prince.n} keeps Byblos under you, and sends cedar for it.`,
                );
                shiftTie(10);
                return say(
                  "vizier",
                  "calm",
                  "Then we’ll get less cedar and no trouble, Pharaoh, for as long as he thinks that it’s cheaper to pay us than to fight us. He’ll go through the sum again every year. He’s a merchant, and he can’t help it.",
                );
              },
            },
          ]
        : []),
    ],
  });
}

function theirGods() {
  const land = canaan();
  return withQuestions({
    who: "priest",
    mood: "calm",
    text: "There are two great houses at Byblos, Pharaoh. One belongs to their Lady, whom we’ve always called Hathor, and I wouldn’t touch her. The other is Baal’s, a tall tower by the harbour with a gilded bull in it and a roof of the finest cedar on the coast. He’s a storm god, and a foreign one, and he’s nothing to us. The governor asks what he should do with him.",
    asks: [
      {
        t: "What would the sailors do without him?",
        mood: "afraid",
        text: "They’d be afraid, Pharaoh. They’re sailors, so they’ll be afraid whatever we do. They believe that he sends the storms and holds them back. I don’t believe it. I’ll admit that I wouldn’t care to be on the first ship out of that harbour afterwards.",
      },
    ],
    opts: [
      {
        t: "Leave both houses as they are.",
        f: () => {
          land.gods = "theirs";
          shiftLoyalty("priests", -3);
          return say(
            "priest",
            "hurt",
            "As you wish, Pharaoh. Then a bull will go on being worshipped in a town that we govern. I’ll try not to think about it.",
          );
        },
      },
      {
        t: "Have Hathor’s priests sent to serve the Lady.",
        f: () => {
          land.gods = "ours";
          land.under.unrest += 8;
          shiftLoyalty("priests", 6);
          note("Priests of Hathor were sent to serve the Lady of Byblos.");
          return say(
            "priest",
            "pleased",
            "They’ll say her prayers in Egyptian, Pharaoh, which she’s heard often enough. The women who serve her now will be put out by it. I’m told that they’re formidable.",
          );
        },
      },
      {
        t: "Pull down Baal’s house, and bring me its gold and its cedar.",
        sub: "Brings 4 gold and 3 cedar",
        f: () => {
          land.gods = "torn";
          land.under.unrest += 20;
          state.gold += 4;
          state.cedar = (state.cedar || 0) + 3;
          shiftLoyalty("priests", 6);
          comeBackLater("canaan-storm", [3, 6]);
          note(
            "The house of Baal at Byblos was pulled down. Its gilded bull and its cedar roof came to you.",
            "odd",
          );
          return say(
            "priest",
            "pleased",
            "The bull will be melted for Hathor’s own statue, Pharaoh, which is only right, and the roof beams will build you a boat. I’ll have it done quickly, before the captains can gather.",
          );
        },
      },
    ],
  });
}

// ---- News from the coast

function yearlyReport({ sent, kept }) {
  const land = canaan();
  const { gov } = land.under;
  const spyHonest = (state.pers.eyes?.honest ?? 1) > 0.4;
  const restless = land.under.unrest > 55;
  return withQuestions({
    who: "vizier",
    mood: "calm",
    text:
      `The timber ships have come in from Byblos, Pharaoh, with ${sent} cedar, and a letter from ${gov.n}. ` +
      (gov.honest < 0.5 || !restless
        ? "He writes that the coast is quiet and that the kings are obedient."
        : "He writes that the kings have stopped accusing one another, and that it worries him more than when they did."),
    asks: [
      {
        t: "What does Senu hear?",
        who: "eyes",
        text: !spyHonest
          ? "Only what merchants say, my lord, and they complain everywhere."
          : kept
            ? `My friend in the shipyards counted the logs on the beach, my lord, and there were ${kept === 1 ? "a few" : "a good many"} more than came off the ships here. Somebody’s yard at Gaza is doing very well.`
            : restless
              ? "The town kings are sending each other gifts, my lord. They’ve hated each other for four hundred years, so I’d call that the most alarming thing that I’ve heard this year."
              : "I hear that they’re quarrelling with each other as they should, my lord, and writing to your governor to complain of it.",
      },
    ],
    opts: [
      close("Let him go on."),
      {
        t: "Call him home, and send another.",
        ok: () => !gov.own,
        f: () => (note(`You called ${gov.n} home from Gaza.`), chooseWhoGoverns("recall")),
      },
    ],
  });
}

// A real prince of Byblos wrote to the pharaoh about sixty times, begging for archers.
function pleaForArchers() {
  const land = canaan();
  return withQuestions({
    who: "vizier",
    mood: "afraid",
    text: "There’s a letter from Byblos, Pharaoh, and it’s the fourth this season. Its prince writes that the king of the next town has turned the hill people against him, and that they’ve taken his villages one by one. He falls at your feet seven times and seven times, and he begs you to send archers. He says: if there are no archers this year, then all the lands will be joined to the enemy.",
    asks: [
      {
        t: "Is it as bad as he says?",
        text: "He’s written it so often that nobody can tell any longer, Pharaoh. A man who cries out every month is either a coward or being slowly murdered. Your governor thinks that it’s partly true. The other king, of course, has written to say that he’s your most loyal servant.",
      },
    ],
    opts: [
      {
        t: "Send him a hundred archers from the barracks.",
        sub: "The army is less ready for a year",
        ok: () => state.at.barracks >= 1,
        f: () => {
          state.training = Math.max(0, state.training - 0.12);
          land.under.unrest = Math.max(0, land.under.unrest - 22);
          shiftLoyalty("army", -2);
          note(
            "You sent archers to Byblos, and the coast settled. The army at home has fewer good bowmen for it.",
            "good",
          );
          return say(
            "vizier",
            "pleased",
            "I’ll have them on a ship within the week, Pharaoh. He’ll write to thank you, and then next year he’ll write for more. But the other kings will see the ship, and they’ll remember who it is that decides these things.",
          );
        },
      },
      {
        t: "Write that the pharaoh is thinking about it.",
        f: () => {
          land.under.unrest += 12;
          return say(
            "vizier",
            "hurt",
            "That’s what was written to his forefather, Pharaoh, sixty times. In the end he was driven out of his own town, and he died in somebody else’s. I’ll send it. They’ll all read what it means.",
          );
        },
      },
    ],
  });
}

function goesCold() {
  const land = canaan();
  const { gov } = land.under;
  return withQuestions({
    who: "eyes",
    mood: "afraid",
    text: `No timber ships have come this year, my lord. ${gov.n} is selling the cedar to Cyprus and to Tyre on his own account, and he pays the garrison in silver that has his seal on it. He still writes to you as governor, but the town kings have begun to send their letters to him and not to you.`,
    asks: [
      {
        t: "How did it come to this?",
        text: "He’s a month’s sail away, my lord, and for years every king on that coast has been telling him that he ought to be one of them. He’s a bold man, and he never told anybody what he was thinking. In the end he believed them.",
      },
    ],
    opts: [
      {
        t: "Write to him as a friend, and ask what he lacks.",
        f: () => {
          if (gov.greed < 0.6 && random() < 0.6) {
            land.under.cold = 0;
            return say(
              "eyes",
              "pleased",
              "The ships are loading, my lord. He writes that he’d sent four letters that weren’t answered, and that he’d begun to think that Egypt had forgotten it had a coast. I’d answer his letters.",
            );
          }
          rules.lose("left");
          note(`${gov.n} kept Canaan for himself.`, "bad");
          return say(
            "eyes",
            "hurt",
            "He’s had your letter read aloud in the market at Gaza, my lord, and he’s married the daughter of the king of Ashkelon. I think that we now have one more king on that coast, and that he’s the one who knows us best.",
          );
        },
      },
      {
        t: "He’s a rebel. The commander will fetch him.",
        f: () => {
          rules.lose("left");
          canaan().tie = 18;
          note(`${gov.n} was declared a rebel, and Canaan is lost until an army takes it back.`, "bad");
          return say(
            "eyes",
            "calm",
            "Then it’s a war by the coast road, my lord, against walls that our own masons built. I’ll tell Yuput.",
          );
        },
      },
    ],
  });
}

function revolt({ gov }) {
  note("The kings of Canaan rose together, and it is lost.", "bad");
  shiftLoyalty("army", -5);
  return withQuestions({
    who: "eyes",
    mood: "hurt",
    text: gov.own
      ? `${gov.n} has been put out of Byblos by his own captains, my lord, who said that he’d sold the mountain. His brother has the town now, and he’s shut the harbour to our ships.`
      : `The coast is gone, my lord. For the first time in anybody’s memory, the town kings agreed about something, and what they agreed on was us. Gaza was shut on a market day. ${gov.n} got to a ship with his papers, and the garrison is being sold back to us at so much a head.`,
    asks: [
      {
        t: "What made them agree?",
        text: "We did, my lord. A governor’s whole work there was to keep them quarrelling with each other, and we gave them a common grievance. It only needed a hard hand, or a governor who took too much, or their god’s house pulled down.",
      },
    ],
    opts: [close("Pay for the men.")],
  });
}

function princeIsDead({ old }) {
  const land = canaan();
  if (land.wed?.heir && land.tie >= 50) {
    rules.install(
      { ...land.king, from: "Byblos", look: CANAANITE, own: 1 },
      `${land.king.n}, your daughter’s husband, is prince of Byblos and has bowed to you.`,
    );
    land.under.unrest = 6;
    return say(
      "landcenvoy",
      "calm",
      `${old}, prince of Byblos, is dead, my lord, and he’s been laid in a stone coffin with a curse on whoever opens it. His son ${land.king.n} is prince, and your daughter sits beside him and reads the accounts before he does. He says that a man doesn’t charge his wife’s father. The cedar will come to you as a gift from now on, and he asks only that Byblos stays in his children’s hands, who are your grandchildren.`,
      { look: BYBLOS, opts: [close("Tell them both that I’m glad.")] },
    );
  }
  return say(
    "landcenvoy",
    "calm",
    `${old}, prince of Byblos, is dead, my lord, and he’s been laid in a stone coffin with a curse on whoever opens it. ${land.king.n} is prince now. He’s had the accounts brought to him, and he asks me to say that ${land.tie >= 45 ? "Egypt’s page is in good order, and that he means to keep it so" : "he finds Egypt’s page shorter than he’d expected"}.`,
    { look: BYBLOS, opts: [close("Greet him from me.")] },
  );
}

const gathering = () =>
  withQuestions({
    who: "eyes",
    mood: "afraid",
    text: `My lord, the captains who come in from the coast all carry the same news. ${canaan().king.n} of Byblos has lent ships to the kings south of him, and they’re buying spearmen from the hills. Kings on that coast don’t lend each other anything, so I asked what it was for, and nobody would tell an Egyptian.`,
    asks: [
      {
        t: "What do they want?",
        text: "The Delta’s eastern towns are rich, my lord, and they’ve seen our harbour at Bubastis from their own decks. We’ve given them no reason to love us lately, and we haven’t looked strong enough to fear either.",
      },
    ],
    opts: [close("Warn Bubastis.")],
  });

const TELLS = {
  envoy: envoyArrives,
  report: yearlyReport,
  cold: goesCold,
  revolt,
  death: princeIsDead,
  gathering,
};

export function canaanPassesSeason() {
  const news = rules.passSeason(11);
  if (!news) {
    return;
  }
  if (news.kind === "report") {
    const { under } = canaan();
    if (news.storm) {
      return;
    }
    if (!under.gov.own && under.unrest > 40 && random() < 0.5) {
      queueScene(pleaForArchers());
      return;
    }
  }
  queueScene(TELLS[news.kind](news));
}

onLater({
  "canaan-wedding": () => {
    const land = canaan();
    return (
      land.wed &&
      say(
        "landcenvoy",
        "pleased",
        `The wedding has been held, my lord, and it was written into the accounts, which is how we know that a thing has happened. ${land.wed.heir ? "Your daughter asked to see the shipyard before she’d see her rooms, and my lord says that he’s gained a harbour master and lost one, meaning me." : "My lord’s daughter took her goddess with her in a cedar box, and she asks whether she may set her up beside your Hathor."} My lord says that ships of his house won’t be lent to anybody who sails against yours.`,
        { opts: [close("May they be happy.")] },
      )
    );
  },
  "canaan-lady": () => {
    shiftTie(5);
    state.cedar = (state.cedar || 0) + 1;
    note("The women who serve the Lady of Byblos sent you 1 cedar for a shrine door.", "good");
    return say(
      "landcpriestess",
      "pleased",
      "I’ve come by sea with a gift, my lord, and I’ve been ill on every day of it. The women of Byblos have sent you cedar from the Lady’s own grove, enough for the door of a shrine. They say that you’re the first pharaoh in their mothers’ memory who prayed to her and didn’t ask her for timber.",
      { opts: [close("It will be Hathor’s door.")] },
    );
  },
  "canaan-wright": () => {
    if (state.fleet) {
      state.fleet.calm = Math.max(state.fleet.calm || 0, state.turn + 9);
    }
    note(
      "A shipwright from Byblos taught your boat builders to pin their planks. Your boats are sounder for it.",
      "good",
    );
    return say(
      "landcwright",
      "pleased",
      "I’ve been in your boatyard for a season, my lord, and I’ve stopped shouting. Your men are better with an adze than mine are. They’d only never been shown a frame. The boats that they’re building now won’t open up in a blow. I’m going home, and I’ll be telling them at Byblos that the river is as wide as you said.",
      { opts: [close("Go safely, Hanno.")] },
    );
  },
  "canaan-storm": () => {
    const land = canaan();
    if (!land.under) {
      return null;
    }
    land.under.storm = 1;
    land.under.unrest += 8;
    return say(
      "eyes",
      "afraid",
      "There’s been a storm off Byblos, my lord, the worst that anybody there remembers, and it came out of a clear sky. The timber ships that were loading for you broke up on the rocks below where Baal’s house used to stand. Every sailor on the coast is saying the same thing about it. There’ll be no cedar this year.",
      { opts: [close("It was a storm.")] },
    );
  },
});

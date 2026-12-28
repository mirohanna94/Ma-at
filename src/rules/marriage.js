// Falling in love, matches and weddings.
import { note, queueScene, recordDeed, shiftBond, shiftLoyalty } from "./chronicle.js";
import {
  addFavour,
  addLove,
  answer,
  giveNickname,
  hasTrait,
  shiftTraits,
  takeName,
  whoIs,
  writeInBook,
} from "./family.js";
import { cheerEveryone } from "./moods.js";
import { HeShe } from "./pronouns.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { BRIDE_NAMES, GROOM_NAMES } from "../text/people.js";

export function childInLove(child) {
  const pretty = random() < 0.55;
  const x = {
    n: takeName(child.f ? GROOM_NAMES : BRIDE_NAMES),
    com: pretty,
    plant: random() < 0.22,
    city: pick(state.cities.map((city, index) => (city.dead ? -1 : index)).filter((item) => item >= 0)),
  };
  child.girl = x;
  const HeShe2 = child.f ? "He" : "She";
  const himHer = child.f ? "him" : "her";
  queueScene({
    who: whoIs(child),
    mood: "pleased",
    letter: 1,
    text:
      "Father. I’ve met somebody. " +
      HeShe2 +
      (child.f, "’s") +
      " called " +
      x.n +
      ". " +
      (pretty
        ? HeShe2 +
          " sells rope. " +
          HeShe2 +
          " told me I tie knots like a prince, and it wasn’t a compliment. "
        : HeShe2 +
          " is from one of the old families at " +
          CITIES[x.city].n +
          ", and " +
          (child.f ? "he" : "she") +
          " hates parties as much as I do. ") +
      "I want to marry " +
      himHer +
      ". I know what you’re going to say, so please say it slowly.",
    opts: marriageChoices(child, x, himHer),
  });
}

function marriageChoices(child, match, them) {
  const heShe = child.f ? "he" : "she";
  return [
    {
      t: "Marry " + them + ".",
      f: () => {
        wed(child, match);
        addLove(child, 20);
        shiftLoyalty("gov", match.com ? -9 : -2);
        shiftLoyalty("priests", match.com ? -5 : 0);
        addFavour(child, match.com ? -7 : 3);
        if (match.com) {
          cheerEveryone(4);
        } else {
          shiftBond(match.city, 14);
        }
        writeInBook(
          child,
          "Married " + match.n + ", " + (match.com ? "who sold rope." : "of " + CITIES[match.city].n + "."),
          "Married " +
            match.n +
            " for love, " +
            (match.com
              ? "and a rope-seller sat down at the pharaoh’s table and passed the salt."
              : "and it shows."),
          "Married " + match.n + (match.com ? ", who sold rope. The governors were told at breakfast." : "."),
        );
        return {
          who: whoIs(child),
          mood: "pleased",
          text: "You said yes? You said yes on the first page?",
        };
      },
    },
    {
      t: "No. You’ll marry where the kingdom needs you.",
      f: () => refuseMatch(child, match),
    },
    {
      t: "Find out who " + heShe + " is first.",
      f: () => {
        const warned = match.plant ? random() < 0.3 + state.pers.eyes.honest * 0.6 : 0;
        return {
          who: "eyes",
          mood: warned ? "afraid" : "calm",
          text: warned
            ? "I went to " +
              them +
              " and I bought some rope. " +
              (child.f ? "He" : "She") +
              " has very clean hands. I followed " +
              them +
              " home, and home is a house that belongs to " +
              pick(["the governors", "the priests", "the commander’s brother"]) +
              "."
            : "I asked the neighbours. " +
              (child.f ? "He" : "She") +
              " owes nobody money, and sings when " +
              heShe +
              " works. That’s all there is. Or that’s all they’d tell me.",
          opts: [
            {
              t: "Then let them marry.",
              f: () => {
                wed(child, match);
                addLove(child, 14);
                if (!match.com) {
                  shiftBond(match.city, 12);
                }
                writeInBook(child, "Married " + match.n + ".");
                return null;
              },
            },
            {
              t: "Then no.",
              f: () => {
                if (warned) {
                  addLove(child, -6);
                  shiftTraits(child, 0, 0, 0, 0, hasTrait(child, 4) ? -1 : 0);
                  child.no++;
                  child.girl = null;
                  return {
                    who: whoIs(child),
                    mood: "hurt",
                    text:
                      "You’re sure? You’re sure it’s the same " +
                      match.n +
                      "? ... I told " +
                      them +
                      " about the granary keys. I thought it was funny.",
                  };
                }
                return refuseMatch(child, match);
              },
            },
          ],
        };
      },
    },
  ];
}

export function wed(child, match) {
  child.spouse = {
    n: match.n,
    plant: match.plant,
  };
  child.girl = null;
  child.no = 0;
  shiftLoyalty("family", 4);
  note(child.n + " married " + match.n + ".", "good");
}

function refuseMatch(child, match) {
  child.no++;
  child.girl = null;
  if (hasTrait(child, 4) && hasTrait(child, 1)) {
    child.duty = 1;
    addLove(child, -7);
    shiftTraits(child, 0, -1);
    giveNickname(child, "who put the kingdom first");
    writeInBook(
      child,
      "Gave up " + match.n + " because the pharaoh asked it.",
      "Gave up " +
        match.n +
        " because the pharaoh asked. Has never said the name since. I have written it here so that somebody has.",
    );
    return {
      who: whoIs(child),
      mood: "hurt",
      text:
        "I understand. I do. I’ll tell " +
        (child.f ? "him" : "her") +
        " myself. Give me a week before you talk to me about anyone else.",
    };
  }
  addLove(child, -17);
  shiftTraits(child, 0, 1, 0, 0, 1);
  writeInBook(
    child,
    "Forbidden to marry " + match.n + ". Has not forgiven it.",
    0,
    "Forbidden to marry " + match.n + ". We’re hearing about it daily.",
  );
  return {
    who: whoIs(child),
    mood: "angry",
    text: "Then don’t bring me anyone else. I mean it. Not one.",
  };
}

export function spiesInFamily() {
  for (const child of state.kids) {
    if (child.spouse && child.spouse.plant && !child.spouse.done && child.at === "home" && random() < 0.2) {
      child.spouse.done = 1;
      const choice = pick(["priests", "army", "gov"]);
      state.fac[choice].plot += 34;
      if (random() < 0.55) {
        const x = child.f ? "him" : "her";
        const HeShe2 = child.f ? "He" : "She";
        queueScene({
          who: "eyes",
          mood: "afraid",
          text:
            child.spouse.n +
            " writes letters, Pharaoh. " +
            HeShe2 +
            " writes them at night, and they go to " +
            {
              priests: "Thebes",
              army: "the barracks",
              gov: "the governors",
            }[choice] +
            ". I’ve read three. They know which door you sleep behind. " +
            child.n +
            " doesn’t know. I’m fairly sure " +
            (child.f ? "she" : "he") +
            " doesn’t know.",
          opts: [
            {
              t: "Tell " + child.n + ". " + HeShe(child) + " should decide.",
              f: () => {
                shiftTraits(child, 0, -1, 0, 1, -1);
                addLove(child, 6);
                state.fac[choice].exposed = 1;
                child.spouse = null;
                writeInBook(
                  child,
                  "The marriage ended. Nobody at court will say why.",
                  "The marriage ended. I know why. I’m not writing it down.",
                );
                return {
                  who: whoIs(child),
                  mood: "hurt",
                  text:
                    "I asked " +
                    x +
                    " if it was true, and " +
                    (child.f ? "he" : "she") +
                    " asked me how I wanted " +
                    x +
                    " to answer. Can you send " +
                    x +
                    " somewhere far away? Not hurt. Just far.",
                };
              },
            },
            {
              t: "Seize " + x + " tonight.",
              f: () => {
                addLove(child, -20);
                shiftTraits(child, 0, 1, 0, 1, 1);
                state.fac[choice].exposed = 1;
                child.spouse = null;
                recordDeed("kill");
                return {
                  who: whoIs(child),
                  mood: "angry",
                  text:
                    "Where is " + (child.f ? "he" : "she") + "? Where is " + (child.f ? "he" : "she") + "?!",
                };
              },
            },
            {
              t: "Say nothing. Let’s choose what " + (child.f ? "he" : "she") + " reads.",
              f: () => {
                state.fac[choice].exposed = 1;
                state.fac[choice].plot = Math.max(0, state.fac[choice].plot - 30);
                recordDeed("lie");
                return answer("pleased", "Oh, I like that. I’ll write something about the wrong door.");
              },
            },
          ],
        });
      } else {
        note("Somebody outside the palace knows the palace very well.", "odd");
      }
      return;
    }
  }
}

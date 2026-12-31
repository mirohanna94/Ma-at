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
    city: pick(
      state.cities.map((city, index) => (city.dead || city.held ? -1 : index)).filter((item) => item >= 0),
    ),
  };
  child.girl = x;
  const HeShe2 = child.f ? "He" : "She";
  const himHer = child.f ? "him" : "her";
  queueScene({
    who: whoIs(child),
    mood: "pleased",
    letter: 1,
    text:
      "Father, there’s something I have to tell you, because I’ve met somebody. " +
      HeShe2 +
      (child.f, "’s") +
      " called " +
      x.n +
      ". " +
      (pretty
        ? HeShe2 +
          " sells rope at the harbour. " +
          HeShe2 +
          " told me that I tie knots like a prince, and it took me two days to understand that it wasn’t meant kindly. "
        : HeShe2 +
          " is from one of the old families at " +
          CITIES[x.city].n +
          ", and " +
          (child.f ? "he" : "she") +
          " can’t bear parties any more than I can, so we met outside one. ") +
      "I want to marry " +
      himHer +
      ". I think I know what you’re going to say, so I’d ask you to think about it for a moment before you say it.",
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
          text: "You’re saying yes? I had prepared a whole argument, and I’d got as far as asking you to sit down.",
        };
      },
    },
    {
      t: "No. You’ll marry where the kingdom needs you to.",
      f: () => refuseMatch(child, match),
    },
    {
      t: "Before I answer, find out who " + heShe + " is.",
      f: () => {
        const warned = match.plant ? random() < 0.3 + state.pers.eyes.honest * 0.6 : 0;
        return {
          who: "eyes",
          mood: warned ? "afraid" : "calm",
          text: warned
            ? "I went down to " +
              them +
              ", and I bought some rope so that I’d have a reason to stay. " +
              (child.f ? "He" : "She") +
              " has very clean hands for that work, so when it got dark I followed " +
              them +
              " home, and home turned out to be a house that belongs to " +
              pick(["the governors", "the priests", "the commander’s brother"]) +
              "."
            : "I asked the neighbours, and then I asked the people who don’t get on with the neighbours. " +
              (child.f ? "He" : "She") +
              " owes nobody any money, and sings when " +
              heShe +
              " works. I couldn’t find anything else, and if there is something, then they’ve agreed among themselves not to tell me.",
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
              t: "Then the answer is no.",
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
                      "Are you sure that it’s the same " +
                      match.n +
                      "? Could they have followed somebody else? ... I told " +
                      them +
                      " about the granary keys. I told it as a funny story, and I remember now that nobody laughed.",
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
        "I understand why you’re asking it, and I’ll do it. I’ll tell " +
        (child.f ? "him" : "her") +
        " myself, because it ought to come from me. But I’d ask you to give me a while before you talk to me about marrying anyone else.",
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
    text: "Then I won’t bring anyone else home to you, because I don’t mean to go through this again, and I won’t marry anybody that you choose for me either.",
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
            " writes them at night when the house is asleep, and the boy who carries them goes to " +
            {
              priests: "Thebes",
              army: "the barracks",
              gov: "the governors",
            }[choice] +
            ". I’ve opened three of them and closed them up again. They describe the palace, and one of them says which door you sleep behind. " +
            child.n +
            " knows nothing about it, as far as I can tell, because when I asked about the letters " +
            (child.f ? "she" : "he") +
            " only laughed and said that they were poems.",
          opts: [
            {
              t: "Tell " + child.n + ". " + HeShe(child) + " should be the one to decide.",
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
                    " whether it was true, and " +
                    (child.f ? "he" : "she") +
                    " only asked me what answer I would like " +
                    x +
                    " to give. I don’t want anybody to be hurt. Could you send " +
                    x +
                    " somewhere so far away that I won’t hear the name again?",
                };
              },
            },
            {
              t: "Have " + x + " seized tonight.",
              unlike: "gentle",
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
                    "They came into the house while we were asleep. Where is " +
                    (child.f ? "he" : "she") +
                    "? I’ve asked everybody, and they all look at the floor. Is " +
                    (child.f ? "he" : "she") +
                    " still alive?",
                };
              },
            },
            {
              t:
                "Say nothing about it, and from now on we’ll choose what " +
                (child.f ? "he" : "she") +
                " gets to read.",
              unlike: "very open",
              f: () => {
                state.fac[choice].exposed = 1;
                state.fac[choice].plot = Math.max(0, state.fac[choice].plot - 30);
                recordDeed("lie");
                return answer(
                  "pleased",
                  "I like that very much, Pharaoh. I’ll begin with a letter about which door you sleep behind, and I’ll have the wrong one swept and guarded so that they believe it.",
                );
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

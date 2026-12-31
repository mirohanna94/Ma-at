// The gods of the cities, their priests and temple visits.
import { fill } from "../army/words.js";
import { askWhoComes } from "../gods/temple-talk.js";
import { godFrom, homeOfGod, templeWasGiven } from "../gods/faith.js";
import { clamp } from "../lib/maths.js";
import { forgets, remembers } from "./city-moods.js";
import { note, shiftLoyalty } from "./chronicle.js";
import { answer, writeInBook } from "./family.js";
import { oathProgress } from "./king.js";
import { cheerEveryone, clearHeir, pleaseCity } from "./moods.js";
import { clearTheGodsWay } from "./placed-statues.js";
import { randInt, random } from "./random.js";
import { state } from "./state.js";
import { canBeGivenStatue, hasWholeStatue } from "./statue-damage.js";
import { CITIES } from "../text/cities.js";
import { PRIESTS } from "../text/gods.js";
import { PLACED_NOTES } from "../text/placed-statues.js";
import { templeWall } from "../text/walls.js";

export function godOf(cityIndex) {
  return godFrom(homeOfGod(cityIndex));
}

export function angriestCity() {
  return state.cities.reduce(
    (soFar, city, index) =>
      !city.dead &&
      !city.held &&
      (state.cities[soFar].dead || state.cities[soFar].held || city.folk < state.cities[soFar].folk)
        ? index
        : soFar,
    0,
  );
}

export function priestOf(cityIndex) {
  const place = CITIES[cityIndex];
  if (cityIndex === 4 && state.wife) {
    return state.wife;
  }
  const newcomer = state.faith?.cities[cityIndex];
  const priest = newcomer?.n ? newcomer : { ...PRIESTS[place.id] };
  return {
    n: priest.n,
    r: cityIndex === 4 ? "God’s Wife of Amun" : "For " + godOf(cityIndex).g + ", at " + place.n,
    look: {
      hat: priest.hat,
      skin: ["#b5774a", "#a8683c", "#c08a55", "#8f5630"][cityIndex % 4],
      dark: "#8a5330",
      robe: cityIndex === 4 ? "#e9d9b0" : "#f3ead3",
    },
  };
}

// Asked only once she has told you that the high priest is plotting.
function askAboutThePlot() {
  const soldiers = state.fac.army.plot > 30;
  const leave = { t: "Say nothing to him. I’ll see to it.", f: () => null };
  return [
    {
      t: "Is he alone in it?",
      f: () =>
        answer(
          "afraid",
          soldiers
            ? "I don’t think so. A soldier has come to see him three times since the new moon, always after dark, and he brings nothing to the god. I can’t tell you who sent him, but he didn’t look like a man who was there for himself."
            : "I believe that he is. The older priests stop talking when he comes in, and they start again when he’s gone, and I don’t think that they’d do that if they were part of it.",
          { opts: [leave] },
        ),
    },
    {
      t: "Why didn’t you send me word?",
      f: () =>
        answer(
          "hurt",
          "Every letter that leaves this temple goes through his scribes, and I’d have had to write it down for them to read. I’ve been waiting for you to come here yourself, and I was beginning to be afraid that you wouldn’t.",
          { opts: [leave] },
        ),
    },
    leave,
  ];
}

// What the priest thinks would help, once you've heard what people pray for.
function whatWouldHelp(city, god) {
  return city.noble.greed > 0.5
    ? answer(
        "afraid",
        "I’d ask you to count the sacks twice, Pharaoh, once when they leave the fields and once when they reach the quay. I don’t know what you’d find. I only know that the people here grow enough, and that they don’t eat enough.",
      )
    : city.folk < 45
      ? answer(
          "hurt",
          "It would help them to see you in the street, Pharaoh, and not only from the bank when your boat goes past. After that I’d ask for grain. Their leader has been honest with them about how little there is, but you can’t bake with that.",
        )
      : answer(
          "calm",
          "They don’t need much from you at present, Pharaoh, and I don’t say that to many people. If you keep the canals clear, and remember " +
            god.g +
            " when you pass, I think that they’ll go on asking for small things.",
        );
}

export function visitTemple(cityIndex) {
  const city = state.cities[cityIndex];
  const god = godOf(cityIndex);
  const place = CITIES[cityIndex];
  const priestWho = "holy" + cityIndex;
  const isThebes = cityIndex === 4;
  const level = city.god > 62 ? 0 : city.god > 32 ? 1 : 2;
  const give = (amount, x, love) => {
    city.god = clamp(city.god + x, 0, 100);
    city.fed = state.turn;
    city.given = amount;
    templeWasGiven(cityIndex, amount);
    oathProgress("offer");
    pleaseCity(cityIndex, x * 0.35);
    if (isThebes) {
      shiftLoyalty("priests", x * 0.6);
    }
    state.cities.forEach((city2, index) => {
      if (index !== cityIndex) {
        city2.god = clamp(city2.god - (amount === 3 ? 6 : amount === 2 ? 2 : 0), 0, 100);
      }
    });
    if (amount === 3) {
      shiftLoyalty("priests", isThebes ? 8 : -9);
    }
    return love;
  };
  const parts = [
    {
      t: "Bread and beer for the god’s table.",
      sub: "Costs 5 grain",
      ok: () => state.grain >= 5,
      f: () => {
        state.grain -= 5;
        return give(
          1,
          9,
          answer(
            level === 0 ? "calm" : "pleased",
            isThebes
              ? "Thank you, Pharaoh. Padiamun will tell you that the god only notices gold, but I set the table every morning, and it’s bread and beer that I set on it."
              : god.g +
                  " eats what the farmers eat, Pharaoh, so it’s a good offering, and it’ll go to the people who sweep the floors when the god has finished with it.",
          ),
        );
      },
    },
    {
      t: "Cattle, wine and fine linen.",
      sub: "Costs 9 grain and 2 wine",
      ok: () => state.grain >= 9 && state.wine >= 2,
      f: () => {
        state.grain -= 9;
        state.wine -= 2;
        return give(
          2,
          19,
          answer(
            "pleased",
            "The smell of it has gone all the way down to the river, and there are people at the gate already. " +
              (god.f ? "She" : "He") +
              " hasn’t had a table like this since the last feast, and we’ll see to it that everybody in the city knows who sent it.",
          ),
        );
      },
    },
    {
      t: "Gold, a statue, and land to feed it.",
      sub: "Costs 7 gold, 5 stone and 6 grain. It will stand in " + place.n,
      ok: () => canBeGivenStatue(city) && state.gold >= 7 && state.stone >= 5 && state.grain >= 6,
      f: () => {
        state.gold -= 7;
        state.stone -= 5;
        state.grain -= 6;
        city.statue = {
          k: state.king.n,
          r: state.reign,
          cut: 0,
        };
        cheerEveryone(1);
        remembers(cityIndex, "templeGold", 1);
        city.you = clamp(city.you + 14, 0, 100);
        city.folk = clamp(city.folk + 9, 0, 100);
        if (clearTheGodsWay(cityIndex)) {
          note(fill(PLACED_NOTES.madeWay, { god: god.g }));
        }
        note("A golden " + god.g + " stands at " + place.n + " now.", "good");
        return give(
          3,
          40,
          answer(
            "pleased",
            "They pulled " +
              (god.f ? "her" : "him") +
              " up from the river on ropes, Pharaoh, and they sang the whole way so that they’d all pull together. We’ve stood " +
              (god.f ? "her" : "him") +
              " where the morning light comes in, so you’ll be able to see the gold from your boat whenever you pass.",
            {
              glow: 1,
            },
          ),
        );
      },
    },
  ];
  if (isThebes) {
    const children = state.kids.filter(
      (child) => child.f && child.at === "home" && child.age >= 8 && !child.spouse,
    );
    if (!state.wife && !state.next2) {
      children.forEach((child) =>
        parts.push({
          t: "Take " + child.n + " as your daughter, and teach her.",
          sub: "She leaves the palace, and can’t follow you to the throne",
          f: () => {
            child.at = "temple";
            clearHeir(child);
            state.next2 = child.id;
            city.god = clamp(city.god + 25, 0, 100);
            city.bond = clamp(city.bond + 14, 0, 100);
            shiftLoyalty("priests", 16);
            shiftLoyalty("family", -6);
            const wantsTemple = child.tr[2] <= 1;
            child.love = clamp(child.love + (wantsTemple ? 8 : -16), 0, 100);
            writeInBook(
              child,
              "Adopted by the God’s Wife of Amun, to follow her one day.",
              "Adopted by the God’s Wife of Amun. She’ll be more powerful than any of her brothers, and I think that she’s worked that out.",
              "Sent to Thebes. The corridors are quieter.",
            );
            note(child.n + " went to Thebes, to become God’s Wife of Amun one day.", "odd");
            return {
              who: "kid" + state.kids.indexOf(child),
              mood: wantsTemple ? "calm" : "hurt",
              text: wantsTemple
                ? "She let me hold the rattle. She says that when I shake it, the god turns round to see who it is. Has he ever turned round for you?"
                : "You asked her about it, and I expect that you asked the priests, and then you told me when it was already decided. I’d have liked it if somebody had asked me.",
            };
          },
        }),
      );
    }
    parts.push({
      t: "What do you make of Padiamun?",
      f: () => {
        const priests = state.fac.priests;
        const wife = state.wife || priests.plot < 22 || city.god > 55;
        if (wife && priests.plot > 30) {
          priests.exposed = 1;
        }
        const warned = wife && priests.plot > 30;
        return answer(
          "calm",
          wife
            ? warned
              ? "He came to me after the evening song and asked what the god would think of a priest who wore a crown. He said it as though it were a riddle, so I laughed, and then I saw that he was waiting for an answer. I’d send somebody to look under his floor."
              : "He looks after the granaries and I look after the god, and we meet at feasts. He’d like it to be the other way round, I think, because nobody has ever sung a hymn to a granary. But I’ve never known him to cheat you."
            : "He’s very busy, Pharaoh, and I don’t see much of him. I’m sure that if there were anything you ought to know, he’d tell you himself.",
          { opts: warned ? askAboutThePlot() : [{ t: "Thank you for telling me.", f: () => null }] },
        );
      },
    });
  } else {
    parts.push({
      t: "What do people pray for here?",
      f: () =>
        answer(
          city.folk < 38 ? "hurt" : "calm",
          city.folk < 30
            ? "They pray for somebody else, Pharaoh. Some of them mean the leader of this city, and some of them mean you. They used to whisper it, but they’ve stopped doing that."
            : city.folk < 45
              ? "They pray for bread, Pharaoh, and when they’ve finished with that, they pray for the tax boat to sink. I’ve told them that we can’t ask the god for that, but I can hear them doing it."
              : [
                  "They pray for children, or for the ones that they’ve got to behave better, and nearly all of them ask for their teeth to stop hurting. The god must be very tired of hearing about teeth.",
                  "They pray for the river, Pharaoh, because if it comes too high it takes the houses, and if it doesn’t come high enough there’s no harvest. They’ll ask for other things once they’ve seen what it does.",
                  "They pray for their mothers, mostly. In a bad year nobody asks for anything except bread, so I’m always glad when I hear somebody ask about their mother’s knees.",
                ][randInt(0, 2)],
          {
            opts: [
              { t: "What would help them?", f: () => whatWouldHelp(city, god) },
              { t: "Tell them that I asked.", f: () => null },
            ],
          },
        ),
    });
  }
  parts.push(askWhoComes(cityIndex));
  parts.push({
    t: "Back to the boat.",
    f: () => null,
  });
  return {
    who: priestWho,
    wall: templeWall(place.id),
    mood: ["pleased", "calm", "hurt"][level],
    text: isThebes
      ? state.wife
        ? "Father, you came! You’ll have to sit on the step, because I’m not allowed to hug anybody while I’m wearing this, and it takes two people to get me out of it."
        : [
            "Come in, Pharaoh. The god has been expecting you, and so have the rest of us, because your boatman began shouting before you’d come round the bend.",
            "You’re welcome here, Pharaoh. We’re nearly family, since I’m married to the god and you’re his child, although I know that it’s easier to visit your family when they haven’t been waiting for you.",
            "I’ve been singing to the god with nothing on his table, Pharaoh. I’ve told him each morning that something would come by evening, and I don’t like saying things to him that aren’t true.",
          ][level]
      : level === 2
        ? "There’s nothing on the table, Pharaoh, and there hasn’t been for some time. We tell " +
          (god.f ? "her" : "him") +
          " every morning that you’ve been kept away by your work, and we hope that it’s true."
        : level === 1
          ? god.g +
            " has been washed and dressed, Pharaoh, so you’ve come at a good time. If you’ll leave your sandals here with mine, I’ll take you in."
          : god.g +
            " must know your voice by now, Pharaoh, because you come more often than some of the priests do. Come in out of the sun.",
    opts: parts.filter((item) => !item.ok || item.ok()),
  };
}

export function godsPassSeason() {
  state.cities.forEach((city, index) => {
    if (city.dead) {
      return;
    }
    const god = godOf(index);
    city.god = clamp(city.god - (hasWholeStatue(city) ? 0.25 : 0.8), 0, 100);
    if (city.god < 16) {
      city.folk = clamp(city.folk - 1.6, 0, 100);
      city.you = clamp(city.you - 1.6, 0, 100);
      if (!city.cursed) {
        city.cursed = 1;
        remembers(index, "templeLeft", 0);
        note("They’re saying at " + CITIES[index].n + " that " + god.g + " has turned away from you.", "bad");
      }
    } else if (city.god > 30) {
      city.cursed = 0;
      forgets(index, "templeLeft");
    }
  });
  if (!state.wife && state.next2 && random() < 0.07) {
    const child = state.kids.find((child2) => child2.id === state.next2);
    if (child && child.age >= 15) {
      state.wife = {
        n: child.n,
        r: "God’s Wife of Amun, your " + (child.sib ? "sister" : "daughter"),
        look: {
          hat: "queen",
          skin: "#c08a55",
          dark: "#a06d3e",
          robe: "#e9d9b0",
          young: 1,
        },
        id: child.id,
      };
      state.next2 = 0;
      shiftLoyalty("priests", 15);
      state.cities[4].bond = clamp(state.cities[4].bond + 20, 0, 100);
      writeInBook(
        child,
        "Is God’s Wife of Amun now.",
        "Is God’s Wife of Amun. I’m told that the priests stand up straighter. I’m not surprised.",
      );
      note(child.n + " is God’s Wife of Amun now.", "good");
    }
  }
}

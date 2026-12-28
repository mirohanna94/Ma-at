// The gods of the cities, their priests and temple visits.
import { clamp } from "../lib/maths.js";
import { note, shiftLoyalty } from "./chronicle.js";
import { answer, writeInBook } from "./family.js";
import { oathProgress } from "./king.js";
import { cheerEveryone, clearHeir, pleaseCity } from "./moods.js";
import { randInt, random } from "./random.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { CITY_GODS, PRIESTS } from "../text/gods.js";
import { templeWall } from "../text/walls.js";

export function godOf(cityIndex) {
  return CITY_GODS[CITIES[cityIndex].id];
}

export function angriestCity() {
  return state.cities.reduce(
    (soFar, city, index) =>
      !city.dead && (state.cities[soFar].dead || city.folk < state.cities[soFar].folk) ? index : soFar,
    0,
  );
}

export function priestOf(cityIndex) {
  const place = CITIES[cityIndex];
  const city = state.cities[cityIndex];
  if (cityIndex === 4 && state.wife) {
    return state.wife;
  }
  const priest = PRIESTS[place.id];
  return {
    n: city.holy || priest.n,
    r: cityIndex === 4 ? "God’s Wife of Amun" : "For " + godOf(cityIndex).g + ", at " + place.n,
    look: {
      hat: priest.hat,
      skin: ["#b5774a", "#a8683c", "#c08a55", "#8f5630"][cityIndex % 4],
      dark: "#8a5330",
      robe: cityIndex === 4 ? "#e9d9b0" : "#f3ead3",
    },
  };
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
              ? "Bread and beer. It’s what everything else is built on, whatever Padiamun tells you. Thank you."
              : god.g +
                  " eats what the farmers eat. It’s a good offering. It’s the ordinary one, but it’s good.",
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
            "You can smell it from the river. " +
              (god.f ? "She" : "He") +
              " will be in a good mood for a month, and so will we.",
          ),
        );
      },
    },
    {
      t: "Gold, a statue, and land to feed it.",
      sub: "Costs 7 gold, 5 stone and 6 grain. It will stand in " + place.n,
      ok: () => !city.statue && state.gold >= 7 && state.stone >= 5 && state.grain >= 6,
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
        city.you = clamp(city.you + 14, 0, 100);
        city.folk = clamp(city.folk + 9, 0, 100);
        note("A golden " + god.g + " stands at " + place.n + " now.", "good");
        return give(
          3,
          40,
          answer(
            "pleased",
            "They pulled " +
              (god.f ? "her" : "him") +
              " up from the river on ropes, singing, and nobody fell over. You’ll see " +
              (god.f ? "her" : "him") +
              " from your boat every time you pass.",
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
                ? "She let me hold the rattle. She says that when I shake it, a god turns round. Is that true?"
                : "You didn’t ask me. You asked her, and you asked mother, and you didn’t ask me.",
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
        return answer(
          "calm",
          wife
            ? priests.plot > 30
              ? "He came to me and asked what the god would think of a priest who wore a crown. I told him the god would laugh. He didn’t. Send somebody to look under his floor."
              : "He runs the granaries and I run the god. He finds that harder than I do."
            : "He’s very busy. I couldn’t possibly say.",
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
            ? "For somebody else, my king. In your chair, or in the leader’s. They aren’t particular."
            : city.folk < 45
              ? "Bread, first. After that, they pray for the tax boat to sink."
              : [
                  "Sons. Daughters. For their teeth to stop hurting.",
                  "For the river. It’s always the river.",
                  "For their mothers, mostly. It’s a good sign when they’ve got time to pray for their mothers.",
                ][randInt(0, 2)],
        ),
    });
  }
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
        ? "Father. You came. Sit on the step, I’m not allowed to hug you while I’m wearing this."
        : [
            "My king. The god knew you were coming. So did the boatman, he shouts.",
            "My king. I’m the god’s wife, so you may think of this as visiting your in-laws.",
            "My king. I’ve been singing to a god with an empty table. He notices. So do I.",
          ][level]
      : level === 2
        ? "The table’s bare, my king. We tell " + (god.f ? "her" : "him") + " that you’re busy."
        : level === 1
          ? god.g + " is awake. Take off your sandals."
          : god.g + " knows your voice by now. Come in, come in.",
    opts: parts.filter((item) => !item.ok || item.ok()),
  };
}

export function godsPassSeason() {
  state.cities.forEach((city, index) => {
    if (city.dead) {
      return;
    }
    const god = godOf(index);
    city.god = clamp(city.god - (city.statue && !city.statue.cut ? 0.25 : 0.8), 0, 100);
    if (city.god < 16) {
      city.folk = clamp(city.folk - 1.6, 0, 100);
      city.you = clamp(city.you - 1.6, 0, 100);
      if (!city.cursed) {
        city.cursed = 1;
        note("They’re saying at " + CITIES[index].n + " that " + god.g + " has turned away from you.", "bad");
      }
    } else if (city.god > 30) {
      city.cursed = 0;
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

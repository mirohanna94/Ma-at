// How each person looks and what they are called on screen.
import { pharaohsCrown } from "../regalia/store.js";
import { COURT_LOOKS } from "../art/faces.js";
import { CHILDHOOD_COURT } from "../events/as-a-child.js";
import { childhoodPerson } from "../rules/childhood.js";
import { findPerson } from "../rules/people-lookup.js";
import { inTheirNames } from "../rules/people-names.js";
import { nameTheHome } from "../palace/name.js";
import { partnerIs } from "../marriage/store.js";
import { medjayIsHere } from "../rules/medjay.js";
import { state } from "../rules/state.js";
import { COURT } from "../text/people.js";

export const TITLES = {
  priest: "High priest",
  general: "Commander",
  governor: "Governor",
  queen: "Queen",
  vizier: "Vizier",
  eyes: "Spymaster",
  scribe: "Scribe",
  trader: "Caravans",
  doctor: "Doctor",
  medjay: "Medjay",
};

export function childLook(child) {
  return {
    hat: child.f ? "girl" : "lock",
    skin: child.f ? "#c08a55" : "#b0703f",
    dark: child.f ? "#a06d3e" : "#8f5630",
    robe: "#f3ead3",
    young: child.age < 15,
  };
}

export function kingLook() {
  if (state.childhood) {
    return childLook({ age: state.childhood.age });
  }
  return {
    hat: pharaohsCrown()?.kind ?? (state.king.f ? "crownf" : "nemes"),
    skin: state.king.from === "took" && state.newHouse === "army" ? "#c98e5e" : "#a8683c",
    robe: "#f3ead3",
    young: state.king.age < 18,
  };
}

export function say(text) {
  return nameTheHome(inTheirNames(text));
}

export function personFor(who) {
  const person = childhoodPerson(who) || findPerson(who);
  if (person) {
    return person;
  }
  if (who.startsWith("kid")) {
    const child = state.kids[+who.slice(3)];
    return {
      n: child.n,
      r:
        (child.f ? "Your daughter" : "Your son") +
        ", " +
        child.age +
        (child.at === "journey" ? ", on the road" : ""),
      look: childLook(child),
      nick: child.nick,
    };
  }
  if (who.startsWith("noble")) {
    const noble = state.cities[+who[5]].noble;
    return {
      n: noble.n,
      r: noble.r,
      look: noble.look || COURT_LOOKS[noble.w] || COURT_LOOKS.governor,
    };
  }
  if (who === "folk") {
    return {
      n: "Somebody in the crowd",
      r: "",
      look: {
        hat: "short",
        skin: "#a8683c",
        robe: "#c98f55",
        bare: 1,
      },
    };
  }
  // The pharaoh, on the day when he swears his oath.
  if (who === "king") {
    return { n: state.king.n, r: "You, in front of everybody", look: kingLook() };
  }
  const official = state.court[who];
  return official
    ? {
        n: official.n,
        r:
          TITLES[who] +
          (state.standIns?.[who]?.reign === state.reign
            ? ", for now"
            : official.from
              ? ", from " + official.from
              : ""),
        look: official.look
          ? {
              ...official.look,
              ...(who === "priest"
                ? {
                    hat: "bald",
                    robe: "#f3ead3",
                  }
                : {}),
            }
          : COURT_LOOKS[who],
      }
    : {
        ...COURT[who],
        n: say(COURT[who].n),
        r: who === "queen" && state.king.f ? "Your " + partnerIs() : COURT[who].r,
        look:
          who === "queen" && state.king.f
            ? {
                hat: "wig",
                skin: "#b5774a",
                robe: "#f3ead3",
              }
            : COURT_LOOKS[who],
      };
}

export function courtOrder() {
  if (state.childhood) {
    return CHILDHOOD_COURT;
  }
  return [
    "priest",
    "general",
    "governor",
    "queen",
    ...state.kids.map((child, index) => (child.at === "home" ? "kid" + index : "")).filter(Boolean),
    "vizier",
    "doctor",
    "eyes",
    "scribe",
    "trader",
    ...(medjayIsHere() ? ["medjay"] : []),
  ];
}

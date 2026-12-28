// The page that says who you are when a game starts in the middle of a reign.
import { ageOf, inWords } from "./childhood.js";
import { OATHS } from "./oaths.js";

const HEARTS_TEXT = {
  loved:
    "When your boat goes by, people come down to the water and hold up their children so that they can see you, and nobody has to tell them to.",
  divided:
    "There are cities where they sing when your boat comes in, and cities where they find something to do indoors. You’ve learned which is which.",
  hated:
    "When your boat goes by, the people on the banks go on with their work and don’t look up, and at court they stop talking when you come into the room.",
};
const STORES_TEXT = {
  full: "The granaries are full, and there’s more gold in the treasury than your scribe can count in a morning.",
  enough: "There’s enough in the granary for now, as long as the river behaves.",
  empty: "You can see the floor of the granary, and there’s hardly any gold to buy more with.",
};
const OLD_WORK = {
  priests: "the high priest",
  army: "the commander of the army",
  gov: "a governor",
};

const yearsOf = (number) => `${inWords(number)} ${number === 1 ? "year" : "years"}`;

function howYouCame({ king, ends, newHouse, sibN }) {
  const before = ends[ends.length - 1].king;
  if (newHouse) {
    return `You weren’t born to it. You were ${OLD_WORK[newHouse]} under ${before}, and now your children are growing up in the palace.`;
  }
  if (king.from === "kin") {
    return `${before} left nobody at home to sit in the chair, so they came and found you.`;
  }
  if (king.from === "took" && sibN) {
    return `You came after ${before}, although it was supposed to be ${sibN}, and the two of you have never talked about it.`;
  }
  return `You grew up in this palace, and you came after ${before}.`;
}

function yourOath({ king }) {
  const swore = `On the day you were crowned you said, “${OATHS[king.oath].n}” `;
  if (king.oath === "giver") {
    return (
      swore + (king.brk || !king.fed ? "Some of them have." : "So far you’ve been able to keep to that.")
    );
  }
  return swore + (king.met ? "You’ve done it, too." : "It isn’t done yet, and people remember.");
}

function yourFamily({ king, consort, kids, heir }) {
  const alive = kids.filter((child) => child.at !== "dead" && child.at !== "gone");
  const each = alive.map((child) => `${child.n}, ${ageOf(child)}`);
  const list = each.length > 1 ? each.slice(0, -1).join("; ") + "; and " + each[each.length - 1] : each[0];
  const next = heir == null ? null : kids[heir];
  return (
    `You’re married to ${consort}, and you have ${alive.length === 1 ? "one child" : inWords(alive.length) + " children"}: ${list}. ` +
    (next && alive.includes(next)
      ? `Everybody knows that ${next.n} comes after you.`
      : "You haven’t told anybody who comes after you.") +
    (king.ill
      ? ` You’ve been ill, and ${consort} watches you when you climb the stairs.`
      : ` You get tired sooner than you used to, and ${consort} has noticed.`)
  );
}

export function alreadyPharaoh(game, { hearts, stores }) {
  const { king } = game;
  return {
    title: `You’re ${king.n}`,
    text: [
      `You’re ${inWords(king.age)}, and you’ve been pharaoh for ${yearsOf(game.year - king.start)}. ${howYouCame(game)}`,
      `${HEARTS_TEXT[hearts]} ${STORES_TEXT[stores]}`,
      yourOath(game),
      yourFamily(game),
    ],
  };
}

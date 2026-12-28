// Choosing names nobody else has, and putting the right names into a line of text.
import { pick } from "./random.js";
import { state } from "./state.js";
import { COURT } from "../text/people.js";

const COURT_SPARE_NAMES = {
  priest: [
    "Menkheperre",
    "Pinedjem",
    "Smendes",
    "Iuwelot",
    "Harkhebi",
    "Herihor",
    "Masaharta",
    "Hornakht",
    "Djedptahankh",
  ],
  general: [
    "Osorkon",
    "Takelot",
    "Namlot",
    "Pashedbast",
    "Tefnakht",
    "Piankh",
    "Wendjebau",
    "Nesuhor",
    "Potasimto",
  ],
  governor: [
    "Ankhefen",
    "Peftjau",
    "Montuemhat",
    "Ibi",
    "Harwa the elder",
    "Nesptah",
    "Petosiris",
    "Harkhuf",
    "Karabasken",
  ],
  vizier: ["Nespakashuty", "Pamiu", "Hor", "Djedkhons", "Paser", "Rahotep", "Neferrenpet", "Padineith"],
  eyes: ["Kheti", "Ruiu", "Tjay the quiet", "Mery", "Mahu", "Ipi", "Sennedjem", "Nebwa"],
  scribe: ["Ankhu"],
};

export function pickName(names) {
  const names2 = names.filter((name) => !state.used.includes(name));
  const choice = pick(names2.length ? names2 : names);
  state.used.push(choice);
  return choice;
}

export function pickCourtName(post) {
  const names = COURT_SPARE_NAMES[post].filter((item) => item !== nameOfPost(post));
  const free = names.filter((item) => !state.used.includes(item));
  const choice = pick(free.length ? free : names);
  state.used.push(choice);
  return choice;
}

// Somebody who used to hold a job. The mark can't be seen. It keeps inTheirNames from giving them their successor's name.
export const formerly = (name) => name[0] + "\u200c" + name.slice(1);

export function inTheirNames(text) {
  if (!text) {
    return text;
  }
  for (const post in state.court) {
    text = text.replaceAll(COURT[post].n, state.court[post].n);
  }
  if (state.reign > 1) {
    text = text.replaceAll("Merytamun", state.consort);
    if (state.king.f) {
      text = text
        .replace(
          /(?<!\b(?:[Mm]y|[Yy]our|[Hh]is|[Hh]er|[Tt]heir|[Tt]he|[Ee]very) )\b([Ff])ather\b(?! and mother)|(?<=\bmy )(f)ather(?= the pharaoh)/g,
          (match, initial) => (initial === "F" ? "Mother" : "mother"),
        )
        .replaceAll("There he is.", "There she is.")
        .replaceAll("as a wife", "as a husband")
        .replaceAll("as a queen", "as a prince")
        .replaceAll(", your wife", ", your husband")
        .replaceAll("She said to tell you that she is asking", "He said to tell you that he is asking")
        .replaceAll("then that she is asking", "then that he is asking");
    }
  }
  return text;
}

export function nameOfPost(post) {
  if (post === "medjay" && state.medjay) {
    return state.medjay.n;
  }
  return inTheirNames(COURT[post] ? COURT[post].n : post);
}

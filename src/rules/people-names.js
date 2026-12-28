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
};

// For those who come from the towns to ask for a place at court.
const TOWN_NAMES = [
  "Ankhpakhered",
  "Besenmut",
  "Nakhtefmut",
  "Nespaneferher",
  "Pamose",
  "Pediese",
  "Wennefer",
  "Bakenkhons",
  "Hori",
  "Butehamun",
  "Panebmontu",
  "Sutimose",
  "Khonsuemheb",
  "Djedmontu",
  "Pakhnum",
  "Nesmontu",
  "Irethoreru",
  "Paneferher",
  "Bakenamun",
  "Djehutyirdis",
  "Nespamedu",
  "Tjaenhesret",
  "Amenhirkhopshef the younger",
  "Pabasa",
  "Espanebdjed",
];

// Names that nobody else has, at least three of them. When all have been used, those from long ago come round again.
export function freeCourtNames(post) {
  const around = [
    ...Object.values(state.court).map((official) => official.n),
    ...state.cities.map((city) => city.noble.n),
    ...state.kids.map((child) => child.n),
    ...state.kin.map((relative) => relative.n),
    state.king.n,
    state.doc?.n,
  ];
  const all = [...TOWN_NAMES, ...(COURT_SPARE_NAMES[post] || [])].filter((name) => !around.includes(name));
  const free = all.filter((name) => !state.used.includes(name));
  return free.length >= 3 ? free : all;
}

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

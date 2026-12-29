// Amounts as people of the time would have counted them. Only what is shown changes: the rules and saved games keep
// their small numbers. Why these amounts: ideas/real-units/README.md.
const UNITS = {
  grain: { one: 400, n: "sacks" },
  gold: { one: 10, n: "deben" },
  stone: { one: 100, n: "blocks" },
  wine: { one: 50, n: "jars" },
  copper: { one: 10, n: "bars" },
  papyrus: { one: 100, n: "rolls" },
  linen: { one: 10, n: "bolts" },
  cedar: { one: 5, n: "beams" },
  acacia: { one: 10, n: "logs" },
  honey: { one: 10, n: "jars" },
  herbs: { one: 10, n: "baskets" },
  myrrh: { one: 10, n: "jars" },
};
export const SACKS_IN_GRAIN = UNITS.grain.one;
const NUMBERS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

export const unitOf = (thing) => UNITS[thing].n;

export const amountOf = (thing, amount) => Math.round(amount * UNITS[thing].one).toLocaleString("en");

// The Egyptians wrote a hundred as a coil of rope.
export const COIL = "𓍢";
export const hundredsOfSacks = (grain) => Math.round((grain * UNITS.grain.one) / 100).toLocaleString("en");

const NUMBER = `\\d+(?:\\.\\d+)?|${NUMBERS.join("|")}`;
const AMOUNT = new RegExp(
  `\\b(?:(${NUMBER}) (to|or|and) )?(${NUMBER}) (more |extra )?(grain|gold|stone|wine|copper|papyrus|linen|cedar|acacia|honey|herbs|myrrh)\\b(?!-)`,
  "g",
);
const valueOf = (number) => (NUMBERS.includes(number) ? NUMBERS.indexOf(number) + 1 : Number(number));

// "Costs 6 grain" becomes "Costs 24 𓍢 of grain".
// "Costs 2 gold" becomes "Costs 20 deben of gold", and "2 to 4 gold" becomes "20 to 40 deben of gold".
export function inUnits(text) {
  return typeof text !== "string"
    ? text
    : text
        .replace(/\b(\d+) jars of wine\b/g, "$1 wine")
        .replace(/The harvest came to (\d+)\./, "The harvest came to $1 grain.")
        .replace(AMOUNT, (whole, low, between, number, more = "", thing) => {
          // Grain is counted in hundreds of sacks, with the coil after it, as in the top corner.
          const shown = (amount) =>
            thing === "grain" ? hundredsOfSacks(valueOf(amount)) : amountOf(thing, valueOf(amount));
          const from = low ? `${shown(low)} ${between} ` : "";
          return `${from}${shown(number)} ${more}${thing === "grain" ? COIL : unitOf(thing)} of ${thing}`;
        });
}

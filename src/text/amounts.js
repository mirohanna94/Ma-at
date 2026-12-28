// Amounts as people of the time would have counted them. Only what is shown changes: the rules and saved games keep
// their small numbers. Why these amounts: ideas/towns-that-learn/README.md.
const UNITS = {
  grain: { one: 400, n: "sacks" },
  gold: { one: 10, n: "deben" },
  stone: { one: 100, n: "blocks" },
  wine: { one: 50, n: "jars" },
};
const NUMBERS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

export const unitOf = (thing) => UNITS[thing].n;

export const amountOf = (thing, amount) => Math.round(amount * UNITS[thing].one).toLocaleString("en");

// The Egyptians wrote a hundred as a coil of rope.
export const COIL = "𓍢";
export const hundredsOfSacks = (grain) => Math.round((grain * UNITS.grain.one) / 100).toLocaleString("en");

const AMOUNT = new RegExp(
  `\\b(\\d+(?:\\.\\d+)?|${NUMBERS.join("|")}) (more |extra )?(grain|gold|stone|wine)\\b(?!-)`,
  "g",
);

// "Costs 2 gold" becomes "Costs 20 deben of gold".
export function inUnits(text) {
  return typeof text !== "string"
    ? text
    : text
        .replace(/\b(\d+) jars of wine\b/g, "$1 wine")
        .replace(/The harvest came to (\d+)\./, "The harvest came to $1 grain.")
        .replace(AMOUNT, (whole, number, more = "", thing) => {
          const amount = NUMBERS.includes(number) ? NUMBERS.indexOf(number) + 1 : Number(number);
          return `${amountOf(thing, amount)} ${more}${unitOf(thing)} of ${thing}`;
        });
}

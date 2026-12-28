// Royal names in hieroglyphs, for the gaps in a scroll. Each is a list of groups, written from the top down.
// Names that aren't here are spelled out by sound, the way scribes wrote foreign names.

const RA = "𓇳";
const SIGNS = {
  Sekhemkhau: ["𓌂", "𓈍", "𓏥"],
  Neferkhau: ["𓄤", "𓈍", "𓏥"],
  Userhat: ["𓄊𓋴", "𓄂", "𓏏"],
  Amenkhau: ["𓇋", "𓏠", "𓈖", "𓈍", "𓏥"],
  Hornefer: ["𓅃", "𓄤"],
  Khaemwast: ["𓈍", "𓅓", "𓋆", "𓏏"],
  Neferure: [RA, "𓄤𓄤𓄤"],
  Khenset: ["𓐍", "𓈖", "𓋴", "𓏏"],
  Maatka: ["𓁦", "𓂓"],
  Ramose: [RA, "𓄟", "𓋴"],
  Pinu: ["𓊪", "𓇋", "𓈖", "𓏌"],
  Khay: ["𓐍", "𓂝", "𓇋𓇋"],
  Siamun: ["𓅭", "𓇋", "𓏠", "𓈖"],
  Meryre: [RA, "𓌻", "𓇋𓇋"],
  Huy: ["𓎛", "𓅱", "𓇋𓇋"],
  Nebre: [RA, "𓎟"],
  Amenhat: ["𓇋", "𓏠", "𓈖", "𓄂", "𓏏"],
  Setna: ["𓋴𓏏", "𓈖", "𓄿"],
  Wah: ["𓎝", "𓎛"],
  Djau: ["𓆓", "𓄿", "𓅱"],
  Paneb: ["𓅮", "𓄿", "𓎟"],
  Nesmut: ["𓄓", "𓅐", "𓏏"],
  Tiaa: ["𓏏", "𓇋", "𓂝", "𓄿"],
  Isetneferet: ["𓊨", "𓏏", "𓄤", "𓏏"],
  Tameret: ["𓇾", "𓌻", "𓂋", "𓏏"],
  Henut: ["𓎛", "𓈖", "𓏌", "𓏏"],
  Baket: ["𓅡", "𓎡", "𓏏"],
  Mutemwia: ["𓅐", "𓏏", "𓅓", "𓊛"],
  Sheri: ["𓈙", "𓂋", "𓇋𓇋"],
  Nubet: ["𓋞", "𓏏"],
  Iaret: ["𓇋", "𓂝", "𓂋", "𓏏", "𓆗"],
};

const SOUNDS = [
  ["kh", "𓐍"],
  ["sh", "𓈙"],
  ["dj", "𓆓"],
  ["tj", "𓍿"],
  ["th", "𓏏𓎛"],
  ["ph", "𓊪𓎛"],
  ["a", "𓄿"],
  ["b", "𓃀"],
  ["d", "𓂧"],
  ["f", "𓆑"],
  ["g", "𓎼"],
  ["h", "𓉔"],
  ["i", "𓇋"],
  ["k", "𓎡"],
  ["l", "𓃭"],
  ["m", "𓅓"],
  ["n", "𓈖"],
  ["o", "𓅱"],
  ["p", "𓊪"],
  ["q", "𓈎"],
  ["r", "𓂋"],
  ["s", "𓋴"],
  ["t", "𓏏"],
  ["u", "𓅱"],
  ["w", "𓅱"],
  ["y", "𓇋𓇋"],
  ["z", "𓊃"],
];

const LONGEST = 7;

export function signsFor(name) {
  if (SIGNS[name]) {
    return SIGNS[name];
  }
  const signs = [];
  let left = name.toLowerCase();
  while (left) {
    const found = SOUNDS.find(([sound]) => left.startsWith(sound));
    if (found) {
      signs.push(found[1]);
    }
    left = left.slice(found ? found[0].length : 1); // "e" was never written
  }
  return signs.slice(0, LONGEST);
}

// "The Osiris", which is how the dead are named, and "true of voice", which is what the judges find them.
export const BEFORE_NAME = ["𓁹", "𓊨"];
export const AFTER_NAME = ["𓐙", "𓊤"];

export const everySign = () =>
  [...Object.values(SIGNS).flat(), ...SOUNDS.map(([, sign]) => sign), ...BEFORE_NAME, ...AFTER_NAME].join("");

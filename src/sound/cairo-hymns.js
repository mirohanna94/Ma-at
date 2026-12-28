// Six hymns as sung in Cairo, written out by Ernest Newlandsmith for Ragheb Moftah between 1926 and 1936.
// The pages are at the Library of Congress. The melodies are traditional, and the arrangement is ours.
//
// Each tune keeps the letters on the page. A number is the length in eighth notes, r is a rest, and | ends a bar of
// four. A tune that starts part way into a bar has a rest in front, so the bars stay in step with the low harp.

// How the written letters move onto the game's own scale, whose thirds sit between major and minor as in the singing.
const FROM_G_TO_C = { D: "G3", E: "A3", F: "B", G: "C", A: "D", B: "E", C: "F", "D'": "G" };
const FROM_LOW_G_TO_C = { D: "G3", E: "A3", F: "B", G: "C", A: "D", Bb: "Ef", C: "F" };
const FROM_B_FLAT_TO_C = { F: "G3", G: "A3", A: "B", B: "C", C: "D", "D'": "E" };
const FROM_G_MINOR_TO_D = { F: "C", G: "D", A: "E", B: "F", C: "G", "D'": "A" };
const FROM_E_MINOR_TO_D = { D: "C", E: "D", F: "E", G: "F", A: "G", B: "A", C: "Bf", "D'": "C5" };

function read(score, scale) {
  return score
    .trim()
    .split(/[\s|]+/)
    .map((written) => {
      const [, letter, beats] = written.match(/^(Bb|[A-Gr]'?)([\d.]+)$/);
      return [letter === "r" ? 0 : scale[letter], Number(beats)];
    });
}

// "We give you greeting with Gabriel", for Advent. loc.gov/item/ihas.200155872, page 3.
const TENTI = `
  r2 F1 F1 | G1 G1 G1 G1 | A1 A1 G1 A1 | B2 r1 C1 | B1.5 A0.5 A1 G1 |
  C1 r1 B2 | A2 G1 A1 | B1 A0.5 C0.5 B0.5 r0.5 B1 | A1 F1 G1 A1 |
  B2 B2 | A2 B1.5 A0.5 | G2 G2 | C2 C2 | D'1.5 C0.5 B1 G1 |
  A1 B1 C1 A1 | B2 r2`;

// "Blessed is he", marked allegro. The same book, page 9.
const ESMAROOT = `
  G2 A1 B1 | A1 G1 F2 | G2 G2 | A1 B1 G1 A1 | B4 |
  C2 D'2 | C3 B1 | C1 D'1 B2 | A2 C1 B1 |
  A3 B1 | G3 A1 | B3 C1 | B4 |
  B3 C1 | B2 B1 C1 | B2 D'2 | C2 D'2 |
  C3 B1 | A4 | B2 C2 | B2 A2 | B1 C1 B2 |
  A2 F2 | G2 A1 B1 | G4 | C2 B2 | A1.5 G0.5 F2 | G4`;

// "Blessed is he who comes", the shorter one, for the Palm Sunday procession. loc.gov/item/ihas.200155901, page 1.
const EVLOGIMENOS = `
  A3 B1 | G1 A1 G2 | A3 B1 | G1 A1 G2 |
  A3 G1 | B2 C1 B1 | A2 B2 | B1.5 A0.5 G2 |
  C3 B1 | C2 B1 C1 | D'2 C1 B1 | B2 G2 |
  A1 B1 A2 | C3 B1 | C2 r2 | C1 B1 C1 D'1 |
  B2 B2 | A1 G1 A1 B1 | A2 G1 F1 | G4 | G2 r2`;

// "Hosanna, son of David", sung after it. The same book, page 14.
const OSANNA = `
  G2 A2 | G2 F2 | G2 r2 | B2 A2 | G2 A2 |
  G2 F1.5 A0.5 | G4 | G2 r2 | G2 A2 | G2 F2 |
  G2 r2 | B2 A2 | G2 A2 | G2 F1 E1 | A3 B1 |
  G3 A1 | F3 G1 | E4 | E2 r1 D1 | G4 |
  A1 B1 A2 | B4 | B2 r1 B1 | C2 D'2 | B2 B2 |
  A1 B2 A1 | G4 | G2 A2 | G2 F2 | G4 |
  B2 A2 | G2 A2 | G2 F1 E1 | A3 B1 | G3 A1 |
  F3 G1 | E2 r2`;

// "Glory to the Father", Doxa Patri, sung near the end of the Liturgy. loc.gov/item/ihas.200155867, pages 84 and 85.
// It comes at the end of a longer hymn, and stops here at its second Alleluia.
const DOXA = `
  r2 F2 | A2 G2 |
  F1 G0.5 A0.5 G0.5 F0.5 E1 | F2 r2 | F1 D1 F1 G1 | A4 | C2 Bb1 A1 |
  Bb2 Bb0.5 C0.5 Bb0.5 A0.5 | G1.5 G0.5 Bb1 A1 | A2 A1 G1 | Bb1 A1 G2 |
  F2 G0.5 A0.5 G1 | A2 F2 | A2 G2 | F1 G0.5 A0.5 G0.5 F0.5 E1 | F2 r2 |
  F1 D1 F1 G1 | A2 r2 | C2 Bb1 A1 | Bb2 Bb0.5 C0.5 Bb0.5 A0.5 | F4 |
  F2 r2 | G3 G1 | G3 G1 | F3 G1 | F0.5 E0.5 D1 E1 F1 |
  G2 A2 | Bb2 G2 | F4 | G1 A1 G2 | A3 Bb1 | A2 C2 |
  Bb3 G1 | Bb2 G2 | F2 G0.5 A0.5 G1 | A2 F2 | A2 G2 |
  F1 G0.5 A0.5 G0.5 F0.5 E1 | F4 | F2 E1 F1 | G4 | G2 r2 | A3 G1 |
  F0.5 E0.5 D1 E1 F1 | G2 A2 | Bb2 G2 | F2 F1 G1 | F0.5 E0.5 D1 E1 F1 |
  G2 A2 | Bb1 A1 G2 | F2 G0.5 A0.5 G1 | A2 F2 | A2 G2 |
  F1 G0.5 A0.5 G0.5 F0.5 E1 | F4`;

// Psalm 150, sung late on Saturday nights. loc.gov/item/ihas.200155871, last page.
// The bar before the last is short on the page, so its last note is held here.
const PSALM = `
  r2 F2 | A3 A1 | B1 r1 F2 | A3 A1 | B1 r1 F2 | A4 | A1 B1 r1 F1 |
  A4 | A1 B1 r1 F1 | A1.5 G0.5 F1 G1 | A2 F2 | E2 F2 | A2 F2 | E1 E1 F1 F1 |
  A2 F1.5 E0.5 | F2 E2 | A2 F2 | E1 D1 E1 F1 | F2 E1 D1 | F1 F0.5 E0.5 F2 | E4`;

// home is the low harp's note, and turn its note in every fourth bar when that is not G. e is the seconds in an eighth
// note, and x how many times the tune goes round. lead says who carries each round, and drum adds a soft frame drum for
// the walking tunes.
export const CAIRO_HYMNS = {
  tenti: { t: read(TENTI, FROM_B_FLAT_TO_C), home: "C", e: 0.36, x: 3, lead: ["flute", "harp", "flute"] },
  esmaroot: {
    t: read(ESMAROOT, FROM_G_MINOR_TO_D),
    home: "D",
    e: 0.3,
    x: 2,
    lead: ["harp", "lyre"],
    drum: 1,
  },
  evlogimenos: {
    t: read(EVLOGIMENOS, FROM_G_TO_C),
    home: "C",
    e: 0.38,
    x: 2,
    lead: ["lyre", "flute"],
    drum: 1,
  },
  osanna: { t: read(OSANNA, FROM_E_MINOR_TO_D), home: "D", e: 0.34, x: 2, lead: ["harp", "flute"] },
  doxa: { t: read(DOXA, FROM_LOW_G_TO_C), home: "G", turn: "C", e: 0.3, x: 1, lead: ["flute"] },
  psalm: { t: read(PSALM, FROM_E_MINOR_TO_D), home: "D", e: 0.4, x: 2, lead: ["lyre", "harp"] },
};

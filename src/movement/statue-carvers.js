// The stone carvers, on the bank beside their own city. The statue comes out of its block from the top down, over as many
// seasons as it takes, and a finished one waits on its sledge until the pharaoh has said where it's going. A giant lies on its back
// behind them, and stays there if its guild is gone.
import { clamp } from "../lib/maths.js";
import { cityModels } from "../art/city-models.js";
import { crewById, crewsOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { blockOf, carvedNext, giantsLying, shareDone, shareInASeason } from "../rules/statues.js";
import { at, bankWork, put, work } from "./bank-work.js";
import { workAt } from "./river-clock.js";
import { drawCarrier, landShows, peopleShow } from "./river-people.js";
import { childrenCopy, skillShown } from "./skill-shown.js";

const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const MONTHS = 4;
// Those who carve, and the giants that lie in a city where nobody does.
const crewsAndGiants = () => {
  const crews = crewsOf("statues");
  const alone = giantsLying().filter(({ city }) => !crews.some((crew) => crew.city === city));
  const cities = [...new Set(alone.map(({ city }) => city))];
  return [...crews, ...cities.map((city) => ({ id: "giant" + city, city }))];
};
const carvers = bankWork(
  "statues",
  [3.9, -3.9, 4.6, -4.6, 5.4, -5.4, 6.2, -6.2, 6.7, 7.2, -7.2, 8.4, -8.4, 9.6, -9.6, 10.8, -10.8, 12, -12],
  crewsAndGiants,
  false,
);

// How each piece is drawn: the model, its size, and how high, wide and deep its block has to be.
const PIECES = {
  pharaoh: { model: "seatedPharaoh", size: 1.9, block: [1.05, 1.02, 1.15] },
  god: { model: "sphinx", size: 1.45, block: [1.0, 0.78, 2.3], stone: "uncutGranite" },
  names: { model: "namingStone", size: 1.35, block: [1.25, 1.02, 0.75] },
  giant: { model: "lyingPharaoh", size: 3.65, block: [2.8, 1.55, 1.15] },
};
const ON_THE_SLEDGE = 0.1;
// Where the stone stands in the yard.
const ALONG = 0.3;
const AWAY = 0.35;
const GIANT = { along: 0, away: 1.35, sledge: [1.7, 1, 2.75] };

export const carversYard = (city) =>
  carvers.places().find((place) => place.city === city) ?? cityModels[city];

// How much has come out of the stone at this moment of the season.
function shareNow(crew, block, month, done) {
  const share = state.stone > 0.3 ? (shareInASeason(crew, block) * (month - 1 + done)) / MONTHS : 0;
  return clamp(shareDone(block) + share, 0, 1);
}

const isGiant = ({ what }) => what === "giant";
/** The giants in this yard, the one that is worked on first: { block, share }. */
function drawGiants(place, giants) {
  const { model, size, block: room } = PIECES.giant;
  const [long, high, deep] = room;
  giants.forEach(({ block, share }, i) => {
    const away = GIANT.away + i * (deep + 0.3);
    put("stoneSledge", place, GIANT.along, away, Math.PI / 2, GIANT.sledge);
    put(model, place, GIANT.along, away, Math.PI / 2, size, ON_THE_SLEDGE);
    const left = high * (1 - share);
    if (left > 0.04) {
      put("uncutStone", place, GIANT.along, away, 0, [long / 0.5, left, deep / 0.56], ON_THE_SLEDGE);
    }
    if (share > 0.03 && share < 1) {
      put("stoneChips", place, -0.7, away - deep / 2 - 0.15, 0.4 + i);
      put("stoneChips", place, 0.8, away - deep / 2 - 0.12, 2 + i);
    }
  });
}

function drawPiece(place, what, share) {
  const { model, size, block, stone = "uncutStone" } = PIECES[what];
  const [wide, high, deep] = block;
  put("stoneSledge", place, ALONG, AWAY, Math.PI / 2, [deep * 0.75, 1, 1.25]);
  // Facing the river, or away from it if they're on the far bank, so that the pharaoh sees the front.
  put(model, place, ALONG, AWAY, 0, size, ON_THE_SLEDGE);
  const left = high * (1 - share);
  if (left > 0.04) {
    put(stone, place, ALONG, AWAY, 0, [wide, left, deep], ON_THE_SLEDGE);
  }
}

// Three on this side of the giant, and one who stands at its head and says what isn't right yet.
function carveGiant(place, share, number, beat) {
  const front = GIANT.away - PIECES.giant.block[2] / 2 - 0.27;
  const job = share < 0.8 ? "maul" : "mould";
  work(place, -0.75, front, [0, 1], job, number, beat);
  work(place, 0, front, [0, 1], share < 0.5 ? "maul" : "chisel", number + 1, beat + 2);
  work(place, 0.7, front, [0, 1], job, number + 2, beat + 4);
}

export function animateCarvers(time) {
  const made = state.carving?.made || [];
  carvers.places().forEach((place, index) => {
    if (!landShows(place.x)) {
      return;
    }
    const crew = crewById(place.id);
    const { month, age } = workAt(place.x);
    const done = clamp(age / A_MONTH, 0.05, 1);
    const block = crew && (blockOf(crew) ?? { what: carvedNext(crew), done: 0 });
    const share = crew ? shareNow(crew, block, month, done) : 0;
    const waiting = made.filter((piece) => piece.at === undefined && piece.city === place.city);
    const giants = [
      ...(crew && isGiant(block) ? [{ block, share }] : []),
      ...giantsLying()
        .filter(({ city }) => city === place.city)
        .map((giant) => ({ block: giant, share: shareDone(giant) })),
      ...waiting.filter(isGiant).map((giant) => ({ block: giant, share: 1 })),
    ];
    drawGiants(place, giants);
    const small = waiting.find((piece) => !isGiant(piece));
    if (small) {
      const { model, size } = PIECES[small.what];
      put(model, place, -1.2, 0.3, 0, size * 0.95, 0.02);
    }
    if (!crew) {
      return;
    }
    const granite = PIECES[block.what].stone === "uncutGranite";
    if (!isGiant(block)) {
      drawPiece(place, block.what, share);
      for (let i = 0; i < 1 + Math.ceil(share * 4); i++) {
        put("stoneChips", place, -0.55 + ((i * 0.43) % 1.2), -0.5 + (i % 2) * 1.05, i * 1.3);
      }
    }
    if (!peopleShow(place.x, 6)) {
      return;
    }
    const number = 3400 + index * 8;
    const skill = skillShown(place);
    const beat = time * 3 * skill.pace + number;
    if (isGiant(block)) {
      carveGiant(place, share, number, beat);
    } else {
      const [wide, , deep] = PIECES[block.what].block;
      // Granite is pounded with round stones and rubbed smooth. Only softer stone takes a chisel.
      const [shapes, breaks, smooths] = granite
        ? ["poundStone", "poundStone", "rubStone"]
        : ["chisel", "maul", "mould"];
      const beside = wide * 0.25 + (granite ? 0.37 : 0.27);
      const front = deep * 0.28 + (granite ? 0.37 : 0.27);
      work(place, ALONG - beside, AWAY, [1, 0], granite && share > 0.6 ? smooths : shapes, number, beat);
      work(place, ALONG + beside, AWAY + 0.05, [-1, 0], share < 0.5 ? breaks : shapes, number + 1, beat + 2);
      work(place, ALONG - 0.1, AWAY + front, [0, -1], share < 0.8 ? breaks : smooths, number + 2, beat + 4);
    }
    work(place, 1.1, -0.45, [-1, 0.6], "write", number + 3, beat);
    childrenCopy(
      place,
      skill,
      { from: giants.length ? [-1.3, -0.4] : [-1.15, 1.42], job: "chisel", thing: "childsStone" },
      time,
    );
    if (!isGiant(block)) {
      const [from, to] = giants.length
        ? [
            [0.95, 0.5],
            [1.55, 0],
          ]
        : [
            [0.75, 0.75],
            [1.4, 1.15],
          ];
      drawCarrier(at(place, ...from), at(place, ...to), number + 4, time, "basket");
    }
  });
}

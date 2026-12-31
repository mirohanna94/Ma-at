// The stone carvers, on the bank beside their own city. The statue comes out of its block from the top down, over as many
// seasons as it takes, and a finished one waits on its sledge until the pharaoh has said where it's going.
import { clamp } from "../lib/maths.js";
import { cityModels } from "../art/city-models.js";
import { crewById } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { blockOf, carvedNext, shareDone, shareInASeason } from "../rules/statues.js";
import { at, bankWork, put, work } from "./bank-work.js";
import { workAt } from "./river-clock.js";
import { drawCarrier, landShows, peopleShow } from "./river-people.js";
import { childrenCopy, skillShown } from "./skill-shown.js";

const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const MONTHS = 4;
const carvers = bankWork(
  "statues",
  [3.9, -3.9, 4.6, -4.6, 5.4, -5.4, 6.2, -6.2, 6.7, 7.2, -7.2, 8.4, -8.4, 9.6, -9.6, 10.8, -10.8, 12, -12],
);

// How each piece is drawn: the model, its size, and how high, wide and deep its block has to be.
const PIECES = {
  pharaoh: { model: "seatedPharaoh", size: 1.9, block: [1.05, 1.02, 1.15] },
  god: { model: "sphinx", size: 1.45, block: [1.0, 0.78, 2.3], stone: "uncutGranite" },
  names: { model: "namingStone", size: 1.35, block: [1.25, 1.02, 0.75] },
};
const ON_THE_SLEDGE = 0.1;
// Where the stone stands in the yard.
const ALONG = 0.3;
const AWAY = 0.35;

export const carversYard = (city) =>
  carvers.places().find((place) => place.city === city) ?? cityModels[city];

// How much has come out of the stone at this moment of the season.
function shareNow(crew, block, month, done) {
  const share = state.stone > 0.3 ? (shareInASeason(crew, block) * (month - 1 + done)) / MONTHS : 0;
  return clamp(shareDone(block) + share, 0, 1);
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

export function animateCarvers(time) {
  carvers.places().forEach((place, index) => {
    if (!landShows(place.x)) {
      return;
    }
    const crew = crewById(place.id);
    if (!crew) {
      return;
    }
    const { month, age } = workAt(place.x);
    const done = clamp(age / A_MONTH, 0.05, 1);
    const block = blockOf(crew) ?? { what: carvedNext(), done: 0 };
    const share = shareNow(crew, block, month, done);
    drawPiece(place, block.what, share);
    const waiting = (state.carving?.made || []).find(
      (piece) => piece.at === undefined && piece.city === crew.city,
    );
    if (waiting) {
      put(PIECES[waiting.what].model, place, -1.2, 0.3, 0, PIECES[waiting.what].size * 0.95, 0.02);
    }
    for (let i = 0; i < 1 + Math.ceil(share * 4); i++) {
      put("stoneChips", place, -0.55 + ((i * 0.43) % 1.2), -0.5 + (i % 2) * 1.05, i * 1.3);
    }
    if (!peopleShow(place.x, 6)) {
      return;
    }
    const number = 3400 + index * 8;
    const skill = skillShown(place);
    const beat = time * 3 * skill.pace + number;
    const [wide, , deep] = PIECES[block.what].block;
    // Granite is pounded with round stones and rubbed smooth. Only softer stone takes a chisel.
    const granite = PIECES[block.what].stone === "uncutGranite";
    const [shapes, breaks, smooths] = granite
      ? ["poundStone", "poundStone", "rubStone"]
      : ["chisel", "maul", "mould"];
    const beside = wide * 0.25 + (granite ? 0.37 : 0.27);
    const front = deep * 0.28 + (granite ? 0.37 : 0.27);
    work(place, ALONG - beside, AWAY, [1, 0], granite && share > 0.6 ? smooths : shapes, number, beat);
    work(place, ALONG + beside, AWAY + 0.05, [-1, 0], share < 0.5 ? breaks : shapes, number + 1, beat + 2);
    work(place, ALONG - 0.1, AWAY + front, [0, -1], share < 0.8 ? breaks : smooths, number + 2, beat + 4);
    work(place, 1.1, -0.45, [-1, 0.6], "write", number + 3, beat);
    childrenCopy(place, skill, { from: [-1.15, 1.42], job: "chisel", thing: "childsStone" }, time);
    drawCarrier(at(place, 0.75, 0.75), at(place, 1.4, 1.15), number + 4, time, "basket");
  });
}

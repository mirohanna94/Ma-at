// How building stone gets from the quarry at Aswan to where people build. It's far too heavy for a donkey or a felucca, so
// what is cut waits at the quarry until one of the pharaoh's cedar boats has room. Why these numbers: ideas/cargo-boats/README.md.
import { CITY_SPOTS, SITE_SPOTS, WORK_SPOTS } from "../map/geography.js";
import { chanceOfSinking, FIRST_BOATS, fleet, loadOf, monthsAway, sink, tripsWithHerSail } from "./boats.js";
import { journeysWithSails } from "../guilds/benefits.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { MONTHS } from "./time.js";
import { stoneByBoat } from "./towns.js";

export const TRIPS = 11; // for each boat in a season, if she carries nothing else
export const BLOCKS_A_TRIP = 36; // small ones, in the two stacks on her deck
const SAFER = 0.5; // she comes home empty, so she's in danger for half of the time
export const BLOCKS_IN_ONE = 100; // blocks in one stone, as in src/text/amounts.js

const hundredths = (number) => Math.round(number * 100) / 100; // whole blocks
const A_TRIP = BLOCKS_A_TRIP / BLOCKS_IN_ONE;

// Missing in games saved before stone had to be fetched.
export const waitingAtQuarry = () => state.atQuarry || 0;

// Goods that set off when the season began come first, and she fetches stone in the months that are left.
const tripsOf = (boat) => {
  const stuck = loadOf(boat) && !monthsAway(boat); // she's shut in a harbour with last season's load
  return stuck || boat.waits
    ? 0
    : (TRIPS * journeysWithSails() * tripsWithHerSail(boat) * stoneByBoat() * (MONTHS - monthsAway(boat))) /
        MONTHS;
};
// Before anything has been carried, nobody has counted the boats yet, and only the father's are there.
const roomOnBoats = () =>
  A_TRIP *
  (state.fleet
    ? state.fleet.boats.reduce((sum, boat) => sum + tripsOf(boat), 0)
    : FIRST_BOATS.length * TRIPS * journeysWithSails() * stoneByBoat());

// How much stone reaches the builders this season if this much is cut, and how much is left at the quarry.
export function stoneComing(cut) {
  const ready = waitingAtQuarry() + cut;
  const comes = hundredths(Math.min(ready, roomOnBoats()));
  return { comes, waits: hundredths(ready - comes) };
}

// The boats that go to and fro between the quarry and the builders now, for the river and for what is said about them.
export const fetchesStone = (boat) =>
  !loadOf(boat) && !boat.waits && !!(waitingAtQuarry() || state.at.quarry);
export const stoneBoats = () => (state.fleet ? state.fleet.boats.filter(fetchesStone) : []);

// Where she was going: the palace, or the city nearest to what is being built.
function goal() {
  const site = state.site && SITE_SPOTS[state.site.at];
  const nearness = (city) => Math.abs(CITY_SPOTS[city].x - site.x);
  return site
    ? CITY_SPOTS.map((_, city) => city)
        .filter((city) => !state.cities[city].dead && !state.cities[city].held)
        .sort((one, other) => nearness(one) - nearness(other))[0]
    : "palace";
}

// As a season ends. Gives back what has arrived. If a boat goes down, only that trip's blocks are lost with her, but the rest of
// her trips are never made.
export function fetchStone(cut) {
  let left = waitingAtQuarry() + cut;
  let came = 0;
  if (left > 0) {
    for (const boat of [...fleet().boats]) {
      const most = tripsOf(boat) * A_TRIP;
      let brings = Math.min(left, most);
      if (!brings) {
        continue;
      }
      const months = (MONTHS * brings) / (TRIPS * journeysWithSails() * stoneByBoat() * A_TRIP);
      if (state.turn >= (fleet().calm || 0) && random() < chanceOfSinking(boat) * SAFER * months) {
        const lost = hundredths(Math.min(A_TRIP, brings));
        brings = random() * (brings - lost);
        left -= lost;
        const load = { id: `stone-${state.turn}`, metal: "stone", n: lost, to: goal(), months: 1, of: 1 };
        sink({ ...load, from: WORK_SPOTS.quarry[0] }, boat);
      }
      came += brings;
      left -= brings;
    }
  }
  state.atQuarry = hundredths(left);
  return hundredths(came);
}

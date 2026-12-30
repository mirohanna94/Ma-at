// Each of those who live in the palace has one evening a month for you, like the family (src/evening/visits.js).
import { evenings } from "../evening/hosting.js";
import { nameOfPost } from "../rules/people-names.js";
import { state } from "../rules/state.js";
import { monthsSpent } from "../rules/time.js";

const monthNow = () => state.turn * 10 + monthsSpent();

// `sits` marks the evening, and gives back whether there was one this season already.
export function peopleHeard(post) {
  const known = evenings().with;
  const key = "home-" + post + "-" + nameOfPost(post);
  return {
    isUp: known[key] !== monthNow(),
    sits: () => {
      const again = known[key] !== undefined && Math.floor(known[key] / 10) === state.turn;
      known[key] = monthNow();
      return again;
    },
  };
}

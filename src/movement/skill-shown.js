// How the pharaoh sees what people know. Beginners are slow and spoil a lot, so little of what they make is lying about. Each
// season their hands get surer and the pile grows. Once they have practised for long enough, their children sit beside them
// and copy what they do. While there is a school, there are more children, and somebody who shows them.
import { allGuilds } from "../guilds/guilds.js";
import { TRADES } from "../guilds/trades.js";
import { crewById } from "../rules/city-crews.js";
import { shopShare, shopSkill } from "../rules/workshops.js";
import { put, work } from "./bank-work.js";

const STEPS = ["other", "good", "taught", "best"];
const FIRST_PERSON = 52000; // tells these children apart from everybody else
const ONE = { step: 3, share: 1, pace: 1, children: 0, teacher: false };

/**
 * `step` is 0 for beginners, 1 for people who have practised, 2 for a school and 3 for a guild. `share` is how much they make,
 * next to a guild, and `pace` how quickly their hands move.
 */
export function skillShown({ id }) {
  const crew = crewById(id);
  if (!crew?.place) {
    return ONE;
  }
  const { place, city } = crew;
  const step = STEPS.indexOf(shopSkill(crew, place));
  const share = shopShare(crew, place);
  const learning = allGuilds().some(
    (guild) => guild.city === city && guild.how === "learning" && TRADES[guild.trade].best.includes(place),
  );
  const children = learning ? 4 : [0, 2, 3, 0][step];
  return { step, share, pace: 0.45 + 0.55 * share, children, teacher: learning || step === 2 };
}

/**
 * Children in a row, facing `faces`, who do what the grown people do, a moment later. `thing` lies in front of each of them.
 * `from` is where the first one sits.
 */
export function childrenCopy(
  place,
  { children, teacher },
  { from, faces = [0, -1], job = "mould", thing },
  time,
) {
  const [along, away] = from;
  const first = FIRST_PERSON + place.id * 8;
  for (let i = 0; i < children; i++) {
    const [x, z] = [along + i * 0.3, away + (i % 2) * 0.1];
    if (thing) {
      put(thing, place, x + faces[0] * 0.2, z + faces[1] * 0.2, i * 0.5, 0.6);
    }
    // Now and then one of them stops to look at how it should be done.
    const looks = Math.sin(time * 0.35 + i * 2.3 + place.id) > 0.72;
    work(place, x, z, faces, looks ? "watch" : job, first + i, (time - 0.5 - i * 0.2) * 2.2, {
      child: true,
      eases: true,
    });
  }
  if (teacher) {
    work(place, along + children * 0.3 + 0.05, away, [-1, faces[1] * 0.3], "talk", first + 7, time * 3);
  }
}

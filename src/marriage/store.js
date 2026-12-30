// What is remembered about the pharaoh's marriages, and the people in them. Kept in state.marriage, for one reign at a time.
// The great wife (or the husband) is still the "queen" of the rest of the game. Everybody here is somebody beside them.
import { heirsAlive } from "../rules/family.js";
import { nameOfPost } from "../rules/people-names.js";
import { heShe, HeShe, himHer, hisHer } from "../rules/pronouns.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";

export const DANGER = 50; // a grudge this deep ends in a plot, unless something is done about it

// Missing in older saves, and at the start of a reign.
export function ours() {
  if (!state.marriage || state.marriage.reign !== state.reign) {
    state.marriage = { reign: state.reign, people: {} };
  }
  state.marriage.people ||= {};
  return state.marriage;
}

export const partner = () => state.pers.queen;
export const partnerSays = (lines, f) => lineFor(partner(), lines)?.(f);
export const guarded = () => is(partner(), "guarded");
export const noHeir = () => !heirsAlive().length;

// Whether the pharaoh and the partner of now could ever have a child. Neither of them is told.
export const cannotHaveChild = () => !!ours().noChild;
// She rules by herself, and her brother has the place at court that a husband would have.
export const rulesAlone = () => !!ours().alone;
export const partnerIs = () => (rulesAlone() ? "brother" : state.king.f ? "husband" : "wife");

const PREFIX = "wed-";
export const speakerOf = (key) => PREFIX + key;
export const marriagePerson = (who) => state.marriage?.people?.[who.slice(PREFIX.length)] || null;
export const isMarriagePerson = (who) => who.startsWith(PREFIX);

export const childOf = (id) => state.kids.find((child) => child.id === id);
export const secondsChild = () => childOf(ours().child);
export const secondIsHere = () => !!ours().second;

// Who speaks as a child's mother.
export function motherOf(child) {
  const { people, second, raise } = ours();
  return child?.mother && second && raise !== "meant" && people.second?.n === child.mother
    ? speakerOf("second")
    : "queen";
}

// The names and small words that the lines need.
export function words(child = secondsChild(), more) {
  const { people } = ours();
  return {
    wife: nameOfPost("queen"),
    second: people.second?.n,
    brother: people.brother?.n,
    ...(child && {
      child: child.n,
      age: child.age,
      he: heShe(child),
      him: himHer(child),
      his: hisHer(child),
      He: HeShe(child),
      His: child.f ? "Her" : "His",
      boy: child.f ? "girl" : "boy",
    }),
    ...more,
  };
}

export function changeGrudge(change) {
  const story = ours();
  story.grudge = Math.max(0, Math.min(100, (story.grudge || 0) + change));
}

export const inDanger = () => !ours().peace && (ours().grudge || 0) >= DANGER;

// It's over, and nobody will come up the stairs.
export function makePeace() {
  Object.assign(ours(), { peace: 1, grudge: 0 });
  Object.assign(state.fac.family, { plot: 0, exposed: 0, clue: 0 });
}

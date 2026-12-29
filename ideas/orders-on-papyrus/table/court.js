// People from court come in while you're giving out the work, and each of them wants somebody sent somewhere. Whether they mean well
// is decided at the start of each game. You're never told: you hear it in how they talk, and you can see it in whom they ask for.
// In the game this would be src/rules/agendas.js with the real people, their real feelings and their own faces.
import { JOBS } from "./ink.js";
import {
  canFeed,
  cannotGo,
  crewsAt,
  groupName,
  guildOf,
  harvestOf,
  cityOf,
  isBest,
  isOpen,
  state,
} from "./season.js";
import { newVizier, vizier, whatIsHidden } from "./vizier.js";

const COURT = [
  {
    who: "general",
    face: "official",
    job: JOBS.indexOf("Train soldiers"),
    fond: "Forgive me for coming in while you’re working, my lord. If I may suggest it, give me the {people} this season. I’d rather train too many men than come asking for them once Kush is at Elephantine.",
    cold: "They told me that you were giving out the season’s work, so I came before it was finished without me. You’ll want the {people} in the barracks. Your father never made me ask twice.",
  },
  {
    who: "priest",
    face: "gatekeeper",
    job: JOBS.indexOf("Build a temple"),
    fond: "My lord, I’ve just come from the god and I’ll only keep you a moment. Would you send the {people} to the temple? The masons are good, but there are too few of them, and I’d like you to see the roof go on yourself.",
    cold: "I hope that I’m not disturbing Pharaoh’s writing. The god is still waiting for his roof, and all of Thebes can see him waiting. The {people} would do. It’s for you to decide how long he should be kept.",
  },
  {
    who: "canals",
    face: "gatekeeper",
    job: JOBS.indexOf("Mend the canals"),
    fond: "May I, my lord? I walked along the big canal this morning and came home muddy to the knees. Send the {people} to dig it out before the water rises. Nobody will ever thank you for it except me.",
    cold: "I’m sure that your vizier has thought of everything, so I’d only mention the canals. The {people} could be spared, I’m told, and then nobody could say afterwards that I hadn’t mentioned it.",
  },
  {
    who: "governor",
    face: "mesu",
    job: JOBS.indexOf("Tend the vines"),
    fond: "Great lord, I won’t sit down, I’ve the road all over me. Give the vines to the {people} this season if you can. It’s been a hard year at home, and people would remember who sent them the wine.",
    cold: "How well you look, great lord. Everybody says so. If I were asked, and I know that I wasn’t, I’d send the {people} to the vines. They’ve so little to do at home, and I hear that you like to keep people busy.",
  },
];
const ANSWERS = {
  fond: {
    yes: "Thank you, my lord. I’ll go and tell them myself, before it gets dark.",
    no: "As you like, my lord, and I won’t ask again this season. You look tired.",
  },
  cold: {
    yes: "Pharaoh is wise. I’ll see to it that people hear whose idea it was.",
    no: "Of course. I’ll remember that I asked.",
  },
};
export const courtFaces = COURT.flatMap(({ face }) => [
  `face-${face}-calm.webp`,
  `face-${face}-pleased.webp`,
]);

const fond = {};
export function newCourt() {
  // Two of the four mean well, whoever they are this time.
  const shuffled = COURT.map(({ who }) => [Math.random(), who]).sort(([a], [b]) => a - b);
  shuffled.forEach(([, who], place) => (fond[who] = place < 2));
  newVizier();
  if (vizier === "army") {
    // Then the commander has turned against you, and somebody else means well.
    fond.general = false;
    fond.governor = true;
  }
}
newCourt();

// Whoever likes you may come and tell you what they saw, if something is wrong with the plan. Never what it means.
const SEEN = {
  gold: "My lord, I was at the quay when the last gold came in, and it took four men to carry it. The scroll makes it sound like a purse. I’d have the {people} home again, at least until somebody has counted it.",
  army: "My cousin keeps the gate at Elephantine, my lord, and nothing has come down from Kush all year but ebony and monkeys. I only mention it because the {people} are learning to fight when they should be sowing.",
};
function whoSawIt() {
  const hidden = whatIsHidden();
  const friend = hidden && COURT.find(({ who }) => fond[who] && who !== "general");
  return friend
    ? {
        face: friend.face,
        job: null,
        crew: hidden.crew,
        text: SEEN[hidden.kind].replace("{people}", groupName(hidden.crew)),
        answers: ANSWERS.fond,
      }
    : null;
}

let next = Math.floor(Math.random() * COURT.length);
// Somebody with something to ask for, or null. A friend asks for people who are good at it or won't be missed in the fields. The
// others ask for the farmers whom you can least spare.
export function whoComesIn() {
  const warning = Math.random() < 0.7 && whoSawIt();
  if (warning) {
    return warning;
  }
  for (let turn = 0; turn < COURT.length; turn++) {
    const { who, face, job, ...lines } = COURT[(next + turn) % COURT.length];
    const kind = fond[who] ? "fond" : "cold";
    const costs = (crew) => harvestOf(cityOf(crew)) - harvestOf(cityOf(crew), crew);
    const can = state.jobs
      .flatMap((at, crew) =>
        at === null && isOpen(job) && !cannotGo(crew, job) && canFeed(crew, job) ? [crew] : [],
      )
      .sort((a, b) =>
        fond[who]
          ? costs(a) - (isBest(a, job) ? 5 : 0) - (costs(b) - (isBest(b, job) ? 5 : 0))
          : !!guildOf(a) - !!guildOf(b) || costs(b) - costs(a),
      );
    if (can.length && crewsAt(job).length < 2) {
      next += turn + 1;
      const [crew] = can;
      return {
        face,
        job,
        crew,
        text: lines[kind].replace("{people}", groupName(crew)),
        answers: ANSWERS[kind],
      };
    }
  }
  return null;
}

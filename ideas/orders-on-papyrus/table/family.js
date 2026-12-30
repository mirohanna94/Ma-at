// In the evening, once the season is sealed, somebody at home may ask you for something. What they ask for shows what they're like. If
// you say yes, your vizier works it into the next plan. In the game it would follow from their feelings, their traits and their age.
import { JOBS } from "./ink.js";
import { isOpen } from "./season.js";

const FAMILY = [
  {
    who: "your wife",
    face: "wife",
    work: "Tend the vines",
    text: "You look as if you’d written it all yourself. When it’s time for the next one, could somebody go to the vines? We’ve had the same sour wine since the flood, and I’d like to have your sisters here without having to apologise for it.",
    yes: "Thank you. I’ll remind you, because you’ll forget.",
    no: "Then they’ll have to drink what we have. Come and eat.",
  },
  {
    who: "your wife",
    face: "wife",
    work: "Train soldiers",
    text: "My brother was here while you were writing. He says that the barracks are half empty, and that it worries him. He does so well with soldiers, and I thought that you might send him a few more. It would mean a great deal to me.",
    yes: "He’ll be so pleased. I’ll let him know tonight, before anybody else does.",
    no: "I’ll tell him that you thought about it.",
  },
  {
    who: "your daughter",
    face: "child",
    work: "Carve statues",
    text: "Father, can you have a statue made of the cat? A big one, by the door. The man with the hammer said that he’d need people for it, and that only you can send people.",
    yes: "I’ll tell her! She has to sit still for it, but I’ll hold her.",
    no: "But you’ve got so many people.",
  },
  {
    who: "your son",
    face: "son",
    work: "Build a temple",
    text: "I read your father’s name on four walls today, and I looked for yours. I’m not saying that you’ve done less than he did, Father. I’m only asking who’s building the temple, and whether there could be more of them.",
    yes: "Then I’ll have something to read to my own children.",
    no: "I understand. I only wanted to know that you’d thought of it.",
  },
];
export const familyFaces = ["wife", "child", "son"].flatMap((face) => [
  `face-${face}-calm.webp`,
  `face-${face}-pleased.webp`,
]);
let evenings = Math.floor(Math.random() * FAMILY.length);
export function whoAsksAtHome() {
  const { work, ...one } = FAMILY[evenings++ % FAMILY.length];
  const job = JOBS.indexOf(work);
  return isOpen(job) ? { ...one, job, home: true, answers: { yes: one.yes, no: one.no } } : null;
}

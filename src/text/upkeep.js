// Words about buildings and statues that wear away, and about looking after them.
import { SITE_BY_ID } from "../map/sites.js";

const KIND = {
  pyramid: "the pyramid",
  temple: "the temple",
  obelisks: "the obelisks",
  fort: "the fort",
  quay: "the quay",
};

// "the temple at the mouth of the western road"
export function nameOfMonument(thing) {
  if (!thing.type) {
    return "the great Osiris at Abydos";
  }
  const place = SITE_BY_ID[thing.at].n.replace("The landing at ", "").replace("The landing in ", "");
  return KIND[thing.type] + " at " + place.replace(/^The /, "the ");
}

export const CARE = {
  // What it looks like now, by how worn it is. Osiris has his own.
  looks: {
    pyramid: [
      "",
      "The gold is gone from the top, and some of the white stone has slipped.",
      "People have been carrying off the white stone, and the rows behind it are sliding.",
      "It’s a heap. From the river you’d take it for a hill.",
    ],
    temple: [
      "",
      "The paint is flaking, and sand is coming in at the door.",
      "The roof has fallen in, and the front is cracked from top to bottom.",
      "There are a few pillars, and somebody keeps goats between them.",
    ],
    obelisks: [
      "",
      "The gold has been picked off the points, and one of them has begun to lean.",
      "One has fallen and broken. The other is thinking about it.",
      "They’re both down, and you have to walk round to read them.",
    ],
    fort: [
      "",
      "Every rain takes a little more of the mud brick.",
      "The walls are half melted. A goat could get over them, and several have.",
      "You can still see where the walls were. No enemy would notice them.",
    ],
    quay: [
      "",
      "The planks are going grey, and some of them are loose.",
      "Half the planks are gone, and the river has washed out behind the stones.",
      "The stones have slid into the river, and the boats go somewhere else.",
    ],
    osiris: [
      "He stands outside Abydos, and everybody who comes to be near him comes past here first.",
      "His colours are coming off in the wind.",
      "There’s no colour left on him, and the top of his crown is gone.",
      "His head is lying in the sand in front of him.",
    ],
  },
  torn: "They went at it with axes and fire, and it was done by people who had never cut a stone before.",
  down: (foe) => capital(foe) + " pulled him over with ropes and broke him where he fell.",
  kept: "People live beside it and look after it.",
  keptOsiris: "People live beside him and look after him.",
  keep: "Keep people here to look after it",
  keepOsiris: "Keep people here to look after him",
  keepCost: "Costs 1 stone at every flood",
  stop: "Send its people home",
  stopOsiris: "Send his people home",
  mend: "Mend it",
  mendOsiris: "Mend him",
  raise: "Put him back together",
  osirisName: "The great Osiris",
  held: "Nobody can work there while the city is in enemy hands.",
};

const capital = (text) => text[0].toUpperCase() + text.slice(1);

// Said over the map while a city is being taken. How they come depends on who they are, and how it ends on the battle.
export const RAID = {
  coming: "{foe} are coming!",
  comescharge: "The archers of {city} shoot as fast as they can",
  comesarrows: "They stop, and let their arrows fly",
  comeswall: "They lock their shields and beat on them",
  clash: "The guard of {city} tries to hold them",
  pairs: "They have broken through. Now it is one man against another",
  roofs: "They are fighting on the roofs of {city}",
  duel: "",
  lastMan: "One man of the guard is still standing",
  backToBack: "The last of the guard stand back to back",
  rout: "The guard breaks, and runs for the gate",
  breaking: "{foe} are tearing the city down",
  osiris: "{foe} have ropes round the great Osiris",
};

export const UPKEEP_NOTES = {
  worse: {
    2: (thing) =>
      capital(nameOfMonument(thing)) + (thing.type === "obelisks" ? " are" : " is") + " crumbling.",
    3: (thing) =>
      capital(nameOfMonument(thing)) + (thing.type === "obelisks" ? " have" : " has") + " fallen into ruin.",
  },
  mended: (thing) => "The masons mended " + nameOfMonument(thing) + ".",
  raised: "Osiris stands at Abydos again.",
  noStone: (thing) => "There was no stone for the people who look after " + nameOfMonument(thing) + ".",
  pulledDown: (foe) => capital(foe) + " pulled down the great Osiris at Abydos.",
  brokenInto: (foe, thing) => capital(foe) + " broke up " + nameOfMonument(thing) + ".",
};

// The overseer of works comes once a building starts to come apart.
export const CRUMBLES = {
  own: "I took a boat past {thing} last week, Pharaoh, and I’m sorry to say that it’s crumbling. {look} It was finished in your own time. Nobody has done anything wrong there, but nobody has done anything at all, and that’s enough. The salt comes up out of the ground and the sand comes in off the desert, and neither of them ever takes a day off.",
  others:
    "I took a boat past {thing} last week, Pharaoh, and I’m sorry to say that it’s crumbling. {look} I know that you didn’t build it. The people who live near it have stopped expecting anybody to come.",
  osiris:
    "I’ve walked up from Abydos to tell you about the great Osiris, Pharaoh. {look} We wash his feet each morning, because that’s as high as we can reach. People bring their children to be shown him, and last month I heard a boy ask his mother who the old man was.",
  ask: {
    t: "Why does it happen?",
    text: "Because everything wants to lie down, Pharaoh. A wall has to be told every year to stay up. My teacher used to say that nobody has ever finished a building, and that some people have only stopped working on it.",
  },
  mend: {
    t: "Mend it.",
    text: "I’ll have ropes and baskets there before the moon changes. They’ll be glad to hear hammers again.",
  },
  mendAndKeep: {
    t: "Mend it, and leave people there to look after it.",
    text: "Then I’ll choose people who’ll quarrel with the sand every morning, Pharaoh, and who’ll enjoy it. A few families are enough, if they stay.",
  },
  leave: {
    t: "Let the sand have it.",
    text: "As you say, Pharaoh. It’s patient. It won’t mind that we made it wait.",
  },
};

// After the enemy has gone home again, somebody from Abydos comes about the pieces.
export const PIECES = {
  text: "We’ve been out in the sand in front of the temple for nine days, my lord, and we’ve been picking up Osiris. We have most of him. It’s poor work that they did, because none of them had ever cut stone, and they hit him wherever they could reach. There’s one hand that we can’t find. My mother says that it’s all right, because he’s been through this before.",
  ask: {
    t: "What does she mean?",
    text: "His brother cut him into pieces and threw them about Egypt, my lord, and his wife went round and gathered them all up. That’s why he’s at Abydos. She means that he’s the one god who’d know what to do about it.",
  },
  raise: {
    t: "Then we’ll do what Isis did. Put him back together.",
    text: "Thank you, my lord. We’ll use pins of copper, and there’ll be lines on him where the pieces meet. I hope that you won’t have them painted over. I’d like people to see that he was mended.",
  },
  later: {
    t: "Cover the pieces, and wait until there’s stone to spare.",
    text: "We’ll put matting over him, my lord, and somebody will sit with him at night. You can tell us when it’s time.",
  },
};

// What the leader of Abydos says when asked about the god, on the day the city is lost.
export const OSIRIS_FALLS =
  "They went for the great one outside the walls before they’d even finished with the houses. They climbed up on each other’s shoulders and got ropes round his neck, and forty of them pulled, and he came down on his face. Then they went at him with axes. They didn’t know how to do it, Pharaoh, and that was the worst thing about it. A mason would have been finished in an hour. They were still hitting him when it got dark.";

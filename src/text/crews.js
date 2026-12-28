// Words for the crews that get better at their work.
export const CREW_NAMES = { quarry: "The quarry crew", site: "The builders" };

export const CREW_LEVELS = ["", "Practiced crew", "Skilled crew", "Elite crew"];

// `better` and `worse` are found by the level the crew has just reached.
export const CREW_LINES = {
  quarry: {
    better: [
      "",
      "The quarry crew at Swenet has found its rhythm. Fewer blocks crack.",
      "The quarry crew at Swenet can hear where a stone will split. They bring much more of it.",
      "Nobody alive cuts stone like the crew at Swenet. Their children play at it.",
    ],
    worse: [
      "Nobody at Swenet remembers how the old crew cut stone.",
      "Most of the skill at the Swenet quarry has gone.",
      "The quarry crew at Swenet isn’t what it was.",
    ],
    wanted:
      "Before we count spears, Pharaoh. That crew at Swenet. They swing a hammer from sunrise to dark, and they do what they’re told the first time. I want a hundred of them.",
    keep: "No. They stay with the stone.",
    home: "Your stonecutters are back at Swenet. One of them told me my wall was crooked. We were being shot at from it.",
    fewer:
      "Some of your stonecutters aren’t coming back to Swenet. The old one who listened to the rock was at the front. I didn’t know which one he was until they told me.",
  },
  site: {
    better: [
      "",
      "Your builders have stopped getting in each other’s way.",
      "Your builders have learned the work. The walls go up straight, and much faster.",
      "Your builders are the best in the Two Lands. They argue about corners at supper.",
    ],
    worse: [
      "Your builders have forgotten what they knew.",
      "Most of your good builders are gone.",
      "Your builders aren’t what they were.",
    ],
    wanted:
      "Before we count spears, Pharaoh. Those builders of yours. They can put a wall up in a night, and none of them is afraid of a ladder. I want a hundred of them.",
    keep: "No. They stay with the building.",
    home: "Your builders are home. They put a wall around the camp every night. By the end it had a gate with a carving on it.",
    fewer:
      "Some of your builders aren’t coming home. They were on the wall when it was rushed. They’d built it well. There just weren’t enough of us on it.",
  },
};

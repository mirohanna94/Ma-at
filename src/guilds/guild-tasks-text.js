// Words for the work that a guild leads and other people help with (guild-tasks.js).
export const TASKS = {
  works: {
    wall: "Wall {city}",
    rebuild: "Put {city} up again",
    n: "The builders’ guild",
    nothing: "Tap a city on the map, and the builders can wall it or put it up again.",
    helping: "carry bricks for them",
  },
  shipyard: {
    n: "Build a cedar boat",
    nothing: "The boatmen are ready. Order a big boat under “Cargo boats”.",
    helping: "carry planks for them",
  },
};
export const TIME = "They’ll need {time}";
export const HELPERS = [
  "",
  "One other crew is here to ",
  "Two other crews are here to ",
  "Other crews are here to ",
];
export const TIME_ALONE = "They’ll need {time}, or less with help";
export const NOBODY_LEADS = "Nobody is working on it. A crew from the guild has to go first.";

// When a crew can't be put there.
export const NOT_THERE = {
  nothing: "There’s nothing for them to do there yet. ",
  nobody:
    "Nobody there could show them what to do. Send a crew from the guild first, and then these can help.",
  full: "The guild’s people can’t keep an eye on any more helpers. One crew of theirs can lead two others.",
};

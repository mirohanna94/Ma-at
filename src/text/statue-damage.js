// What people say after a crowd has broken a golden god.
const him = (god) => (god.f ? "her" : "him");
const his = (god) => (god.f ? "her" : "his");

export const STATUE_LINES = {
  note: (god, city) =>
    "The crowd at " + city + " broke apart the golden " + god.g + " that you gave them, and took the gold.",
  enemyNote: (god, city, foe) =>
    foe[0].toUpperCase() + foe.slice(1) + " broke apart the golden " + god.g + " at " + city + ".",
  question: (god) => "What happened to " + god.g + "?",
  answer: (god) =>
    "They went at " +
    him(god) +
    " with quarry hammers, Pharaoh, and it took them most of a night, because it’s good stone under the gold. I didn’t stop them. " +
    "The gold off " +
    his(god) +
    " back will buy bread for this street until the harvest, and there were people here who had buried children this year with " +
    him(god) +
    " shining over the wall at them.",
};

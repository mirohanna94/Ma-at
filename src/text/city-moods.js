// What a city thinks of the pharaoh, in words, and what it can't forget. Shown when the pharaoh looks at the city.
export const CITY_MOODS = [
  [22, "People here can’t stand you."],
  [40, "People here grumble about you."],
  [58, "People here don’t say much about you, good or bad."],
  [74, "People here speak well of you."],
  [101, "People here love you."],
];

// What was done, by how they took it.
export const REMEMBERED = {
  copperTaken: {
    liked: "They respect you for taking the copper when the army needed it.",
    hated: "They haven’t forgotten who took the copper plates out of their homes.",
  },
  copperKept: {
    liked: "They’re still eating from the copper bowls that you wouldn’t take back.",
    hated: "They think that you let your soldiers go out with sticks to save somebody’s soup bowl.",
  },
  spearsMelted: {
    hated: "They don’t like it that good spears were melted to make bowls.",
  },
};

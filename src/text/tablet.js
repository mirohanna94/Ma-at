// What the scribe's tablet says about each thing in the stores, when you point at it.
export const TABLET = {
  names: {
    grain: "Grain",
    stone: "Stone",
    gold: "Gold",
    wine: "Wine",
    workers: "Workers",
    papyrus: "Papyrus",
    linen: "Linen",
    acacia: "Acacia",
    cedar: "Cedar",
    copper: "Copper",
    weapons: "Weapons",
    horses: "Horses",
  },
  grain:
    "{amount} sacks of grain, and about {left} when this season is over. The coil of rope means a hundred sacks.",
  have: "{amount} {unit} of {thing}.",
  workers: "{amount} workers.",
  workersToo: "{amount} workers. {extra} of them are only here for this season.",
  weapons: "Weapons for {amount} soldiers.",
  horses: { one: "One horse.", many: "{amount} horses." },
  coming: "{amount} more are on their way by boat.",
  uses: {
    stone: "Everything you build begins with it, and a temple takes about {temple} blocks.",
    gold: "It pays for whatever Egypt can’t grow or make.",
    wine: "It’s for feasts and temples, and some of the guilds want it too.",
    papyrus:
      "Your scribes use {used} rolls each season to keep count of your stores. The palace has room for {room}, and sells the rest for {price} deben of gold per hundred.",
    linen: "Sails are made from it, and the dead are wrapped in it.",
    acacia: "It mends boats, and it burns hot enough for the furnaces.",
    cedar: "It comes from Byblos, over the sea. A big boat takes {boat} beams.",
    copper: "The smiths make weapons, tools and bowls from it.",
    weapons: "Soldiers fight better with new spears, and some are lost in every battle.",
    horses: "They carry your scouts and the riders at the border, and they eat your grain.",
  },
  guess:
    "Perhaps {amount} {unit} of {thing}. It’s only a guess, because your scribes have no papyrus to keep count on.",
  guessWeapons:
    "Weapons for perhaps {amount} soldiers. It’s only a guess, because your scribes have no papyrus to keep count on.",
  rope: "The coil of rope means a hundred sacks.",
  instead: "What should the scribe write here instead?",
};

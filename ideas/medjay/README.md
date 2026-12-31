# The Medjay as your police

**Status: asked for by voice (2026-12-31). Built, waiting for a verdict. Not in the live game.**

## What was asked for

- No guild for the Medjay. People should feel that they're there, like your own guard.
- A leader you can talk with. Whether they're hard on everybody or kind to everybody should change Egypt "in a pretty major way",
  and there may be more crime on the streets because of it.
- A school you can pay for that trains better scouts, for players who want to follow that up.

Everything below is the first try at it. The numbers, the scenes and the words haven't been ruled on.

## How it works

The chief still comes once a year. On his second visit he asks which of two men was right: the one who broke a thief's arm, or the
one who made him pay and walked him home. The answer is the order: hard, patient, or as he thinks best. After that the pharaoh can
speak with him whenever he's at court, and the vizier can send for him.

|                | Hard                                                | Patient                                              |
| -------------- | --------------------------------------------------- | ---------------------------------------------------- |
| Thieves        | Few                                                 | More, and they take grain and sometimes gold         |
| People         | Afraid. The cities slowly like you less             | At ease. The cities like you more, but grumble       |
| What you hear  | Nothing. Nobody talks about a plot, or saw a thief  | Somebody tells them about a plot that has come far   |
| Enemies' spies | See less, because everybody keeps quiet             | See as much as before                                |
| In the streets | Sticks, and somebody marched along in front of them | A child marching behind, and a chase through town    |
| Who comes      | The mother of a boy whose hand they broke           | An oil seller who was robbed by the same man 3 times |

- **He may not do as he's told.** One who disagrees and is open about it does most of it. One who's guarded says yes and drags his
  feet. If he isn't paid, his men steal too. The player only has his face and his words to go by, and what the streets look like.
- Hungry years and unhappy cities bring thieves whatever the order is.
- **The school** is across the river from Thebes, beside the royal tombs. It takes two seasons to build and grain every season, and
  can grow twice. Its scouts may see an enemy two or three seasons before he comes. The pharaoh chooses whose children learn there:
  the desert people's (they see the most), the Medjay's own sons (the men are grateful), or young thieves (fewer thieves about).
  One of the pupils comes to court later.
- **On the map**: a post by the royal tombs with guards by the doors and a watch that walks past them, the school with its lessons,
  two Medjay at the palace gate, and patrols in all the cities, at night with torches.

The rules are in `src/medjay/streets.js`, with every number. Tests: `tests/medjay.test.js`.

## Guarding people in the desert

Yousef, typed the same day: they cost grain, it's less dangerous for them if a smiths' guild arms them, and they could guard the
people who build in the desert, so that a canal isn't raided while it's dug, and the miners in far-off mines.

- **Raids are new.** Raiders may come to a canal or a road that is being built, the gold mine or the copper mine. If nobody guards it, a Medjay
  from the patrol sees their tracks a season before. The pharaoh sends guards, brings everybody home, or leaves them there. Then
  raiders kill 20 to 50 people and take grain, gold or copper, and a canal is set back.
- **Grain:** all the Medjay together eat 1 grain a season, and 1 more for each place that they guard. In a season without enough
  grain, the guards walk home. Guards are sent and called back through the chief.
- **Smiths:** with sticks, some Medjay die in about half of the raids that they meet, and sometimes the raiders get through. With bronze spears
  it's one raid in ten, and nobody gets through. Spears cost 2 copper, or are taken from those that lie ready, and are bent after
  4 raids.
- Guards at the copper mine also keep the herders off its donkeys.
- About one raid in eight seasons for a canal that is being dug, and one in eleven for a mine, with five quiet seasons after each.
- The code is in `src/medjay/desert-raids.js` and `escorts.js`. Tests: `tests/desert-raids.test.js`.

## Not done

- The raid itself isn't seen on the map, only the guards.

- The chief borrows a figure on the court wall from the commanders. He has none of his own.
- Patrols on the desert roads, apart from the pupils near the school.
- The balance of the numbers hasn't been tried in long games.
- The words aren't on the script page.

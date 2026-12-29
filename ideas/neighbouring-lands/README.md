# Neighbouring lands: Nubia, Libya and Canaan

Status: the map of all three, Nubia in full and "Go to war" are in the game since 2026-12-29, with Yousef's yes. Libya
and Canaan are built to the same depth on a branch, and wait for a verdict.

## What was asked for

- Three lands beyond Egypt: Nubia, Libya and Canaan.
- Places you can trade with, visit, and choose to conquer, and where you place your own Egyptian leaders.
- A distinctly different flavour from Egyptian cities.
- Taking over can be by marrying into the ruling house and controlling it in time, or by combat. Or it can stay a trade
  relationship. Or the two can live side by side until they invade you.
- Consider their gods. When you arrive you can tear down their idols and build your own from the materials.
- They can be visited during a turn, whether you own them or not.
- A "Go to war" option on the war stone.

## What is built

All three are on the map, past the old edges, and their names can be tapped. "Your Egypt" in the far view has a button
for each.

- **Nubia** lies up the river past three rapids: the empty Egyptian fort at Buhen, the old brick tower of Kerma, and
  Napata under the flat-topped Holy Mountain, with a house of Amun in front of it. Round straw-roofed houses, cattle,
  and a thin strip of green.
- **Libya** is grass country by the western sea: camps of hide tents around a chief's tent, cattle and goats, no towns.
- **Canaan** runs north-east along the coast: walled towns of pale flat-roofed houses (Gaza, Jerusalem, Byblos), olive
  hills, the Jordan and the Dead Sea, and the snow-topped cedar mountains with log stacks on the quay at Byblos.

All three can be played in full. The table is Nubia; what differs in the other two follows it.

| Path         | How it works in Nubia                                                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trade        | Their envoy comes in the second year, or you write, or you ask the king. Every harvest 8 grain goes up and 3 gold comes down (4 if you are on good terms). A note says so each year     |
| Visit        | Tap Nubia, "Sail to Napata". It takes the rest of the season and gives time for two of three things: the king (or your governor), the temple, the quay                                  |
| Marry        | Their daughter to you or your son makes peace for good. Your own daughter to their heir breaks an old rule, angers the priests, and brings Kush to you when the old king dies           |
| Conquer      | "Go to war" on the war stone, or the commander at court. A harder battle than a raid. Then you choose who rules                                                                         |
| Who rules    | Three Egyptians from different towns, each with one line about his life that hints at his nature, or their own king if he is the kind who kneels                                        |
| Their gods   | Leave their priests, send priests from Thebes, or pull down the idols for 6 gold and 4 stone                                                                                            |
| Side by side | If their king is bold and has grown cold, the spy reports men gathering, and Kush may march on your southern cities through the existing invasion rules                                 |
| Keeping it   | A governor sends 5 gold a year and the garrison eats 3 grain. A greedy one keeps some. A harsh one, strange priests and broken idols raise unrest. A bold, guarded one may stop sending |
| Losing it    | Unrest ends in a rising. A governor who keeps the gold can be won back with a letter, or declared a rebel                                                                               |

### Libya: people who can't be ruled from a house

They have no town to take, so everything goes through the chief of the Meshwesh, and word is carried by your commander,
whose own grandfather was one of them.

- Trade: 5 grain for 2 gold a year (ostrich feathers, cattle and hides sold on).
- Visit: ride to the chief's camp. His tent, the standing stones of Ash, or the well, where a woman tells you what the
  chief or your fort commander hides.
- Marry: his daughter to you or your son. Or his eldest son is raised at your court, which no priest minds, and when the
  old chief dies the boy goes home as your man.
- Conquer, then choose: a fort commander picked from three, or settle the fighters in the Delta as your soldiers (a
  better army at once, a prouder army later, and peace in the west for eight years), or the chief kneels.
- Their god: leave the stones, raise a shrine of Amun beside them for 1 stone, or pull them down. There is nothing to
  carry off, and it costs the most.
- Tribute 3 gold, the fort eats 2 grain.

### Canaan: a merchant prince and many small kings

- Trade: 2 gold for 3 cedar a year, with the prince of Byblos, who keeps two thousand years of accounts.
- Visit: sail to Byblos. Dinner with the prince, the house of the Lady of Byblos (whom Egypt calls Hathor), or the
  shipyard, where a shipwright tells the truth and can be hired to teach your boat builders.
- Marry: as in Nubia. Your daughter married to his son brings Byblos to you when the old prince dies.
- Conquer Gaza, then choose a governor from three, or let the prince bow. Tribute 4 cedar, the garrison eats 3 grain.
- Holding it: the town kings write to accuse each other, and one begs for archers. Sending them weakens the army at
  home for a year and settles the coast. Ignoring him lets it slide.
- Their gods: leave both houses, send Hathor's priests to the Lady, or pull down Baal's house for 4 gold and 3 cedar.
  Some months later a storm wrecks that year's timber ships, and every sailor says why.

`node tools/lands-over-time.mjs` (300 tries of 20 years, nobody visiting or answering): Libya is still held 151 times
with their god left alone, 84 with the shrine and 36 with the stones pulled down. Canaan: 147, 84 and 37. The cause is
the same as in Nubia: unrest rises every season under a harsh or grasping man and under strange gods.

How their king feels is never shown as a number. You read his letters (a guarded king's are always polite), and the
woman at the quay tells the truth about him or about your governor.

## Numbers, from `node tools/nubia-over-time.mjs`

300 tries of 20 years each, with a random governor, no visits and no replacement:

| Their gods            | Still held after 20 years | Rose against you | Governor kept it | Gold in all                           |
| --------------------- | ------------------------- | ---------------- | ---------------- | ------------------------------------- |
| Left to their priests | 151 of 300                | 86               | 63               | about 540 deben                       |
| Priests from Thebes   | 84                        | 173              | 43               | about 360                             |
| Idols pulled down     | 37                        | 235              | 28               | about 235, plus the 60 from the idols |

Why: unrest rises each season with a harsh governor, a greedy one, and foreign priests or broken idols, and falls when
their own priests keep the mountain or you have visited lately. A land that is lost was lost after four to six years on
average. Tearing down the idols pays at once and costs the land later, which is meant to be the temptation.

## Claude's picks, not ruled on

- Nubia first, the other two after a verdict.
- One governor for the whole land, living at Napata. Placing a leader in each town (Kerma, Buhen) is not built.
- A visit takes the rest of the season, because Napata is far.
- The pharaoh's barge isn't shown sailing there. The view moves to Napata.
- A daughter married into Napata can't be attacked: the commander refuses.
- The foreign people are not yet shown walking about, only their homes, herds and boats.

## Real, and where it comes from

The Sebayt has four new pages: Nubia and the King's Son of Kush (Panehsy, Jebel Barkal, ram-headed Amun, Dedun), "No
daughter of Egypt is given to anyone" (Amarna letter EA 4), Libya (Meshwesh, Ash), and Canaan (Wenamun at Byblos, the
Lady of Byblos).

## Open questions

- Should each town in a conquered land get its own Egyptian leader?
- What do Libya and Canaan each offer that Nubia doesn't? First thoughts: Libya gives soldiers and cattle, and can't be
  held because its people move. Canaan gives cedar, and each walled town is its own small king.

## Places where the soldiers' roads arrive (2026-12-29)

Yousef, trying the copy with army roads: "it looks like it goes nowhere... Maybe the other cities, like those distant cities,
also need reworking... I guess Libya wasn't really cities, right? It was just kind of like encampments." **Built on a
branch, waiting for a verdict.**

- Houses, tents and people in all three lands are now the size of those in the grown cities of Egypt, so a town is many
  small houses and not a handful of big ones.
- **Libya**: the first camp stands at the end of the road from Sais. Each family has its tents about a fire and a thorn
  pen, herds graze further out with their herders, there is a well where traders are met, and the standing stones of Ash
  are on the map near the chief's camp.
- **Kush**: the road ends at a ferry landing on the east bank, with storehouses and round houses, opposite the old fort of
  Buhen. Kerma and Napata are towns of about a hundred houses.
- **Canaan**: Gaza, Jerusalem and Byblos each stand on a mound inside a round wall. The coast road ends at the south gate
  of Gaza, with a market outside it and the old governor's house in the middle.

Agreed with the roads work: the Libya and Kush lines stay as they are, and the coast road was made longer to reach the
gate at (-25.6, 56.4). The landing is placed through `riverZ` and `fromRiver`, so it follows the river if it widens.
Claude's picks, not ruled on: all of the above. Not done: camps that move with the seasons, and people who walk.

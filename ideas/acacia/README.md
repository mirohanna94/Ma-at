# Acacia

![A wood being cut, with stumps and young trees](wood.jpg)

## Asked for

- Farm acacia, or go out and chop it in wooded areas outside the cities. It goes into feluccas, with papyrus and linen: about
  3 or 4 acacia, 2 papyrus and 1 linen for 5 boats.
- Other uses for it.
- One job on the workers' wall, not one for cutting and one for planting, called "Work the acacia woods".
- After trying it: a way to use a grove and plant for the next pharaoh too, or to take half of it. Groves that show on the map
  once somebody tells you of them, and woods that are easy to find.
- Growth over the years, and farming more or less sustainably. A big flood brings up trees on the river banks. Other pockets
  come up at random over the years, whatever the flood does, so that a grandchild can do better than a greedy pharaoh.

## What is built

- **Four wild woods**, outside Bubastis, Herakleopolis, Abydos and Edfu, on the edge of the desert, each with its name on the
  map. A crew cuts outside its own city, or walks to the nearest wood.
- **How to treat them.** Cut what you can, cut a few and replace them, or only plant. It can be changed on the workers' wall,
  which says what each way does to the wood over the years, and how long the trees will last.
- **Woods spread by themselves** where grown trees are left. One that is cut bare stays bare unless somebody plants.
- **Groves** are planted in rows on their own ground. A grove from an earlier reign gets its name on the map when an old man
  tells you of it. You can take half and replant, take it all, or leave it and plant more.
- **River banks.** A high flood brings up young acacias near each of the four cities, and a very high one brings more.
- **Dry valleys.** Now and then trees come up in one of nine valleys. The view goes there, the place gets a name, and when the
  trees are big a honey gatherer asks what you want done. Each later pharaoh is asked again if any are left.
- **The view goes to the place** before somebody speaks about a wood or a grove, and again after your answer.
- **Furnaces.** Crews who work metal can burn it, and then more metal comes out. So more weapons mean less wood.
- **People who come about it:** the head woodcutter, a furnace master, a woman whose village ties its wishes in an old tree, a
  shepherd who counts the last trees, a boy whose goats got in, and an old man who planted a grove for the pharaoh before you.
  Most are heard of again months later. If the last trees go, sand can blow over the fields.
- **Feluccas** aren't built here. `state.acacia` is there for them.

## Numbers (Claude's choice, not reviewed)

- A wood has 240 trees when the game begins, and room for 480 wild ones, 120 in the grove and 80 on the banks. A full crew cuts
  20, 30 or 40 in a season, for beginners, good people and the best, and eats 800 sacks. Nobody is raised to it.
  Herakleopolis and Edfu are good at it.
- Cutting a few takes 10 and plants 20. Only planting puts in 40. A tree takes 18 seasons.
- A flood brings 20 or 50 trees to each city's banks. In each season there's a 7% chance that a new valley turns green, about one
  in five years, with 60 young trees and room for 120.
- A crew at a furnace burns 20 logs a season and makes 15% more.

## What the test games showed

`node tools/acacia-over-time.mjs` plays the same 150 reigns of eight years in each way, with Memphis refining gold.

| Who cuts             | Gold in store | Wood in store | Trees left, on average |
| -------------------- | ------------- | ------------- | ---------------------- |
| Nobody               | 347 deben     | none          | 240                    |
| Cut it all           | 329           | 109 logs      | 103                    |
| Cut it all, burn it  | 351           | 46            | 103                    |
| Cut a few, burn them | 346           | 8             | 186                    |
| Only plant           | 341           | none          | 240                    |

One wood by itself, over thirty years, with one crew from Herakleopolis:

| How        | Logs cut | Big trees after 12 years | After 30 years |
| ---------- | -------- | ------------------------ | -------------- |
| Left alone | none     | 350                      | 480            |
| Cut a few  | 900      | 310                      | 310            |
| Cut it all | 240      | none                     | none           |
| Only plant | none     | 480, and a grove of 120  | the same       |

- So cutting a few brings nearly four times as much wood in the end. It dips to 80 big trees after six years, before the first
  new ones are ready.
- So the furnaces alone don't make acacia worth much. It will be worth more once boats need it, which was the reason for it.
- A crew that cuts everything clears a wood in about eight seasons. Cutting a few can go on for ever, but it can't keep even one
  furnace burning.
- Each plan with a crew in it had about 800 sacks less grain in store, which is what the crew eats.

## Real, and made up

Egypt wasn't all desert. The sources are in the Sebayt, on the page "Was it all desert?". No source was found for groves
planted for timber, so those are ours, and so are the places of the woods.

# Acacia

![A wood being cut, with stumps and young trees](wood.jpg)

## Asked for

- Farm acacia, or go out and chop it in wooded areas outside the cities. It goes into feluccas, with papyrus and linen: about
  3 or 4 acacia, 2 papyrus and 1 linen for 5 boats.
- Other uses for it.

## What is built

- **Four wild woods**, outside Bubastis, Herakleopolis, Abydos and Edfu, on the edge of the desert. A crew cuts outside its
  own city, or walks to the nearest wood.
- **How to treat them.** Cut what you can, cut a few and replace them, or only plant. It can be changed on the workers' wall.
  Trees fall and leave stumps on the map, and young ones grow for six years.
- **Furnaces.** Crews who work metal can burn it, and then more metal comes out. So more weapons mean less wood.
- **People who come about it:** the head woodcutter, a furnace master, a woman whose village ties its wishes in an old tree, a
  shepherd who counts the last trees, a boy whose goats got in, and an old man who planted a grove for the pharaoh before you.
  Most are heard of again months later. If the last trees go, sand can blow over the fields.
- **Feluccas** aren't built here. `state.acacia` is there for them.

## Numbers (Claude's choice, not reviewed)

- A wood has 240 trees when it's full, and 180 when the game begins. A full crew cuts 20, 30 or 40 in a season, for beginners,
  good people and the best, and eats 800 sacks. Nobody is raised to it. Herakleopolis and Edfu are good at it.
- Cutting a few takes 10 and plants 20. Only planting puts in 40. A tree takes 18 seasons.
- A crew at a furnace burns 20 logs a season and makes 15% more.

## What the test games showed

`node tools/acacia-over-time.mjs` plays the same 150 reigns of eight years in each way, with Memphis refining gold.

| Who cuts             | Gold in store | Wood in store | Trees left, on average |
| -------------------- | ------------- | ------------- | ---------------------- |
| Nobody               | 359 deben     | none          | 180                    |
| Cut it all           | 371           | 110 logs      | 59                     |
| Cut it all, burn it  | 385           | 43            | 60                     |
| Cut a few, burn them | 364           | 7             | 128                    |
| Only plant           | 361           | none          | 180                    |

- So the furnaces alone don't make acacia worth much. It will be worth more once boats need it, which was the reason for it.
- A crew that cuts everything clears a wood in about six seasons. Cutting a few can go on for ever, but it can't keep even one
  furnace burning.
- Each plan with a crew in it had about 800 sacks less grain in store, which is what the crew eats.

## Real, and made up

Egypt wasn't all desert. The sources are in the Sebayt, on the page "Was it all desert?". No source was found for groves
planted for timber, so those are ours, and so are the places of the woods.

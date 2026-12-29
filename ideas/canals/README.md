# Canals that turn dry land green

**Asked for on 29 December 2026. Built on a branch, waiting for a verdict.**

The wish: canals shouldn't only soften a bad flood. They should reshape the land, so that a city that is traditionally not
very green can be made greener, which gives more value to having a builders' guild. The river on the map also needed something
like a branch.

## The two canals

- **The old arm of the river.** It leaves the Nile beside Abydos and runs behind Hermopolis and Herakleopolis into the water of
  the Fayum. It's modelled on Bahr Yussef, the real second arm. It takes about eight seasons, and Abydos has water first.
- **The canal behind Edfu.** It goes round the back of the city and ends in a pond. It takes about five seasons.

## How they work

- The same guild lays roads and digs canals, one job at a time. You ask the master builder on the guilds' stone.
- Digging costs grain each season and no stone.
- Land turns green as the water gets there. It brings a fifth more grain, and more than that when the flood is too low or too
  high.
- Without builders the canal fills with mud, and the fields fade back into the desert.
- A younger son thanks you for his first field, and a herder comes about the grazing that was lost.

All numbers, both places and all scenes are picks, not decisions.

## Where it is

`src/canals/` has the rules and the words, `src/map/canal-lines.js` the lines, and `src/art/canals.js` the drawing. What a
canal is for a city's land is `canalGreens(city)`, from 0 to 1. The rule for how green each city is (`src/rules/city-land.js`, on
the papyrus branch) should use it, and when the two meet `canalsBring` must lose its share of the harvest, so that a canal isn't
counted twice.

## Not done

- Boats on the canals, and people drawing water from them.
- Other cities that could have one. Elephantine is granite, and the delta has its own arms already.

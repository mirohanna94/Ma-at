# Canals that turn dry land green

**Asked for on 29 December 2026. In the game since 29 December 2026, after Yousef's "Put it in".**

The wish: canals shouldn't only soften a bad flood. They should reshape the land, so that a city that is traditionally not
very green can be made greener, which gives more value to having a builders' guild. The river on the map also needed something
like a branch.

## The canals

The first two were only examples. On 29 December 2026 the wish was for more, and that woods in the way are cut down completely
before the digging. Every city has one now except Elephantine, which is granite.

- **The old arm of the river.** It leaves the Nile beside Abydos and runs behind Hermopolis and Herakleopolis into the water of
  the Fayum. It's modelled on Bahr Yussef, the real second arm. It takes about eight seasons, and Abydos has water first.
- **The canal behind Edfu.** It goes round the back of the city and ends in a pond. It takes about five seasons.
- **Bubastis:** down the dry valley (Wadi Tumilat) towards the Red Sea, to a lake. There was a real one, probably begun by Necho.
- **Sais:** along the edge of the Libyan desert.
- **Memphis:** on the opposite bank, past Heliopolis, and into the long arm.
- **Thebes:** round the back of the city, below the hills. When Thebes grows, its houses take part of that land back.
- **Fayum:** the old arm dug further, round the back of the lake. It's only offered once the old arm is there.
- The master builder names three places at a time, the nearest to the guild's city first.

## Who digs

Yousef (typed, 2026-12-31): "Can anyone build canals? Or only builders guild? My thought: anyone can; builders DRAMATICQLLY reduce
time needed". In the game since 2026-12-31 ("Put in"). The numbers are Claude's picks.

- Anybody can dig one. A full guild of builders does in a season what farmers and villagers do in five. By hand it eats a third of the
  grain each season, so it costs more grain in the end. The choice shows both times.
- Without a guild, or while it's busy with a wall, the headman of the ditch-diggers comes instead of the master builder. A guild that has
  time later joins in. There's still only one road or canal at a time, and roads still take a guild.
- Without a guild, mud used to fill a canal in four years. Now it takes ten, because whoever has a field there clears some of it.
- Canals to villages in the desert: see "Water" in `ideas/growing-towns/README.md`.

## Woods in the way

- Every tree within reach of the water is cut and its roots are pulled up before anybody digs. It takes 0.2 to 0.75 of the first
  season, depending on how many there are, and you see them come down one by one.
- Picks, not decisions: each grown tree gives its wood to your store, and nothing grows again where the water is. Woods can still
  be planted beside it.
- Code: `src/canals/woods-in-the-way.js`, `src/movement/canal-woods.js`.

## How many are possible

The map's land is the limit, not the speed of a phone: a canal that hasn't been dug isn't drawn, and one that has is five
shapes. An idea that isn't built: a channel past the rapids at Elephantine, for boats and not for fields. A real one was
cleared there by Senusret III and Thutmose III (from memory, not checked).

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
canal is for a city's land is `canalGreens(city)`, from 0 to 1. The rule for how green each city is (`src/rules/city-land.js`) uses it, so
`canalsBring` only adds what a canal does in a bad year and the fields where there were none.

## Not done

- Boats on the canals, and people drawing water from them.

## Trees that fall (2026-12-29)

Yousef: "chop the tree down. drag it away and chop it up". Trees in the way of a canal are chopped with axes, fall, are dragged to a
yard beside the canal, lose their branches and are sawn into logs, which are carried off. In a copy, not live.
Code: `src/movement/canal-woods.js`, with `src/movement/tree-felling.js` from the guilds branch.

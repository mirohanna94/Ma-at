# Big cities on the banks of the Nile

Asked for on 2026-12-29: a city shouldn't look like one thing on the map and another once it opens, and there shouldn't be a
black screen in between. Other cities wait until these drawings have a verdict. Nothing here is in the game.

1. `1-all-nine-on-the-nile.jpg`: all nine cities on a shortened, wider Nile, at the size they'd be next to Thebes.
2. `2-one-way-down-into-thebes.jpg`: the view sinks from the map into the same city. The last picture is from the game.
3. `3-how-different-they-are.jpg`: six cities at one scale, each with its own shape.
4. `4-big-thebes-in-our-style.jpg`: Thebes on the real map in the map's own art style, today and big, then closer.
5. `5-endless-thebes-in-our-style.jpg`: the same style with about 10,000 houses, after "Looks great - why are we having to lose the
   endless feeling?" and "It can be a big map! It can be a big game!!!!!" Waiting for a verdict. The map gets longer to make room (about
   twice, a guess); in the picture the neighbouring cities are hidden. `mock-up-endless.js` draws it.

## The proposal with picture 4

Picture 4. Thebes is about 23 map units wide with 500 houses from the game's own parts, and it's the same city from the boat and
in the streets. People are about a third of today's size. The Thebes that can be visited now would be redone this way.
`mock-up-in-our-style.js` draws it; it was made on the branch with the wider Nile.

## Another idea from the same talk

A strong city pulls on the towns round it: young people leave a farming town for its guild or its army. The pharaoh can forbid
it, which pleases the older farmers, and displeases the young and the army. Not built.

## The first proposal

- One Thebes at every height, drawn simply from far away and in full close by, and loaded while the boat is on its way.
- The map is laid out again, because the cities take land that farms and new towns use now. Two or three cities fit in a view.
- People are tiny from high up. At today's size they'd be as tall as the temples, and a Thebes to match them would be 600 to
  800 map units wide, when all of Egypt is about 170.
- Thebes alone first, in a separate copy, tried on a phone before the other eight.

The shapes are rough guesses from what is known of each place, not researched plans. `mock-up.js` is the page that draws them: bundle
it with esbuild, open it with the pictures from `public/`, call `start(canvas, "/thebes/")`, and then `shot(...)`.

## Thebes that grows, on the real map

Built on this branch to be tried in a copy, and not in the live game. Yousef's verdict on the drawings: 10,000 houses is too big
for every city, "maybe like one city ever gets that big", the Nile should be longer and "especially wider", and a city should
build up to its size.

- `src/map/great-city.js` is the plan. Every plot, street and square is fixed, with the size at which it is built, so nothing moves.
- `src/art/great-city.js` and `great-temple.js` draw it. Far houses are plain shapes, and near ones have doors and jars.
- `src/movement/city-people.js` is the crowd, and `src/rules/great-cities.js` is how fast it grows: about 28 good years from a
  small town (150 houses) to a great city (1,800). The numbers are guesses.
- `src/ui/city-view.js` brings the camera down into the same city for a stay, with no dark screen. `src/cities/`, the older
  Thebes with 10,000 houses, is still built but no longer opened.
- The fields of Thebes that the crews work are now on the west bank, across from the city.

Not done yet: what a stay changes (bread, the fight, painters, guild districts) can't be seen in the new city, battles there still
use the old plan, and the other eight cities are as they were. Not tried on a real phone.

## All nine cities that grow

Asked for on 2026-12-29: "I'd like to see what that looks like", a map where all the cities have grown the way Thebes does. A first
look, on the same branch and in the same copy, not live.

- `src/map/city-plan.js` makes a plan, `great-city.js` is the one for Thebes and `growing-cities.js` has the other eight and all
  that asks about any of them. Each stops at the river's arms, other towns, building sites, roads and its neighbours.
- At their biggest: Thebes about 1,800 houses, Memphis 310, Hermopolis and Bubastis 270, Herakleopolis 260, Edfu 200, Sais 190,
  Abydos and Elephantine 135. Claude's picks. Memphis is hemmed in by the palace, Giza and the old temple that is quarried.
- Hermopolis is square inside a brick wall, Abydos has its temple in steps, and each has its own stone, god and house colours.
- Not done: visits, raids and riots in the other eight still use their old places, a new wall of a city's own isn't drawn, and a
  city that has moved to a new site or died looks as it did before. Whether another city could become the great one is open.

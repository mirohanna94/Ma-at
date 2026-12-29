# Mines that turn up and run dry

Asked for by Yousef (2026-12-29): mines in "more random parts of the desert", so that a road to one "is a bit of a risk because you
don't know how long that mine is going to remain operational". When another is found nearby you can extend the road, "shaping your
Egypt to be different", and if an army comes down it, you can go and destroy it. **In the game since 29 December 2026, after Yousef's "Put it in".**

## How it works

- **Nine places** in the eastern desert can hold a mine. A game begins at one of five, and copper turns up somewhere else in each
  game. Saved games keep their two mines where they were.
- **Nobody knows how much is left.** The foreman guesses in words, and he's often wrong. The gold gets thinner before it stops, and
  he comes to say so. When it's dry everybody goes home, and the huts fall down.
- **Looking for another**: near (2 grain, one season, a road could be carried on to it) or far (4 grain, two seasons, perhaps much
  more, perhaps nothing). You can ask at any time from the window over the mine.
- **Roads** go to whichever mine is being dug. From one mine to a neighbour the builders only lay the last piece. That piece is worth
  nothing if the first road is gone.
- **An enemy** from Kush or the coast may come down an open mine road, which brings them out in the middle of Egypt within a season.
  Libyans can't, because they live on the other side of the river. Some months later the commander asks you to tear
  the road up, to pay for soldiers at the wells, or to leave it.
- **Tearing a road up** works at any time from the guilds' stone, because an enemy used it or because the mine is empty. It gives some
  stone back. If people still dig there, more of them die, and somebody comes to tell you the number.

## What the simulations say

`node tools/mines-over-time.mjs` and `node tools/gold-rush.mjs`, 60 and 200 games:

- With two hundred digging, a mine lasts from 3 to 13 years, usually about 8, so a steady pharaoh sees roughly one run thin in a
  reign. With six hundred it lasts about 4.
- About a quarter of all marches come down a mine road, when there always is one. That is less than one in 90 seasons of play.
- A gold rush still pays, but less than it did: six hundred for four years end with 63 gold against 58 for two hundred. It was 75
  against 57 before. In the first try a rush left the pharaoh poorer (40), because it emptied the mine and went on eating. Now a
  crowd also gets at side seams, so the same mine gives them more gold. A thousand for four years no longer pays.

## Claude's picks, not ruled on

Every number, place and scene, the foreman who guesses, that only one gold mine is dug at a time, and that soldiers at the wells cost
grain every season.

## What Yousef saw in the copy (voice, 2026-12-29)

"I like it", and three things that looked wrong. Once they were fixed the answer was "Put it in".

- Legs disappeared into the road. Every piece of road now leans with the ground, and whoever is on one is lifted onto it
  (`src/art/road-tops.js`), for all roads, tracks and bridges.
- Donkeys walked without moving their legs. They step now, and so do cows, goats and dogs (`putWalking`). What a donkey carries
  lies on its back instead of over it. Animals that graze stop, and walk the way they look.
- The road didn't seem to move when a new mine opened. Now the view goes to the new place first, and once the road is ordered it
  shows all of the way, with red cloths on poles to where it will end and the builders at work. The builders go along with
  the road instead of jumping from piece to piece.

Code: `src/mines/`, `src/map/mine-spots.js`, `src/map/mine-road-ids.js`, `src/ui/mine-lines.js`. `src/ui/try-mines.js` only runs in a
copy made for trying it out.

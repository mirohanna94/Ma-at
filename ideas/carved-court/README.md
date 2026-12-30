# The court carved in stone

Asked for on 2026-12-28: the court menu should look like a stone carving, with the different people on it to choose from.

## In the game since 2026-12-28

- The menu is one stone wall, the same stone as the main menu. Everybody stands on a ground line, in rows as in a tomb:
  those who govern first, then those who serve the palace, and the family last. The rows are always even
  (`src/ui/wall-rows.js`), because a small family alone on the bottom row looked wrong.
- The figures are real ones from tomb walls, cut out and carved with ordinary image work. The list is in
  `tools/carve-walls/CREDITS.md`. At first they belonged to the office and not to the person. See the next part.
- Under each figure is their real title in hieroglyphs, and then the name in English. The family's names are blue, like
  the blue behind their portraits. Everybody else's are red.
- Children are carved smaller and grow with age. The heir's name is underlined.
- Somebody you've already seen this season loses their paint and stays as bare stone.
- The wall opens only when every picture on it is ready.

The code is in `src/ui/court-wall.js` and `src/text/court-wall.js`.

## New people, new figures

Asked for on 2026-12-29: the wall should look different as people are fired or die, by rotating between three or four
versions of each position. Approved the same day ("Love em - put it in"), and in the game.

- Every place at court has three figures, and so does the pharaoh's wife or husband. Somebody new gets the next one, so
  they never look like the person before. After the third it starts again with the first.
- The first people of a game look as they always did, and so does everybody in an older saved game.
- The leader of the caravans has one figure, because he never changes. Sons and daughters already had two each.
- All 18 new figures are real ones from tomb walls (`all-the-figures.jpg`). A few stand for a job they didn't have: the
  second doctor is a barber, the third a metalworker at his fire, and two of the spies are men waiting for the barber.

The rule is in `src/rules/court-figures.js`.

## A boat to set sail

Asked for on 2026-12-29: a boat on the wall to set sail, with four or five boats that take turns, a new one for each ruler.
Approved on 2026-12-29 ("Great put em in"), and in the game.

- The boat is at the foot of the wall, between the two other ways out of the court. Pressing it takes the camera straight up
  to all of Egypt, where you choose a city, just as the Cities button does. That button is still there.
- There are four boats, all real ones from tomb walls (`four-boats.jpg`). Each new pharaoh has the next one, and after the
  fourth the first comes back. It goes by the number of the reign, so nothing new is saved.
- When the boat can't sail, it loses its paint, like somebody you've already seen.
- Prisoners sat on the cabin of the second boat, and they were left off.
- While he is still the pharaoh's son, there is no boat on the wall.

The pictures are made by `tools/carve-walls/court_boats.py`.

## The faces in the dialogs, carved as well

In the game since the same day. `one-face-five-moods.jpg` was the first try, and `faces-in-stone.jpg` is
how they look now.

- The paint stays on, because the player reads people by their faces. The carving is a filter over the drawing, so it works
  for every face the game makes up (`src/art/carved-face.js`).
- Asked for on 2026-12-28: the stone behind them shouldn't be the same each time. Everybody now has their own part of the
  stone, so the cracks and joints fall in different places, and it moves to a new part each season.
- Some people are in front of plain stone (limestone, sandstone, green stone, alabaster, red or grey granite), some in
  front of bare blocks, and some in front of painted blocks. Who has which is in `src/art/grounds.js`. Blue paint still
  belongs to the royal family.
- The plain stones are made by `tools/carve-walls/stones.py` from noise. They aren't photographs.

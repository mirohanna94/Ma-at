# The court carved in stone

Asked for on 2026-12-28: the court menu should look like a stone carving, with the different people on it to choose from.

## Built on a branch, waiting for a verdict

- The menu is one stone wall, the same stone as the main menu. Everybody stands on a ground line, in rows as in a tomb:
  those who govern first, then those who serve the palace, and the family last. The rows are always even
  (`src/ui/wall-rows.js`), because a small family alone on the bottom row looked wrong.
- The figures are real ones from tomb walls, cut out and carved with ordinary image work. The list is in
  `tools/carve-walls/CREDITS.md`. They belong to the office and not to the person, so a new high priest needs no new
  picture.
- Under each figure is their real title in hieroglyphs, and then the name in English. The family's names are blue, like
  the blue behind their portraits. Everybody else's are red.
- Children are carved smaller and grow with age. The heir's name is underlined.
- Somebody you've already seen this season loses their paint and stays as bare stone.
- The wall opens only when every picture on it is ready.

The code is in `src/ui/court-wall.js` and `src/text/court-wall.js`.

The wall has been liked, but not yet put in the live game.

## The faces in the dialogs, carved as well

Built on the same branch, waiting for a verdict. `one-face-five-moods.jpg` was the first try, and `faces-in-stone.jpg` is
how they look now.

- The paint stays on, because the player reads people by their faces. The carving is a filter over the drawing, so it works
  for every face the game makes up (`src/art/carved-face.js`).
- Asked for on 2026-12-28: the stone behind them shouldn't be the same each time. Everybody now has their own part of the
  stone, so the cracks and joints fall in different places, and it moves to a new part each season.
- Some people are in front of plain stone (limestone, sandstone, green stone, alabaster, red or grey granite), some in
  front of bare blocks, and some in front of painted blocks. Who has which is in `src/art/grounds.js`. Blue paint still
  belongs to the royal family.
- The plain stones are made by `tools/carve-walls/stones.py` from noise. They aren't photographs.

# The court carved in stone

Asked for on 2026-12-28: the court menu should look like a stone carving, with the different people on it to choose from.

## Built on a branch, waiting for a verdict

- The menu is one stone wall, the same stone as the main menu. Everybody stands on a ground line, in rows as in a tomb:
  those who govern, those who serve the palace, and the family.
- The figures are real ones from tomb walls, cut out and carved with ordinary image work. The list is in
  `tools/carve-walls/CREDITS.md`. They belong to the office and not to the person, so a new high priest needs no new
  picture.
- Under each figure is their real title in hieroglyphs, and then the name in English. The family's names are blue, like
  the blue behind their portraits. Everybody else's are red.
- Children are carved smaller and grow with age. The heir's name is underlined.
- Somebody you've already seen this season loses their paint and stays as bare stone.
- The wall opens only when every picture on it is ready.

The code is in `src/ui/court-wall.js` and `src/text/court-wall.js`.

## Proposed: the faces in the dialogs carved as well

`one-face-five-moods.jpg` shows the vizier in all five moods, as he is now and carved. The paint stays on, because the
player reads people by their faces, and the colour behind each person stays too. It is done with a light on top of the
drawing, so it works for every face the game makes up. It isn't in the game or on the branch yet.

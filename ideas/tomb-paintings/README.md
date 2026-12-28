# Tomb paintings

**Status:** in the game. `src/text/walls.js` says which wall shows where, `src/ui/wall-picture.js` shows it, and
`tools/carve-walls/` makes the pictures and lists their sources. To put a wall on any scene, give the scene
`wall: "name-fresh"`. The tool also carves `beads`, `barber` and `wine-stores`, which nothing uses yet, and a `bare`
version of every wall, before it is painted.

Real Egyptian tomb scenes for dialogue screens and city visits. Open `gallery.html` to see all 25. `credits.csv` lists the
source page, licence and suggested use of each one. All come from the Metropolitan Museum of Art's open collection.

## Approved

- Tomb scenes everywhere a painting is used, not 19th-century views of Egypt.
- Scenes look etched into the game's own wall, by editing the real picture.
- New walls have full, fresh colour. Worn walls belong to old temples, seen when visiting other cities.
- A wall the player builds fades a little with each heir.
- You can pay the scribes to restore the faded paintings on your forebears' buildings. It costs 2 gold after one reign, 3
  after two and 4 after that (`src/rules/forebears.js`).
- Or you can turn on them: cut out the name and carve yours, hack out the faces and the name for the gold, or pull the
  building down for the stone. Each one brings something now, costs you with the family, and is weighed against your heart.
  A later king can pay 5 gold to carve a hacked wall again. The idea is approved, the prices and words are a first try.

`carved/` holds the first samples: `new-and-old-wall.jpg`, `old-temple-wall-thebes.jpg` and `masons-in-dialogue.jpg`.
They were replaced by the pictures in `public/walls/`.

## Careful

- "Neferhotep and Wife in front of a Temple" (Met 557786) is not free to use.
- Several copies were painted by Nina de Garis Davies (died 1965) and Charles Wilkinson (died 1986). Check the rights
  again before selling the game.

[Open the page online](https://claude.ai/artifact/BUJs2rNKsBJoddtDDr7YgG) (private)

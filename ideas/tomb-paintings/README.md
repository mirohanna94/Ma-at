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
- You can pay the scribes to restore the faded paintings on earlier kings' buildings, or turn on them
  (`src/rules/forebears.js`). There are two reasons to, and they stay separate:
  - **Legacy:** plaster over it and carve yourself there. Costs gold. The old lines still show through.
  - **Loot:** scrape the gold off the walls, or pull it all down for stone and gold.
- People take it in their own way (`src/rules/legacy.js`). An ambitious wife likes it. A child asks what a name is worth.
  The priests hate it, unless they ended that king's reign on bad terms.

The prices, the size of each reaction and the words are a first try.

`carved/` holds the first samples: `new-and-old-wall.jpg`, `old-temple-wall-thebes.jpg` and `masons-in-dialogue.jpg`.
They were replaced by the pictures in `public/walls/`.

## The weighing of the heart

The hall is made of figures cut from two real papyri, not drawings (`src/ui/weighing-scene.js`, `tools/weighing/`):

- Nauny's Book of the Dead, about 1050 BC, the game's own time: the scales, Anubis, Isis, Nauny herself and Osiris.
- Imhotep's Book of the Dead, about 332 to 200 BC: the forty-two judges, Thoth, Ammit, and the man led in by Maat.

The judges hold still. A pharaoh who is a woman gets Nauny's figure, a man gets Imhotep's. The page before it shows the
dead man's voyage to Abydos, carved.

## Careful

- "Neferhotep and Wife in front of a Temple" (Met 557786) is not free to use.
- Several copies were painted by Nina de Garis Davies (died 1965) and Charles Wilkinson (died 1986). Check the rights
  again before selling the game.

[Open the page online](https://claude.ai/artifact/BUJs2rNKsBJoddtDDr7YgG) (private)

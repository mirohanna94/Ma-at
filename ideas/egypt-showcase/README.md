# What Egypt could look like

A draft to look at, not part of the game. It came from a wish for a giant temple like Karnak, for wilder things in cities and
deserts, for things in different states, and for life. Nothing here is approved for the game yet.

Private copy to fly and walk through: https://claude.ai/artifact/A42dtrgLzr8tNMgtfGo9H4

## What is in it

| Place | States |
| --- | --- |
| Giant temple and its hall of 134 columns, after Karnak | in its glory, being built, just robbed, lost to the sand |
| City, streets, feast of Amun, harbour | any day, festival, after a raid, lost to the sand |
| Temple under the cliffs, after Hatshepsut's | in its glory, lost to the sand |
| Giants in the rock, after Abu Simbel | in its glory, being built, lost to the sand |
| Desert fortress | in its glory, attacked, lost to the sand |
| Moving a statue, granite quarry | at work |
| Painters' village, with a funeral on the road | any day |
| Pyramids | new, being built, stripped and worn |
| Oasis | any day |

The hour can be changed everywhere, and the city can be made fuller or emptier.

## What we learned about density

- The main map draws all of Egypt at once, so each city is tiny. This draft draws one region at true size. The likeliest
  use is a place you visit, not the main map.
- At the starting setting there are about 10,200 houses and 11,900 people, or 14,200 people at the festival.
- That works because people are moved by the graphics card, have three levels of detail, and are drawn in batches. Houses
  are drawn in blocks of 170 metres with a simple form far away.
- It takes about 800 draw calls for the temple and city, with roughly 2.4 million triangles in view and more at the festival.
- **Not measured:** the speed on a real phone or graphics card. It was only opened in a browser with no graphics card. The
  page shows its pictures a second, and draws less when they fall below 27.

## What is real and what is a guess

- The hall's column count and heights, and light coming only from high windows, follow the
  [Karnak hypostyle hall project](https://www.memphis.edu/hypostyle/). The front gate is the second pylon, as it was around
  1070 BC, with rows of ram sphinxes ([Digital Karnak](https://digitalkarnak.ucsc.edu/)).
- The 172 men on four ropes, and the man pouring water, follow the painting in the tomb of Djehutihotep.
- The city plan, the fortress, the oasis and how each place falls apart are guesses. Distances between places are far
  shorter than the real ones.
- The great temple of the giants and the cliff temple were older than 1070 BC, so "being built" shows an earlier time.

## Files

- `page/`: the page. `main.js` holds the list of places, the camera, the light and the buttons. `temple.js`, `city.js`,
  `desert.js` and `land.js` build the places, `life.js` the people, animals, smoke and lamps, and `lib.js` the shared tools.
- `page/three.js` is not kept here. Run `npm ci`, then
  `cp ../../node_modules/three/build/three.module.min.js page/three.js` from this folder.
- `page/statues.json` comes from the game's own statues: `node export-statues.mjs`.
- `page/tex/` comes from museum pictures: `python3 make-textures.py <folder of originals> page/tex`. See [credits](credits.md).
- `run.cjs` plays with the page and reports errors. `shoot.cjs` takes pictures:
  `node shoot.cjs <folder> 1000x600 temple:new:10 hall:sand`.

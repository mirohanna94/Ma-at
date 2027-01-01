# The pictures of the scribe's tablet

- The board is the [writing board of an apprentice scribe](https://www.metmuseum.org/art/collection/search/545112), about
  2030 B.C., wood, whitewash and ink. The Metropolitan Museum of Art, public domain (CC0), image DT11763.jpg.
- `clean-board.py <photo> <folder>` takes the ink off it and makes `tablet.webp` and `tablet-long.webp`. It needs OpenCV and
  numpy. Faint traces of the old writing are left on purpose.
- `draw-hands.mjs` and `hands-on-film.js` draw `hand-pen.webp` and `hand-cloth.webp` from the game's own scribe.

The results are in `src/page/images/`. The icons are drawn by hand in `src/art/goods-icons.js`.

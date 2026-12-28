# Pictures of the palace rooms

The two pictures in `public/rooms/` are real palace paintings, shown as they looked when the paint was fresh. Both sources are
photographs from The Metropolitan Museum of Art, Public Domain (Open Access, CC0). No generative AI was used. The lamplight
and moonlight are in `src/page/style.css`, not in the pictures.

| Picture     | Where      | Made by         | Source                                                                                         |
| ----------- | ---------- | --------------- | ---------------------------------------------------------------------------------------------- |
| `wall.webp` | Her room   | `green_room.py` | [The Green Room, North Palace, Amarna](https://www.metmuseum.org/art/collection/search/548565) |
| `door.webp` | Outside it | `bull.py`       | [Bull in a papyrus swamp, Malqata](https://www.metmuseum.org/art/collection/search/557751)     |

```
pip install numpy opencv-python-headless numba
python green_room.py <folder with 548565.jpg> ../../public/rooms/wall.webp
python bull.py <folder with 557751.jpg> ../../public/rooms/door.webp
```

Name the museum's full-size picture after its number. Each takes under half a minute.

## How a wall is restored

1. **Find what's missing.** The copyists painted lost plaster in one flat colour, so a colour range finds most of it. A few
   outlines are marked by hand.
2. **Small gaps** are filled by `fill.py`, which only copies pieces from the same picture, and from about the same height.
3. **Big gaps** get whole things that survive on the same wall: a flower, a bird, a stretch of leaves, a window frame.
4. **Then the colours** are made a little stronger, because old paint has faded.
5. **What can't be known stays out.** If a figure is gone entirely, nobody draws a new one.

Use this for walls people live with. Walls in old temples stay worn.

## What isn't original

- **Green Room:** the second white bird was broken, and the third is a headless white bird. Both are now copies of the
  whole one. The flowers in the pond survive, but their order and the water lines are redone. The openings are one frame
  repeated, with shadow inside, because the copyist left them blank. Along the top, birds of which only tail or wing
  feathers survive are left out, and reeds fill their place.
- **Bull:** the yellow ground, the stalks, the ground line and most of the black outline are repainted in the colours that
  survive. Black hair is closed into patches where flecks of it are thick, which is a guess. The eye is redrawn between its
  lower lid and brow. One front hoof is a copy of the other. The three smaller flowers on the left and the one above them are copies of whole ones. A faint
  brown shape behind the bull's back is left out, because nobody can tell what it was.

Both museum pictures are copies painted in the 20th century, so check local rules before selling the game outside the US, as
in `tools/carve-walls/CREDITS.md`.

The palaces are about 300 years older than the pharaoh the game begins with. A human artist's pictures can replace these by
name.

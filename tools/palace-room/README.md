# Pictures of the palace rooms

The pictures in `public/rooms/` are real palace paintings, shown as they looked when the paint was fresh. The sources are
photographs from The Metropolitan Museum of Art, Public Domain (Open Access, CC0). No generative AI was used. The lamplight
and moonlight are in `src/page/style.css`, not in the pictures.

| Picture         | Where               | Made by         | Source                                                                                                 |
| --------------- | ------------------- | --------------- | ------------------------------------------------------------------------------------------------------ |
| `wall.webp`     | Her room            | `green_room.py` | [The Green Room, North Palace, Amarna](https://www.metmuseum.org/art/collection/search/548565)         |
| `door.webp`     | Outside it          | `bull.py`       | [Bull in a papyrus swamp, Malqata](https://www.metmuseum.org/art/collection/search/557751)             |
| `throne.webp`   | The court           | `throne.py`     | [Amenhotep III and his mother in a kiosk](https://www.metmuseum.org/art/collection/search/557768)      |
| `yours.webp`    | The pharaoh's rooms | `ceiling.py`    | [Ceiling, palace of Amenhotep III, Malqata](https://www.metmuseum.org/art/collection/search/566618)    |
| `children.webp` | The children        | `cat.py`        | [Cat killing a serpent, tomb of Sennedjem](https://www.metmuseum.org/art/collection/search/548564)     |
| `kitchen.webp`  | Kitchens            | `kitchen.py`    | [Preparing dough, tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544622)            |
| `garden.webp`   | Garden              | `garden.py`     | [Garden scene, tomb of Ipuy](https://www.metmuseum.org/art/collection/search/557816)                   |
| `shrine.webp`   | Shrine              | `more_rooms.py` | [Userhat kneeling before Osiris](https://www.metmuseum.org/art/collection/search/557802)               |
| `scrolls.webp`  | Scroll room         | `more_rooms.py` | [Harvest scenes, tomb of Menna](https://www.metmuseum.org/art/collection/search/548574)                |
| `guards.webp`   | Guards' yard        | `more_rooms.py` | [Military musicians](https://www.metmuseum.org/art/collection/search/557733)                           |
| `vizier.webp`   | The vizier          | `more_rooms.py` | [Offering procession, tomb of Amenemweskhet](https://www.metmuseum.org/art/collection/search/557634)   |
| `general.webp`  | The commander       | `more_rooms.py` | [Hunting from a chariot, tomb of Userhat](https://www.metmuseum.org/art/collection/search/548561)      |
| `priest.webp`   | The high priest     | `more_rooms.py` | [Funeral ritual in a garden, tomb of Nakhtmin](https://www.metmuseum.org/art/collection/search/544601) |
| `eyes.webp`     | The spymaster       | `more_rooms.py` | [Foreigners, tomb of Menkheperraseneb](https://www.metmuseum.org/art/collection/search/544600)         |
| `second.webp`   | A second wife       | `more_rooms.py` | [Women at a banquet, tomb of Nebseny](https://www.metmuseum.org/art/collection/search/557739)          |
| `guest.webp`    | An empty room       | `more_rooms.py` | [Ceiling pattern, tomb of Qenamun](https://www.metmuseum.org/art/collection/search/548305)             |

```
pip install numpy opencv-python-headless numba
python green_room.py <folder with the museum's pictures> ../../public/rooms/wall.webp
```

The others work the same way, and `more_rooms.py` makes nine at once. `wall.py` and `fill.py` are shared by them.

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

- **Court:** nearly whole. Cracks are closed where the paint is plain, and left where the pattern is fine. The worn black of
  her wig is filled in.
- **Pharaoh's rooms:** the copyist had painted the lost parts in paler colours, and those are now at full strength. The striped
  border is redrawn. Three of the black oxen are copies of the whole one.
- **Children:** the plaster was gone along the whole top. The two bends of the snake there, and the bit of its neck under
  the knife, are the snake's own skin bent between the ends that survive. The lost branches are copies of branches lower in
  the tree. Two gaps in the tail, the edge of the cat's haunch and the hilt end of the blade are closed, and the black frame
  is one whole stretch repeated. The picture stops at the tree's left edge, where the copy was cut on a slant.
- **Kitchen:** the second baker's mouth and chin are the first baker's, turned round. Parts of the legs' outlines are redrawn.
- **Garden:** the bare corner at the top right is filled with more of the branches that hang beside it.

- **Nine more rooms:** cracks and lost plaster are closed from the same picture. In the commander's, the lost red of the horse
  and the chariot pole is filled in between the outlines that survive. In the shrine's, the bare rock is closed where the wall
  around it is plain and left where a figure is gone. The empty room's ceiling pattern hangs on a wall here.

All the museum's pictures are copies painted in the 20th century, so check local rules before selling the game outside the US, as
in `tools/carve-walls/CREDITS.md`.

The palaces are about 300 years older than the pharaoh the game begins with. A human artist's pictures can replace these by
name.

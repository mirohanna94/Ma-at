# Pictures of the palace rooms

These make the pictures in `public/rooms/`. They are stand-ins: a human artist's paintings are meant to replace them. A
new picture only has to have the same name and shape (`door`, `pray`, `sit` and `dark`, each `-wide` at 1600 by 900 and
`-tall` at 900 by 1600). Then change the places in `src/text/rooms.js`.

No generative AI was used. The room is a 3D model lit by its own lamps, painted with photographs of real palace paintings.

## Making them again

Set `WORK` to a folder outside the repository, with `met/` (the pictures below, named by number, `.jpg`) and `body/`
(the `assets` folder of the npm package `ara3d-data`). You need Python with `pillow`, `numpy` and `bpy`.

1. `python textures.py` cuts and repairs the paintings, into `tex/`.
2. `python scene.py view=door who=pray light=lamp shape=wide spp=48 out=$WORK/f/door-pray-wide.png` draws one picture. The
   others are `view=room` with `who=pray`, `who=sit`, or `who=none light=moon`. Each takes a minute or two.
3. `python convert.py` puts them in the game.

## Where everything comes from

All of these are Public Domain (Open Access, CC0) at The Metropolitan Museum of Art. Many are painted copies made in Egypt
in the 20th century, so check local rules before selling the game outside the US, as in `tools/carve-walls/CREDITS.md`.

| In the picture                  | Source                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| Ceiling                         | [Palace of Amenhotep III, Malqata](https://www.metmuseum.org/art/collection/search/566618)     |
| Marsh with birds, and the floor | [The Green Room, North Palace, Amarna](https://www.metmuseum.org/art/collection/search/548565) |
| Band of rosettes                | [Flying ducks, Malqata](https://www.metmuseum.org/art/collection/search/566617)                |
| Bull beside the door            | [Bull in a papyrus swamp](https://www.metmuseum.org/art/collection/search/557751)              |
| Calf beside the door            | [Calf in the marsh](https://www.metmuseum.org/art/collection/search/566620)                    |
| Back of her chair               | [Chair of Hatnefer](https://www.metmuseum.org/art/collection/search/543868)                    |
| Shape of the box and mirror     | [Cosmetic box of Kemeni](https://www.metmuseum.org/art/collection/search/543955)               |

Her figure is made from MakeHuman's body data (CC0), taken from `ara3d-data`. She is a grown woman of about thirty.

The paintings come from two palaces built about 300 years before the game begins. Putting them together in one room, the
shrine, the door and the colours of the bed are guesses.

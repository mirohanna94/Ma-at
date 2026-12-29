# Forty faces

Asked for on 2026-12-29: about forty faces that everybody in Egypt shares, with repeats being fine, after the saying that
of every face He made forty. Today there is one drawn face, and only the hair, skin colour, clothes and mood change.

## Where it stands

Six faces are made, to judge the style. Nothing is in the game.

- `six-new-faces.jpg`: today's faces above, the new ones below, in the game's own dialog frame.
- `one-new-face-five-moods.jpg`: one new face in every mood, next to today's.
- `other-moods.jpg`: the other five in every mood. Who each one plays is only an example.

## How they are made

Each is a photograph of a real Egyptian carving, cut out along a hand-traced outline and painted. The curls, wrinkles and
chisel marks are the ancient ones. A mood bends the carving a little at the brow and mouth, and paints the eye again.
No generative AI. The script is `tools/real-faces/make_faces.py`, with the outlines in `traces.py`.

| Face          | Carving                                                                                                         | Date BC   | Museum    |
| ------------- | --------------------------------------------------------------------------------------------------------------- | --------- | --------- |
| official      | [Small Head of a Man](https://clevelandart.org/art/1951.285)                                                    | 667-647   | Cleveland |
| oldman        | [Trial piece showing an old man](https://www.metmuseum.org/art/collection/search/549504)                        | 1347-1330 | Met       |
| stout         | [Relief, head](https://www.metmuseum.org/art/collection/search/550155)                                          | 2030-1640 | Met       |
| wife          | [Double-Sided Votive Relief](https://clevelandart.org/art/1914.666.a)                                           | 305-30    | Cleveland |
| cap           | [Relief with a head of a Nubian](https://www.metmuseum.org/art/collection/search/545917)                        | 1550-1300 | Met       |
| nubian        | [Head of a Nubian Man](https://www.metmuseum.org/art/collection/search/544681)                                  | 1347-1330 | Met       |
| the shoulders | [Two Offering Bearers](https://clevelandart.org/art/1949.495), for the two Nubian heads, whose own are lost     | 667-647   | Cleveland |

All are marked public domain or CC0 by the museums.

What was added, because the stone is broken or bare there: the top of the wife's wig (her own curls carried on) and the gold
band over the break, the shoulders and collar of the two Nubian heads, the white cloth on the old man and the stout man, and
all the paint.

## If it goes ahead

- Each face needs its outline traced by hand once. After that all five moods come from the script.
- Women, children and shaven priests still need carvings to be found.
- Every picture has to be loaded before its dialog opens.
- A person's face and their figure on the court wall should be able to match.

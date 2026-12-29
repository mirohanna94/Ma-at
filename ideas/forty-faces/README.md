# Forty faces

Asked for on 2026-12-29: about forty faces that everybody in Egypt shares, with repeats being fine, after the saying that
of every face He made forty. Today there is one drawn face, and only the hair, skin colour, clothes and mood change.

## Where it stands

The style was approved on 2026-12-29 ("Ok go for it"). Forty faces are made: 14 women, a boy, a girl and 24 men, four of
them shaved or close-cropped for priests. Each has five moods and three skin colours, so 600 pictures. They are in the
dialogs of the game, with the painted bands, since a "Yes" on 2026-12-29. The first look at them: `the-forty.jpg`, `skins.jpg` and `medjay-chief-angry.jpg`.
The three older pictures are from when the first six were judged.

- A person's name picks their face and skin colour, from the faces that suit them (`src/art/forty-faces.js`). Nothing is
  saved, so older games have them too. A child gets a grown face at 15.
- The picture is loaded before the dialog opens. If it can't be, the drawn face is shown as before.
- Only the big face in a dialog has changed. The small faces in lists, on the map and on the barge are still drawn.
- Enemies' chiefs, people of the lands around Egypt and Ahiram the trader keep the drawn face, because no foreign face has
  been cut out yet.

## How they are made

Each is a photograph of a real Egyptian carving, cut out along a hand-traced outline and painted. The curls, wrinkles and
chisel marks are the ancient ones. A mood bends the carving a little at the brow and mouth, and paints the eye again.
No generative AI. The script is `tools/real-faces/make_faces.py`, with the outlines in `traces.py`.

| Face          | Carving                                                                                                                        | Date BC                | Museum    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | --------- |
| official      | [Small Head of a Man](https://clevelandart.org/art/1951.285)                                                                   | 667-647                | Cleveland |
| oldman        | [Trial piece showing an old man](https://www.metmuseum.org/art/collection/search/549504)                                       | 1347-1330              | Met       |
| stout         | [Relief, head](https://www.metmuseum.org/art/collection/search/550155)                                                         | 2030-1640              | Met       |
| wife          | [Double-Sided Votive Relief](https://clevelandart.org/art/1914.666.a)                                                          | 305-30                 | Cleveland |
| cap           | [Relief with a head of a Nubian](https://www.metmuseum.org/art/collection/search/545917)                                       | 1550-1300              | Met       |
| nubian        | [Head of a Nubian Man](https://www.metmuseum.org/art/collection/search/544681)                                                 | 1347-1330              | Met       |
| palm          | [Relief of a goddess offering a palm rib](https://www.metmuseum.org/art/collection/search/566836)                              | 818–779                | Met       |
| plaits        | [Plaque Depicting a Goddess or Queen, and on Opposite Side a King](https://www.metmuseum.org/art/collection/search/551285)     | 400–200                | Met       |
| smooth        | [Relief plaque with Head of a Goddess or Queen](https://www.metmuseum.org/art/collection/search/561161)                        | 400–200                | Met       |
| kneeling      | [Relief Fragment Depicting a Kneeling Woman](https://www.metmuseum.org/art/collection/search/548466)                           | 1473–1458              | Met       |
| basket        | [Female Offering Bearer](https://clevelandart.org/art/1949.496)                                                                | 667–647                | Cleveland |
| goddess       | [Head of a Goddess](https://www.metmuseum.org/art/collection/search/548465)                                                    | 1550–1504              | Met       |
| tall          | [Relief of a Female Deity's Head](https://www.metmuseum.org/art/collection/search/544755)                                      | 1214–1208              | Met       |
| queen         | [Head of a Queen or Goddess](https://www.metmuseum.org/art/collection/search/555638)                                           | 1961–1917              | Met       |
| child         | [Relief head of a child god](https://www.metmuseum.org/art/collection/search/551360)                                           | 400–200                | Met       |
| chubby        | [Plaque with bust of a divine child with earring (Ihy?)](https://www.metmuseum.org/art/collection/search/551316)               | 400–30                 | Met       |
| gatekeeper    | [Stela of the Gatekeeper Maati](https://www.metmuseum.org/art/collection/search/544005)                                        | 2051–2030              | Met       |
| hatiay        | [Relief of Hatiay](https://www.metmuseum.org/art/collection/search/549363)                                                     | 1328–1300              | Met       |
| longskull     | [Trial Piece with Relief of Head of Akhenaten](https://www.metmuseum.org/art/collection/search/545909)                         | 1347–1330              | Met       |
| lector        | [Priests Performing Funeral Rites](https://clevelandart.org/art/1951.286)                                                      | 667–647                | Cleveland |
| mesu          | [Mesu Smelling a Lotus](https://www.metmuseum.org/art/collection/search/546032)                                                | 1525–1504              | Met       |
| saite         | [Raised relief fragment with head of an offering bearer and offerings](https://www.metmuseum.org/art/collection/search/550439) | 664–610                | Met       |
| crossed       | [Relief with two officials or sons of the Vizier Dagi](https://www.metmuseum.org/art/collection/search/544009)                 | 2010–2000 or 2000–1981 | Met       |
| farmer        | [Two Offering Bearers](https://clevelandart.org/art/1949.495)                                                                  | 667–647                | Cleveland |
| scribe        | [Relief depicting the head of a scribe](https://www.metmuseum.org/art/collection/search/565093)                                | 2010–2000 or 2000–1981 | Met       |
| gooseman      | [Prophet and Lector-Priest with Offerings of Live Geese](https://clevelandart.org/art/1949.494)                                | 667–647                | Cleveland |
| lotusman      | [Male Offering Bearer](https://clevelandart.org/art/1949.497)                                                                  | 667–647                | Cleveland |
| nubianwig     | [Talatat: Portrait of Nefertiti](https://clevelandart.org/art/1959.188)                                                        | 1353–1347              | Cleveland |
| painted       | [Talatat: Portrait of Nefertiti](https://clevelandart.org/art/1976.4)                                                          | 1353–1347              | Cleveland |
| capped        | [Relief attributed to Petamenophis](https://www.metmuseum.org/art/collection/search/550756)                                    | 721–640                | Met       |
| doctor        | [Tomb Relief of the Chief Physician Amenhotep and Family](https://clevelandart.org/art/1963.100)                               | 1279–1257              | Cleveland |
| son           | [Tomb Relief of the Chief Physician Amenhotep and Family](https://clevelandart.org/art/1963.100)                               | 1279–1257              | Cleveland |
| dark          | [Fragment of a Tomb Relief](https://clevelandart.org/art/1914.670)                                                             | 1401–1391              | Cleveland |
| king          | [Relief of a King](https://clevelandart.org/art/1920.1979)                                                                     | 664–525                | Cleveland |
| veil          | [Relief with Head of a Goddess (or Queen)](https://www.metmuseum.org/art/collection/search/555634)                             | 1961–1917              | Met       |
| broken        | [Part of a male figure](https://www.metmuseum.org/art/collection/search/545509)                                                | 2051–2000              | Met       |
| flowers       | [Seated Couple: Mentuemhat's Ancestors](https://clevelandart.org/art/1949.493)                                                 | 667–647                | Cleveland |
| ladies        | [Tomb Relief of the Chief Physician Amenhotep and Family](https://clevelandart.org/art/1963.100)                               | 1279–1257              | Cleveland |
| bowing        | [Priests Performing Funeral Rites](https://clevelandart.org/art/1951.287)                                                      | 667–647                | Cleveland |
| third         | [Priests Performing Funeral Rites](https://clevelandart.org/art/1951.286)                                                      | 667–647                | Cleveland |
| the shoulders | [Two Offering Bearers](https://clevelandart.org/art/1949.495), for every head whose own are lost or have an arm across them    | 667-647                | Cleveland |

All are marked public domain or CC0 by the museums. One more head was cut out and then dropped, because its museum says it may
be a modern forgery ([Cleveland 1914.659](https://clevelandart.org/art/1914.659)).

What was added, because the stone is broken or bare there: the top of the wife's wig (her own curls carried on), her gold
band, the red and gold bands on two others, borrowed shoulders, collars and white cloth, the nose of the doctor's face, the
edges of wigs where the stone ends, and all the paint. Royal cobras and vulture heads were left out. Several of these are
kings, queens and gods in the museum: here they are only faces.

## The painted bands

Asked for on 2026-12-29 after the faces were liked: "Add more different top bands and bottom bands to further vary the look".
Until then half the stones had the same strip of coloured blocks on top, and the rest had none. Now there are 15 bands, and a
person has one above and a different one below. One person in six has bare stone above, and one in six bare stone below. The
bands come from the name (`bandsFor` in `src/art/grounds.js`), so a person keeps them and nothing is saved. The royal family
picks from five of them, and a queen can also have the heads of Hathor. Picture: `bands.jpg`.

Each band is one repeat of a real pattern, cut by `tools/real-faces/make_bands.py` so that its ends meet. Nothing is redrawn.
All come from the Met's painted copies of tomb and palace decoration, marked public domain:

| Bands                           | Copy                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| zigzag, palmette, spiral, teeth | [548305, tomb of Qenamun](https://www.metmuseum.org/art/collection/search/548305)           |
| triangles, crosses              | [557676, tomb of Qenamun](https://www.metmuseum.org/art/collection/search/557676)           |
| checks                          | [544554, ceiling](https://www.metmuseum.org/art/collection/search/544554)                   |
| blocks                          | [566615, tomb of Neferhotep](https://www.metmuseum.org/art/collection/search/566615)        |
| diamonds                        | [557756, ceiling fragment](https://www.metmuseum.org/art/collection/search/557756)          |
| waves                           | [571593, chapel of Nakht](https://www.metmuseum.org/art/collection/search/571593)           |
| drops, hathor                   | [544563, tomb of Senenmut](https://www.metmuseum.org/art/collection/search/544563)          |
| rosettes, goldspiral, stars     | [548580, tomb of Nebamun and Ipuky](https://www.metmuseum.org/art/collection/search/548580) |

## Still open

- More children: there is one boy and one girl.
- Foreign faces.
- The small drawn faces elsewhere on the screen.
- A person's face and their figure on the court wall should be able to match.

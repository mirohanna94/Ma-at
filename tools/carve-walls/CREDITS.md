# Where the carved walls come from

Every scene is a 20th-century painted copy of a real Egyptian wall, from The Metropolitan Museum of Art, New York. The
Met marks each image Public Domain (Open Access, CC0). They were cropped, carved into the game's stone and aged with
`make_walls.py`. No generative AI was used to make them.

Before selling the game outside the US, check local rules: some of the copyists died less than 70 years ago (Nina de Garis
Davies in 1965, Charles K. Wilkinson in 1986).

| Wall        | Met picture                                                                                                             | Copied by              | Accession number | In the game |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------- | ----------- |
| masons      | [Masons Squaring a Block, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/571901)                     | Nina de Garis Davies   | 31.6.23          | yes         |
| hathor      | [Ramesses III and Prince Amenherkhepeshef before Hathor](https://www.metmuseum.org/art/collection/search/548357)        | Nina de Garis Davies   | 33.8.7           | yes         |
| amun-boat   | [The Barque of Amun Arriving at the West Bank of Thebes](https://www.metmuseum.org/art/collection/search/557797)        | Charles K. Wilkinson   | 31.6.5           | yes         |
| horus       | [The King and Horus, Tomb of Haremhab](https://www.metmuseum.org/art/collection/search/557795)                          | Lancelot Crane         | 23.2.86          | yes         |
| smiths      | [Scene of Metal Workers, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544645)                      | Nina de Garis Davies   | 31.6.11          | yes         |
| ships       | [The Viceroy's Boat, Tomb of Huy](https://www.metmuseum.org/art/collection/search/548577)                               | Charles K. Wilkinson   | 30.4.19          | yes         |
| cat         | [Wall painting of a cat killing a serpent](https://www.metmuseum.org/art/collection/search/548564)                      | Charles K. Wilkinson   | 30.4.1           | yes         |
| carpenters  | [Carpenters at Work, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544639)                          | Nina de Garis Davies   | 35.101.1         | yes         |
| beads       | [Stringing and Drilling Beads, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544630)                | Nina de Garis Davies   | 31.6.25          | spare       |
| rope        | [Harvest Scenes, Tomb of Menna](https://www.metmuseum.org/art/collection/search/548574)                                 | Charles K. Wilkinson   | 30.4.44          | yes         |
| scribes     | [Harvest Scenes, Tomb of Menna](https://www.metmuseum.org/art/collection/search/548574)                                 | Charles K. Wilkinson   | 30.4.44          | yes         |
| thutmose    | [Thutmose I and His Mother Seniseneb](https://www.metmuseum.org/art/collection/search/544561)                           | Nina de Garis Davies   | 30.4.137         | yes         |
| weavers     | [Weavers, Tomb of Khnumhotep](https://www.metmuseum.org/art/collection/search/548575)                                   | Norman de Garis Davies | 33.8.16          | yes         |
| abydos      | [Journey to Abydos, Tomb of Pairy](https://www.metmuseum.org/art/collection/search/557765)                              | Charles K. Wilkinson   | 30.4.96          | yes         |
| vineyard    | [Winemaking, Tomb of Ipuy](https://www.metmuseum.org/art/collection/search/548573)                                      | Charles K. Wilkinson   | 30.4.118         | yes         |
| fishermen   | [Facsimile: Scene of Fish Preparation and Net Making](https://www.metmuseum.org/art/collection/search/544568)           | Norman de Garis Davies | 30.4.50          | yes         |
| senet       | [Queen Nefertari Playing Senet](https://www.metmuseum.org/art/collection/search/548355)                                 | Nina de Garis Davies   | 30.4.145         | yes         |
| heart       | [Anubis Weighing the Heart, Tomb of Nakhtamun](https://www.metmuseum.org/art/collection/search/557830)                  | Nina de Garis Davies   | 33.8.21          | yes         |
| barber      | [A Barber at Work and Men Waiting Their Turn](https://www.metmuseum.org/art/collection/search/557688)                   | Nina de Garis Davies   | 30.4.40          | spare       |
| wine-stores | [Wine and Papyrus for the Treasuries of Amun, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544627) | Charles K. Wilkinson   | 30.4.151         | spare       |

## The temple of Ptah at Memphis

`ptah_temple.py` makes `src/assets/temple/ptah-temple.webp`, the scene on the temple's gates. No generative AI was used.

- The scene is put together as on a [relief of a temple of Ptah](https://www.metmuseum.org/art/collection/search/545851) (Met
  64.285, Public Domain), where the pharaoh strikes an enemy in front of the god.
- Ptah is traced from an [ancient artist's sketch of him](https://www.metmuseum.org/art/collection/search/549255) (Met
  14.6.213, Public Domain). The sketch has only outlines. The colours are the ones usual for him, and were added by us.
- The pharaoh and his enemy are those of the wall `smiting-kush`, and the frieze is that of the wall `horus`.

## The temple of Thoth

`thoth_temple.py` makes `src/assets/temple/thoth-temple.webp`. No generative AI was used.

- Thoth is cut out of a [painted wooden panel](https://www.metmuseum.org/art/collection/search/550791) (Met 96.4.4, about 680 to
  670 BC, Public Domain), in the colours that he was given there. We drew his outline again and lit him as a low relief.
- The two baboons are a [relief of their own](https://www.metmuseum.org/art/collection/search/549700) (Met 66.99.73, 400 to 200
  BC, Public Domain), cut above the part that is broken off. They hold up a healed eye to the sun god as a beetle.
- The frieze is that of the temple of Ptah.

## The temple of Horus

`horus_temple.py` makes `horus-temple.webp` and `wing.webp` in `src/assets/temple/`. No generative AI was used.

- Horus is from a [copy of a wall in the tomb of Haremhab](https://www.metmuseum.org/art/collection/search/557795) (Met 23.2.86, by
  Lancelot Crane, Public Domain). We took him away from the pharaoh whose hand he holds, turned him round and made the colours
  stronger.
- The wings of the sun are one wing of an [inlay of a falcon](https://www.metmuseum.org/art/collection/search/548439) (Met 26.7.991,
  Public Domain), with its blue made brighter.
- The pharaoh, his enemy and the frieze are those of the temple of Ptah.
- The falcons are the golden god of Edfu (`tools/statues/gods.py`), in dark stone.

## The temple of Bastet

`bastet_temple.py` makes `src/assets/temple/bastet-temple.webp`. No generative AI was used.

- The faces of Hathor, the buds and the band are from a [copy of a frieze in the tomb of
  Senenmut](https://www.metmuseum.org/art/collection/search/544563) (Met 37.4.1, by Nina de Garis Davies, Public Domain).
- The cat with the knife is the cat of the sun god, who kills the serpent, from a [copy of a tomb
  painting](https://www.metmuseum.org/art/collection/search/548564) (Met 30.4.1, Public Domain).
- The stone beside the way is a [stela of Apries](https://www.metmuseum.org/art/collection/search/553062) (Met 04.2.11, Public
  Domain), who gives land to a goddess with the head of a lioness, here Bastet.
- The cats are the golden goddess of Bubastis (`tools/statues/gods.py`), in bronze.

## The court menu

The people carved in the court menu (`public/court/`) come from the same kind of copies, also marked Public Domain (CC0)
by the Met. `court_figures.py` cuts them out along the outlines in `court_outlines.py`, turns some of them to face right,
and carves them into the game's stone. Their hieroglyphic titles are drawn from Noto Sans Egyptian Hieroglyphs (SIL Open
Font License).

| At court    | Who it really shows                   | Met picture                                                                                           | Copied by              | Accession number |
| ----------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------- | ---------------- |
| High priest | A priest in a leopard skin            | [Nakhtamun's Funeral Procession](https://www.metmuseum.org/art/collection/search/557829)              | Nina de Garis Davies   | 33.8.20          |
| Commander   | A soldier with a feather              | [Military Musicians](https://www.metmuseum.org/art/collection/search/557733)                          | Nina de Garis Davies   | 31.6.3           |
| Governor    | Nakht, an official                    | [East Wall, Nakht's Offering Chapel](https://www.metmuseum.org/art/collection/search/557735)          | Norman de Garis Davies | 15.5.19a         |
| Vizier      | Rekhmire, who really was a vizier     | [Rekhmire and Mother Receiving Offerings](https://www.metmuseum.org/art/collection/search/544657)     | Charles K. Wilkinson   | 30.4.79          |
| Doctor      | A craftsman grinding paste            | [Gesso Preparation, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544644)         | Nina de Garis Davies   | 33.8.4           |
| Spy         | A man with a roll of cloth            | [Man Before a False Door](https://www.metmuseum.org/art/collection/search/544572)                     | Charles K. Wilkinson   | 30.4.99          |
| Scribe      | A scribe of Menna's, with his palette | [Harvest Scenes, Tomb of Menna](https://www.metmuseum.org/art/collection/search/548574)               | Charles K. Wilkinson   | 30.4.44          |
| Caravans    | Abisha, a leader of desert traders    | [Leaders of the Aamu of Shu](https://www.metmuseum.org/art/collection/search/544548)                  | Norman de Garis Davies | 33.8.17          |
| Queen       | Queen Nefertari                       | [Queen Nefertari Being Led by Isis](https://www.metmuseum.org/art/collection/search/557811)           | Charles K. Wilkinson   | 30.4.142         |
| Husband     | Djehutyemheb                          | [Offerings Made to the Deceased and his Wife](https://www.metmuseum.org/art/collection/search/557836) | Norman de Garis Davies | 15.5.15          |
| Sons        | Prince Amenherkhepeshef               | [Ramesses III and the Prince before Hathor](https://www.metmuseum.org/art/collection/search/548357)   | Nina de Garis Davies   | 33.8.7           |
|             | A son of Menna                        | [Menna and Family Hunting in the Marshes](https://www.metmuseum.org/art/collection/search/548437)     | Nina de Garis Davies   | 30.4.48          |
| Daughters   | A daughter of Menna                   | [Menna's Daughter Offering to her Parents](https://www.metmuseum.org/art/collection/search/557746)    | Nina de Garis Davies   | 30.4.46          |
|             | A woman playing the lyre              | [Female Musicians](https://www.metmuseum.org/art/collection/search/557727)                            | Charles K. Wilkinson   | 30.4.9           |

### When somebody new comes

Each place has two more figures, for whoever comes after the first. They are cut and carved in the same way. The old paint
is damaged in places, so `PAINT` in `court_outlines.py` closes the holes with the colour beside them, and `LINES` draws a
few lost lines again, as museums do when they restore a wall. The worst were the skin of Ameneminet, the dress of Seniseneb
and the arm of the draughtsman. Another man's hand was taken off the soldier's kilt, and a red that was far too strong was
brought down on the man with the bow case.

| At court      | Who it really shows                          | Met picture                                                                                                             | Copied by              | Accession number |
| ------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------- |
| High priest 2 | A son of Ipuy, in a priest's leopard skin    | [Ipuy and Wife Receive Offerings from Their Children](https://www.metmuseum.org/art/collection/search/548567)           | Norman de Garis Davies | 30.4.114         |
| High priest 3 | Ameneminet with incense and water            | [Deceased Censing and Libating to the Deified Mentuhotep](https://www.metmuseum.org/art/collection/search/557844)       | Charles K. Wilkinson   | 30.4.124         |
| Commander 2   | A soldier carrying a standard                | [Military Musicians Showing Nubian and Egyptian Styles](https://www.metmuseum.org/art/collection/search/557733)         | Nina de Garis Davies   | 31.6.3           |
| Commander 3   | A man carrying a bow case                    | [Attendants for a Hunting Expedition](https://www.metmuseum.org/art/collection/search/557715)                           | Hugh R. Hopgood        | 30.4.68          |
| Governor 2    | An overseer of the treasuries                | [Wine and Papyrus for the Treasuries of Amun, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544627) | Charles K. Wilkinson   | 30.4.151         |
| Governor 3    | Nakht, seated                                | [East Wall, South Side of Nakht's Offering Chapel](https://www.metmuseum.org/art/collection/search/548438)              | Norman de Garis Davies | 15.5.19b         |
| Vizier 2      | Djehuty                                      | [Djehuty and his Mother Receiving Offerings](https://www.metmuseum.org/art/collection/search/557685)                    | Norman de Garis Davies | 15.5.8           |
| Vizier 3      | Ipuy                                         | [Ipuy and Wife Receive Offerings from Their Children](https://www.metmuseum.org/art/collection/search/548567)           | Norman de Garis Davies | 30.4.114         |
| Queen 2       | Seniseneb, the mother of Thutmose I          | [Thutmose I and His Mother Seniseneb](https://www.metmuseum.org/art/collection/search/544561)                           | Nina de Garis Davies   | 30.4.137         |
| Queen 3       | Queen Nefertari                              | [Queen Nefertari Playing Senet](https://www.metmuseum.org/art/collection/search/548355)                                 | Nina de Garis Davies   | 30.4.145         |
| Husband 2     | Neferhotep                                   | [Neferhotep and Wife Offering](https://www.metmuseum.org/art/collection/search/557787)                                  | Nina de Garis Davies   | 31.6.39          |
| Husband 3     | A man bringing papyrus and flowers           | [Banquet Scene with Musicians, Tomb of Nakht](https://www.metmuseum.org/art/collection/search/548576)                   | Norman de Garis Davies | 15.5.19d, j-k    |
| Doctor 2      | A barber with his bowl                       | [A Barber at Work and Men Waiting Their Turn](https://www.metmuseum.org/art/collection/search/557688)                   | Nina de Garis Davies   | 30.4.40          |
| Doctor 3      | A metalworker blowing on his fire            | [Metal Working, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544647)                               | Nina de Garis Davies   | 31.6.22          |
| Spy 2         | A man waiting for the barber                 | [A Barber at Work and Men Waiting Their Turn](https://www.metmuseum.org/art/collection/search/557688)                   | Nina de Garis Davies   | 30.4.40          |
| Spy 3         | A man asleep, or not, waiting for the barber | [A Barber at Work and Men Waiting Their Turn](https://www.metmuseum.org/art/collection/search/557688)                   | Nina de Garis Davies   | 30.4.40          |
| Scribe 2      | A draughtsman with his brush and palette     | [Sculptors at Work, Tomb of Rekhmire](https://www.metmuseum.org/art/collection/search/544655)                           | Nina de Garis Davies   | 30.4.90          |
| Scribe 3      | A scribe writing down the harvest            | [Harvest Scenes, Tomb of Menna](https://www.metmuseum.org/art/collection/search/548574)                                 | Charles K. Wilkinson   | 30.4.44          |

### The boats

The boats at the foot of the wall are cut and carved by `court_boats.py`. The ropes, yards and thin oars are drawn again
over the painter's, and the river under each boat is painted again, like the end of the river under the boat of Huy. Holes
in the plaster are closed with the colours beside them. The end of the bow of the fourth boat is lost, so it is a copy of its
stern. Sailors who stood on the yards of the first boat, and the captives on the cabin of the second, were left off.

| Reign | Whose boat it really is                       | Met picture                                                                                              | Copied by            | Accession number |
| ----- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------- | ---------------- |
| 1     | Huy, viceroy of Kush, with his horse aboard   | [The Viceroy's Boat, Tomb of Huy](https://www.metmuseum.org/art/collection/search/548577)                | Charles K. Wilkinson | 30.4.19          |
| 2     | A boat of Huy's that brought people from Kush | [Boat Carrying Captives from Nubia, Tomb of Huy](https://www.metmuseum.org/art/collection/search/557784) | Charles K. Wilkinson | 30.4.20          |
| 3     | Pairy, on his way to Abydos                   | [Journey to Abydos, Tomb of Pairy](https://www.metmuseum.org/art/collection/search/557765)               | Charles K. Wilkinson | 30.4.96          |
| 4     | A boat of Khaemwaset's estate, being loaded   | [Khaemwaset Overseeing his Estate](https://www.metmuseum.org/art/collection/search/557672)               | Charles K. Wilkinson | 30.4.121         |

### The palace, the moon and the scrolls

They stand beside the boat, and are made by `court_ways.py`. Nobody painted the outside of a pharaoh's palace in a tomb that we could
find free pictures of, so the palace is a rich man's house. The holes in its plaster are closed with the colour of the wall beside them.
The moon and the scrolls come from small objects, so only their shapes are real: they are drawn again and painted flat, as on a wall.

| Picture | What it really is                                                        | Met picture                                                                                       | Accession number                 |
| ------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | -------------------------------- |
| palace  | The house of Nebamun, with date palms, copied by Charles K. Wilkinson    | [Nebamun Supervising Estate Activities](https://www.metmuseum.org/art/collection/search/545114)   | 30.4.57                          |
| moon    | The full moon in a crescent, on a baboon's head, 664–332 BC              | [Amulet of a Baboon Wearing a Lunar Disk](https://www.metmuseum.org/art/collection/search/550995) | 68.170                           |
| scrolls | Drawn after faience models of papyrus rolls from the tomb of Thutmose IV | [Model of Papyrus Roll](https://www.metmuseum.org/art/collection/search/544838)                   | 30.8.32, and also 30.8.33 and 34 |

## The wall of a hungry year

The village woman and the baskets of grain are in the same folder. She brings food to the harvesters in
[Harvest Scenes, Tomb of Menna](https://www.metmuseum.org/art/collection/search/548574) (Charles K. Wilkinson, 30.4.44).
The basket is the one on her head. It is very small in the photo, so `repaint` draws its weave and its grain again, like
the heaps of grain in the row below her.

## The victory stela

The pharaoh holding an enemy by the hair (`public/walls/smiting-*.webp`) comes from hand-coloured plates in Ippolito
Rosellini's _I monumenti dell'Egitto e della Nubia_ (1832), which is old enough to be in the public domain everywhere. The
New York Public Library scanned them, and the scans are on Wikimedia Commons. `smiting.py` leaves off the writing, because it
names Ramesses II, and carves the rest into the game's stone.

| Wall          | Plate                                                                                                       | From the temple of |
| ------------- | ----------------------------------------------------------------------------------------------------------- | ------------------ |
| smiting-kush  | 64, NYPL b14291206-425673, Ramesses II strikes a man of Kush                                                | Beit el-Wali       |
| smiting-libya | 63, figure 2, NYPL b14291206-425672: the prisoner and the hand in his hair. The pharaoh is plate 64, turned | Beit el-Wali       |
| smiting-coast | 79, NYPL b14291206-425632, Ramesses II strikes a handful of enemies before Amun                             | Abu Simbel         |

Rosellini called the prisoner on plate 63 an emblem of Asia. We use him for Libya, because of his side lock, his pointed
beard, the crossed bands and the tail, which is how Egyptians drew Libyans. Somebody who knows should check that.

The pharaoh on the ground (`public/walls/beaten-by-*.webp`, made by `beaten.py`) is one of the rulers of Egypt on the victory
stela of Piye, king of Kush, about 727 BC. The drawing is Mariette's, from 1872, on Wikimedia Commons as
[Stele Piye submission Mariette](https://commons.wikimedia.org/wiki/File:Stele_Piye_submission_Mariette.jpg), and old enough to
be in the public domain. It has only lines, so the colours are ours. The men who stand over him were traced by hand over copies
of paintings in Theban tombs, which the Metropolitan Museum gives away under CC0. Their colours are simplified.

| Wall            | The man who won was traced from                                                                                                           | We changed                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| beaten-by-kush  | [30.4.21](https://www.metmuseum.org/art/collection/search/548571), a man of Nubia, tomb of Huy, by Charles K. Wilkinson                   | His fan is a plain staff, and he has a feather like the chiefs beside him                             |
| beaten-by-coast | [30.4.55](https://www.metmuseum.org/art/collection/search/544600), a Syrian, tomb of Menkheperraseneb, by Nina de Garis Davies            | He is turned round, and the child in his arms is left out                                             |
| beaten-by-libya | [30.4.13](https://www.metmuseum.org/art/collection/search/544596), one of four foreign rulers, tomb of Puyemre, by Norman de Garis Davies | He is turned round, and his broken nose is mended. We added the feather and the side lock of a Libyan |

The man on the wall for Libya isn't a Libyan in the painting. We found no standing Libyan that is clearly free to use.

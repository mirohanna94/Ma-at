# Each pharaoh's colour, and crowns

Said yes to on 2026-12-31, to be built as one piece. In the game since 2026-12-31 ("put all new things in"), and still rough.

## What was asked for

- Each pharaoh picks a favourite colour. It shows inside the palace and on the banners of a town that loves the pharaoh.
- Inside the one artisans' guild, extra gold can go to the painters, the jewellers or both. The painters' work brings the
  colour. The jewellers make crowns, such as one for the pharaoh's wife.
- Crowns on the carved faces in the dialogs.
- A room that holds the crowns, as beautiful models. When the country needs food they can be broken down and sold.

Open: whether wearing a crown changes anything besides what people see and say.

## The first crown (rough, 2026-12-31)

Picture: `wife-with-crown-rough.jpg`, made by `tools/real-faces/make_crown.py`. It is the gold vulture and tall feathers that Nefertari wears in her tomb, cut out
of the Met's painted copy ([30.4.142](https://www.metmuseum.org/art/collection/search/557811), public domain). Its painted
lines are turned into grooves, so that it looks carved like the faces. It is added: the relief, the light and the even gold.

It is now made for all five faces that the wife can have, in every mood and skin colour, and tilts with the head.

## What was built (rough, 2026-12-31)

Picture: `crown-room-and-colour-rough.jpg`.

- **Extra gold** is two switches under the artisans' guild: 10 deben for the painters, the jewellers or both, and again each year.
- **The royal painter** comes after three seasons with five pots: blue, green, red, yellow, purple. The colour goes on the
  palace gate, the columns and the rooms. A town that loves the pharaoh (66 or more) hangs it along the river, and takes it
  down under 45. An older pharaoh's colour stays until the town loves the new one.
- **The jewellers** offer one crown at a time after four seasons: the great wife's, the blue one, a circlet of flowers, and the
  two crowns. The wife wears hers in every conversation.
- **The room of crowns** is reached from the pharaoh's own room. Each crown can be turned by hand and broken up for good, which
  leaves an empty stand. In a hungry year they can pay for the grain ships, and later somebody comes who ate that bread.
- Crowns give no bonus. Only people's feelings about them change.

## Second round (rough, 2026-12-31)

Picture: `room-fills-up-rough.jpg`, the room at the start and after four reigns, and the crowns on their wearers.

Decided: no empty niches; the room fills up; a couple of crowns are there from the start, because Egypt is handed down; every crown
shows on whoever wears it, and tall ones should change the portrait a lot; an old crown can be worn when there's no gold for
a new one, and some people know while others think it's new.

- **Two inherited crowns**: the double crown of the pharaoh's father, and an old gold band whose owner nobody remembers.
  Breaking one up is easy gold, and the priests resent it.
- **The room** shows all of them at once from the door. The oldest stand at the back, later ones along both sides, with stones
  in the colour of the pharaoh who had them made. Each kind can be made once in every reign. Only a crown that was broken up leaves an
  empty stand.
- **Wearing one**: the pharaoh can put on the band, the blue crown or the double one, new or old. The vizier asks what to say
  about an old one. Honour its owner and an old polisher comes to confess a dent. Claim that it's new and a potter believes
  it, but the polisher laughs, and he has a grandson who needs work.
- **Every crown on its wearer**: the pharaoh's on the portrait, in the corner of the screen and on the royal barge; the wife's on
  hers; the circlet on a daughter from eight years on. `src/art/worn-crowns.js` puts them on the faces, with side views made
  from the room's own models.
- **The soldiers' camp** of a town that loves the pharaoh has two poles with the pharaoh's cloth.

## Every reign's crowns differ (rough, 2026-12-31)

Picture: `four-reigns-of-crowns-rough.jpg`. All the crowns of one reign are made to the taste of the pharaoh, which follows from who
they are, and is never the same as that of the reign before:

- **Soldier** (brave): red gold, dark leather, arrowheads round the brow, and two cobras like the pharaohs of Kush.
- **Priest** (devout): silver, turquoise leather, lotus and suns, and horns and feathers on the two crowns.
- **Splendid** (grasping): bright gold with a big stone wherever there's room.
- **Plain** (gentle, or nothing else): dull gold, pale leather, and nothing on it.

The stones and ribbons are in the pharaoh's own colour. Real crowns with horns, feathers and suns are the model for the priest's; the
rest is made up. The portraits have the same looks, except the wife's, which was cut from a real picture and stays as it is.

## A palette instead of one colour (rough, 2026-12-31)

Asked for: the pharaoh picks a favourite palette, not one colour, so that the flavour can change in many ways, from four or five that may have
existed back then. Picture: `five-palettes-rough.jpg`. Each has a pattern of its own from the same place, painted by
`src/art/palette-friezes.js` on the gate cloths, the columns, along the walls of the rooms, on the river cloths and at the soldiers' camps. Colours
were sampled from the museum pictures and then made fresher, because the real ones have faded or gone brown.

| Palette | Taken from | Pattern |
| --- | --- | --- |
| The marsh | Geese in the tomb of Nefermaat and Itet at Meidum, Dynasty 4 ([Met copy 31.6.8](https://www.metmuseum.org/art/collection/search/544531)) | geese among reeds |
| The jewellers | Pectoral of Sithathoryunet, Dynasty 12: gold, carnelian, lapis, turquoise ([Met 16.1.3](https://www.metmuseum.org/art/collection/search/544232)) | drops of stone, as in a collar |
| The old palace | Ceiling outside the bedroom of Amenhotep III at Malqata, Dynasty 18, found lying face up ([Met 11.215.451](https://www.metmuseum.org/art/collection/search/544502)) | running spirals and rosettes |
| The tomb painters | Tomb of Nefertari, Dynasty 19 ([Met copy 30.4.142](https://www.metmuseum.org/art/collection/search/557811)) | stars over bundled reeds |
| The coffin makers | The yellow coffins of Thebes, mostly Dynasty 21, the time of the game ([Met 25.3.183](https://www.metmuseum.org/art/collection/search/548265); [Museo Egizio on their yellow](https://facesrevealed.museoegizio.it/section/The-Project/The-Yellow-Coffins)) | lotus and suns |
| The oldest pyramid | Glazed tiles from the rooms under the pyramid of Djoser, Dynasty 3 ([Met 48.160.1](https://www.metmuseum.org/art/collection/search/543904)) | rows of small tiles, each a different blue |
| The old pots | A jar painted with boats, about 3500 to 3300 BC, before there were pharaohs ([Met 36.1.121](https://www.metmuseum.org/art/collection/search/547296)) | a boat with its cabins and oars |
| The garden | Flowers of glaze from Amarna, Dynasty 18 ([broad collar, Met 40.2.5](https://www.metmuseum.org/art/collection/search/549199); [lotus, Met 26.7.967](https://www.metmuseum.org/art/collection/search/548302)) | open lotus flowers and daisies |
| The feathered coffins | Coffins painted like wings, Thebes, Dynasty 17 ([Lady Rini, Met 12.181.299](https://www.metmuseum.org/art/collection/search/544788)) | rows of feathers |
| The tent | Ceiling of the tomb of Qenamun, Dynasty 18 ([Met copy 30.4.97](https://www.metmuseum.org/art/collection/search/557676)) | zigzags with flowers between them |

Made up: that a pharaoh chose between them. The patterns are drawn anew and simplified. Purple is only an accent, in the garden.
Saved games with one of the five old colours get the nearest palette.

### Two to choose from, and ten in all (rough, 2027-01-01)

Asked for: a player with a favourite would always pick it, so should the palettes alternate? Agreed on 2027-01-01: the player still chooses, but
only from two, and who the pharaoh is decides which two. The last pharaoh's palette is never one of them, so every reign looks different, and
nobody can keep the old one any more. Five more palettes were asked for at the same time. Picture: `ten-palettes-rough.jpg`.

Each palette suits one end of one slider: brave the old pots, timid the old palace, gentle the marsh, harsh the feathered coffins, devout the tomb
painters, doubting the oldest pyramid, generous the tent, grasping the jewellers, open the garden, guarded the coffin makers. There is some luck in
it, and palettes of the last four pharaohs come up less often. The two stay the same for the whole reign. Which palette suits whom is a
pick that nobody has approved yet.

### Plain and fine (rough, 2026-12-31)

Asked for: don't hide the palettes behind the painters. Every pharaoh can have one, and the painters make a prettier version of it.
Picture: `plain-and-fine-rough.jpg`.

- A few seasons into every reign, the man who whitewashes the kitchens offers to do the walls for nothing. It comes out plain: thin colours,
  a pattern that wanders, runs, a patch, one of the two signs, and no hem.
- Extra gold for the painters (three seasons of it) brings the royal painter, who has seen it and asks to do it again. The pharaoh can
  take the same palette, the other of the two, or keep it as it is. Then everything is painted anew while the pharaoh watches.
- A pharaoh whose painters are ready first gets the fine one at once.
- Towns that love the pharaoh hang up the plain cloth too, and get the fine one after the palace has it.

The colours, prices, seasons and the four crowns are picks that nobody has approved yet. The blue crown and the two crowns are
modelled on paintings and statues, because no real one is known to have survived.

Rough: the cloth is the same in every town, the wife's portrait doesn't show the taste of the reign, she
and the daughters aren't on the map with their crowns, and it was only tried in short looks.

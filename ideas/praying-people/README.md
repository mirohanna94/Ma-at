# Praying and mourning

Asked for on 2026-12-29: show people going to the temple to pray, or widows crying beside memorials, and more life on the map.
Approved and in the game since the same day.

![Families praying at Memphis, widows at the stone near Thebes, and people asking the river to rise](praying-and-mourning.jpg)

## What people do

- **At the temple.** Families leave their own front door with bread, walk round the houses to the golden god of their city,
  kneel, bow to the ground, raise their hands, and walk home. A priest stands at a table with bread and flowers, and incense burns. A city without a
  golden god has people kneeling on both sides of the gate. People also go to temples that the pharaoh built.
- **How many.** More go on a feast, in a hungry year, in a sickness, or while an enemy marches on them. Fewer go to a priest
  who treats people badly. In a city that refuses to work, nobody goes.
- **At the river.** When the flood is low, people come down to the bank and ask the river to rise.
- **At the stone.** After a war or a battle that kills 40 men or more, the city that lost the most puts up a stone with their
  names. Widows wail, throw dust on their hair and bow to the ground, with the children and an old man beside them, and one more comes
  from home with bread. In later wars more names go on the same stone, however few.
- **Afterwards.** After a year two of them still come, and after three years one does, who never stops. More come back for the
  feast each year in the harvest.

None of it changes the numbers of the game. The pharaoh doesn't order the stone or pay for it.

## Different looking people

Asked for the same day: different looking workers and women, several sorts of soldiers and workers, different clothes, and
different skin and hair, with the [forty carved faces](../forty-faces/) as the model. Not forty
kinds: a handful of clothes and hair that mix.

![Townsmen, soldiers, women, workers and children side by side](different-people.jpg)

- **Skin, build and age:** the three skins of the carved faces with small differences between people, thin to stout, and here and
  there somebody old with grey hair. Some men have stubble.
- **Hair:** cropped, curls, straight to the jaw, long wigs, shaved, bald, a ribbon, a cap or a headcloth. Women have long hair, curls, a
  knot, a ribbon or a scarf. Children have the lock at the side, a plait or short hair.
- **Workers:** a loincloth, a kilt or a tunic, some with a strip of cloth over the shoulder. In mines and quarries mostly loincloths.
- **Soldiers:** spearmen with leather in front of the kilt, archers with leather bands across the chest, and Medjay with a feather.
- **Townsmen and women:** long kilts, robes over one shoulder, tunics with sleeves, dresses with straps, a net of beads over
  a dress, bead collars and coloured belts. Most linen is undyed, as it was, and a few pieces have colour.
- **Neighbours:** nobody has the same hair or the same clothes as the two people before them. A person's number decides how they
  look, so they look the same every time.

Bodies, hair and clothes are separate shapes that move with the same bones (`src/art/people-bodies.js`), and `src/movement/looks.js` puts
people together. New clothes are one more shape in `ideas/serious-workers/make-people/pack.py` and one more line there. It
costs about a tenth more pieces to draw. Which soldiers wear what is simplified from tomb models and paintings.

## Up close

Asked for next: people may stay simple from high up, but should look better when the player zooms in.

![Soldiers, women, widows and boat builders up close](up-close.jpg)

- **Cloth** hangs in folds, one end of a kilt lies over the other, and about a third of the pieces have the narrow pleats of
  good linen. Sleeves lie flat, and every edge has a thickness.
- **Hair** is braided or in rows of small curls. **Eyes** have a white and an iris. Beads and belts stand out.
- **Skin** is darker under the chin, in the armpits and below the hem, shines a little, and is dusty at the feet.
- **Zoom:** the player can come twice as close as before (`CLOSEST` in `src/movement/camera.js`).
- **Light when far away:** there are four sizes of detail now, and only the two closest have the folds and braids. Measured on
  the map near Thebes, along the river and from high up, a picture takes as long as before. The page grew by 1.4 MB.

How: `pack.py` works out how much sky each point sees and stores it with the shape, and `src/art/people-bodies.js` turns the light
along folds and braids without adding any shape. Skin under clothes is not drawn, so no knee comes through a dress.

## What it is based on

- Mourning women in tomb paintings raise their arms, tear at their hair and throw dust on their heads, in pale blue-grey or
  white dresses. The painting in the tomb of Ramose at Thebes shows all of it.
- Ordinary people prayed outside the great temples, because only priests went in. They prayed at the gates and to statues that stood outside.
- Families left bread, beer and flowers for their dead, and ate with them on feasts such as the Beautiful Feast of the Valley.
- **Made up:** a stone with the names of a whole city's dead soldiers. No such stone is known from Egypt. Men who died abroad had
  no grave to go to, and every gesture needs something it is made to, so the families get a stone. The eyes at the top are from real gravestones.

## Found out while building it

- The side channels of Herakleopolis, Hermopolis and Sais run past the feet of the golden god, so people there pray beside him.
- A stone behind trees or behind the palace can't be seen, because the map is always looked at from the south. `memorialSpot` in
  `src/map/memorial-spots.js` keeps clear of both, and two cities never share a place.
- Asking whether land is dry is slow. Asked last, all nine places are found in under a tenth of a second instead of 1.6.
- Words over the mourners' heads covered the stone. They are written above it now.
- Hands that went straight up past the shoulder made the elbows snap round. They go out in front of the face first.

## Not done

- Not tried on a real phone.
- Animals, pots and stones are plainer than the people now that the player can come closer.
- People who walk through walls elsewhere in the cities still do. That waits until the cities stop changing. The people here find
  their way round.
- Thebes at its true size, once that is on the map, needs its own places to pray and its own stone.

# Daily life

Asked for on 2026-12-29: people eating beer and bread, walking and laughing, haggling and weighing in markets, carrying
baskets in, unloading ships, and something to do in each season. Built, and waiting for a yes. Smiths and sawing are a piece
of work of their own in [Serious workers](../serious-workers/).

![A fight between boats, the fall, the friend who helps, a wrestling throw, a boat being unloaded, and folded arms](daily-life.jpg)

## What people do

- **The market.** Each city has one, with more sellers as the city grows. They sit behind mats with bread, fish, cloth and
  greens, and one pours beer under a canopy. Customers leave their own door with a basket of grain, haggle in turns, and pay
  with the grain. Everybody has ways of their own to offer, refuse and wait, and no two pairs move in step. One man lays copper on the scales piece by piece until the beam tips.
- **Goods boats.** One comes to the bank beside the dock every month. Two men carry its load ashore over a plank while
  a scribe counts. They walk over, bend and put each thing down, the farthest place first. Two porters take the goods from there
  to the market. Then the crew loads the boat with what the city's trades have packed, and sits down to eat.
- **Meals.** Neighbours sit round a mat near their houses with bread and onions, and somebody goes round with the beer. The
  bread runs out as they eat.
- **Walks.** Two people go for a walk together and talk, and now and then they laugh.
- **The flood.** There's no work in the fields, so men wrestle while people watch. They circle, take hold, and one throws the
  other, in three different ways. After three falls the next two step in. Once a month two boats meet and fight with poles. That is one scene, placed by hand, described below.
- **The sowing.** Ibises come down for the seed. Children run at them with clapping sticks, and the birds fly off.
- **The harvest.** Women dance to a flute and clapping in front of a small shrine of Renenutet, the snake goddess of the grain.

All of it stops in a city that is sick, taken by an enemy, or hates the pharaoh. Nothing changes the numbers of the game.

## Decided on 2026-12-29, after the first look

- Every small scene has a beginning, a middle and an end. Nobody circles or pokes for ever, and a loop is hidden by letting the
  two change places.
- Nothing jumps from a hand to the ground. Somebody walks over, bends and puts it down.
- Folded arms lie high across the chest with the hands tucked in, everywhere on the map, and arms are thicker.
- People don't walk through each other, or through buildings.
- Several movements for people who do the same thing, started at different times.

## The boat fight: one scene until it is right

Decided on 2026-12-29: movement on the map should feel handmade, as if a film director had placed every moment of it. Big files
are fine. Faces and fingers don't matter, but the way everybody moves does. One scene is worked on until it is right, and the
others then follow its style. The boat fight goes first.

- It lasts 46 seconds, in 27 beats with numbers, so that a note can say "beat 7, he should duck later". The beats are in
  `BEATS` in `src/daily-life/boat-fight-script.js`, with everything that anybody does in them.
- What has to meet, meets. The pole goes just over the head of the one who ducks, under the feet of the one who jumps, and
  touches the chest of the one who falls. `tests/boat-fight.test.js` measures it.
- The one who falls in is laughed at by his own mate, who then pulls him out. The first pull fails. He shakes himself, dries
  himself with a cloth, nods to the other one, and they all go back to work.
- There is one fight in a season at most on the whole river, and never where one of the last three was. It ended with a last knock of the poles as friends, but that looked as if they were
  fighting again right away, so it's gone. Another fight should be a different one, which is still to be made.
- Decided on 2026-12-29: avoid true loops as much as possible. Between fights the men have small moments of their own
  (`src/daily-life/boat-fight-work.js`): one wipes his face, stretches, looks for fish or talks to his mate, who nods or laughs.
  When, and which, is left to chance. Everybody works at a pace that drifts, and no pull is quite like the last. They finish what
  they are doing and get in step again only when a fight is about to begin.

**Approved on 2026-12-29:** "Amazing animation for the fight", and "that's the type of fidelity we wanna pursue for the other
stuff too". The beats of the next scene, the children and the birds, are worked out together on a call before anything is built.

The cloth was asked for in the same message: it should bend round him, "nothing crazy", instead of being a waving square. It is
now a net of points that hangs from his hands, falls, and can't go through his body (`src/daily-life/boat-fight-cloth.js`). He
swings it over his head and rubs his hair, pulls it to and fro round his neck, brings it back down his face and chest, bundles
it up and throws it down behind him. The first version let go of it and the cloth flew off by itself, and that was seen at once: a
thing only moves when a hand moves it. It's worked out once and kept, so the scene can still be run backwards.

What makes it look made by hand:

- Each number that moves (a hip, a hand, the way a pole points) has moments of its own, so hips lead and arms follow
  (`src/movement/tracks.js`). Nothing goes there and back like a pendulum.
- People get ready before a big move and go too far after it. Everybody watches something, and their eyes move first.
- The boats feel the people. How deep they lie and how they tilt is worked out from where everybody's weight is.
- The others react: a mate ducks under the wind-up, and grabs his pole when the boat rocks.
- Drops leave from where the water really is at that moment, and make rings where they land.
- The fastest changes of speed of every hand, foot and pole were listed, and each one that wasn't a blow was smoothed. That
  found more than looking did.

## Where it comes from

- Sellers behind mats, sandals and beer for grain, a seller under a canopy, and stalls on the quay:
  Nicky van de Beek, [Women in the marketplace](https://nickyvandebeek.com/wp/wp-content/uploads/Beek_N_van_de_Saqqara_scenes_Women_in_the_marketplace.pdf),
  about the tombs at Saqqara and those of Ipuy and Kenamun at Thebes.
- Markets on the river bank and grain unloaded at the quay:
  [The Complete Cities of Ancient Egypt](https://erenow.org/ancient/the-complete-cities-of-ancient-egypt/16.php).
- Paying with goods, and why weighing mattered: [Royal Ontario Museum](https://rom.on.ca/fr/node/8998).
- Wrestling, fights between boats, the flute and Renenutet at the harvest are well known from tomb paintings, but no source was read
  for them.
- The three throws are made up too. The hundreds of wrestling holds painted at Beni Hasan would be the place to look for better
  ones.
- **Made up:** the places, the numbers, copper as the thing that is weighed, and children scaring ibises with clapping sticks.

## How it works

- `src/daily-life/places.js` finds open ground for each scene once a season, away from houses, walls, trees, rocks, fields,
  water, camps and memorials, and where few trees hide it from the player. A city without room goes without the scene.
- Looking for places and for ways through a town was slow enough to stop the picture when the season changed with the whole map
  in view. It now gets a few thousandths of a second in each picture, and the rest waits for the next one.
- The boat fight has its own files, `src/daily-life/boat-fight-*.js`: the script, the scene with the boats' weight, the water, the
  cloth, and the work between two fights.
  Its people are drawn by `src/movement/keyed-people.js`.
- Other new movements are in `src/movement/poses.js`. People at the market move smoothly from one to the next
  (`eases` in `river-people.js`).
- `src/movement/step-aside.js` lets people who walk go round each other. Everybody who is drawn leaves word of where they are. In
  and around Thebes that took away most of the moments in which two people stood in the same place. What is left is mostly people
  who stop at the same door, and the older crews, whose paths wait until the cities are settled.
- `src/daily-life/porters.js` keeps the porters from one picture to the next, so that a basket leaves the bank only when somebody
  has it in his hands.
- Farmers of the great fields no longer hoe on the quays, or where the boats put down their goods (`clearOfQuays`).
- Children play tag only where a whole circle of ground is open. Otherwise they stay in.
- Along the river a picture takes about as long as before. Everything was measured on a computer without a graphics
  chip, and nothing has been tried on a real phone.
- The goods boat ties up in front of the quay of a city that has grown (`src/movement/moorings.js`, for every boat at a bank),
  its people and goods stand on that quay, and other boats keep off it while it sails. The boat fights still need a place
  from `berth()` in `src/movement/river-traffic.js`.

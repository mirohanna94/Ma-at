# Serious workers

The people on the map were toys with big heads. This makes them look like the workers in the tomb paintings.

![Before and after](before-and-after.jpg)

**Asked for:** more serious-looking workers.

**Approved, and in the game:**

- Real proportions, with knees and elbows that bend. Red-brown skin, white linen kilts, and cropped, bobbed or shaved
  hair, or a linen headcloth.
- Each kind of work has its own movement: hoeing, sowing, cutting grain, digging, grinding flour, picking grapes,
  and carving a stone with mallet and chisel. In most groups a third person walks back and forth with the load.
- Farmers sit on the bank during the flood. Soldiers stand at attention and drill together, with cowhide shields.
- An angry crowd shakes its fists.

## As real as the soldiers (in the live game since 2026-12-29)

![Before and after](like-the-soldiers.jpg)

**Asked for:** the soldiers of the [raid on Thebes](../raid-on-thebes/) wear the workers' clothes and colours but have
real bodies and move like real people. Yousef agreed that the workers come up to the soldiers, not the other way round.

- Everybody on the map has the soldiers' body, with a face, muscles and hands. Children have a child's body.
- Hands close around what they hold, and are open when they wave, knead or carry.
- Walking, running, standing and hanging arms are recordings of real people. Work follows the hands: the back, shoulders,
  elbows and knees go where the tool takes them.
- Nothing hangs from a limp arm (asked for by Yousef, 2026-12-29). Shields have a handle and are held up in front of the
  chest with a bent elbow, spears and small tools are carried in a firm fist, and a stone is steadied with both hands.
- No two strokes of a hoe, maul or axe are the same. After nine strokes people rest on the tool, and wipe their brow,
  look around or stretch.
- Workers stand on top of the sand where it rises. Their feet used to sink into it at the quarry and the ovens.
- Clothes, hair and colours are the ones they had.

**Speed**, on a phone-sized screen with every workplace full: about 1.45 million triangles a frame instead of 2.3 to 2.9
million, because people outside the view are no longer drawn, and people further away are simpler. Working out the
movement takes a little less time than before when close, and about a millisecond more from high up (with the processor
slowed four times). Never tried on a real phone. The page grows from 6.7 to 7.6 MB.

**Findings:**

- The recordings never straighten the knee, not even when somebody stands still. `make-people/moves.py` takes that out.
  The soldiers of the raid still have it.
- The library has no digging or hammering, so those come from the poses. The website of the recordings
  (mocap.cs.cmu.edu) could not be reached.
- The people of Thebes, in the city's own menu (`src/cities/person.js`), still have the older figures.

**Where it comes from:** bodies from MakeHuman (CC0), through the Python package `anny`. "The data used in this project was
obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." No AI art.
`make-people/` makes the files in `src/assets/people/`: `body.py` (once each for `man`, `woman` and `child`), then `pack.py`, and
`moves.py` for the movement. Each says how to run it.

**Thicker arms and better shirts (2026-12-29, not in the live game yet):** the author found the arms too thin, above all when they are
folded. `ARMS` in `pack.py` says how much thicker each body's are: half as thick again in the middle of a man's muscles, less for
women and children. Elbows, wrists and hands stay as they were, so whatever people hold still fits. The author also found the man in
the tunic bad: he had puffed shoulders, a waist, and a hole down his back. Shirts are now made in one piece and hang straight, with wide sleeves (`shirt` in `pack.py`, which needs scipy and scikit-image). The hole came
from the seam in the body's picture, where the cloth was smoothed as if it ended there (`shell` in `pack.py`).

**Everybody's own pace:** `pace` on a look (`src/movement/looks.js`) is 1 for most, about 0.7 for the old, less for the heavy and more
for children. `worker` in `job-tools.js` and `drawCarrier` in `river-people.js` use it.

## Work that leaves its mark (in the live game since 2026-12-29)

**Asked for:** when they cut the wheat with the sickle it should really be cut, a living world, and the same for the other
jobs.

- **Great fields:** people go from plant to plant. The wheat tips over after a few strokes, is gathered up and leaves stubble
  and here and there a sheaf. A quarter falls each month. After the flood they hoe one spot after another, and sprouts come up
  behind them. Where nobody works, wheat stays standing and nothing is sown.
- **Clearing up:** a gleaner carries the sheaves to a stack beside the field, a child follows and picks up what was dropped,
  goats eat the stubble, and a child at the woods gathers the chips. (Asked for: "should someone clean up the left over stubble".)
- **Woods:** a tree comes down each month and leaves a stump, and chips pile up under the next one.
- **Papyrus, flax and canal reeds** tip over one clump at a time.
- **Quarry and masons:** the block gets smaller, slides away, and a rough one takes its place.
- **Stonecutters' yards:** a rough block comes in on a sledge, nine lumps are knocked off it one by one, a child carries them
  to a heap, and the smooth block goes across to the stack.
- **Potters:** clay grows into a pot on the wheel, a child sets it out to dry, and it goes from dark to pale. The kiln is
  filled, lit and emptied, and somebody buys the red pots and packs them on a donkey.
- **Boats:** a hull is made of 48 pieces, and each is carried over from the pile, held in place and hammered in: the keel, the
  sides row by row, the beams, then mast, sail and oar. The sides come before the beams, in short planks "like bricks", as
  Herodotus describes it (book 2, chapter 96). When the flood comes, six people push last year's boat to the water on rollers.
  The feluccas and the pharaoh's cedar boats at Memphis are built the same way, in one season.
- **Every stroke:** earth, chips, straw, water or sparks fly up where the tool lands.

None of this changes the numbers of the game.

Yousef then asked whether the other jobs go this deep (2026-12-29). Going through all of them gave three groups:

- **The whole story:** wheat, woods, canals, the quarry's great stone, vines, papyrus, linen, bricks, the old temple being
  pulled down, and now the stonecutters, the potters and the boats.
- **Half a story:** the mine, copper, the bakery, building sites and statue carvers.
- **Mostly just moving:** wall painters, physicians, the keepers of the dead and parts of the training ground.

### Smiths and sawyers (built, waits for a verdict, not in the live game)

Yousef asked to see "smiths making stuff" and "lumber being processed".

- **Smiths** (gold refiners, weapon makers, coppersmiths): a bar goes from the stock into the crucible, somebody treads the
  bellows until it melts, two men lift it off between rods and pour it into a mould, and the casting is hammered while it
  cools. Eight pieces a season join the spears, bowls, tools, gold bars or the panels of a temple door. After the tombs of
  Rekhmire and of Nebamun and Ipuky.
- **Sawyers** (a new yard beside the road): a log is stood up against a post and sawn from the top down into four boards.
  Another man smooths each board with an adze, a third loads a donkey, and a child gathers the sawdust. After the same tomb
  of Nebamun and Ipuky and the model carpenters' shop of Meketre.
- Found on the way: the road ran through the smithy at Memphis, and some yards by the river stood in an arm of the Nile. The
  road now goes round that smithy, visitors to the temples go round every such yard, and the yards look for dry ground.

### Finished goods, packed (built, waits for a verdict, not in the live game)

Yousef: "the finished product of whatever they're doing, that's what it should look like going into the boat", with somebody
at the end who lays the cloth out and ties it up. And the stone should be "pallets of like little stones" instead of one big
hunk. So each trade ends with somebody packing, and the same things lie in the yard, are carried and fill the boats.

- **Cloth:** two men lay a length on a mat, one folds it three times, ties it with a cord and puts it with the others.
  [Laundry scenes](https://meketre.org/theme/425992) show cloth folded and knotted in bundles.
- **Papyrus:** sheets [glued into one length](https://www.metmuseum.org/en/essays/papyrus-making-in-egypt) are rolled up, and
  three rolls are tied together.
- **Metal:** spears, tools and bowls are rubbed bright and tied in threes. Gold goes into
  [small bags](https://escholarship.org/content/qt6b66g1gq/qt6b66g1gq.pdf). The threes are a guess.
- **Pots:** six in a basket of straw with a cord over them. No source was found for the straw.
- **Boards:** roped on the donkey.
- **Granite at Aswan:** month 1 frees one big stone, month 2 splits it into six pieces, months 2 and 3 square those into 54
  small blocks on three sledges, and month 4 drags the sledges to the river, where the blocks go from hand to hand on to a
  raft. While the pharaoh is raising obelisks, the great stone still leaves in one piece.
- **Stonecutters by the river:** each smooth block is split into the same small ones.
- **Goods boats at the cities** leave with what that city's own trades make, or with pots and bread.

The small block is a [talatat](https://en.wikipedia.org/wiki/Talatat), about 27 by 27 by 54 cm. Two liberties: those were
limestone or sandstone, not granite, and pharaohs after Akhenaten mostly went back to big blocks. Iron wedges only came
[much later](https://escholarship.org/content/qt3fd124g0/qt3fd124g0.pdf), so the big stone is split by pounding.

One block and one stack are shared with the cargo boats: `src/art/small-blocks.js`. The timetables are in
`src/movement/packing-times.js` and `quarry-times.js`.

## Women

Until 2026-12-29 every grown person on the map was a man. `make-people/` now makes a woman's body too, in the same way.
They stand 7% shorter than the men. Hair and clothes are separate shapes for men, women and children, and
`src/movement/looks.js` decides who wears what ([different looking people](../praying-people/README.md#different-looking-people)).

## Code

The poses come from the masons, carpenters, rope and vineyard scenes in [tomb paintings](../tomb-paintings/).
The tools are simple shapes made in code.

- `src/art/people-bodies.js`: the bodies, and how the graphics card bends them
- `src/art/people-models.js`: tools, loads, and the plain figures seen from high up
- `src/movement/poses.js`: how each job moves
- `src/movement/craft-poses.js` and `src/art/craft-models.js`: weaving, smithing and the other crafts the way the old paintings show
  them, and their tools (why: [How the crafts were done](../how-crafts-were-done/))
- `src/movement/recordings.js`, `body-poses.js` and `bones.js`: turn a pose and the recordings into bones
- `src/movement/looks.js`: skin, hair, build and clothes of everybody
- `src/movement/skeleton.js`: draws a person from a pose
- `src/movement/people.js`: who stands where
- `src/movement/great-fields.js`: which plant each person works at, and the stubble, sheaves and furrows
- `src/movement/clearing-up.js`: the gleaners and the goats
- `src/movement/stone-and-clay.js` and `yard-months.js`: the stonecutters and the potter, and what happens when
- `src/movement/smiths.js`, `sawyers.js` and `trade-times.js`: the smiths and the sawyers, and what happens when
- `src/movement/packing.js`, `src/art/packed-models.js`: folding, rolling and loading, and the goods once they are packed
- `src/movement/errand-plans.js`, `errands.js`, `supplies.js` and `to-the-boat.js`: people who fetch, carry and hand over
- `src/movement/jobs/quarry.js`, `great-stone.js`: the small blocks, and the one great stone for obelisks
- `src/movement/shipwrights.js` and `src/art/hull-parts.js`: building and launching a boat, and where each piece goes
- `src/movement/strokes.js`: when a tool lands, what flies up, and how a cut plant falls

## The quarry crews (2026-12-29, not in the live game yet)

**Asked for:** men who drag stone should struggle; the sledges must not move by themselves; people should take turns at sitting down to
eat and drink beer; and the three teams must not move in step.

Every team has four men. Two push the empty sledge over and sit down on the mat, two work, and twice they change places, each team at
another time. A block is carried on the shoulder, against the chest or low in front. On the way to the river two pull and two push, in
heaves: hardly any way at the first pull after a stop, and twice a rest with the hands on the knees. The times are in
`src/movement/quarry-times.js`, the poses in `strain` in `poses.js`.

## Wind (2026-12-29, not in the live game yet)

**Asked for:** cloth and hair that visibly flow with the wind, and blown sand, only at the closest zoom.

The gusts come from the north, as they do for the sails, and travel over the map, so a robe fills as the sand that passes it does
(`src/art/wind.js`). Cloth moves more the lower it hangs. It fills on the side turned away from the wind and lies against the
body on the other, and waves run down to the hem. Hair moves from the ears down, so short curls hardly do. Cloth on the lap of
somebody who sits stays there. Shadows move along. The sand (`src/art/blown-sand.js`) is three thin sheets over dry ground, the lowest one
darker, because sand can't be seen on sand without its shade. The sand blows for a few seconds about once in 75 seconds, because Yousef found it too frequent. All of it is there at a distance of 7.5 and gone at 10.5.
Without a graphics card, a picture takes about a fifth longer with the wind than without. Not measured on a phone.

## Nothing vanishes (2026-12-29, not in the live game yet)

Yousef on the papyrus: "The papyrus is rolled and then disappears / It should be tied then handed off to the next person / Then
he goes to get the next papyrus roll / And someone should be replenishing the pile that he is rolling", and then "Apply similar
logic to other scenes please". So every thing in the yards is now always somewhere: on a pile, in somebody's hands, or where
they put it.

- Papyrus and cloth: rolled or folded, tied, handed to one of two carriers, who take turns down to the boat. Somebody refills
  the pile, or spreads out the next length on the grass. The flax goes sheaf by sheaf from the field to the pool.
- Metal: a porter brings bars from a store and takes the finished bundles there. The rods, the tongs and the hammer lie on
  the ground until somebody needs them, and the crucible is carried back to the fire.
- Boards: the donkey takes the boards away and comes back with a new log. The saw and the adze are laid down in between.
- Pots: two at a time into the kiln and out of it, and somebody brings fresh clay. Stone: rough blocks wait in the yard, and a
  child takes away the pieces that fall off, one by one.
- Quarry: masons lay their tools down when they change places. Loaves and cups stand beside whoever eats. Ropes lie on the
  ground until they're pulled.
- Everybody on the map who carries a basket, a yoke or a load puts it down and picks it up (`drawCarrier`).
- What people hold and what lies on the ground is one drawing, so nothing changes its colour or size as it's lifted.

How: `errand-plans.js` and `errands.js` take a list of steps, with `takes` and `puts`, and draw the thing all the way. `supplies.js` moves a whole
pile with it, and `to-the-boat.js` has the carriers who take turns. Found by listing, ten times a second, everything that
appears or disappears between two moments, which showed far more than looking did.

Left as they were: small chips that fly off, and what changes as a month or a season turns.

## Judging movement

Still pictures hide jumps. In the first version a hand could turn right round between two pictures in the middle of a stroke,
and an elbow could swing to the other side of the body. `tests/smooth-movement.test.js` now plays every job at 60 pictures a
second and fails if a hand, elbow or any other joint jumps. Three things caused it: working out the grip again and again until
the arm fidgeted, an elbow pointing exactly along the way the arm reached, and a hand going too close to its own shoulder.

People also walk through walls in the cities. That waits until the cities themselves have stopped changing.

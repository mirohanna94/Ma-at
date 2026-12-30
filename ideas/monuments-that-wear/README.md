# Monuments that wear away

**Asked for (2026-12-29):** the great Osiris stays at Abydos, but decays where you can see it and needs looking after. The
same goes for everything that gets built: "decaying and decaying more and fully decayed". Whoever takes Abydos would want to
tear him down. Every city should have a scene of being destroyed. Broken things should look torn at by warriors, not
cleanly cut, and the game shouldn't say "hack".

**In the game since 2026-12-30**, with the raid scene, the fading, the temple that was destroyed and what falls and breaks
(Yousef saw a clip of it, said "looks good!" and chose "Put it all in"). What was said about it (2026-12-29):

- The decay and the broken looks are good.
- The first raid was ridiculous: it looked as if the people ran out of their own town and then broke down its walls. It was
  made again, with an enemy who comes from outside.
- The battle in that second one was pitiful, and people disappeared and came back before and during it. Because these scenes
  are seen many times, there should be various battles and deaths, especially for different armies.
- Monuments should fade into their next look as the season changes, and not cut to it.

- The third raid is better. They should fight one against one, with more space, spread all over the city, on rooftops and in
  streets, and the player should be able to zoom in.

The fights were taken out of the raid again. The numbers, the words and the scenes are Claude's.

## How it works

- Buildings, Osiris and the statues in the cities go from whole to worn, crumbling and ruined. A quay takes 6 years, a temple
  or Osiris 9, a pyramid 13. A flood that comes too high wears what stands by the river faster.
- Tap one to see how it is. It can be mended, for more the longer it's left, or have people live beside it, for 100 blocks of
  stone a year, who hold it as it is. A ruined quay brings no gold, and a ruined fort is no help to the army.
- The overseer of works comes when something starts to crumble, at most once in five seasons.
- A contented city looks after its own statues. The golden gods don't wear, because priests tend them every day.
- What wears or is mended fades from one look into the next for about three seconds, as the barge goes by.
- When a city is lost, the view goes there and you see it burn, for 17 seconds, from the side that the enemy came from. "Go on"
  ends it. The fight itself isn't drawn: The verdict on the small fighters was that it "should look either crazy real or
  not at all", and the crazy real one is `ideas/raid-on-thebes/`. The city's name, the news and the enemy's tents wait until
  it's over. The enemy breaks whatever the pharaoh built nearby too. Once the city is free it is built up again, over ten
  seasons, or two with the builders’ guild (`ideas/guilds/README.md`).
- Nobody vanishes. Everybody near the city runs away round it, and walks back to their work afterwards. The people across
  the river stand and watch.
- A golden god comes out broken in one of three ways, whoever did it: battered but standing, toppled beside his plinth, or in
  pieces. For a while the only difference between a crowd's work and an enemy's was a missing head, which told you nothing.
- What falls really breaks (Yousef, 2026-12-29: it "should be able to break randomly in different ways", crumble, and then be kept
  "as flat geometry", and "apply same trick to other things"). Osiris, the gate towers of temples and the obelisks topple, hit
  the ground and go to pieces, worked out by `src/art/break-once.js`. Once they lie still, the whole heap is one shape. A
  number in the saved game says how it broke. Osiris has thousands of ways, and each building has six, in two of which a
  temple's towers don't fall but are broken where they stand.
- The rubble is solid: people and animals go round it (`src/map/rubble.js`).
- At Abydos they put ropes round Osiris and pull him over. Afterwards somebody comes about the pieces, as Isis did.
- Abydos, Hermopolis and Thebes can now be attacked, which they couldn't be before.

![Osiris and a temple, fading from whole to crumbling](fading.jpg)

![Osiris after three falls, and three broken temples](another-way-each-time.jpg)

![Three gods, each broken in three ways](broken-gods.jpg)

## A temple that was destroyed

Yousef, 2026-12-29: "option to rebuild an even greater temple if one has been destroyed - or to build a small plaque to
memorialize the loss". In the game too. Nothing was said about its words and prices. Raiders now leave a temple as a ruin.

- **Who comes.** The keeper of its keys, once nobody holds the city. He has the god at his sister's house, behind the flour. The
  same talk can be had later from the temple's window on the map.
- **Greater.** It takes 1.6 times the stone and counts for half as much again. The old carved blocks go inside the new walls,
  which saves 50 blocks, or into the front where people can read them. People take the ruin down row by row, and then lay the
  hall, the inner gate, the court and the great front. The obelisks and the flags are pulled up last.
- **A small stone.** It costs 10 blocks. It can say what stood there, who destroyed it, who died, that nobody mended the roof, or
  something that never happened. Four people pull it upright. It stays, even if a temple is built there again.
- **Months later.** The masons find an older pit under the floor, the god is carried home, and somebody comes about what the
  stone says: a girl who copies the signs, a salt trader from the enemy's side, the woman who knew the boy without a name. If
  nothing is built, people begin to sing to the stone, and the greater temple is offered again.
- It can also be mended as it was, or left.
- Everything but the two things asked for is Claude's pick: prices, words, people and what each does to feelings.

![The ruin, the work going on, and the greater temple](greater-temple.jpg)

![The small stone being pulled upright](small-stone.jpg)

## The battles

Each one is worked out before the first blow from a single number (`src/movement/battle/battle-plan.js`), so the next is always
another one.

- **Libyans**, in dark red cloaks with two feathers, come in a wild run with axes, and leap at the shields.
- **Men of Kush**, in orange with a red feather, stop first and shoot. Then they run in with clubs and spears.
- **Men of the coast**, in purple, come in step behind a wall of round shields, beat on them, and push.
- The guard has spears, big shields and archers, and takes some of them down on the way.
- There are nine ways to fall: thrown back, folding up, spinning round, staggering, toppling, tumbling while running, head over
  heels, crawling away, and begging on his knees.
- It ends in one of three ways: the captain stands alone, four of them fight back to back, or the last ones throw down their
  shields and run.

![Men of Kush at Thebes, men of the coast at Bubastis, Libyans at Memphis](three-armies.jpg)

### One against one

![Fights on the roofs and before the walls](one-against-one.jpg)

- The lines meet, and then every pair drives apart to ground of its own. Meanwhile others climb the wall and run from roof to
  roof, to the guards who wait on the houses, on the gate and in the streets. `rooftops.js` reads off the shape of each city
  where two men have room, so every city has its own places, and other ones each time.
- Every blow has an answer that fits it: a thrust is knocked aside with the shield, an axe is caught over the head, a swing
  goes over someone who ducks. Now and then they grab hold of each other. Whoever wins goes to look for the next man.
- Men are knocked off the wall and the roofs, and fall in front of the city.
- The view goes to one fight on the roofs and one on the ground by itself. Tap a fight, pinch, scroll or drag, and it stays
  where you put it. "Next fight" goes to another pair, and "See it all" lets the view follow by itself again.

There is no blood. What the enemies wear and carry follows Egyptian pictures; how they fight is made up from that.

## What is real

Armies did rob temples, but it's hard to say how much they broke. The page "Armies at the border" in the Sebayt has the
sources: Ashurbanipal's two obelisks from Thebes, and the letter from Elephantine about the Persians. The game used to say
that breaking the god of a taken city was made up. That was too strong, and has been corrected.

## Findings

`tools/upkeep-over-time.mjs`: left alone for 15 years, nearly everything is a ruin. Looked after, nothing changes, and a
temple, a quay and Osiris together cost 300 blocks a year.

## Breaking for real, once

Asked for on 2026-12-29: a statue of the pharaoh that is pulled down should break in a different way each time, crumbling
after it topples, and the result should be kept as still geometry instead of drawing the loose pieces forever.

- `src/art/break-once.js` does it for any closed model that stands with its foot at y = 0. It cuts the model into 9 to 19
  rough pieces, tips it over, breaks it into a few lumps when it lands, and those into pieces if they land hard.
  `still()` gives the heap as one shape. The seed decides everything, so a saved game keeps one number and no pieces.
- Working out a whole fall takes about a tenth of a second. Watched live, it is spread over three or four seconds.
- `src/movement/falling-statues.js` uses it on the map: six people come out of the gate with two ropes, and go back in.
  It falls away from other statues, buildings and the gate. `fallen` holds the turn it came down, and that is the seed.
- The heap is one oval on the ground for everybody else (`src/map/rubble.js`), asked for on 2026-12-29. It is measured once,
  when the heap lies still. People, cattle, goats, donkeys and ploughs move over to one side as they pass, and keep off the
  place from a moment before the statue comes down. Crops under it are gone. In all nine cities nobody ends up in a heap.

Battered golden gods had dark mud on them, which read as the gold turning black. Now they have dents, torn gold with pale
stone under it, and drifted sand (`src/art/battered-gods.js`). Nothing on them is dark.

Asked for on 2026-12-29, about the lion goddess: "worn and looked after look similar for this one". The bare stone was mixed into
colours that are then multiplied by dark granite, so nothing was seen of it. Now all city statues gather sand on whatever
faces up and round the foot, bleach in patches, and lose a little of their top edge as soon as they are worn (`dusty` in
`src/art/land-models.js`). In the game since 2026-12-30.

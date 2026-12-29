# Monuments that wear away

**Asked for (2026-12-29):** the great Osiris stays at Abydos, but decays where you can see it and needs looking after. The
same goes for everything that gets built: "decaying and decaying more and fully decayed". Whoever takes Abydos would want to
tear him down. Every city should have a scene of being destroyed. Broken things should look torn at by warriors, not
cleanly cut, and the game shouldn't say "hack".

**In the game, except for the raid scene.** The verdict on the decay and the broken looks (2026-12-29) was that they are good. The first raid was
called ridiculous: it looked as if the people ran out of their own town and then broke down its walls. It has been made again,
and again after that, and the newest version waits for a verdict on a branch. Until then `RAIDS_ARE_SHOWN` in
`src/ui/land-news.js` is off, and the view goes to the ruined city without a scene. The numbers, the words and the scenes are Claude's.

![The raid on Abydos](raid-on-abydos.jpg)

## How it works

- Buildings, Osiris and the statues in the cities go from whole to worn, crumbling and ruined. A quay takes 6 years, a temple
  or Osiris 9, a pyramid 13. A flood that comes too high wears what stands by the river faster.
- Tap one to see how it is. It can be mended, for more the longer it's left, or have people live beside it, for 100 blocks of
  stone a year, who hold it as it is. A ruined quay brings no gold, and a ruined fort is no help to the army.
- The overseer of works comes when something starts to crumble, at most once in five seasons.
- A contented city looks after its own statues. The golden gods don't wear, because priests tend them every day.
- When a city is lost, the view goes there and you see it happen, for 21 seconds. A tap ends it. The enemy runs in from
  outside, in their own clothes: Libyans in dark red cloaks with two feathers, men of Kush in orange with a red feather, men of
  the coast in purple. The people flee the other way, the guard comes out and is beaten, and only then does anything burn or
  break. A few words over the map say who is who. The city's name, the news and the enemy's tents wait until it's over. The enemy breaks whatever the
  pharaoh built nearby too. Once the city is free it is built up again, over ten seasons, or two with the builders’ guild
  (`ideas/guilds/README.md`).
- A golden god comes out broken in one of three ways, whoever did it: battered but standing, toppled beside his plinth, or in
  pieces. For a while the only difference between a crowd's work and an enemy's was a missing head, which told you nothing.
- At Abydos they put ropes round Osiris and pull him over. Afterwards somebody comes about the pieces, as Isis did.
- Abydos, Hermopolis and Thebes can now be attacked, which they couldn't be before.

![Three gods, each broken in three ways](broken-gods.jpg)

## What is real

Armies did rob temples, but it's hard to say how much they broke. The page "Armies at the border" in the Sebayt has the
sources: Ashurbanipal's two obelisks from Thebes, and the letter from Elephantine about the Persians. The game used to say
that breaking the god of a taken city was made up. That was too strong, and has been corrected.

## Findings

`tools/upkeep-over-time.mjs`: left alone for 15 years, nearly everything is a ruin. Looked after, nothing changes, and a
temple, a quay and Osiris together cost 300 blocks a year.

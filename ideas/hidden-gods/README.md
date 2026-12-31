# Hidden gods

**Status:** in the game since 2026-12-31: the rules, the words, and the scenes of a quarrel on the map. Temples that are
rebuilt for a new god aren't made yet.

Each city has its own god, but people lean their own way, and some of them hide it. You find out by talking to them.

## Yousef's rules

- A god must never tell you what kind of person somebody is.
- Every god has three sides of their own, always the same three. What you don't know, until you dig, is which side drew a
  city or a person in.
- A city's people have a character, and the way you rule changes it.
- Followers of two gods can fight inside a city, but a city never splits. It never becomes a battle scene.
- A city can change its main god, and its temple with it. If that lasts, they tear the temple down and build a new one.
- The pharaoh can ban a god.
- No jewelry, so no amulets as clues.

## What is built

- **Eleven gods:** the nine of the cities, and Hathor and Anubis, whom people love everywhere.
- **People at court and leaders of cities** each have a god and a side. About half of them pray to somebody other than you'd
  think. An open person says so when you ask. A guarded one names the usual god, but gives the reason that belongs to the
  other one.
- **Their oath:** when you accuse them of plotting, they swear by their own god. After that you can ask about it, and build a
  shrine, keep the secret, or hold it over them. Each comes back months later.
- **Names:** many of the game's names already had a god in them. It's the parents' god, so it may mislead you.
- **The commander:** if his god was wronged under you and he has said nothing, he gives the order late in a battle that you
  don't lead yourself. Your spymaster tells you afterwards.
- **The great wife** teaches the heir to love a god you've wronged. The child sings you the song. If that child is crowned,
  the god is honoured again.
- **What wrongs a god:** taking stone from the old temple, where a god's face turns up behind the wall, leaving a temple with
  nothing, letting a city throw the god out, and a ban. Gifts and shrines mend it.
- **A ban** is given to the high priest. The city's temple goes to Amun, and the worshippers stay, in secret. Amun himself
  can't be banned, which is proposed.
- **Two gods in one city:** the quarrel grows faster when people are hungry or unhappy, and when one god is danced for and the
  other is a god of the dead. The city's leader comes to the door about it. It only gets as far as a fight in the street if
  you were asked and did nothing.

## The quarrel on the map

`quarrelStep(city)` in `src/gods/followings.js` says how far it has gone, from 0 to 3. Nobody tells the player about these
scenes. They wait until somebody looks at that city from nearby. The two for the market take turns, one a season.

- **Pushing in the market** (steps 1 and 2, about 47 seconds). A man on his way to the temple with bread is bumped into by a
  buyer. Two loaves fall. There are words, a finger on a chest, a slap and a shove, and he sits down in the dust on his own
  basket. The buyer's brother laughs. His friend holds him back. Then the woman whose onions they're trampling on hits both
  of them with a bunch, and sends them home. They pick up every loaf first.
- **A god carried through the market** (the other story for steps 1 and 2, about 45 seconds). Two men carry a shrine with its
  curtain closed, behind a priest and in front of a girl who sings. The woman with the onions whispers something to her
  grandson, and a fig hits one of the men on the head. His knee gives way, the shrine leans, and the priest comes running.
  She pulls the boy out from behind her by his ear, and they both bow, she the lowest. When they have gone by, she gives him
  the best fig in the basket. Processions with a hidden god in a shrine are known from Egypt, everything else is invented.
- **The fight in the street** (step 3, about 45 seconds, once a season). Four against four, each side with sashes of one
  colour. A stone goes over somebody's head, and another hits a shoulder. Two fight with sticks, two wrestle, and a torch
  that was meant for a person lands on a market stall. The smaller of the two with sticks goes down, and the last blow is
  already in the air when his mother stands in front of him. The big one lets go of his stick. Then both sides throw sand on
  the fire together, and go home. What burned stands there for the rest of the season. Nobody dies.

It is all invented. The scenes are placed by hand in `src/quarrels/`: `acting.js` is the stage, where feet step by themselves
and a shove goes through a back, `market-push.js`, `procession.js` and `street-fight.js` are the stories, `city-quarrels.js` says where and
when. `keep-apart.js` gives everybody room by itself, so that nobody goes through anybody (Yousef saw them go through the lady at the
stall), and a test measures heads, arms, legs and skirts. `open-ground.js` says where they wait. Yousef noticed that they first came straight out of a wall, and then, when they came
through the streets, that they changed size, because people in the streets are drawn smaller (both 2026-12-31). So they stay on
the open ground beside the city: they stand there before it begins, and stay when it's over. At night they go home like everybody else, unless they are in
the middle of it. The priests never leave their god alone.
`tests/quarrels.test.js` measures that hands and sticks meet and that nobody walks through anybody.

## The wine festival

`src/gods/festival-gods.js`. A festival in Hathor's name pleases those who love her, at court and in the city. The people of
Anubis and Osiris sit beside the dead and want it quiet, so it angers them, and where they are many it brings a quarrel closer.
One night by itself never causes a street fight. Afterwards somebody who wraps the dead may come to the pharaoh about it, at
most once in four years. At a lamp, the pharaoh can hear the leader of the city swear by the god they really pray to. A banned
Hathor has no festival. All the numbers are Claude's picks.

## Not built yet

- A temple rebuilt in the image of a new god, and a city that looks different for its god and side. `sideOfCity(city)` gives
  the side.

## How often

`node tools/belief-over-time.mjs 60` plays 60 games of 60 seasons with random answers. In an average game two gods quarrel
about twice. The heir sings in about one game in six, and the commander hesitates in about one in fourteen, because both need
a god who was wronged and somebody who hid it. A quarrel stands at a street fight at the end of about one game in four. At
first that was one city in every game, because a quarrel nobody dealt with went on by itself, so now it needs the pharaoh to
have refused. People are about as content as before. Random answers never reached a ban, so how a ban feels over many years
hasn't been measured.

## The three sides, and where they come from

| God      | Sides                                                            | Read                                               |
| -------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| Bastet   | the home and children, the lioness, the feast at Bubastis        | [Bastet](https://en.wikipedia.org/wiki/Bastet)     |
| Ptah     | the maker, the god who listens (carved ears), the lord of truth  | [Ptah](https://en.wikipedia.org/wiki/Ptah)         |
| Heryshef | ruler of the riverbanks, strength, the lake and the first day    | [Heryshaf](https://en.wikipedia.org/wiki/Heryshaf) |
| Thoth    | writing, the judge between gods, the moon and time               | [Thoth](https://en.wikipedia.org/wiki/Thoth)       |
| Amun     | king of the gods and of war, helper of the poor, the hidden one  | [Amun](https://www.worldhistory.org/amun/)         |
| Neith    | weaving, the bow, the mother who was there first                 | [Neith](https://en.wikipedia.org/wiki/Neith)       |
| Osiris   | the judgement, the grain, the one who came back                  | [Osiris](https://en.wikipedia.org/wiki/Osiris)     |
| Horus    | the crown, the harpoon, the eye that healed                      | [Horus](https://en.wikipedia.org/wiki/Horus)       |
| Khnum    | the potter who makes people, the flood, the rapids               | [Khnum](https://en.wikipedia.org/wiki/Khnum)       |
| Hathor   | music and drink, birth, the one who nearly killed everybody      | [Hathor](https://www.worldhistory.org/Hathor/)     |
| Anubis   | the wrapping of the dead, the graves, the hand that leads you in | [Anubis](https://en.wikipedia.org/wiki/Anubis)     |

Heryshef is the weakest. His strength comes from how later writers read his name, and little is known about what ordinary
people asked him for. Swearing with “As Amun endures” is a known Egyptian oath, but we didn’t look it up in a text again here. These were read in encyclopedias, not in the Egyptian texts. How each side feels to people, and
everything said in the scenes, is invented. So are two gods' followers fighting in the street, and the reasons for it.

## Where it is

`src/text/god-facets.js` has the gods and their sides. In `src/gods/`: `belief-store.js` what is saved, `beliefs.js` people,
`followings.js` cities and bans, `belief-scenes.js` the scenes, `beliefs-text.js` the words.

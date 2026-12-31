# Hidden gods

**Status:** asked for by Yousef, 2026-12-30. The rules and the words are built on a branch and wait for a verdict. The
pictures of a quarrel, and temples that are rebuilt for a new god, aren't made yet.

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

## Not built yet

- Step one, pushing in the market and a stone thrown at a procession, and step three, the fight in the street, on the map.
  `quarrelStep(city)` in `src/gods/followings.js` says which it is, from 0 to 3.
- A temple rebuilt in the image of a new god, and a city that looks different for its god and side. `sideOfCity(city)` gives
  the side.
- How each god's people take the wine festival, which is being built separately.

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

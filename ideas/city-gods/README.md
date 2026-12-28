# City gods

**Status:** asked for by Yousef, 2026-12-28. Built on a branch, and waits for a verdict. The numbers and all of the words are
proposed.

Gods win and lose followers because of what the pharaoh does, and also because of the priests and how they treat ordinary
people. Yousef's rules:

- To keep it simple, a city generally has its own god.
- People from another temple can quietly win a city over, and make it want to go another way.
- Or its priest does something horrible, and the city wants to be rid of him and his false god.
- There may be a broken statue to mend: pay the temple, or send your own masons. Then whose name goes on it?
- It should go deep.

## How a city keeps or loses its god

- Every priest has the five sliders. A generous, gentle one keeps people. A grasping, harsh one drives them away.
- What the pharaoh gives a temple counts as well. Other temples lose a little when one is given a golden statue.
- Now and then people arrive from another city's temple, where the god has the fewest reasons to be loved. How they win
  people over comes from their own priest's sliders: bread, sitting with the sick, singing, suppers for important people, or
  telling everybody that their bad luck is a punishment.
- The scribe's log mentions it, in words. In a temple you can ask whether many people come. You can help the priest, tell a
  hard one to be gentler, send the newcomers home, or leave it.
- Once enough people have turned, the city asks for the other god, or finds a reason why its priest must go.
- If you agree, the city's god really changes, with a new priest, everywhere in the game.
  If a golden god stands outside the city, the same gold is made into the new one.
- Amun is never pushed out of Thebes, because too much of the court hangs on him.

## The three big scenes

Each has a secret truth, questions for several people, somewhere to go and look (two things out of three), somebody to face
afterwards, and stories that come back months later.

| Scene          | What may be true                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| Broken statue  | It fell by itself, the priest broke it for its gold, the newcomers pushed it, or wronged families did it |
| The bad priest | Guilty, or the newcomers made it up, or the priest is protecting somebody younger                        |
| The city asks  | They love the new god, or they were fed until they agreed, or they were frightened into it               |

The statue has a second name under the first, which you only find if you look at the base. You can carve your own name, leave
the known one, bring back the first one, or let another god be cut out of it. If it carries your name, the masons ask the
next pharaoh whether to scrape you off.

If angry families broke the statue and you never found out why, it's broken again.

![Sais before and after it turned from Neith to Horus](sais-turns.jpg)

## How often

`node tools/faith-over-time.mjs 400` plays whole games with random answers. In an average game of four reigns and fifty
seasons, the statue comes up in about four games in five, a priest is accused once, and a city asks once. A city has changed
its god by the end in a little under half of the games. People are about as content as they were before.

Two things were tuned because of what those games showed. At first a city asked three times a game, because newcomers grew
everywhere, so the pace now depends much more on how well loved the city's own god is. And the same kind of scene now rests for
36 seasons, because its opening words are always the same.

## What is real, and what isn't

- A sphinx of Amenemhat III (Cairo CG 394) was renamed by Ramesses II, Merenptah and Psusennes I, each time in another place.
  Old names were filled with plaster and cut over, and the plaster often fell out later ([Brand, Usurpation of
  Monuments](https://escholarship.org/content/qt5gj996k5/qt5gj996k5.pdf)).
- A priest of Khnum at Elephantine was accused, about 1150 BC, of theft, bribery, burning a house, blinding two women and
  interfering with the oracle (Papyrus Turin 1887, described in [The
  Past](https://the-past.com/feature/saints-or-sinners-scandals-among-the-servants-of-the-god/)).
- No evidence was looked for, or found, of temples sending out people to win over another city. That's Yousef's idea for the
  game. So is a city throwing out its god.
- All of the dialogue, and what happens in it, is invented.

## Where it is

`src/gods/`. `faith.js` holds the rules, `scenes.js` chooses when something comes up, `hearing.js` runs a long meeting, and the
scenes are in `broken-statue.js`, `bad-priest.js` and `city-asks.js`. What comes back is in `statue-later.js` and
`priest-later.js`.

## Still open

- Some lines elsewhere still call a city by its first god, such as "the city of Thoth".
- Each big scene has one opening. More of them would let the scenes come round more often.

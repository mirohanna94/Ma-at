# Random reign

**Status:** asked for by Yousef on 2026-12-28. Built on a branch, waiting for a verdict.

What Yousef asked for: a second button beside the one that starts a new game, always there, which starts in the middle of a
randomly made reign, such as a third or a fourth. You're much closer to a death, so you can try the weighing of the heart, and
you see different Egypts: ones that aren't thriving, ones that hate you, ones that love you.

## How it works

The game plays the earlier pharaohs and most of this one by itself, in under a second, by its own rules and with answers picked
at random. So the scribe's book, the buildings, the children and the sins on your heart have all really happened. The rules are
in `src/rules/random-reign.js`, and the page that says who you are is in `src/text/random-reign.js`.

Three things are rolled, separately from each other:

| What                | It can be                                                                |
| ------------------- | ------------------------------------------------------------------------ |
| How people feel     | They love you, they hate you, or every city and official has its own view |
| What's in the store | Full, enough or nearly empty                                             |
| Which reign         | The second, third or fourth                                              |

You have at most two to six seasons left to live. Illness, poison or a plot can end it sooner.

## No last reign

Yousef decided on 2026-12-28 to lift the limit of four reigns, and to work out later what the end of the game looks like. The page
that tells the whole story is still in `src/ui/reign-end.js`, for when there is an ending (`REIGNS` in `src/rules/factions.js`).

They asked how many reigns it takes to reach Alexander, who took Egypt in 332 BC, 738 years after the game begins. In games that played
themselves it was 46 to 60, and usually about 50. A pharaoh rules for between four and five years on average, and about ten more go
by between one reign and the next. The save grows to about 300 KB by then, which a browser holds easily.

Names run out after a few reigns, so one from long ago comes back, and never one that somebody in the family has now.

## Choices made while building it (not reviewed)

- **It has its own saved game.** Trying a random reign never touches the game you were playing. If both are saved, the opening
  page has two "Carry on" buttons, each with the pharaoh's name.
- **The page never says that you'll die soon.** It only says that you're ill, or that you tire sooner than you used to.
- **How heavy your heart is comes from chance.** In 200 random reigns, about 6 in 10 could still pass on the day they began, if the
  pharaoh confessed to everything.
- **Hated pharaohs come up less often,** about 1 in 5, because many are overthrown before the game finds its place to start.

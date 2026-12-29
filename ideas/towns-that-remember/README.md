# Towns that remember

![Somebody in Memphis talks about the hungry year](back-street.jpg)

![Thebes after a war that was won](after-the-war.jpg)

## Asked for

- A warrior town and the other towns should take the same decision differently. That was first built for
  [copper](../copper-crafts/).
- Towns should remember the pharaoh's other big decisions too (yes on 2026-12-29). Hunger, war and temples were given as
  examples. The rest of the list, and every word and number, is Claude's and not reviewed.

## What is built

- **24 more things a town can remember**, beside the three about copper. Each is remembered only where it was felt.
  - Hungry years: whose grain was taken, a palace that went hungry too, or ships that were paid for. Warrior towns mind about
    the soldiers' bread. Thebes and Abydos, which live by their temples, mind about the god's.
  - War and the gold mine: each town counts its own dead. A warrior town is also proud of a victory.
  - Temples left to ruin (until the god is looked after again), and golden gods.
  - Fields that failed and were fed or not, stores opened, tax let off or asked for twice, sickness, a canal dug, a city won
    back, a letter that was never answered, soldiers at the gate, a leader punished for nothing, statues, and names in stone.
- **Opening a city** says how people feel, the strongest thing they remember, and the strongest on the other side.
- **After a hungry year or a war** the view goes to one or two towns, and you see what is said there.
- **In the back streets, after dark,** you can ask what somebody thinks of the pharaoh, and they tell you what they can't
  forget. You can ask what the pharaoh should have done, or take off the cloak and say that it was you. How they take it
  depends on how the town feels. Somebody from there may come to court about it two to five months later.
- **The next pharaoh** hears what "the last pharaoh" did. It counts for less, and nobody can own up to it.

## Numbers

- Each memory has a weight from 2 to 6, and lasts 2 to 10 years. It fades towards half before it's forgotten.
- Without memories, what a town thinks of you drifts back to 50 of 100. With them it drifts to somewhere between 38 and 62.
- What the last pharaoh did counts for 40%, and what you've owned up to for half.
- A town speaks of its dead for years when 20 or more die at once.

## Findings (`tools/memories-over-time.mjs`, 60 random reigns)

- A city has one memory at a time on average, and more bad ones than good ones (about 6 in 10).
- Over all cities it hardly changes how people feel (40.3 of 100, and 40.5 without). It matters for a single town that
  was badly treated, and in what people say.
- Hunger makes most of the memories, because random reigns run out of grain often. A careful player will see fewer.

## Open

- The leaders of the cities don't mention these things yet. Only the people do.

Code: `src/rules/city-moods.js`, `src/text/city-moods.js`, `src/events/town-memories.js`.

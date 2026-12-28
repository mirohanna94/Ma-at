# Growing up

**Status:** asked for by Yousef, 2026-12-28. Built, and waiting for a verdict.

What Yousef asked for: the game starts with you as the son of a pharaoh, and that is the tutorial for the basic mechanics. At the
end of it your father teaches you senet. Then he dies, and your reign begins when you're 18. After hearing how it plays, Yousef
asked for a randomized time jump after the senet game (2026-12-28), so the age at which you're crowned now changes from game to game.

## How it goes

| Your age | What happens                                              | What it teaches                                               |
| -------- | --------------------------------------------------------- | ------------------------------------------------------------- |
| 7        | On the palace roof with your father, looking at the flood | The grain, the coil of rope for a hundred sacks, other signs  |
| 10       | He lets you decide where the workers go, for a year       | Advisers' plans, ending a season, what the harvest does       |
| 13       | He has a cough, so you sit in the chair for him           | Months, asking before you promise, what neglect does          |
| 15       | You sail to Memphis together                              | Sailing takes a month, and a city has people, a god, a leader |
| 17       | He is ill in bed, and gets the board out                  | Senet, one rule at a time, when it matters                    |
| 18 to 29 | One to twelve years later he dies, and you're crowned     | The oath, as before                                           |

Only what you've learned about is on the screen, and only one button at a time can be pressed. You can skip to the throne on the
first page and on the page before each lesson, and "Rule again" goes straight to the throne.

## Choices made while building it (not reviewed)

- **Your father is the eleventh Ramesses,** the last one, who died about 1070 BC, when the game begins. Nobody knows whether he
  had a son who followed him. Your mother is Tentamun, who is thought to have been his wife.
- **Your answers shape you.** They pull on the five traits you start your reign with. If things went well in Memphis, the city is
  warmer to you later, in the same way as for any child who went there.
- **It isn't saved half way.** An older saved game is safe until the new reign has begun.
- **The lesson about workers stays general,** because how workers are sent is still being designed. All the words are in
  `src/text/childhood.js`.

## The jump after senet

Your father lives on for 1 to 12 more years, each as likely as the others, so you're crowned at 18 to 29. A page says how many years
have gone by and how he spent them, and it never says beforehand. The same goes for a player who skips the childhood. The range is
Claude's pick, and it is one line in `src/rules/new-game.js` (`YEARS_TO_WAIT`).

- **Your children fit your age.** The oldest was born when you were 16, so they're 2 to 13 when you're crowned, and the second is 2 to
  5 years younger.
- **The younger you are, the longer you rule:** 24 to 32 seasons at 18, and one fewer for each year after that.

Before any of this, the first pharaoh was 34 to 44, with children of about 11 and 7. Played 300 times with
`node tools/first-reign.mjs`:

|                                                    | Before | Always 18 (first version) | 18 to 29 (now) | 18 to 21 | 22 to 25 | 26 to 29 |
| -------------------------------------------------- | ------ | ------------------------- | -------------- | -------- | -------- | -------- |
| Years of the first reign                           | 6      | 10                        | 8              | 9        | 8        | 7        |
| Scenes that a child starts                         | 4      | 3½                        | 4              | 3½       | 4        | 5        |
| Age of the oldest heir at the end                  | 17     | 11                        | 15             | 12       | 15       | 18       |
| Somebody has to rule for the heir until he's grown | 23%    | 94%                       | 51%            | 92%      | 55%      | 13%      |

**What it means:** somebody ruled for the heir nearly every time when you were always 18, because an heir under 15 can't rule alone and
yours was born two years before the crown. With the jump it happens about half the time, and it depends on how long your father lived. A
longer jump would make it rarer still.

Visits to a child under five had only one scene, so five more were written (`src/text/small-children.js`). They matter most when you're
crowned young.

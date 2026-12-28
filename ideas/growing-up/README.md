# Growing up

**Status:** asked for by Yousef, 2026-12-28. Built, and waiting for a verdict.

What Yousef asked for: the game starts with you as the son of a pharaoh, and that is the tutorial for the basic mechanics. At the
end of it your father teaches you senet. Then he dies, and your reign begins when you're 18.

## How it goes

| Your age | What happens                                              | What it teaches                                               |
| -------- | --------------------------------------------------------- | ------------------------------------------------------------- |
| 7        | On the palace roof with your father, looking at the flood | The grain, the coil of rope for a hundred sacks, other signs  |
| 10       | He lets you decide where the workers go, for a year       | Advisers' plans, ending a season, what the harvest does       |
| 13       | He has a cough, so you sit in the chair for him           | Months, asking before you promise, what neglect does          |
| 15       | You sail to Memphis together                              | Sailing takes a month, and a city has people, a god, a leader |
| 17       | He is ill in bed, and gets the board out                  | Senet, one rule at a time, when it matters                    |
| 18       | He dies in the night, and you're crowned                  | The oath, as before                                           |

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

## Being 18

The first pharaoh used to be 34 to 44, with children of about 11 and 7. At 18 his children are two and newborn. Played
300 times with `node tools/first-reign.mjs`:

|                                                    | Before | 18, reign as short as before | 18, longer reign (used) |
| -------------------------------------------------- | ------ | ---------------------------- | ----------------------- |
| Years of the first reign                           | 6      | 6½                           | 10                      |
| Scenes that a child starts                         | 4      | 2                            | 3½                      |
| Age of the oldest heir at the end                  | 17     | 8                            | 11                      |
| Somebody has to rule for the heir until he's grown | 25%    | 100%                         | 94%                     |

So the first reign is longer (24 to 32 seasons in place of 14 to 21). Without that, he would die before knowing his children, and
half of their scenes would be missing. Even so, the next pharaoh nearly always inherits as a child, and somebody rules for them at
first. That was already in the game, and it now happens nearly every time.

About nine visits in that reign are to a child under five, and there was only one such scene, so five more were written
(`src/text/small-children.js`).

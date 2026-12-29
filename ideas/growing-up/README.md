# Growing up

**Status:** the first version is in the game since 2026-12-28, with Yousef's yes. A shorter one waits for a verdict.

What Yousef asked for: the game starts with you as the son of a pharaoh, and that is the tutorial for the basic mechanics. At the
end of it your father teaches you senet. Then he dies, and your reign begins when you're 18. After hearing how it plays, Yousef
asked for a randomized time jump after the senet game (2026-12-28), so the age at which you're crowned now changes from game to game. They
set the jump at 4 to 12 years.

## The shorter version (2026-12-28, waiting for a verdict)

Yousef asked for a more fluid tutorial, and said about the first one that it "just felt long". So it was cut to about half:

|                                            | First version | Now      |
| ------------------------------------------ | ------------- | -------- |
| Words to read, by the shortest way through | 2,000         | 1,050    |
| Presses, about a third of them in senet    | about 80      | about 40 |
| Pages and windows that cover the land      | 31            | 9        |

- **Your father talks beside you,** in the panel with the buttons, while Egypt stays bright behind it (`src/ui/beside-you.js`). He says
  one thing, and the button it's about is lit under his words. Anything longer is a question you can ask or leave.
- **The years pass on the map** while the river rises and falls, for about six seconds, and a tap hurries it (`src/ui/years-pass.js`).
- **You move a crew yourself** on the four stones. The first version still taught the advisers' plans, from before the stones.
- **Two lessons became one.** You have two months at fifteen: one for the court and one for Memphis.
- **Senet starts near the end of the board,** and the first piece home wins.
- **Skip to the throne** is always there beside your father's name.

## How it goes

| Your age | What happens                                                  | What it teaches                                            |
| -------- | ------------------------------------------------------------- | ---------------------------------------------------------- |
| 10       | On the roof with your father. You send out a crew, for a year | The grain, crews, ending a season, what the harvest does   |
| 15       | You sit in the chair for him, and then sail to Memphis        | Months, asking before you promise, a city's people and god |
| 17       | He is ill in bed, and gets the board out                      | Senet, one rule at a time, when it matters                 |
| 21 to 29 | Four to twelve years later he dies, and you're crowned        | The oath, as before                                        |

Only what you've learned about is on the screen, and only the button that matters can be pressed. "Rule again" goes straight to the
throne.

## Choices made while building it (not reviewed)

- **Your father is the eleventh Ramesses,** the last one, who died about 1070 BC, when the game begins. Nobody knows whether he
  had a son who followed him. Your mother is Tentamun, who is thought to have been his wife.
- **Your answers shape you.** They pull on the five traits you start your reign with. If things went well in Memphis, the city is
  warmer to you later, in the same way as for any child who went there.
- **It isn't saved half way.** An older saved game is safe until the new reign has begun.
- **All the words** are in `src/text/childhood.js`.

## The first season of the reign (2026-12-29, waiting for a verdict)

Yousef said that it may be too much to start with so many workers to place, and that in the first season it should be "do this", which
you accept or turn down. So once you've sworn your oath and chosen what to build, the vizier comes with one finished plan and his
reason for it (`src/rules/first-plan.js`, words in `src/text/first-plan.js`).

- **Yes** sends everybody out, and the stones never open.
- **No** brings the general, who wants soldiers. You can take his plan, take the vizier's after all, or choose for yourself. Choosing
  opens the stones with the vizier's plan on them, ready to be changed.
- **Only the first season of a new game** begins like this. From the second on, the crews carry on and you open Crews yourself.

## The jump after senet

Your father lives on for 4 to 12 more years, each as likely as the others, so you're crowned at 21 to 29. A few words over the map say how many years
have gone by and how he spent them, and it never says beforehand. The same goes for a player who skips the childhood. The range is
one line in `src/rules/new-game.js` (`YEARS_TO_WAIT`).

- **Your children fit your age.** The oldest was born when you were 16, so they're 5 to 13 when you're crowned, and the second is 2 to
  5 years younger.
- **The younger you are, the longer you rule:** 21 to 29 seasons at 21, and one fewer for each year after that.

Before any of this, the first pharaoh was 34 to 44, with children of about 11 and 7. Played 300 times with
`node tools/first-reign.mjs`:

|                                                    | Before | Always 18 (first version) | 21 to 29 (now) | 21 to 23 | 24 to 26 | 27 to 29 |
| -------------------------------------------------- | ------ | ------------------------- | -------------- | -------- | -------- | -------- |
| Years of the first reign                           | 6      | 10                        | 7½             | 8        | 8        | 7        |
| Scenes that a child starts                         | 4      | 3½                        | 4½             | 4        | 4½       | 5        |
| Age of the oldest heir at the end                  | 17     | 11                        | 16             | 13       | 16       | 18       |
| Somebody has to rule for the heir until he's grown | 27%    | 94%                       | 40%            | 80%      | 32%      | 15%      |

**What it means:** somebody ruled for the heir nearly every time when you were always 18, because an heir under 15 can't rule alone and
yours was born two years before the crown. With a jump of 4 to 12 years it happens in 4 games out of 10, and it depends on how long
your father lived. A jump of 1 to 12 years was tried first, and gave 51%.

Visits to a child under five had only one scene, so five more were written (`src/text/small-children.js`). They matter most when you're
crowned young.

# How people feel

**Status:** in the game since 2026-12-28.

Open `index.html` to try the sketch. `people.js` holds the people, what they care about and the events. `engine.js` holds
the rules.

## Approved

- The scale runs behind the scenes. The player never sees arrows or numbers.
- Faces and words show how people feel, and some people look warmer than they are.
- A spy can give you an idea of where somebody stands.
- What people care about belongs to the person, not the job. Any high priest can be devout, or slimy and only after gold.
- People have their own lifespans, not tied to the pharaoh's reign. Whoever takes over a role gets a personality of
  their own.
- At any time, including when a new pharaoh takes over, you can exile, fire or execute somebody and have them replaced.
- When plots get bad you can hire a royal taster. People like you less, but your life is safe, and you may end up having
  to kill kitchen staff.

- When somebody at court dies or is sent away, you choose who comes next from three people from different towns. Each has
  a line about their life, so that you can guess what they're like, and you can turn all three down. In
  [Choosing who comes next](../choosing-officials/).

## Proposed

- Each person has a scale from -100 to 100, in seven steps from "Wants you gone" to "Would die for you".
- Each person cares about three or four of nine things: bread, gods, truth, justice, mercy, soldiers, wealth, the old
  ways and family. A choice in an event is marked with how it touches those, and every reaction is worked out from that.
- Feelings are the sum of remembered deeds. They fade at each person's own speed, and big ones leave a lasting mark.
- A lie has witnesses. A witness who turns cold tells friends, and those who were fooled turn colder.
- Senu, the spy, follows one person a season. The report is a rough smudge on the scale and a line of words, and it goes
  out of date. `senu-report-in-game.png` shows it.

- There are eight kinds of people (believer, slimy, soldier, kind, old-fashioned, fair, climber, homebody). Chance decides
  who turns up in a job. They are in `src/text/characters.js`.
- Somebody dismissed stays in Egypt, and any plot of theirs partly survives. Exile weakens it more. Execution ends it,
  but it weighs on your heart, and more so if they had done nothing.
- The taster costs 2 gold, and everyone cools towards you a little each season. Poison kills the taster instead of you.
  Swords still reach you, so a taster doesn't help against the army. Afterwards you kill the kitchen, question them or
  bury the taster, and nobody tells you for certain who did it.

## The palace staff

Yousef's idea, 2026-12-28: you don't have to mistreat the staff. If you anger the common people enough, it reaches your
palace, because the staff are commoners with friends and family. In the game (`src/rules/staff.js`,
`src/text/staff.js`):

- The cook, the barber and the doorkeeper each have family in one of your cities, and slowly come to feel as that city
  does.
- Small signs show it, with no numbers: sand in the bread, a nick from the razor, honey cakes. When home is in trouble
  they may say so, and you can send bread to the family, to the whole city, or to nobody.
- Fond servants warn you about a plot. Cold ones look away, so plots grow faster.

Not built, and not decided: being hard on the staff on purpose (it saves bread, and fear keeps them quiet for a while),
a doorkeeper who takes bribes, and a nurse the heir loves more than you.

## The palace cat

Approved by Yousef, 2026-12-28: cats as pets. One of the children brings one home. If you let it stay it turns up around
the palace, has a dish it loves and one it hates, grows old and dies.

Its death teaches the children about death, and each takes it their own way (Yousef's idea): a doubter asks where it went,
a timid one asks if you will die too, a guarded one says there are lessons. What you tell them, the truth, a comfort or to
be strong, changes who they grow up to be. In the game
(`src/rules/cat.js`, `src/text/cat.js`). A cat that gives away a poisoned supper was considered and dropped.

## What your pharaoh would say

Yousef's idea, 2026-12-28: the lines you can choose depend on who your pharaoh is, and your choices make them who they
are. The first version is in the game (`src/rules/nature.js`), and so far only the cat's death uses it.

- A pharaoh already had five hidden traits. Now what you do moves them. Two acts of mercy make them a step gentler, and
  robbing the gods wears their faith away. A season in the temple brings some back.
- Almost every pharaoh believes in the afterlife completely. Only one who has lost their faith can say "Nobody knows what
  comes after", or "The high priests would tell you that Onion's in the Field of Reeds".
- Still to do: go through the other scenes and write lines for each kind of pharaoh.

## Talks that go on

Yousef's idea, 2026-12-28: talks shouldn't end after one choice, and what people do should depend on the truth and on who
they are. On a branch, waiting for a yes.

- When a child asks you something back, you can answer (`src/text/follow-ups.js`, run by `src/rules/follow-ups.js`).
- Tell somebody that they're working against you, and an honest plotter admits it, a liar has a dozen friends ready to
  swear, and somebody innocent asks you to search the house. A search can come back empty.
- Ask a worried servant what else the family writes, and you hear what is really wrong in their city.
- Ask somebody new at court about what they've just told you, before you judge them.

## People who come back

Yousef's idea, 2026-12-28: what you decide is heard of again 1, 3 or 9 months later, and sometimes again after that. On a
branch, waiting for a yes. It uses `src/rules/later.js`, and the scenes are in `src/events/later-family.js` (13) and
`src/events/later-court.js` (11).

- **Truth decides it.** Bread sent to a servant's family arrives, unless the leader of that city is greedy. Somebody
  innocent writes home from exile, and a plotter goes on plotting from there.
- **Some come back twice.** Send the stable boy home to his father, and he turns up again with a cut over his eye.
- They're forgotten if the person has died or left, or when the reign ends.

## Still to do

- Most events still change loyalty by hand. Only nine, and the scene where the grain runs out, use the new reactions.
- The queen changes with each reign, but can't be sent away.

[Open the page online](https://claude.ai/artifact/Sv9GDtNLsHDHdtMkrSXYLm) (private)

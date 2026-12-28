# How people feel

**Status:** approved, being built in [pull request 1](https://github.com/mirohanna94/Ma-at/pull/1).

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

## Ideas for the palace staff

Yousef asked on 2026-12-28 whether how you treat the staff could matter, and why anyone would mistreat them. Nothing
here is decided or built.

- The staff see everything and are hard to notice. Treated well, they warn you. Treated badly, they look away when a
  plotter walks past the kitchen, as palace servants did in the plot against Ramesses III.
- Reasons to be hard on them: good treatment costs bread and gold, fear stops them talking about your secrets, one of
  them may be a thief or a spy, and after a poisoning nobody looks innocent.
- Fear works at once and wears off. Kindness is slow and lasts.
- Smaller details: a barber who holds a razor to your throat every morning, a night guard you can bribe or bore, a
  doorkeeper who decides who gets in, a wet nurse the heir loves more than you, and a cat that won't eat the fish.

## Still to do

- Yousef has not yet approved the pull request, or the lines each kind of person says.
- Most events still change loyalty by hand. Only nine, and the scene where the grain runs out, use the new reactions.
- The queen changes with each reign, but can't be sent away.

[Open the page online](https://claude.ai/artifact/Sv9GDtNLsHDHdtMkrSXYLm) (private)

# What loyalty changes

**Status:** proposed. A first version, for the high priest only, is built on the branch `claude/project-thread-ba92uf` for
Yousef to try. It isn't in the game.

[How people feel](../how-people-feel/) covers what moves somebody up or down the scale. This is about what they do once
they are there. The scale itself stays behind the scenes.

## What the game does now

Read from the code of pull request 1:

- **The four at court, cold (below 42 of 100):** all of them do the same thing. They plot, and at 100 the plot becomes an
  attack on the palace (`src/rules/season.js`). What kind of person they are makes no difference to that.
  The one exception: somebody very cold (below 34) who is also not very honest gives you false gossip about the others
  (`src/events/audiences.js`).
- **The four at court, warm:** this helps when a child takes the throne and needs a regent (`src/rules/reign.js`), and a
  fond army fights better (`src/rules/battle.js`). Otherwise it mostly just keeps them from plotting.
- **City leaders:** the colder they are, the less they send at harvest: all of it, 60% or 20% (`src/rules/cities.js`).
- **Palace staff:** fond ones warn of a plot, cold ones look away (`src/rules/staff.js`).

## Proposed: who you are decides what you do

The scale says how somebody feels. Their character says what they do about it. For example, a high priest goes cold:

- **Slimy:** keeps smiling, and takes 1 or 2 gold a season from what you send the god. Small signs show it. The spy can
  find the gold, and then you take it back in public, take it back quietly, or let him keep it so that he owes you.
- **Devout or old-fashioned:** once a year, at the festival, tells the crowd that the god has turned away from you. Every
  city trusts you less, Thebes most. You can fill the god's tables, carry the god's boat yourself, or let him talk.
- **Climber, and every other kind:** plots to take the crown, as everybody at court does today.

The player only sees the signs, and has to work out which kind of person they are dealing with. A priest who steals or
preaches doesn't plot. The rules are in `src/rules/turned.js` and the words in `src/text/turned.js`.

In 300 test games with a priest kept cold for nine seasons, a thief left the king with 6 gold where others had 20, and a
devout priest brought the cities' trust down from about 53 to 36 of 100.

## Not decided

- What the kind, fair, soldierly and home-loving ones do. Plotting to kill the king doesn't suit them well.
- The commander, the governor and the queen, who all still plot.
- What somebody does for you when they love you.

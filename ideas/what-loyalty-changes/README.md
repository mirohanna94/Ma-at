# What loyalty changes

**Status:** proposed. Yousef asked to work on how the scales affect people. Nothing here is built.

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

- **Slimy:** keeps smiling, and temple gold goes missing.
- **Devout:** tells the crowd at the festival that the god has turned away from you.
- **Climber:** plots to put somebody else on the throne.

The player only sees the signs, and has to work out which kind of person they are dealing with.

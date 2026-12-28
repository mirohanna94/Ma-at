# What loyalty changes

**Status:** sliders for everybody are approved. The first version of them, and of the high priest, is on the branch
`claude/project-thread-ba92uf` for Yousef to try, with more dangerous plotters. None of it is in the game.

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

## Sliders for everybody

**Approved by Yousef, 2026-12-28:** everybody has the five sliders that the pharaoh and the family already had, with four
notches each. There is no middle notch, so everybody leans one way.

| Notch 0  | Notch 3  | What it makes them care about, from one end to the other |
| -------- | -------- | -------------------------------------------------------- |
| Brave    | Timid    | Soldiers, or their own family                            |
| Gentle   | Harsh    | Mercy, or the old ways                                   |
| Devout   | Doubting | The gods, or a little less of them                       |
| Generous | Grasping | Bread for the poor, or gold. Also sets how greedy        |
| Open     | Guarded  | Truth and justice, or neither. Also sets how honest      |

The eight kinds (slimy, devout and so on) are now only nicknames. Somebody gets the one that fits their sliders best, and
it chooses what they say when you first meet them. The rules are in `src/rules/sliders.js`. The doctor, the scribe and the
palace staff don't have sliders yet.

## Writing for 1,024 mixes

Nobody writes for a mix. Every moment has a plain line that anybody could say, and a few lines for the ends of the sliders
that matter there. `lineFor` picks the one that person is furthest along:

    lineFor(priest, { any: "...", devout: "...", timid: "..." })

## Built to try: a high priest who turns against you

Each of these depends on a different part of him, so he can do more than one:

- **Grasping: steals** 1 or 2 gold at a time. Small signs show it. The spy can find the gold, and then you take it back in
  public, take it back quietly, or let him keep it so that he owes you.
- **Devout, and not too timid: preaches** at the festival once a year that the god has turned away from you. Every city
  trusts you less, Thebes most, and more so if he's harsh. You can fill the god's tables, carry the god's boat yourself, or
  let him talk.
- **Brave, and harsh or very grasping: plots** to take the crown.
- **None of these: asks to go home.** You can let him, ask him to stay and tell you when you're wrong, or refuse.

The player only sees the signs, and has to work out what kind of person he is. The rules are in `src/rules/turned.js` and
the words in `src/text/turned.js`.

In 800 test reigns of random choices on each version, reigns lasted about as long (17.4 seasons, 17.0 before), and there
were 39 attacks on the palace where there had been 85, because most priests now do something else.

## Built to try: more dangerous plotters

**Asked for by Yousef, 2026-12-28:** plotters should be more dangerous. A plot used to be a hidden count that ended in one
night. Now whoever leads it prepares, and each thing they do leaves a sign:

- **They find friends** among those at court who are unhappy, who then come with them on the night. Win the friends back and
  they stay at home.
- **They buy the guard at your door.** The spy can tell you, once he has found the plot, and then the guard goes.
- **They try to kill you early**, once in each plot. The timid send poisoned figs, the harsh and the very brave send a man
  with a bow, and the rest saw through the rail of the barge. A little under half of these hurt you, and then you need the
  doctor. Afterwards you can question people, bring the Medjay to your door for a year, or say that it was an accident and
  see who is surprised. Somebody guarded leaves nothing that points to them.
- **The bold don't wait.** Brave plotters strike before everything is ready.

The rules are in `src/rules/plotters.js` and the words in `src/text/plotters.js`.

What 800 test reigns of random choices showed, against the game as it was at 59b1ca6:

| Pharaoh                     | Early tries, before and now | Attacks on the palace | Reigns ended by a plot |
| --------------------------- | --------------------------- | --------------------- | ---------------------- |
| Sees two people each season | 0, about 110                | 57, 78                | 23, 33                 |
| Never sees anybody          | 0, about 1,000              | 1,161, 1,219          | 492, 443               |

The last number falls because more of them die of their wounds first (170 by illness before, 304 now). Seeing people is
still what keeps you alive, because it is what keeps loyalty above the point where a plot grows.

## Not decided

- The commander, the governor and the queen, who all still plot.
- What somebody does for you when they love you.

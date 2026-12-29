# Armies that can turn on you

**Status:** asked for on 2026-12-29 ("Build it"). Built on a branch in `src/army/`, waiting for a verdict on the test copy.

## What was asked for

- A soldiers' guild has a base cost. Food and materials put into it make spearmen, archers and so on. One guild can train both at
  the same time if there's enough for both, and two cities can each have a guild and an army of their own.
- Soldiers can be sent to other cities.
- Somebody who has built up an army and threatened you is told to go, and answers that he's taking half of it with him.
- Somebody who has spent many seasons with the troops sees him try it and be killed as a traitor by the men.

## How it works

- "Your soldiers", beside the season's orders, is the stone where a guild is given what it needs for a hundred men. Grain feeds them,
  copper makes spearmen, acacia makes archers, and a friend of Kush gets Nubian archers. Spears that a smithy has made are used
  before copper is. They're ready next season, and eat 1 grain (400 sacks) a season for each hundred men, wherever they are.
- A thriving guild trains two companies at once, and one city keeps up five at the most.
- At Thebes they're under the commander at court. In any other city they're under its leader.
- Each company has two hidden numbers: what the men think of you, and of whoever leads them. The second one grows by itself every season.
  The first one fades. New orders under somebody else begin the second one again, so moving soldiers is one answer.
- Living in their camp for a week or a month is the other answer. There are nine evenings, with choices, and some come back months later.
  At the end somebody tells you what they saw, and they can be wrong. Only the man who lost his hand, months later, is always right.
- A leader with 180 men or more, who is bold and doesn't love you, comes to ask for something. You can give it, move the men (if they
  still obey you), say no, or tell them to go.
- Whoever is told to go says that half of the army is going too. You can let them ask, ask the men yourself, have them held, or back
  down. Then you wait, and the men choose. They kill the traitor, stay in silence, split, or all leave.
- Later: a soldier comes back, a letter comes, the one who left returns with an army, or a dead traitor's child asks for a ring.
- In battle, spears and bows together start further ahead, and one kind alone further back. Men who have seen a battle give one throw
  again. Nobody says "a four out of five" any more. They say "a strong army".
- Companies at a city help when it's attacked, help you on the night of a plot if they like you, and make an attack from abroad rarer.
- The map shows the camps, the men walking down to the boat, the boat on the river, and those who leave Egypt.

## What kind of men they become

Asked for on 2026-12-29, by voice: guilds could train "certain morals" into the men, so that they're vicious, or always protect their
brothers and their city, or fight for money and run if they're underpaid. It "should grow from how you treat them". On a visit to the
camp the men should tell you about a bad commander, for example that he never pays them on time. Sending him away makes them love you
more. Sending away somebody whom they liked, because the two of you disagree, makes them like you less.

- Each company grows slowly towards one of three kinds, or stays as it is: `vicious`, `brothers` or `paid` (`src/army/character.js`).
- Every leader has a way with the men, and it stays secret until somebody tells you: ordinary, caring, keeping their pay, letting them
  rob the farms, or beating them. It's likelier for some characters than for others. Men never grow fond of one who beats them or keeps
  their pay.
- In the camp somebody may tell you. You can ask the others and the leader, make the leader put it right in front of you, have it
  looked into, or send the leader away. About one complaint in seven against a good leader is untrue. Some who promise to do better
  begin again months later.
- Whoever is hated is laughed out of the camp, and nobody goes along. Whoever is liked is missed for two seasons, and the men fight
  half-heartedly until then. Somebody who let them rob is missed by the men, and not by the farms.
- You can send gold to the men each season. It goes through the leader, so it doesn't always arrive.
- The stone "Your soldiers" says how they look to somebody who walks past, such as "People cross the road when they go by".

| Kind     | Good at                                                 | Bad at                                                            |
| -------- | ------------------------------------------------------- | ----------------------------------------------------------------- |
| Vicious  | Attacking                                               | Defending a city, because they run after the enemy; more die      |
| Brothers | Defending, trying again, and bringing everybody home    | Attacking, because they stop for the wounded                      |
| Paid     | Everything, if they've had gold in the last two seasons | Everything, if they haven't; some slip away when a battle is lost |

The downsides, the numbers and the scenes are Claude's.

In simulated games where nobody visits, companies spend about a quarter of the seasons as vicious, a fifth as paid and a seventh as brothers.
With a month in the camp every season, and evenings answered at random, they're brothers four fifths of the time. So looking after
an army makes it loyal and good at defending, and an army that attacks well has to be made on purpose, or bought.

## The spymaster

Asked for on 2026-12-29, by voice: no numbers of men anywhere, because nobody can tell what a hundred or a thousand of them means. The
spymaster says how their army compares with yours, and so whether to attack. It can be wrong or a lie, and after a defeat you can have
the spymaster killed. Killing them should influence the next one, but each has sliders of their own, so a brave one says "I know that
you've not spared those who've brought you bad news, but I don't want to lie to you", and tells you. It's a spymaster, who sends others,
and not a spy who goes in person.

- `src/army/spy.js`: the report is true, mistaken (`mis`), softened out of fear (`afraid`) or a lie by somebody who was bought (`lied`). How
  it's said is a small sign of which. An honest one is mistaken one time in ten, a shaky one nearly half of the time.
- After a defeat that the report had promised you'd win, the spymaster answers for it. You can ask questions, have the house searched, and
  then kill, send away or keep them. Weeks later the next one shows you what was left behind, and it never proves anything.
- Senu's lines all over the game now say that somebody was sent.
- Open: a spy who is captured, and whether you pay to get them back. It was said on the call that not saving them would make an enemy of the
  spymaster. `pers.eyes.sold` is where that would go.

## What Claude chose, and nobody has ruled on

All of the numbers. Copper for spears and acacia for bows. Nubian archers through Kush. A month or two on the river. The home city going
on feeding them. The commander at Thebes and the city's leader elsewhere. Never being told whom the men would follow. Neighbours who send
gifts once you have five companies. Every scene.

## What whole games showed

`node tools/armies-over-time.mjs` plays 60 games of 20 years with scenes answered at random, and always sends a threatening leader away.

- With an army that nobody visits, a leader threatens you about 1.2 times in 20 years. A month in the camp every season makes that
  0.5. It was 1.6 before leaders could be hated, because nobody can threaten you with men who can't stand them.
- An army didn't make Egypt hungrier: 11 to 12 short seasons in 20 years, with or without one, because those players only train when there's
  grain to spare.
- Two months in the camp were enough to have almost any leader killed, at first. That was too easy, so a month now counts for less, and
  the men have to think a good deal more of you before they'd kill for you.

How it ends for an ordinary leader with three companies, when you let them ask:

| Led them for | You never came            | You came for two months | You came for four months |
| ------------ | ------------------------- | ----------------------- | ------------------------ |
| 2 seasons    | about a third leave       | killed in 8 of 10       | killed nearly every time |
| 4 seasons    | about half leave          | killed in half          | killed in 9 of 10        |
| 8 seasons    | about three in four leave | four in ten leave       | killed in half           |
| 16 seasons   | nearly everybody leaves   | two in three leave      | four in ten leave        |

## Not done

- The live battle on the map (`src/movement/battle/`) doesn't know about the companies yet. The fights here are on the senet board.
- The scenes aren't on the script page.
- Nobody has tried it on a real phone.

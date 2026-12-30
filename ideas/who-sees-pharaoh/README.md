# Who gets to see the pharaoh

**Status:** built, waiting for a verdict. Not live.

## What was asked

> It's too often that we are getting pop-ups. I'm the pharaoh, people want to talk to me and I should choose to talk to them
> or not. Make a notification bar that lets you know people want you, and I can pass them off to my vizier or something if I
> don't want to deal.

Before this, about three people opened a window by themselves at the start of each season, and sometimes more than eight.

## How it works

- Nobody walks in. Their faces stand in a stone lintel at the top of the screen. Press it, and a stone says who is at the
  door and how they began. Let them in, leave them to somebody else, or see nobody today.
- This also covers people who come back about something months later, and the two matters that wait in each month at court.
- Only what can't wait still opens by itself: a battle, a hungry year, a city that has risen, anything about an army that is
  marching, the end of a reign, the oath, and placing a building.
- The vizier sees most people. The queen hears the children. The vizier, the queen and a second wife can be told to decide
  their own business.
- Whoever stands in tries every answer the scene has and gives the one they like best. What they like comes from their
  sliders: a grasping vizier guards the stores, a gentle one feeds people, a devout one pleases the priests. So no scene had
  to be written again, and new scenes work without any extra lines.
- A vizier who is both greedy and dishonest sometimes keeps what was meant for somebody and tells you that it was given.
  Two signs: the stores go down, and the person may come back months later to ask you why you said no. Then you can face
  the vizier, who admits it or blames a clerk, depending on how honest they are.
- People at court, city leaders and children mind a little when they're passed on, and twice as much when they stand there
  all season. Ordinary visitors don't mind.
- When the season ends, whoever is still at the door is seen by the vizier.
- "Settled without you", on the same stone, lists what was decided.

## Claude's picks, not ruled on

Everything above except the bar itself and passing people to the vizier: which things are urgent, that the queen hears the
children, how much people mind, and the crooked vizier.

## Known limit

What people came to say can't be put in a saved game. If the page is closed while people wait, the vizier has seen them when
you come back, and the news says so.

## Where it is

`src/audience/`: `line.js` (who waits and what is urgent), `stand-in.js` (somebody else decides), `what-if.js` (trying an
answer and taking it back), `sent-away.js` (the one who was robbed comes back), `text.js`. The lintel and the stone are
`src/ui/at-the-door.js`. A new scene that must interrupt gets `now: 1`. Tests: `tests/audience.test.js`.

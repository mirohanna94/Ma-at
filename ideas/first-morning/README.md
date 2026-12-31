# The first morning

How the first reign begins, designed by Yousef on 2026-12-30. Before this, three questions came one after the other before you had seen
anything: your oath, what to build, and the vizier's plan.

## What happens

1. You press start, and nothing pops up. You scroll around Egypt and click on whatever you like. **Pointing the mouse at a resource lights
   it up and shows its name.** This stays for the whole game. On a phone, a tap lights it up as well as opening its panel.
2. After about 45 seconds, or sooner if you've looked at four things, the palace begins to glow, and one sentence says that the vizier is
   waiting there. You can also go straight away.
3. The vizier shows you the scrolls, says whom they'd send where and why, and tells you that you must have other matters to attend to.
4. Before you can seal anything, **somebody else comes in** who wants it done differently, for their own side. It's somebody different
   each game: the commander wants men, the high priest wants stone, the governor wants gold.
5. You say whose plan it is, and the scribe writes it down. **Whoever lost remembers it**, and brings it up four to seven months later.
   There are six of those talks.
6. You seal the scrolls, and you're taken to court for the first matters of the reign.
7. **The oath comes when the first season is over, and you don't pick it.** It follows from who the pharaoh is by then, and what you did in
   that season can tip it. He stands up in front of the whole court, and you watch. The same goes for every heir.

Whoever skips the childhood picks one of three signs for the pharaoh's seal: a reed, water or a loaf. Each of them makes a pharaoh who
could be anybody. Yousef didn't want a lion, "because that reads as brave".

## Choices made while building it (not reviewed)

- You can't sail before the first orders are sealed. A city says that your vizier is expecting you.
- Nobody asks what to build in the first season, in any reign. From the second season on, the vizier waits at the door with that question
  for as long as nothing is being built.
- The introduction to the guilds has moved from the first morning to the second season, also at the door.
- The commander's plan makes the pharaoh a little braver, the priest's a little more devout, the governor's a little more grasping, and
  the vizier's a little more generous.
- The oaths are still the four old ones. New ones belong to the work on oaths and deeds. `FITS` in `src/rules/swearing.js` says how well
  each one suits a pharaoh, and `SPEECHES` and `HEARD` in `src/text/swearing.js` have what's said, so a new oath needs a line in each.
- `changeOfHeart` in `src/rules/king.js` can still offer to change the oath later, as before.
- A pharaoh who dies before swearing has no oath. The pages at the end of a reign say so.

The words are in `src/text/first-morning.js` and `src/text/swearing.js`.

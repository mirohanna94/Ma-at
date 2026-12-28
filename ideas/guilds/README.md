# Guilds

**Status:** being planned. Nothing is built, and nothing here is in the game. `draft-words.js` holds first-draft scenes for
one example, a farming town whose children learn to be scribes. No code uses it, and it was written before the plan was agreed.

## Asked for

- A city can change its trade. For a while it sends two workforces, and then the old one fades out. A smaller workforce has a
  smaller banner on the workers' wall.
- A fading house is a moment when you have to decide whether to bring it back.
- At most two guilds in a city, never three, and two only in the biggest cities. Most cities have one, and some have none.
- Guilds are expensive in resources. Linen and cedar were named as examples, things you have to trade for.
- All the guilds get built, not one as a trial. What each one needs is talked through first.
- Plan it together and ask questions before building.
- A guild starts when you teach a city's children, bring in a master and pay a large amount of resources. After that it costs
  a smaller amount every year.
- Without a guild, a city sends ordinary workers. Skilled units, such as Edfu's spearmen, only come from a guild. A few cities
  can start the game with one, and Edfu is an example.
- A guild's people will do other work, and do it well, but they grumble about it. They're proud of their own work.
- Miners don't need copper tools, because they're the ones who bring the metal in. Good physicians make a sickness kill fewer.
- Work that a city keeps doing plants the seed for a guild, and so can the pharaoh's own decision.
- Soldiers can guard a border or raid another land. A guard may seize smugglers' gold or find nothing, and a border that is no
  longer guarded can be attacked.
- The price is agreed, with scribes as the example: 60 coils of grain, 50 deben of gold and the first papyrus to start, then 15
  coils and papyrus each year. A normal flood leaves about 105 coils a year to spend, so starting takes more than half of it,
  and three or four guilds take about half of it every year. An average player should be able to run three or four.
- How much grain a guild costs depends on the guild.

## How it would fit the game as it is

- Every city already sends a crew with a trade, so today no city has none. Thebes already has two, painters and archers.
- A crew already counts its people, 0 to 200, and does less work when it has fewer. A banner can take its size from that.
- Grain, gold, stone, wine and copper are goods in the game. Papyrus, linen, acacia and
  cedar are being built on other branches. Honey and jars don't exist. Weapons exist only as arms for the army.

## What the grain is for

It's pay, not food, and the game should call it pay. Egypt had no coins, so skilled people were paid in grain. It covers the
master, and the children who learn instead of farming. Three things stay separate: what the towns eat, what a crew costs while
it's away on an order, and a guild's yearly pay. In the code today (`grainEaten` in `src/rules/work.js`) crews aren't counted
among the people of the towns, and a crew at home costs nothing, so a yearly pay wouldn't charge for the same people twice.

## Proposed, waiting for an answer

- Learning a trade takes two years.
- Both workforces are at full strength for about a year and a half, and the old one is gone two or three years later.
- A guild that goes without has a bad season, and then its people start to leave.
- The last old master can teach another city. After that the skill is gone from Egypt.
- Keepers of the dead bury the people who served you, and build your tomb. Sickness can spread by boat.
- Miners need water and bread carried out by donkey. Papyrus makers are a guild of their own in the Delta.

## To settle, one at a time

1. What happens when a guild isn't paid for?
2. Which cities start with a guild?
3. What does each guild need, and what does it give back?

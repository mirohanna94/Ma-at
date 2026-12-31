# Guilds

**Status:** built, in `src/guilds/`. `draft-words.js` holds first-draft scenes from before the plan was agreed. No code uses it.

## How it works in the game

- Each guild belongs to a city. Its people are one of the city's crews, with a banner that shrinks as they leave.
- "The guilds", beside the season's orders, is the stone where a school is opened, supplies are stopped or put first, the
  scribes are given something to work on, and the pharaoh says which land is sown first and who the honey is for.
- Supplies are taken once a year, at the flood. A guild is given whatever there is. One short year is survived. In the second
  one people begin to leave, 20 a season, or 30 if it had next to nothing. A full year stops that, but only new children fill it up.
- A crew that nobody taught are farmers. They do other work a little worse than the crews did before there were guilds.
- What each guild gives is in `benefits.js`, `year.js`, `findings.js`, `spreading.js` and `border.js`.
- Six trades work at home and never on a stone: scribes, artisans, merchants, keepers of the dead, physicians and boatmen. The map shows them on
  the bank beside their city (`src/movement/guild-work.js`), with other work each month.
- Artisans are one guild for carving and painting. In the code and in saved games they are still `artists`.
- Canal men were a guild once. Builders do their work now, and canal men in a saved game become builders when it's opened.
- The yearly question about what Memphis's children should learn is gone. A craft that they learned in an older game stays.

## They keep to their own trade

**In the game** (asked for 2026-12-31): guild people "would typically occupy their own tasks", and "you'd have to move them off". If the
vizier, the general or anybody else wants to move them, "they should have to mention it specifically".

- Without an order, a guild's people go to their own trade (`src/rules/own-trade.js`). Builders take whatever needs them most: a wall or
  a canal, then the building, the quarry, and the canals. Trades that are done at home stay at home, and so do artisans while
  there's a temple to paint.
- An order from the pharaoh holds until the pharaoh changes it. If they're sent home, they rest for a year.
- The vizier's plan and the advisers only move farmers.
- When grain runs short the farmers go home first. Then the vizier comes and asks for the specialists by name. They go back once
  there's enough. If you say no, the vizier waits three seasons before asking again, and people may go hungry.
- In the scribe's room, the general, the high priest, the trader, the governor and the vizier ask for specialists when no farmer
  is free. That's a loan for one season. The general also asks for people to walk along the border.
- The words are in `src/text/asks-for-specialists.js`.
- Claude's picks: at their own trade they eat half as much from the store, because the guild's yearly grain pays for the rest. A new
  game begins with 56 grain instead of 52, so that the first morning's plans can all be fed.

## From ordinary workers to a school to a guild

**In the game.** Asked for (2026-12-30): people who are kept at one kind of work get to a third of what a guild does
"after the fourth season", a school, "which costs less", gets them to two thirds, and the switch from school to guild costs less than
a guild would. School and switch together must cost less than starting a guild, "because you've invested time".

| Step                | What they make, next to a guild | How they get there                   | Cost                                |
| ------------------- | ------------------------------- | ------------------------------------ | ----------------------------------- |
| Beginners           | A fifth, and more each season   | Sent to the work                     | Nothing                             |
| Practised           | A third                         | Four seasons of that work            | Nothing                             |
| School              | Two thirds                      | Two years, while the parents work on | A third of a guild's goods, 5 deben |
| Guild from a school | All of it                       | One more year                        | A third of a guild's goods, 5 deben |
| Guild from nothing  | All of it                       | Two years                            | All the goods, 20 deben (as before) |

- These are Claude's picks: the fifth for beginners, the prices, the year that the switch takes, and that a school takes half of a
  guild's yearly supplies. The shares are in `src/rules/workshops.js`, the prices in `src/guilds/teaching.js`.
- It holds for papyrus, linen, acacia, statues, weapons, copper goods and refined gold. Building, quarrying, digging canals, vines and
  guard duty stay close together (0.95, 1.1, 1.2 and 1.35 of an ordinary crew), because Egypt couldn't be fed or built at a third.
  In a mine a school gets two thirds of what miners bring home beyond everybody else.
- Trades that are done at home (scribes, merchants, keepers of the dead, physicians) have nothing to practise. They can begin
  with a school too.
- A school can't lead work: walls, roads, canals, big boats, timbers for big boats and new companies of soldiers need a whole guild.
- A guild that goes short does as well as a school, and one that falls apart as well as people who practised.
- A practised crew asks for a school at court, and a school that has done well for two years asks to be a guild.
- On the map (`src/movement/skill-shown.js`): beginners are slow, half of their papyrus tears, and there's one roll at the end of a
  season. Then hands get surer, fewer sheets tear, and there are more rolls. Practised people have two children beside them who copy
  what they do, on torn sheets. A school has more, with somebody who shows them. Cloth, metal, statues and wood have it too.

In whole games (`tools/papyrus-over-time.mjs`, `linen`, `metals`, `acacia`, `statues`, `guilds`), scribes who depend on beginners run
out in 19 seasons of 100 instead of 17, there is a fifth less linen in store, half as much acacia, and one or two statues in a
reign instead of two or three. Grain and hungry seasons hardly change. A player who lives off crews that only practised has about a
quarter less gold (16 or 17 in store instead of 21 to 24), because there is less linen to sell. Somebody who goes through schools ends up with as many guilds as somebody
who starts whole ones (6.3), with 26 gold in store instead of 22.

## What whole games showed

`node tools/guilds-over-time.mjs 60 60` plays 60 games of 20 years, with scenes answered at random. The ordinary player thinks of
one new school a year, for any trade that nobody has yet and that they can pay for, and gives no thought to whether they can
keep it supplied. This is how many of the nine cities have a trade as each reign ends. Before and after beginning became cheap:

| Player                              | Reign 1      | Reign 2      | Reign 3      | Reign 4      | Reign 5      |
| ----------------------------------- | ------------ | ------------ | ------------ | ------------ | ------------ |
| Ordinary                            | 4.2, now 5.9 | 5.6, now 7.8 | 6.3, now 7.3 | 6.7, now 7.6 | 6.8, now 6.9 |
| Opens no more schools after reign 2 | now 5.9      | now 7.8      | now 6.3      | now 5.4      | now 4.4      |
| Opens none at all                   | now 3.0      | now 3.0      | now 3.0      | now 2.7      | now 2.1      |

- Between eight and nine cities are standing at any time, so an ordinary player has a trade in nearly all of them.
- About five or six of them have all that they need. The others are going short, because the store can't supply them all. Reaching
  every city is easy now, and keeping every city is the hard part.
- Guilds go on dying. The ordinary player opens ten schools in 20 years to end up with seven guilds.
- The harvest hardly suffers: 20 grain in store on average, and 26 for somebody who opens no school.
- Without anybody weaving, the keepers of the dead fail first. They need 30 bolts a year, and the first 50 bolts are soon gone.

## Asked for

- A city can change its trade. For a while it sends two workforces, and then the old one fades out. A smaller workforce has a
  smaller banner on the workers' wall.
- A fading house is a moment when you have to decide whether to bring it back.
- At most two guilds in a city, never three, and two only in the biggest cities. Most cities have one, and some have none.
- Guilds are expensive in resources. Linen and cedar were named as examples, things you have to trade for.
- All the guilds get built, not one as a trial. What each one needs is talked through first.
- Plan it together and ask questions before building.
- A guild starts when you teach a city's children, bring in a master and pay in resources (once a large amount, small now). After that it costs
  a smaller amount every year.
- Without a guild, a city sends ordinary workers. Skilled units, such as Edfu's spearmen, only come from a guild. A few cities
  can start the game with one, and Edfu is an example.
- A guild's people will do other work, and do it well, but they grumble about it. They're proud of their own work.
- Miners don't need copper tools, because they're the ones who bring the metal in. Good physicians make a sickness kill fewer.
- Work that a city keeps doing plants the seed for a guild, and so can the pharaoh's own decision.
- Soldiers can guard a border or raid another land. A guard may seize smugglers' gold or find nothing, and a border that is no
  longer guarded can be attacked.
- Grain shouldn't be the punishing part. These people eat already, and specialists eat only a little more. What the food really
  costs is that the children study and don't farm. The other resources are what should hurt.
- Beginning a guild should cost less. Every city should have a trade by the second or third reign, and trades should still fade as
  people die or go without supplies. This took the place of three or four guilds for an average player.
- Builders need food as well as stone, because it's heavy work. Artisans need gold, linen and stone.
- Boatmen are agreed, with only a little linen. Merchants are agreed. Keepers of the dead are agreed, with the depth described
  under "Proposed". Letting their guild fall into disrepair looks bad for the pharaoh's faith.
- Physicians are agreed. They help the people as well as the royal family, so sicknesses pass more easily and fewer die. They
  need herbs and spices as well as wine, some of which may come from trade, and definitely linen.
- The price for scribes in the table below is agreed, and other guilds work the same way with goods of their own.
- In a year when you don't make enough, you can give a guild whatever you have. That keeps it going, but it doesn't thrive. If
  you let it down again the next year, it starts to fall apart: a gradual death.
- How much grain a guild costs depends on the guild.
- The game begins with three guilds: soldiers at Edfu, builders at Memphis, and keepers of the dead at Abydos, the city of
  Osiris. The other cities have none.

## How it fitted the game before it was built

- Every city already sends a crew with a trade, so today no city has none. Thebes already has two, painters and archers.
- A crew already counts its people, 0 to 200, and does less work when it has fewer. A banner can take its size from that.
- Grain, gold, stone, wine and copper are goods in the game. Papyrus, linen, acacia and
  cedar are being built on other branches. Honey and jars don't exist. Weapons exist only as arms for the army.

## What a guild costs (the yearly amounts for scribes agreed, the rest first numbers)

**Beginning is cheap since the second round.** A school takes no more goods than the guild needs in a year.
Every guild also costs:

- 20 deben of gold for the master, once (it was 50). Three times as much once the
  trade has died out.
- A little grain each year, as the little more that specialists eat.
- A smaller harvest in the two years that the children learn, as if one crew were away at sowing and at cutting.

Whatever is missing to begin can be bought for gold, on the stone. A crew that asks for a school can be given one then and there.
Cities ask more often than before, and also for a trade that another city has, if they have none themselves.

| Guild               | Goods to start, before                  | Goods to start, now                  | Goods each year                                    |
| ------------------- | --------------------------------------- | ------------------------------------ | -------------------------------------------------- |
| Scribes             | 400 rolls                               | 150 rolls                            | 300 rolls                                          |
| Builders            | 1,000 blocks                            | 300 blocks                           | 300 blocks, and 1,600 sacks in place of 400        |
| Artisans            | 50 deben, 20 bolts, 200 blocks          | 10 deben, 5 bolts, 100 blocks        | 20 deben, 10 bolts, 100 blocks                     |
| Smiths              | 40 bars, 20 logs                        | 10 bars, 5 logs                      | 20 bars, 10 logs                                   |
| Soldiers            | Weapons for 200 men                     | Weapons for 50 men                   | Weapons for 50 men, 800 sacks                      |
| Woodcutters         | 20 bars, 1,200 sacks                    | 5 bars, 400 sacks                    | 5 bars, 1,200 sacks                                |
| Boatmen             | 30 logs, 200 rolls, 5 bolts             | 10 logs, 2 bolts                     | 10 logs, 2 bolts                                   |
| Merchants           | 60 bolts, or wine                       | 20 bolts, or wine                    | 20 bolts, or wine                                  |
| Keepers of the dead | 60 bolts                                | 20 bolts                             | 30 bolts                                           |
| Physicians          | 100 jars of wine, 20 of myrrh, 15 bolts | 25 jars of wine, 5 of myrrh, 5 bolts | 25 jars of wine, 5 of myrrh, 5 bolts, herbs, honey |
| Winemakers          | 20 logs                                 | 5 logs                               | 10 logs                                            |
| Papyrus makers      | Nothing more                            | Nothing more                         | Nothing more                                       |
| Weavers             | 20 logs                                 | 5 logs                               | 5 logs                                             |
| Miners              | 1,600 sacks                             | 400 sacks                            | 1,200 sacks                                        |

The sizes come from what one good crew makes in a season on the branches: 280 rolls of papyrus, 20 bolts of linen or 30 logs.

Nobody is charged twice: in the code today (`grainEaten` in `src/rules/work.js`) crews aren't counted among the people of the
towns, and a crew at home costs nothing. What a crew eats away on an order stays a separate cost.

## Proposed, and built this way

These were shown and nobody objected, but only the ones marked as agreed were said yes to.

- Learning a trade takes two years.
- Both workforces are at full strength for about a year and a half, and the old one is gone two or three years later.
- One full year of supplies makes a struggling guild thrive again. Once it's falling apart, that stops the loss, but the people
  who left are only replaced by teaching new children.
- Other heavy work could need more food too: miners and soldiers.
- Keepers of the dead, in more depth (agreed):
  - Devout people feel closer to you when the dead are buried well, and doubting people hardly care. Priests warm to you too.
  - Your legacy grows, because they keep up the offerings at your father's tomb and later at yours.
  - It never changes how devout somebody is, except for children who grow up in that city, who lean devout.
  - If you let them down, bodies go unwrapped, families are angry, and some keepers start robbing the tombs they guard.
  - Once the guild is falling apart, priests and devout people start to doubt your faith, and it counts against you when your
    heart is weighed (the weighing part is proposed).
  - If their city turns to another god, the new priest may want his own people to bury the dead, and you choose.
- Physicians: common herbs, honey, garlic and onions grow at home and come with the yearly grain. Myrrh and incense are a new
  good that merchants bring from the south. Without them the physicians still help, but more people die than with them.
  Use the yearly trade with Nubia in `src/lands/nubia.js` (pull request 47) for this, not a second trading system.
- Farming gives a smaller good as well as grain, and each farming area has its own, so where you farm is a real decision
  (Yousef's idea, and he likes it). Proposed: honey in the Delta, garlic, onions and herbs in the middle of Egypt, flax around
  Thebes. A bad flood makes everything smaller. No separate order to plant more: you send more farmers there.
- The scribes' guild finds things out, and you choose what it works on (Yousef's idea): making wine last longer, more grain, or
  cheaper smithing, for example. Proposed:
  - Decided: there's no tech tree, only improvements, and they come from training more scribes.
  - One subject at a time, for about a year, using extra papyrus.
    A full guild of scribes takes about a year, a half-empty one about two, and nothing opens or blocks anything else.
  - A trade's secrets are only told while Egypt has a whole guild of that trade (Yousef's, 2026-12-30: `src/guilds/secrets.js`).
  - Wine: resin in the jars keeps it from turning to vinegar. Smithing: a better furnace burns less acacia. Grain: drier stores
    lose less to mice and damp. Physicians: a book of cures, so fewer people die.
  - Decided: what they find is lost only over a very long time, because anybody who can read can still use a scribe's writing
    unless the document itself is damaged.
  - So each finding is a real scroll, kept in one place. A working guild copies old scrolls onto new papyrus. Without a guild a
    scroll wears out after a generation or more, and a fire, a flood, damp or a thief can take it sooner. Any new scribe who
    can read it brings the finding back, and a second copy in another city keeps it safe.
- Honey, being talked through: for wounds, gifts to temples, sweet things at court, and wax for casting statues.
- What the first four give back. Builders finish sooner and waste less stone. Artisans make temples richer, and people love you
  for them. Smiths make the best weapons. Soldiers win battles, guard the border and raid.
- Miners from a guild are much better at it than ordinary people, enough that you feel it (Yousef's). Proposed: about twice the
  gold and copper from the same number of people, with about half as many deaths.
- Only a miners' guild can say how long a mine will last, before a road is laid to it. A greedy master may lie (Yousef liked both):
  see [Mines that run dry](../mines/README.md).
- Weavers and stone carvers were missing from the list. Linen is wanted by five guilds, so weavers become a guild of their own.
  They need 5 logs of acacia for their looms, and 5 a year after that. Stone carvers belong to the artisans.
- The last old master can teach another city. After that the skill is gone from Egypt.
- Keepers of the dead bury the people who served you, and build your tomb. Sickness can spread by boat.
- Miners need water and bread carried out by donkey. Papyrus makers are a guild of their own in the Delta.

## Builders and cities

**In the game.** Asked for: "I like the wall around the city. I like rebuild the city." Obelisks
were talked about for the builders too, and dropped, because they're a stonemason's work. The rest, and the numbers, are Claude's.

- Tap a city to send the builders there. They do one city at a time, and only while a crew of theirs is there.
- **A high wall** costs 800 blocks of stone and 800 sacks, and takes a year. Only the guild can build one. The pharaoh chooses
  whose name is pressed into the bricks.
- With a high wall, a battle outside it is easier, and a lost one doesn't cost you the city. The enemy camps outside, and each
  season you can fight again or pay, or they may give up. The third lost battle is the end. Then half of the wall is left.
- It doesn't help if somebody opens the gate, or if you had let the enemy camp inside.
- **A ruined city** is put up again in 8 months for 400 blocks. Without the builders its people need over three years (it was five
  seasons before). Until then its people get up to 40% less done for you.
- This uses the raids and ruins from `ideas/monuments-that-wear/`, which weren't live either when it was built.

`node tools/city-walls-over-time.mjs 500` plays 20 years, with nobody giving a city away on purpose:

| Builders               | Cities lost | Seasons that a city lay in ruins | Stone left |
| ---------------------- | ----------- | -------------------------------- | ---------- |
| Leave the cities alone | 0.60        | 3.2                              | 20,250     |
| Wall them, and rebuild | 0.31        | 0.7                              | 13,200     |

Of the 0.16 cities lost from behind a high wall, 0.14 were let in by somebody. So the wall does its work, and what is left to
worry about is the leader of the city. Of the 0.35 sieges, 0.28 ended with the enemy beaten or gone.

## Woodcutters and boatmen

**Status:** in the game. Asked for: felling trees and building boats are different trades, so each has its own guild.

- Anybody can cut and plant acacia. Woodcutters waste less, so they get twice as much out of every tree: 40 logs a season from
  the trees that give ordinary people 20. A wood lasts as long, and gives twice as much. Asked for: "There's less waste, which is
  how I would phrase it."
- With a woodcutters' guild, a big boat can be built from acacia when there's no cedar. Asked for. It takes 80 logs, and 20 bolts
  of linen. Boatmen or carpenters build it.
- The rest of the woodcutters' guild is to be talked through again.
- Anybody can grow a new wood too. Ordinary people bring in half as much wood while they do it, because it takes their time. The
  woodcutters' guild does it by itself, beside its other work.
- A new wood grows in one of the nine dry valleys, so there's an end to them. Crews cut there once their old wood has nothing to cut.
- Anybody can build a cedar boat. Without boatmen at home the carpenters do it: 30 beams instead of 20, three seasons, room for six
  feluccas' goods instead of ten, and half as likely again to sink. This replaces "only boatmen can build one".
- Boats wear out. A boat is worn after four years, and every season after that makes her weaker. Boatmen say so when she comes home,
  and the pharaoh mends her or risks it. Without boatmen nobody says anything. Asked for.
- 2 beams of cedar or 20 logs of acacia mend her equally well. Asked for: "a tiny amount of cedar" or "a larger amount of acacia".
  Since 2026-12-30 acacia only does it with a woodcutters' guild: see "Mending her takes more than one guild" below.
- When a boat sinks, boatmen swim to the bank with some of the linen, papyrus and acacia, and half as big a share of the gold. It
  starts at a fifth and grows with the guild's age to four fifths after 15 years. They swim and don't dive, so the divers work as
  they always did, for whatever sank. Asked for. That copper is too heavy to swim with is Claude's pick.
- Boatmen get cedar for a better price: half as much again for the same goods.
- All the numbers above are Claude's picks. `node tools/boats-over-time.mjs 100`, boats lost in a reign: 0.64 when each is replaced
  without boatmen, 0.47 with them. In that run warnings are answered at random and mending only happens if there's wood.
- Checked: Weni's inscription has a cargo boat of acacia, 60 by 30 cubits, built in 17 days. The planks of cedar ships were held
  together by tongues (tenons) of acacia. They weren't pegged, so the game doesn't say "pegs".
- Claude's picks: a woodcutters' guild takes 5 bars of copper and 1,200 sacks a year. Gold does
  instead of copper. The guild puts 10 trees a season into a new wood, and ordinary people 20.

### Mending her takes more than one guild

**Status:** in the game since 2026-12-30. Asked for: "The same damage could need cedar- the damage you
could fix with Acacia IF you had woodcutters guild", and "multiple paths to success".

- Boatmen see the damage. Woodcutters cut the acacia into the small pieces that fit. Without them the same damage takes cedar,
  however much acacia is in the store. A woodcutters' school isn't enough.
- Cedar has to come from Byblos. Gold buys it, and so does papyrus, but only what a papyrus makers' guild makes (agreed on
  2026-12-30). 500 rolls buy as much as 30 deben, the number in Wenamun's story, and the scribes' own rolls are never sold.
- Asked for: a guild that has been looked after has enough for the scribes and for trade.
- With no wood in the store, the pharaoh can send for cedar from the same talk, and keep the boat at home until it comes. She
  carries nothing then, and nobody drowns. When there's wood, the boatmen come back by themselves.
- The sail is separate. It tears after three years, everybody can see it on the map, and each journey takes a month longer until
  there's a new one. It takes 4 bolts of linen, or 2 with a weavers' guild (the saving was agreed on 2026-12-30).
- Claude's picks: every number, keeping her at home, what a torn sail does, and that a school of woodcutters isn't enough. Feluccas are
  mended by the fishermen as before, without a guild.
- Big bright sails and faster boats came after it: see "Weavers and papyrus makers" below.

`node tools/repairs-over-time.mjs 300`, with boatmen in every row and one boat that is replaced when she sinks:

| Who else there is      | Boats lost in a reign | Mended | Seasons tied up | Deben for cedar | Stone in a season |
| ---------------------- | --------------------- | ------ | --------------- | --------------- | ----------------- |
| Nobody, never mended   | 1.02                  | 0      | 0               | 0               | 199 blocks        |
| Nobody, gold for cedar | 0.44                  | 1.4    | 5.4             | 12              | 160 blocks        |
| Woodcutters            | 0.55                  | 1.8    | 0               | 0               | 200 blocks        |
| Papyrus makers         | 0.51                  | 1.7    | 1.3             | 0               | 199 blocks        |
| Both                   | 0.55                  | 1.8    | 0               | 0               | 200 blocks        |

So either guild keeps the boats sound for no gold, and without one it costs gold and most of a year's stone each time. The
papyrus makers' scribes never ran short. Gold loses the fewest boats only because she's tied up so often.

`node tools/new-woods-over-time.mjs`, one crew from Edfu, in logs:

| Who                            | How       | 10 years | 20 years | 30 years | New woods |
| ------------------------------ | --------- | -------- | -------- | -------- | --------- |
| Ordinary people                | Cut all   | 240      | 240      | 240      | none      |
| Ordinary people, and new woods | Cut all   | 330      | 1,030    | 1,420    | 6         |
| Ordinary people                | Cut a few | 300      | 600      | 900      | none      |
| Ordinary people, and new woods | Cut a few | 150      | 400      | 700      | 6         |
| Woodcutters                    | Cut all   | 900      | 1,180    | 1,250    | 5         |
| Woodcutters                    | Cut a few | 600      | 1,200    | 1,800    | 5         |

Woodcutters who cut everything get a lot at first and little later, because they clear each new wood before it can seed itself.

## Guilds that work together

**Status:** in the game, approved 2026-12-31. Asked for (2026-12-30): "Really, the core of the game now is managing what guilds to work with
when." The pairs were agreed as ideas. Every number and scene is Claude's.

| Who                    | What they do together                                                                                         | Code                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Boatmen and builders   | Stone is dragged to the bank at low water, and the flood comes to fetch it                                    | `src/rules/stone-boats.js`, `src/events/before-the-flood.js` |
| Woodcutters and miners | Props of acacia hold up the roof of a dying mine, so that the last pillars of rock can be dug out             | `src/mines/props.js`, `props-scenes.js`                      |
| Smiths against boatmen | Furnaces and boats want the same acacia: keep twenty logs for the boats, or burn them, above all before a war | `src/rules/acacia.js`, `src/events/acacia-wanted.js`         |

- A boat makes 15 trips for stone in the flood and 7 in each other season (it was 11 all year). Stone that was dragged to the bank
  before the flood gives 1.6 times as many trips with a builders' guild, 1.3 without. It costs 3 grain, and can be ordered for every year.
  The boatmen only ask if the boats would leave stone behind in the flood. The quarry now cuts the same in every season.
- Waiting stone stands in stacks beside the rock, and along the bank once it was dragged there (`src/map/stone-landing.js`). Nothing
  appears or fades: three teams load it onto sledges block by block, drag it down and stack it, and in the flood a boat comes in and is
  loaded by hand (`src/movement/waiting-stone.js`). Nobody has to pass anybody: the first team goes all the way in to the
  far end and comes out last (Yousef, 2026-12-31, who saw people walk through a sledge), and everybody walks round what stands there. Yousef saw the first version, where the stacks faded in and out, and turned it down. The second had blocks that flew across while people stood by, and that went too: every block and timber is now in somebody's hands from one place to the other (`src/movement/block-carriers.js`), and at night they put it down before they go home.
- The timber for a mine comes up the road on donkeys, and two people put it up post by post in front of the newest shafts, where it can be
  seen (`src/movement/prop-setters.js`). The people in both are always somewhere (`src/movement/steady-crew.js`).
- Props take 30 logs and a woodcutters' guild. They add 0.3 of all that the seam ever had with a miners' guild, 0.15 without, once for
  each mine. Months later a prop cracks: more timber, give that pillar up, or go on and risk the roof (one in five with a miners' guild,
  one in two without).
- Two masters come about the acacia when there isn't enough for both. In a war the smiths ask for the boats' logs, and three quiet
  seasons later the boatmen ask for them back.

### Does history agree?

- **The flood and stone: yes.** The [diary of Merer](https://en.wikipedia.org/wiki/Diary_of_Merer) has limestone going to Giza by boat in the flood months, and
  [low water stopped heavy loads from reaching the plateau](https://arxiv.org/abs/2411.08061). At the very top of the flood the current may have been too strong
  for loaded barges. A trench at the Aswan quarry [may have been a canal that the flood filled](https://www.sciencedaily.com/releases/2007/10/071016131326.htm), which isn't proven.
- **Timber props: no evidence.** Gold miners of the New Kingdom [left pillars of rock to hold the roof up](https://personal.utdallas.edu/~rjstern/egypt/PDFs/CE%20Desert/KlemmAU.JAES01.pdf), and no mention of timber was
  found. So in the game the pillars are what was there first, and the timber is made up. The Sebayt says so.
- **Furnaces and acacia: yes.** At Timna [28.7% of the charcoal was acacia](https://www.doi.org/10.1038/s41598-022-18940-z), and its share fell as the trees were used up.

### What whole games showed

`node tools/guilds-together-over-time.mjs 40` plays 40 games of 60 seasons for each set of guilds, with one boat, a full store of grain
and more stone cut than a boat can fetch:

| Guilds              | Blocks a year | Gold dug a year | Props a game |
| ------------------- | ------------- | --------------- | ------------ |
| None of these       | 1,180         | 4.2             | 0            |
| Woodcutters         | 1,156         | 4.1             | 0.8          |
| Woodcutters, miners | 1,134         | 5.5             | 1.0          |
| Boatmen             | 1,288         | 4.2             | 0            |
| Boatmen, builders   | 1,287         | 4.2             | 0            |
| All six             | 1,189         | 5.4             | 0.9          |

- Dragging stone is worth about 9% more of it a year. Builders add nothing here, because one boat has fetched all that waits before the
  difference shows. They count when a lot of stone is waiting.
- Most of the gold in the third row comes from the miners being better at digging. Props come about once in a game, because few mines
  get thin while people are still in them and there are 30 logs to spare.
- In 60 seasons the boatmen come about the stone nearly 4 times, and the acacia is argued about once, with one visit in a war.
- A temple still takes 3 seasons with one boat (`tools/stone-over-time.mjs`). First tries of 19 trips in the flood gave no reason to drag
  the stone at all, because everything was fetched anyway.

Not built, and to be asked about first: scribes and keepers of the dead making funerary scrolls that nobles pay for.

## Weavers and papyrus makers

**Status:** in the game, approved 2026-12-31. Agreed on 2026-12-30.

Asked for, on the weavers: while the guild exists all boats carry big, bright, whole sails and go faster, and without it they're
small and patched. No second kind of linen, "it'll just be a visual representation rather than being a secondary source to
manage". On the papyrus makers: only their papyrus is fine enough to buy cedar with, papyrus stays a number, and before sending
anybody you see what they'll make and what it buys. The scrolls look finer once you have a papyrus guild ("I actually like that
idea a lot"). Without one people make papyrus on the bank. With one the reeds go into baskets there and are carried to the guild.

- **Sails** (`src/art/sails.js`): they depend only on there being a whole guild in a city that stands. Sending the weavers to
  other work for a season changes nothing, and a school isn't enough.
- **Changing them** (asked for on 2026-12-31: "Have them be taken down and new ones put up", and then "it'll be better done while boat
  is docked / One by one they all do it whenever they make a stop at that guild's town"): each boat keeps its old sail, and its old
  pace, until it comes by the weavers' town. There it crosses to the town's bank and ties up, the crew let the sail down, roll up the
  old one and let it down through a hatch, bring up the new one and haul it up, and she sails on
  (`src/movement/sail-stops.js`, `src/movement/sail-crews.js`). It takes 17 seconds at the bank. Only one boat does so at a time, and
  the others sail past and stop when they come by again. While the pharaoh looks elsewhere, a boat that passes the town has its new
  sail when it comes into view. Without the guild, the boats go back to patched sails at the same town. The rules don't wait for any
  of this: loads are faster from the season in which there's a guild. A boat whose load doesn't go past the town gets its new sail
  before her next voyage.
- **Every pole of a felucca stays up.** In the first clips the slanted yard came down with the sail, and it looked as if the mast
  did ("still looks like mast", 2026-12-31). Now only the cloth moves: it slides down the yard to the bow, and the new sail is hauled
  up the same way. The mast is thicker and darker too. Cedar boats still lower their level upper yard along the mast.
- **Smooth linen** (asked for the same day: the sails "sometimes look super blocky"): sails were made of a few large flat pieces,
  each with one shade. Now they bend smoothly, and the shader sews the lengths, edges and patches (`src/art/sail-cloth.js`). The
  yards have the same length for both sails, so an old sail looks small on them.
- **Faster boats:** the stone boats and feluccas do a quarter more in a season, loads arrive sooner, and the ship from Byblos is
  home in one season instead of two. New sails and mended feluccas take half the linen.
- **Scrolls** (`src/scribe/paper-looks.js`): patched, stained and frayed, or pale and clean with a painted border.
- **What it buys:** the scroll says "Your scribes need 100 a season", "Too rough to trade for cedar" or "Spare rolls buy 12 cedar
  beams", also while you hold a seal. The palace keeps 600 rolls more from a guild, enough for two loads of cedar.
- **The guild's yard** (`src/movement/papyrus-guild.js`): reeds are cut and packed on the bank nearest to the houses, carried to
  a yard with an awning by the city, and made up there. The empty baskets go back in the third month. Where there's no room, as
  at Elephantine, they work on the bank as others do.
- Claude's picks: every number, the colours and sizes, the border, the awning, and how the crew go about it.

`node tools/weavers-and-papyrus-over-time.mjs 150`, 24 seasons each, averages in the game's own units (1 stone is 100 blocks, 1
gold is 10 deben, 1 cedar is 5 beams):

| Guilds                    | Gold | Grain | Cedar for papyrus in a reign | Stone the boats can bring in a season | Seasons uncounted |
| ------------------------- | ---- | ----- | ---------------------------- | ------------------------------------- | ----------------- |
| Neither, nobody works     | 25.0 | 26.4  | 0                            | 1.83                                  | 0.39              |
| Practised crews, no guild | 22.2 | 22.1  | 0                            | 2.01                                  | 0                 |
| Weavers                   | 26.1 | 24.2  | 0                            | 2.63                                  | 0.32              |
| Papyrus makers            | 22.8 | 24.4  | 36                           | 2.00                                  | 0                 |
| Both                      | 24.3 | 21.6  | 45                           | 2.66                                  | 0                 |

So the weavers are felt in building and the papyrus makers in wood for boats. Both cost a little grain, because their people are
away from the fields. With weavers as well, the ship is home sooner, so there's a quarter more cedar.

## What takes generations

**Status:** decided, not built. It waits for what each guild's great thing is, which is still being talked through.

- Every guild should offer something that a player can feel. "More of the same" isn't enough.
- Some of what a guild gives comes only after it has been looked after for generations. No scribes are needed for that.
- If a guild dies, its secrets die with it. A good scribes' guild can later spend a year on the old masters' texts in place of
  research, choose one of the dead guilds, and maybe bring a secret back for a guild that there is now.

## Not built yet

- Royal children who grow more devout after visiting the city of the keepers of the dead.
- A clue in honey or wax during a plot.
- Your name kept alive at the weighing because the keepers looked after your tomb.

## Temples, pyramids and obelisks

**In the game.** Asked for: "I think artisans and builders together should make temples and
pyramids." Folding the canal men into the builders, and what happens with only one of the two guilds, were proposed and not
objected to. The numbers are Claude's. The code is `src/guilds/great-works.js`.

- Builders who are sent there raise it. Artisans carve it as it goes up, from home or on the site.
- Without builders it goes at 65% of the pace, besides being without their skill. With both guilds it goes a quarter faster.
- If the artisans kept up with less than half of it, the walls stay bare: no paint, no flags, no gold on the tips, no smooth
  sides on a pyramid. Nobody can take gold from bare walls either. A bare building pleases people half as much as an ordinary
  one did before, and one that's carved pleases them a quarter more.
- Artisans at home carve what was left bare, in about a year, once no new temple needs them. The next pharaoh can also pay for it.
- Forts and quays need no guild.
- Builders look after the canals, so a bad flood takes less of the harvest, but only while they're at home or at the canals.
  Building a temple in those years is the price.

Seasons that it takes with everything else in plenty (`node tools/great-works-over-time.mjs`), with one crew and with two:

| Building | Both guilds | Builders only, bare | Artisans only | Neither, bare |
| -------- | ----------- | ------------------- | ------------- | ------------- |
| Temple   | 5.0, 3.3    | 6.0, 4.2            | 10.0, 6.7     | 9.9, 6.4      |
| Pyramid  | 6.0, 4.3    | 7.0, 5.2            | 13.0, 8.2     | 12.9, 8.1     |
| Obelisks | 3.0, 2.2    | 3.0, 3.0            | 6.0, 3.8      | 6.0, 3.9      |

Woodcutters have a quarter of their own in Thebes too, with a yard of logs, and trees in the middle that nobody may cut.

## Work that a guild leads

**In the game.** Asked for: guild work "will only appear if the guild is active in your Egypt",
"you must put at least one specialized unit into those tasks, but you can add other nonspecialized units to help make the work
go faster", "as if they’re being directed by the experts". Which work it is, and the numbers, are Claude's. The code is
`src/guilds/guild-tasks.js`. Another guild task is one more line in `GUILD_TASKS`.

- Builders lead walls and ruined cities (`works`), and boatmen lead big boats (`shipyard`), unless carpenters build one alone. They're places in the
  season's orders, on the stones for Building and The land, and only while that guild is alive.
- A crew of the guild has to be there. It can lead two other crews, and each of those does half as much as the guild's own.
- When the last crew of the guild leaves, the helpers go home. When the work is done, everybody does.
- A full guild walls a city in three seasons, or two with help. A big boat takes two, or one with two crews helping.
- The guild's people go by themselves when the work is ordered, if they're at home. They're away from their fields while they
  do it, and they eat from the store, which wasn't so before.
- Research, raids and training soldiers are for the guild alone. Everything else is open to anybody, only less well done.
- In games of 60 seasons (`node tools/city-walls-over-time.mjs`), a player who walls and rebuilds loses 0.36 cities instead of
  0.62, and spends 0.9 city-seasons in ruins instead of 3.3. Those builders worked without any helpers.

## Everything is built, and nothing pops up

**In the game.** Asked for: "everything should be built, it should feel tactile", and "seeing people do
the labor justifies the expenditure on the guild". Buildings go up "layer by layer by workmen", a tree is chopped down, dragged
away and cut up, buns come out of the oven a few at a time, and earth doesn't appear from nowhere. The pace of each is Claude's.

- `src/art/being-built.js` draws any closed shape as far as it has been laid, a row at a time, and
  `src/movement/builders-at-work.js` has the people who lay it. Monuments (`src/art/monuments.js`), houses and walls all use it.
- `src/art/arrivals.js` says how each kind of thing on the land comes and goes: laid, spread from baskets, pitched, pulled
  upright, carried in, walked in or planted. A new kind without a line there is laid in rows.
- The high wall of a growing city (`src/art/great-wall.js`) follows its edge as it was when the work began, and leaves the river
  side and the roads open. It's built one length after the other.
- `src/movement/guild-stores.js` shows a guild's yearly supplies being carried up from the river and used up over the season. A
  guild that goes short has a shorter row.
- Not done: the painters' walls still change from one stage to the next at once.

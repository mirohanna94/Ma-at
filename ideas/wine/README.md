# Wine

![The vineyard in the first, third and fourth month of the flood, while the new wine is shut, written on and stored](flood-months.jpg)

## Asked for

- The other workshops, after papyrus, linen and acacia.

The game already had vineyards that a crew plants and picks, so this is about the jars and the cellar.

## What is built

- **Every harvest is its own jars.** They say which year of which pharaoh they're from and how good the wine is. How good it
  is depends on the crew, the flood and luck.
- **Wine ages.** Thin wine turns to vinegar after four years, good wine after fourteen, and very good wine never does. Older
  wine sells for more. What you don't drink is there for the pharaoh after you.
- **Who it's for.** The cellar, the temples, the people, or ships abroad. It's chosen under "What the trades are for", where
  the jars are listed too. The palace always keeps 150 jars.
- **What to write on the jars.** Once a reign the vintner asks. The label can tell the truth, boast, or name the people who
  trod the grapes. Ships pay by the label, but a boast can be found out.
- **A jar as old as your child,** which the child finds in the cellar.
- **Jars from the pharaoh before you,** kept by somebody who had the keys under them too.
- **Bad air in the vat room,** where two people died and nobody touched them.
- All of these can come back months later.
- **On the map** jars are shut with clay, written on and carried to the store in the flood, and the store gets fuller.

## The winemakers' guild

**Built, not in the live game yet.** What Yousef asked for (2026-12-30), and "Go ahead" (2026-12-31):

- Wine is another thing to trade with.
- Wine can be a bribe to somebody who you think likes it. It offends some, and others would rather have gold.
- Scribes can only find out a trade's secrets while its guild exists.
- The festival of drunkenness, announced by the master of the winemakers in Yousef's own words.
- One scribe is seen going down to the wine town when the jars are shut. Nobody needs to see every step.

How it works. The details and the numbers are Claude's, and nobody has reviewed them:

- **Trade.** Ships and caravans give half as much again for wine that a guild made, a quarter more if the scribes' guild labels
  the jars, and another quarter for shedeh. No label on the screen says so. The merchant's words and his offer change.
- **Secrets.** Resin and shedeh are only open while there is a whole guild of winemakers. A school isn't enough. What has been
  found out stays known. The same rule holds for the other trades' secrets.
- **Gifts.** Everybody at court and every city's leader likes wine, is offended by it, or would rather have gold. You find out
  by asking their cupbearer, by listening, or by getting it wrong. A jar costs 1 wine and the gold costs 2. The others hear
  about it, and mind a little. A second gift within three seasons counts half. Thin wine is an insult even to those who like
  wine. Somebody who likes it and has had three jars has begun to drink alone, and that comes back to you.
- **The festival** can be held in the flood, in one city (3 wine, 6 grain) or in all of Egypt (8 wine, 20 grain). You can go
  in a borrowed cloak, put Medjay on the bank, or stay at home. If you go, you sit down at two or three lamps, and people say
  what they think of you, who is plotting, or what your own child is up to. Have somebody seized for it, and people watch
  their tongues for three years. Somebody can drown. A widow, a midwife and others come months later.
- In a hungry year it does little, and people remember that you poured it.
- It doesn't depend on any high priest. Other parts of the game can listen for it: `onFestival` in `src/festival/held.js`.
- **On the map** the night and the morning take the screen, with nobody talking over them: lamps, drums, a dance, an old man
  who falls asleep and is covered up, a goose, and the goddess carried out at sunrise. Small cities hold it on the bank.
- **The scribe's boat** lies at the scribes' own city, takes him down to the vineyard in the first month of the flood, and
  brings him home in the last. Without a scribes' guild nobody comes to write on the jars.

`node tools/festival-over-time.mjs 300 40` plays the same 300 reigns in each way, with a player who answers at random:

| Bubastis                         | Gold in store | Wine in store | How content people are | Angry cities |
| -------------------------------- | ------------- | ------------- | ---------------------- | ------------ |
| No vineyard                      | 25.4          | 6.3           | 64                     | 0.1          |
| A vineyard, wine for ships       | 25.7          | 5.1           | 52                     | 1.4          |
| A guild, wine for ships          | 26.3          | 4.1           | 54                     | 1.1          |
| The same, a festival in one city | 26.2          | 3.6           | 55                     | 1.0          |
| A guild, wine kept in the cellar | 21.8          | 7.7           | 54                     | 1.1          |
| The same, a festival everywhere  | 22.0          | 6.5           | 55                     | 1.0          |

- A festival does a lot for one city and little for Egypt as a whole. In a city that has turned on you (32 out of 100) people
  are at 55 that night, and five seasons later still 17 points above the same city without one.
- One in every four or five years is about what a vineyard with one crew can pay for. Everywhere at once needs wine that was
  kept in the cellar for some years, because ships leave only 150 jars behind. That is a choice between gold and a great night.
- The guild alone earns little more gold for a player who answers at random. Most of what it gives has to be used: gifts to
  the right person, caravans paid in wine, and the festival when a city is turning.
- The game used to stop if the guild was lost between asking for the festival and being heard. The test games found it, and
  it's mended.

## Numbers (Claude's choice, not reviewed)

- One amount of wine is 50 jars, and one amount goes out each season.
- 50 jars of thin young wine sell for 5 deben of gold, good for 10 and very good for 15. After ten years it's double.

## What the test games showed

`node tools/wine-over-time.mjs 150` plays the same 150 reigns in each way, with Bubastis in the vineyard whenever it can be.
Feelings are out of 100.

| Who the wine is for | Gold in store | Jars in store | How people feel | How the priests feel |
| ------------------- | ------------- | ------------- | --------------- | -------------------- |
| No vineyard         | 269 deben     | 296           | 52              | 41                   |
| The cellar          | 241           | 673           | 42              | 38                   |
| The temples         | 254           | 413           | 44              | 46                   |
| The people          | 245           | 396           | 46              | 40                   |
| Ships abroad        | 289           | 401           | 42              | 38                   |

- Each choice is best at one thing, so none of them is simply right.
- People are about 10 points unhappier with a vineyard than without one. It isn't the wine: the same crew building all year
  gives the same result. A crew that isn't farming brings in no grain, short years come more often, and the test player
  answers at random, so it often cuts the villages' bread. Somebody who keeps an eye on the grain would lose less.
- About 7 in 10 lots of jars are good or better.

## Real, and made up

In the Sebayt, on the pages about wine, shedeh and the festival of drunkenness, with sources. The festival is real, and we
found nothing that ties it to the years around 1070 BC.

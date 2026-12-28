# Towns that learn

**Status:** being discussed. Crews from the cities, and Memphis's children, are in a private test copy and are not approved for the game.
Two parts are already liked: skilled people, and a town shaping what its next workers become.

## The problem

Sending workers around doesn't feel satisfying. We played 200 games for each row, up to 24 seasons, where only the placing of
workers differed (`node tools/does-placing-matter.mjs`). Scenes were answered at random.

| Who decides where people go                 | Grain at the end | Gold | Buildings | Opinion | Hundreds moved, compared with a year ago |
| ------------------------------------------- | ---------------- | ---- | --------- | ------- | ---------------------------------------- |
| Always the vizier                           | 99               | 27   | 1.8       | 53      | 0.9                                      |
| Always the governor                         | 97               | 20   | 1.1       | 54      | 0.8                                      |
| Always the priest                           | 45               | 20   | 3.2       | 48      | 1.5                                      |
| Always the general                          | 12               | 14   | 0.5       | 25      | 0.1                                      |
| Vizier, but the best fields for each flood  | 100              | 27   | 1.9       | 54      | 1.0                                      |
| Vizier, but the worst fields for each flood | 96               | 27   | 1.8       | 53      | 1.0                                      |

- **Choosing a farming area barely matters.** The worst choice every year costs 4 grain in about five years. The three areas
  together hold 1,400 people, and that is how many you start with, so at planting they all fill up.
- **The answer is nearly the same every year.** Following one adviser, only about 100 of 1,400 people go somewhere else than
  they did a year before.
- **What does matter is what kind of country you run,** such as listening to the general or to the priest. That is one big
  choice, spread over many small buttons.

So making people take time to travel would add waiting to a choice that doesn't matter. It isn't recommended.

## How other games handle it

- **Old World.** Its designer wrote that in Civilization it is "usually obvious" which land to work, and that moving citizens
  takes the most time for the least benefit. In his game you train a citizen into a specialist once, for good.
  ([Designer notes 6](https://www.designer-notes.com/old-world-designer-notes-6-citizens-and-specialists/))
- **Six Ages.** You never place farmers. They are always busy. You start one big venture a year and choose who leads it.
  ([Manual](https://sixages.com/manual/desktop/Manual-StormAge.html))
- **Against the Storm.** Different peoples are better at different work, so who you have changes your plan.
  ([Wiki](https://wiki.hoodedhorse.com/Against_the_Storm/Specialization))
- **Frostpunk 2.** You no longer place one building at a time. What you keep choosing makes a group of people stronger.
  ([Interview](https://store.epicgames.com/news/frostpunk-2-exclusive-interview-leave-your-fingerprint-on-a-frozen-world))
- **The makers of Egypt: Old Kingdom** built their games on placing workers. For their next one they plan named people
  instead of "abstract workers".
  ([Their blog](https://clarusvictoria.com/en-US/blog/almost-ten-years-of-search))

They have one thing in common: ordinary work runs by itself, and the player makes fewer choices that last longer.

## Three directions

1. **Towns become something (recommended).** Work runs by itself. Once a year you choose what one town's children learn. They
   grow up, and the town is known for it.
2. **Crews with a leader.** A few crews with a named foreman. You give each one a job, and they stay on it until it's done.
3. **One great work a year.** The advisers each argue for one, such as a canal, a temple or a war. You pick, and everyone else farms.

They fit together later: the foreman in 2 can come from the town in 1.

## Direction 1, played through

1. **Flood, year 2.** The boats are up and the fields are under water. The vizier says that Memphis has sixty children old
   enough to learn. You choose stone, boats or fields. You choose stone.
2. **The price.** Memphis sends less grain for two years, because the older people are teaching. You can shorten that by
   sending a master from Elephantine, and then Elephantine's own work is worse for a year.
3. **Seasons go by.** You don't place anyone. On the map, a mason's yard appears at Memphis, with small figures at the blocks.
4. **Flood, year 4.** They come of age. Memphis now has masons, your temple rises half as fast again, and the farms around
   Memphis have fewer people, for good.
5. **Year 6.** The commander wants men for Kush, and Memphis is the nearest town. If you send the masons, you are stronger now.
   If they die, there is nobody left to teach the next children.
6. **Your heir** inherits a country of masons, sailors or farmers, because of what you chose.

What goes away is the list of plus and minus buttons every season. An "all hands" order stays for a crisis: summoning the
masses, or sending people to the gold mine.

To decide: do you choose what a town teaches, or does it grow out of the work you give it? The suggestion is both. It grows
out of the work by itself, and once a year you can turn one town in a new direction.

Good to know: reigns in the test games lasted about five years, so children have to grow up in about two years for a
pharaoh to see it. Today it is four.

### What you do every season

Placing people goes away completely. Instead you give the country one big order each season, and the towns carry it out. A town that is good at the work does it faster.

You never wait years for something to happen, for three reasons:

- **Towns start out good at something.** On the first day Memphis already has masons, Elephantine has quarrymen and Sais has good farmers.
- **An order pays off the same season.** You see the stone, the grain or the wall right away.
- **A different town's children grow up each year.** They need about two years, and the towns take turns.

The first two years could go like this:

| Season           | Your order                | What happens                                                                                                            |
| ---------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Year 1, flood    | Bring stone for a temple  | Elephantine is good at this, so the boats come back full. Sais's children are old enough to learn, and you choose boats |
| Year 1, planting | Plant as much as you can  | A bigger harvest is coming, but the temple waits                                                                        |
| Year 1, harvest  | Build                     | Memphis raises the walls, and some grain is left in the fields                                                          |
| Year 2, flood    | Mend the canals           | Children who started before your reign come of age at Memphis. You choose for the next town                             |
| Year 2, planting | Send men to the gold mine | Gold comes in, some men die, and their town remembers                                                                   |
| Year 2, harvest  | Bring in every last sack  | The store is full, and at the next flood Sais has its first boat crew                                                   |

You influence a town in three ways: what you choose for its children, which orders you keep giving it, and how you treat it. A town that keeps doing a job gets better at it. One that goes hungry or loses people in a war gets worse.

This answers a worry that the first years would be empty and then move in long cycles. It is not approved yet.

**Changed since:** one order a season felt like an odd limit for a pharaoh. The version leaned toward now is below.

### As many crews as you can feed

The towns eat first. What is left over feeds crews, and a crew stays at its work until you send it home. A building takes
several years. You are never told how many, but the overseer will guess, and a second crew makes it quicker.

**Harder work costs more grain.** A crew is 200 people. The top corner counts grain in coils, and one coil 𓍢 is a hundred sacks.
The costs come from the harvests at the start of a game, in a year when nothing else happens
(`node tools/crews-and-grain.mjs`):

| Work            | A crew eats, each season | Why                                                        |
| --------------- | ------------------------ | ---------------------------------------------------------- |
| Mend the canals | 8 𓍢                      | Digging close to home                                      |
| Train soldiers  | 12 𓍢                     | They only drill                                            |
| Bring stone     | 16 𓍢                     | Heavy work, far away                                       |
| Build           | 20 𓍢                     | Skilled people, who expect to be paid for it               |
| Dig for gold    | 24 𓍢 for the first crew  | Food and water are carried out. The second crew costs 36 𓍢 |

| Flood         | Left over each season once the towns have eaten | What that feeds                      |
| ------------- | ----------------------------------------------- | ------------------------------------ |
| Weak          | Nothing, and 9 𓍢 short                          | No crews, unless you use the stores  |
| Normal        | 35 𓍢                                            | A building and one smaller job       |
| Great         | 60 𓍢                                            | Building, stone, soldiers and canals |
| Much too high | Nothing, and 4 𓍢 short                          | No crews, unless you use the stores  |

**Now and then a crew runs out.** Each crew has a 5% chance each season of finishing its food early. Its foreman comes to court,
and you can ask what happened to it. You can send half as much again, make them manage, which means a quarter less work that
season, or send them home. This came up about once a reign in test games (`src/rules/hungry-crews.js`).

In 200 whole games for each adviser, the advisers kept grain back, and events used some of it up. After a normal flood they fed
0.7 to 1.6 crews in the harvest season, and after a great one 1.5 to 2.7. The priest finished 1.4 buildings in about 14
seasons, and the vizier 0.8. A player who takes more risk can feed more. The scenes in these games were answered at random.

The costs, and what happens to a hungry crew, are our own numbers. Only the 5% was asked for.

In the test copy: crews for building, stone, canals, soldiers and gold; Memphis's children learning to be masons, boatmen or
farmers; a yard, boats or grain bins at Memphis; and real units.
A crew can also tend the vineyards, for 8 coils, in the planting and harvest seasons, and take stone from the old temple, for 12,
until it's gone. Hired soldiers who march to Kush leave the farms at full strength, and are soldiers again when they come home.
The crews are on the carved workers' menu from [Menus in stone](../menus-in-stone/), so the two go into the game together.
The childhood lesson about workers explains that the towns eat first and the crews get what's left.

### Crews that come from a city

Agreed in conversation, and built for the test copy. It waits for a yes before it goes into the game.

What was asked for:

- A crew belongs to a city and is good at what the city is good at. It has its own foreman and its own opinion of the pharaoh,
  and its deaths are felt at home.
- Each crew has a banner with its city's sign, so the player learns to recognise it.
- The menu is one stone wall. You move the banners, not the men, into a pocket for each job. Any number can go to one job, even
  people who are no good at it. "So be it" engraves them, and then you see the men walk to work on the map.
- The banners that aren't sent stand in a bottom row carved like a field, because those people stay at home and farm.
- Two crews from cities whose priests dislike each other fight. The first warning costs some of their work, and if nobody
  separates them somebody dies. You can go there and find out what it's really about. Moving a crew because of it doesn't
  look indecisive.
- People left at home are worth something, because there's never enough food to send everybody. They bring in a little, always
  less than on an order, and what it is depends on what the city is good at. A city with a lot of farmland sends grain even
  out of season, and some find a bit of land to mine nearby.
- What they send is explained as tax, or as a tribute when it's a city that really loves the pharaoh. Nothing should arrive
  without saying why.
- The places for the jobs are plain wall, not hollows. The first version had hollows, and they looked like empty bubbles.
- A bigger city has more crews, and a starving one loses a crew. Extra grain never makes a city grow faster.

What we chose ourselves, and nobody has ruled on:

- One crew for each city and two for Thebes at the start, a second at 24 houses and a third at 36.
- The signs are the real signs of the old districts, and the cloth has the colour of the city's god.
- Where a banner has left the field, the grain stands uncut.
- Best at the work is 1.35 times an ordinary crew, close to it is 1.1, and everybody else is 0.85. Their opinion of the
  pharaoh, their dead, hunger and a quarrel change that too.
- Each crew away from home costs 2% of the harvest at planting and 2% at harvest. Nobody is missed during the flood. At 4%,
  five crews made the harvest a fifth smaller, on top of what they ate, so nobody would have sent them.
- At home, each season: Herakleopolis 4 𓍢 of grain, Hermopolis 3, Abydos 2, the archers 1. The tomb painters 3 deben of
  gold, Memphis and Edfu 2, Sais 1 and its linen after the harvest. Bubastis 25 jars of wine, Elephantine 50 blocks. A crew
  at the mine digs 20 deben, so the ten together at home bring in less gold than one crew sent for it.
- A city counts as loving the pharaoh from a bond of 75, and then it sends half as much again.
- Each crew at home has a 4% chance each season of finding something of its own, such as a small vein of gold, and at most one
  does. In 60 games for each adviser, a reign of about 14 seasons ended with 7 to 11 more gold than before this.
- Sitting at both fires costs a month at court. Whoever you send away thinks that you took the other side.

| City          | Best at           | City         | Best at                  |
| ------------- | ----------------- | ------------ | ------------------------ |
| Bubastis      | Vineyards         | Sais         | Weaving, and light work  |
| Memphis       | Building          | Abydos       | Carving stone            |
| Herakleopolis | Canals            | Edfu         | Copper weapons, soldiers |
| Hermopolis    | Counting supplies | Elephantine  | Granite                  |
| Thebes        | Painted tombs     | Thebes again | Archers                  |

**How often they fight.** In 60 whole games for each adviser with scenes answered at random (`node tools/crew-quarrels.mjs 60`),
a reign that follows the general has 1.9 complaints, 0.7 torn banners and 0.4 deaths. Following the priest it's 0.35
complaints, and following the vizier almost none, because he seldom sends two crews to the same place. So a quarrel is the
price of putting everybody on one job. When two crews do dislike each other, a foreman nearly always comes within two months.

**Not in it yet:** a festival that brings more children, guilds with leaders, foremen who bargain, and scouts.

### Two more examples

Liked, together with Memphis. None of the three is approved for building yet.

- **Sais** is left to farm and becomes the best farm town in Egypt. Then two high floods come in a row, the town goes hungry
  and fewer children are born. The harvest is thin years later, when the heir is pharaoh.
- **Thebes** has soldiers in it, and its children play at war. It gives you the finest archers in the country, who may be more
  loyal to their commander than to your heir.

### Being discussed

- Do you decide something in every city, or for one town a year? The suggestion is one town a year.
- Cities: when Egypt thrives, only one or two more that can be visited, because each needs its own stories. Other settlements
  appear on the map with names and grow, but can't be visited. Cities can also be lost.

## Real units

Approved, and in the game. See [Real units](../real-units/).

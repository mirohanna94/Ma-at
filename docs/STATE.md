# The saved game

`src/rules/state.js` holds the state of the game. Everything in it is saved, so its names can't change without losing
people's games. Many are short. This is what they mean.

## The land

| Name                              | Meaning                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `towns`                           | `towns.memphis`: `craft` its people are known for, `level` 0 to 2, `learning` (`craft`, seasons `left`). Missing in older saves                                                                                                                                                                                                            |
| `cityCrews`, `crewIds`            | Each crew: `id`, `city`, `nth` of that city, `place` (none at home, "march" with the army), `men` 0 to 200, `love` 0 to 100, `out` seasons away, `foreman` (`n`, `look`, `tr`), `hungry`. `crewIds` counts the ids given out. Missing in older saves                                                                                       |
| `fromHome`                        | Parts of a grain, gold, stone or wine that crews at home have made, kept until they make a whole one. Missing in older saves                                                                                                                                                                                                               |
| `quarrel`, `peace`, `newForemen`  | `quarrel`: ids of `one` and `other`, `place`, `step` 1 to 3, the month of the `next` step. `peace`: until which turn a pair of cities stays calm. `newForemen`: crews who get a new foreman next month. Missing in older saves                                                                                                             |
| `reign`, `year`, `season`, `turn` | Which king, the year of the house, 0 flood / 1 planting / 2 harvest, and seasons played                                                                                                                                                                                                                                                    |
| `grain`, `stone`, `gold`, `wine`  | What is in store                                                                                                                                                                                                                                                                                                                           |
| `people`, `guests`, `host`        | Hands, in hundreds; harvest workers from the coast; how welcoming Egypt has been to them                                                                                                                                                                                                                                                   |
| `at`                              | How many hands are at each workplace                                                                                                                                                                                                                                                                                                       |
| `last`                            | Where everyone worked in the last flood, planting and harvest                                                                                                                                                                                                                                                                              |
| `planted`                         | Hands that worked each field at planting                                                                                                                                                                                                                                                                                                   |
| `put`, `advice`, `plan0`, `heed`  | The turn the workers were last placed, whose plan was followed, what it was, and how it went                                                                                                                                                                                                                                               |
| `orders`                          | `doubt` how indecisive people think the pharaoh is, 0 to 4, `changed` the turn the orders were last changed, `site` what was being built when they were given, `before` the old orders while they are being changed, `news` whether something has happened that excuses one change (`src/rules/changed-orders.js`). Missing in older saves |
| `flood`, `next`                   | This year's flood and the next one: `low`, `fair`, `good`, `over`                                                                                                                                                                                                                                                                          |
| `dyke`, `training`                | State of the canals and of the army, 0 to 1                                                                                                                                                                                                                                                                                                |
| `old`                             | Stone left in the old king's temple                                                                                                                                                                                                                                                                                                        |
| `built`, `site`                   | Finished buildings, and the one being built (`type`, `at`, `p` done of `c`)                                                                                                                                                                                                                                                                |
| `site.masons`                     | 1 if Memphis lent its masons. `forced`: they may not leave. `refused`: the turn it said no                                                                                                                                                                                                                                                 |
| `built[].grudge`                  | 1 if masons kept by force carved a message on it                                                                                                                                                                                                                                                                                           |
| `river`                           | The city whose water is failing, if any                                                                                                                                                                                                                                                                                                    |
| `sick`, `know`, `study`           | The plague, what the scholars have found, and what they are working on                                                                                                                                                                                                                                                                     |
| `land`                            | What the land remembers, see below. Missing in older saves                                                                                                                                                                                                                                                                                 |
| `caravan`                         | The caravan that is out                                                                                                                                                                                                                                                                                                                    |
| `short`                           | How many people the short-handed hundred has lost, 0 to 99. Missing in older saves                                                                                                                                                                                                                                                         |
| `dust`                            | Part of a gold from the mine, kept until it makes a whole one. Missing in older saves                                                                                                                                                                                                                                                      |
| `shortAt`, `diedAt`               | Where the short-handed hundred worked, and the last turn anybody died. Missing in older saves                                                                                                                                                                                                                                              |
| `crews`                           | For `quarry` and `site`: `practice` (seasons), `hands` (hundreds) and `turn` (last worked). Missing in older saves                                                                                                                                                                                                                         |
| `levy`                            | The crew the commander is taking to war, while you plan it. In `away.levy` once they march                                                                                                                                                                                                                                                 |
| `souls`, `hungryYear`             | Everyone in the Two Lands, in thousands, and whether the store ran out this year. Missing in older saves                                                                                                                                                                                                                                   |
| `called`, `calledBefore`          | Townspeople called up this season, in hundreds, and how many seasons the towns stay angrier about it. Missing in older saves                                                                                                                                                                                                               |
| `cities[].young`                  | One number for each year of children growing up in a city: how well they are doing. Missing in older saves                                                                                                                                                                                                                                 |

A building in `built` has `type`, `at`, `king` and `r` (whose name is on it, and the reign it was built in). These may be
missing: `cut` if the name on it replaced another, `over` if a later king carved a scene over the first, `restored` if
its paintings were, and `hacked` if the faces and gold were hacked off. The last three hold `k` which king and `r` in
which reign. A reign in `ends` also keeps `priests`, their loyalty when it ended, and `king.toldOff` is set once people
have spoken up about an earlier king's building.

`land` only decides what the map shows (`src/rules/land.js`). `farms` holds `age`, the seasons each farm was worked, and
`idle`, the seasons since, in the order of `src/map/land-spots.js`, so that order can't change either. `ditches` and `wet`
are how many ditches were dug and still carry water. `crafts` and `towns` hold `work` done and seasons `idle` for each
workplace and building site. `cities` holds how many houses stand outside the walls (`size`), the `most` there ever were,
and the site the city had moved to (`at`). `news` is what changed last season.

`land.desert` is how far the desert has come to life (`src/rules/desert.js`): `alive` now and `most` ever, from 0 to 30,
shared out over the places in `src/map/desert-spots.js` in that order. Older games get one from how Egypt is doing.

`land.settlements` holds the towns that come up by themselves (`src/rules/settlements.js`), by name. `size` is how many houses
are lived in, `most` the most there ever were, `idle` the seasons since the last family left, and `landmark` is 1 once the
thing it is known for is finished. These may be missing: `built`, what the pharaoh told them to build, `cheer`, the turn
they last got something from the pharaoh, and `heard`, the visits already made. `sinceSettled` counts the seasons since a new
town appeared, and `visited` is the turn somebody last came to court. All of it is missing in older saves.

## Growing up

`childhood` is there only while the player is still the pharaoh's son (`src/rules/childhood.js`). It is never saved, and the
whole state is replaced when the reign begins. `king` is his father meanwhile. It holds `n` his name, `age`, `lean` how his
answers pull on each of the five traits, `knows` as for a child, `shown` which parts of the screen he has learned about, and the
`hint` and `next` button of the lesson that is waiting.

## The court

| Name                               | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `king`                             | The king (see people below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `fac`                              | The factions: `priests`, `army`, `gov`, `family`. `L` loyalty 0 to 100, `plot` how far a plot has come (100 is an attack), `amb` ambition, `clue` clues given, `seen` seasons since you saw them. While a plot is under way (`src/rules/plotters.js`): `leader` who leads it, `friends` the faction that joined, `door` 1 if the guard was bought, `tried` 1 after an early try. `king.medjayUntil` is the turn the Medjay leave the door                                                          |
| `pers`                             | What each official is like: `tr` the five sliders (see people below, and `src/rules/sliders.js`), `honest` and `greed`, 0 to 1, `kind` the nickname that fits them best (see `src/text/characters.js`) and `age`. `tr`, `kind` and `age` are missing in older saves. A high priest who steals also has `taken` (gold), `caught`, and `liesLow` (the turn until which he behaves), one who preaches has `sermons` (how many), and one who wants to leave has `askAgain` (the turn he may ask again) |
| `court`                            | Officials who replaced the first ones                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `taster`, `tasterOffered`          | Who eats the king's food first (`n` name), if anyone, and whether the spy has suggested it this reign                                                                                                                                                                                                                                                                                                                                                                                              |
| `doc`, `scribe`, `consort`, `wife` | The doctor, the scribe, the queen or husband                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `kids`, `heir`, `kin`              | The children, which child is the heir, and other relatives                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `aud`, `audM`, `seen`              | Months left this season, how many there were, and who has been seen                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `barge`                            | 1 unless the pharaoh has to stay home and rest this season (`src/rules/time.js`)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `aboard`                           | The id of the child who came along on the last visit to a city, if any (`src/events/city-stay.js`)                                                                                                                                                                                                                                                                                                                                                                                                 |
| `staff`                            | The palace `cook`, `barber` and `door`keeper: `n` name, `home` the city their family lives in, `L` how they feel about the king, `asked` the turn they last spoke of home. Missing in older saves                                                                                                                                                                                                                                                                                                  |
| `medjay`                           | The chief of the Medjay: `n` name, `look`, `L` how he feels about you, `met`, `here` the turn he last came, `last` what about                                                                                                                                                                                                                                                                                                                                                                      |
| `heardAnywhere`                    | The problems that could come up in any city, and the reign each was last heard in (`src/events/city-visits.js`)                                                                                                                                                                                                                                                                                                                                                                                    |
| `grown`, `grownId`, `grownTurn`    | Children you shared bread with: `city`, `by` and `byF` the pharaoh then, `due` the year they may come back, `dream`, `back`; the last id, and the turn one last came                                                                                                                                                                                                                                                                                                                               |
| `cat`, `cats`, `catAsked`          | The palace cat, if there is one: `n` name, `kid` the id of the child who found it, `age` and `last` the age it lives to, `loves` and `hates` a dish. `catAsked` is whether a child has asked this reign. `cats` holds the names of the last three that died                                                                                                                                                                                                                                        |
| `candor`                           | How safe people feel telling the king the truth                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `nights`, `out`                    | How often the king has been slipping out, and whether they did this season                                                                                                                                                                                                                                                                                                                                                                                                                         |

## Matters

`matters` holds what people bring to the pharaoh, and is missing in older saves. The rules are in `src/matters/`.

`later` holds who comes back months after a decision, and is missing in older saves: `due` lists the `name` of each scene, the
month it comes `at`, the `reign` and the `facts` it needs, and `guests` holds people who aren't at court. The rules are in
`src/rules/later.js`. A name that scenes are waiting under can't change.

| Name     | Meaning                                                                                                                                                                                                                                                                                        |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `month`  | Months counted so far, and `id`, the number of the last matter                                                                                                                                                                                                                                 |
| `known`  | Matters whose people are remembered: `kind`, `place`, `people`, `parts`, the secret `truth`, `settled`, and what was `learned` (`oaths` says who has `sworn`, `looked` and `faced` what was seen and who was told, `ending` how a word alone ended). Most people have the five sliders in `tr` |
| `past`   | The last few hearings that the pharaoh settled, for people who come back: who they were, the `way`, the `truth`, and `back` once somebody has                                                                                                                                                  |
| `due`    | Decisions that will come back: `id` of the matter, the `way` it was settled, the `path` in `afterwards.js` once it has come back before, `at` which month, `reign`                                                                                                                             |
| `bags`   | Which lines have been used, so that none repeats too soon                                                                                                                                                                                                                                      |
| `recent` | The last two kinds that came up                                                                                                                                                                                                                                                                |
| `plots`  | Plots in the cities: `place` which city, `scheme`, `culprit`, `suspects`, `looks` what can be noticed, `saw` and `liar` for the witnesses, `visits`, `left` months before it goes off, `over` how it ended                                                                                     |

## Gods

`faith` is missing in older saves, and is made when it's first needed. The rules are in `src/gods/faith.js`.

| Name            | Meaning                                                                                                                                                                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cities[]`      | One for each city: `god` the number of the city its god comes from, `tr` its priest's sliders, `follow` how many hold to the god (0 to 100), `n` and `hat` a priest who replaced the first, `turned` the turn it last changed its god, `shares` a god who shares the temple |
| `cities[].came` | People from another temple, if there are any: `from` which city, `share` how many they've won over, `told` how many signs the log has given                                                                                                                                 |
| `statue`        | The broken statue: `way` it was settled, `king` and `reign` whose name was put on it, and the facts of that scene                                                                                                                                                           |
| `quiet`         | The turn before which no other scene about a god comes up. `asked` and `accused` are the turns of the last two kinds                                                                                                                                                        |

A story waiting in `later` can hold a second person in `facts.otherGuest`.

## Feelings

`feel` is missing in saves made before it existed, and is emptied when a new reign begins. Loyalty itself is still in
`fac[..].L`, `cities[i].bond`, `folk` and `you`, and a child's `love`. The rules are in `src/rules/feelings.js`.

| Name    | Meaning                                                                                                                                                                          |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mem`   | What each person remembers: `t` turn, `text` what the king did, `v` how much it still counts, `first` how much it did at first, `why` the thing they cared about, `told`         |
| `lies`  | The king's lies: `knows` who knows the truth, `tags` how they take it, `found` how it is remembered once it is out, `gained` the loyalty it won from each person who believed it |
| `spied` | Who the spy has followed: `t` when, `at` roughly how loyal, 0 to 100                                                                                                             |

People are named by faction (`priests`), `folk`, `city3` (its leader) or `kid12` (the child's `id`, not its place in
the list).

`king.edfu` is the night the pharaoh and the great wife asked Hathor for a child (`src/events/hathor.js`), once a reign: `lost` the
id of the child who had died, `heart` how things stood between them (`loves`, `apart`, `turned`, `plotting`, `enough`), `boat`,
`crown` and `gift` what the pharaoh did, `heard` what he did about the prayer he overheard, `secret` which one it was, `child` 1 if
there will be one, `born` its id, `sent` 1 once a promised statue has gone, and `guest` the priestess. `king.edfuAsked` is the turn
she last asked to go, and `king.edfuCold` is 1 if she won't. `kids[].diedTurn` is the turn a child died. All may be missing.

## War

| Name                                        | Meaning                                                                                                                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `foe`, `foeAt`, `foeSeen`                   | How strong the enemy is, the turn it was decided, and whether you have a true report                                                                                                |
| `away`                                      | The army on the march: `n` hands, `t` seasons left, `king` if the king leads                                                                                                        |
| `invasion`                                  | The last enemy who marched, see below. Missing in older saves                                                                                                                       |
| `lastMarch`, `grudge`, `easyMark`, `towers` | The turn the last one ended. Who has something to pay you back for (`foe`, `turn`, `killed`, `led`). The turn you last paid somebody to go away. 1 if the watchtowers were built up |
| `tactic`                                    | Whether the army has a plan for the next battle                                                                                                                                     |

`invasion` has `foe` (`libya`, `kush` or `coast`), the `city` they want, `why` they really came (`hunger`, `gold` or
`grudge`), `n` how strong they are, `chief`, `began` and `at` the turns they were seen and will arrive, `seenBy`, and once it
has ended `over`: `won`, `gone`, `settled` or `held`. While they are on the way: `plan` (`open`, `walls`, `shelter`), `envoy` 1
when sent and 2 once the chief has come, `counted` if their strength is known, `hidden` if the city hasn't been told, `quiet` if
they took something and only pretended to leave (`returned`, `within`), `paid` what they took, and `warnedAgain`. At the gate:
`inside` 1 if the leader of the city has agreed to open it, `secured` if that was stopped, `brave` if the leader was trusted
rightly, `rumour` and `child` for scenes still to come, `look` if the spy is looking into it, and `baker` who saw it. `opened` if
the gate was opened, `traitor` if the city fell that way, `tried` the last turn you tried to take it back.

## The record

| Name                | Meaning                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| `q`                 | Scenes waiting to be shown. The game is only saved when this is empty              |
| `log`               | Everything written down: `t` text, `k` kind, `r` reign, `y` year, `s` season       |
| `deeds`             | What will be weighed against the king's heart: `k` which confession, `good` or not |
| `ends`, `gone`      | How each reign ended, and people who have died                                     |
| `evN`, `TK`, `said` | Which events, talks and lines have already been used                               |
| `used`              | Names already taken                                                                |
| `blessed`, `shadow` | Whether the last king passed the scales                                            |

## People

`king`, each of `kids` and each of `kin` share these.

| Name                             | Meaning                                                                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `n`, `f`, `age`                  | Name, 1 if female, age                                                                                                                        |
| `tr`                             | Five traits, 0 to 3. **0** brave to timid, **1** gentle to harsh, **2** devout to doubting, **3** generous to grasping, **4** open to guarded |
| `love`, `fav`                    | A child's love for the king, and their standing at court, 0 to 100                                                                            |
| `at`                             | A child: `home`, `journey`, `fields`, `dead` and so on                                                                                        |
| `book`                           | What the scribe has written about them                                                                                                        |
| `nick`                           | Nickname                                                                                                                                      |
| `wine`                           | How they are with wine: `drink`, `hate` or nothing                                                                                            |
| `teeth`, `scar`, `likes`, `duty` | Things that marked them, and that come back later                                                                                             |
| `left`, `ill`, `oath`, `met`     | King only: seasons to live, illness, the oath, and whether it was kept                                                                        |
| `knows`                          | Cities they went to as a child: 1 if they loved it, -1 if they hated it (`src/events/city-stay.js`)                                           |
| `lean`                           | King only: how far what he has done pulls each of his five traits. At 2 the trait moves a step (`src/rules/nature.js`)                        |

## Cities

`cities[i]` goes with `CITIES[i]` in `src/text/cities.js`.

| Name                                  | Meaning                                                                                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `noble`                               | The leader: `n` name, and `tr`, `honest`, `greed`, `kind` and `age` as in `pers`                                                             |
| `bond`                                | The noble's bond with the king, 0 to 100                                                                                                     |
| `folk`                                | How content the people are                                                                                                                   |
| `you`                                 | What the people think of the king                                                                                                            |
| `god`                                 | How pleased the city's god is                                                                                                                |
| `stage`, `hot`, `calm`                | Unrest: 0 quiet, 1 restless, 2 riot. `calm` is seasons of quiet left                                                                         |
| `spoil`                               | How far the noble has got used to gifts                                                                                                      |
| `taught`                              | Weeks spent with its children: `trade`, `scribes`                                                                                            |
| `solved`, `solvedYear`, `solvedReign` | Which of its problems you have heard, the year of the last one, and the reign of the last of its own                                         |
| `hold`, `feasts`, `statue`            | Whether the noble is keeping back tax, feasts given, and a statue of the king                                                                |
| `statue.cut`, `statue.crowd`          | The head is off, and it was a crowd that took it. `enemy` instead of `crowd` if invaders took it. Neither is there when an heir's men did it |
| `water`, `dry`, `dead`, `moved`       | A city whose river is leaving                                                                                                                |
| `held`                                | The enemy has the city: `turn` when it fell                                                                                                  |
| `settlers`                            | 1 if people from beyond the border were given land there                                                                                     |
| `empty`                               | An empty city whose last person came to live at the palace                                                                                   |

## Words used in scenes

An event or scene has `id`, `w` (how likely), `max` (how often per reign), `ok` (whether it can happen now) and `run`.
Use `doDeed` from `src/rules/feelings.js` in `f` to have everyone react to a choice and remember it. What it gives back
has `who`, `mood`, `text` and `opts`. Each option has `t` (what the player reads), `sub` (the small
print), `ok` and `f` (what happens, which gives back the answer).

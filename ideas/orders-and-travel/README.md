# Orders and travel

**Status:** orders to groups are approved. The rest is proposed. Open `map.html` to try it.

## Approved

- You play only as the pharaoh and give orders to groups.
- Workers go through advisers' plans, never by dragging.
- Armies move between areas and have a rating. You know your own, and spies tell you the enemy's.

- There is no fixed limit on gold miners. The desert is the limit, and people at home hear when somebody dies there.

## Built: the gold mine

Being tried out, not in the published game yet. The rules are in `src/rules/mine.js`. The numbers are proposed:

| People at the mine | Gold a season | Extra grain a season | Deaths a season |
| ------------------ | ------------- | -------------------- | --------------- |
| 200                | 2             | 2                    | none            |
| 300                | 4             | 4                    | 10              |
| 400                | 6             | 7                    | 30              |
| 500                | 8             | 11                   | 60              |
| 600                | 10            | 16                   | 100             |

- Advisers never suggest more than 200. Going past that is always your own choice.

Decided: a gold rush pays. Going for broke should leave you with more gold even after buying food. The price is the dead
and a country that hates you, not an empty treasury. So each hundred past the first two brings 2 gold, not 1.

Decided: every death counts at once, in proportion. If 10 people of a hundred die, that hundred does 10% less work. At 100
dead it is gone. This doesn't make the mine any deadlier. The dead all come out of the same hundred, which goes back to the
mine if anybody is there, and otherwise joins the busiest place. The Workers sheet says so in red.

Decided: grain ships cost more the more food is missing. Up to 12 grain costs 4 gold, then 1 more gold for every 3 grain
past that (`src/rules/hunger.js`).

### What the test games showed

300 games for each row, up to 12 seasons long, averages. Run them again with `node tools/gold-rush.mjs` after changing any
number that touches gold, grain or people, and update this table. The people's opinion runs from 0 (hate) to 100 (love).

| At the mine | Gold dug up | Spent on grain ships | Other gold | Gold at the end | Died of thirst | People at the end | Opinion | Games over by then |
| ----------- | ----------- | -------------------- | ---------- | --------------- | -------------- | ----------------- | ------- | ------------------ |
| 0           | 0           | 0                    | 16         | 20              | 0              | 1,580             | 54      | 30%                |
| 200         | 23          | 0.5                  | 15         | 43              | 0              | 1,560             | 53      | 34%                |
| 400         | 53          | 12                   | 10         | 56              | 310            | 1,010             | 21      | 62%                |
| 600         | 99          | 41                   | 6          | 69              | 990            | 640               | 7       | 66%                |
| 1,000       | 113         | 69                   | 3          | 51              | 1,590          | 600               | 5       | 71%                |

Every game starts with 5 gold. The simulated player always buys grain. Earlier tries, gold at the end for 200, 600 and
1,000 people:

- 1 gold for every hundred, ships at a flat 4 gold: 43, 45, 44. A gold rush earned nothing extra.
- 1 gold for every hundred, dearer ships: 43, 29, 13. Too punishing: the gold rush left you broke.
- 2 gold for each hundred past the first two, dearer ships: 43, 69, 53. The one we kept. (51 now that a hundred with dead in it does less.)

## Open question: workers who specialize

Should work units specialize? The catch: people have lifespans, so a skilled unit would have to
grow old and die.

Suggested answer, not approved: the skill belongs to the place, not to the unit. A place gets better the longer people keep
working there, because parents teach their children, as the tomb builders at Deir el-Medina did. It fades when you send them
elsewhere or they die. Nobody has to follow the age of each unit.

## Proposed: workers

Every hundred people has a home city, a field and a house. When you send them away, that field has nobody in it.

- An order says how many people, from where, to do what, and until when. "Home by planting" is part of the order, and they
  leave in time to get there.
- Building is cheap in the flood, when nobody can farm. It costs bread in planting and harvest.
- Each city remembers what you did and why. Deaths stay with them longest.

## Proposed: travel

People go by boat, and you see the month they arrive before you send them. Going north is faster. These are game speeds,
not historical ones, for the longest trip, Tanis to Elephantine:

| Season   | Going south | Going north |
| -------- | ----------- | ----------- |
| Flood    | 4 months    | 2 months    |
| Planting | 4 months    | 3 months    |
| Harvest  | 5 months    | 3 months    |

## Proposed: war

- An army is one piece with a size and a rating from 1 to 5, from how many went, how long they trained, how rested they
  are and who leads.
- Yuput's 200 soldiers never farm. Everybody else is a farmer you took.
- If the army is late the city falls, its harvest is lost, and the enemy reaches the next one two months later.
- Yuput is a reliable leader, but each win makes the soldiers more his. You make the men fight harder, and may be hurt.
  Your eldest is worse at it, and grows from it.
- A finished army keeps eating until you send it home.
- In 200 test battles against 500 men from Kush, 600 won about two in three, 400 almost always lost and 800 almost always
  won. The map's battle is a stand-in for the [war game](../war-game/).

## What would change

| Part            | Today                                     | Proposed                                          |
| --------------- | ----------------------------------------- | ------------------------------------------------- |
| People          | 1,400 with no home                        | Each hundred belongs to a city                    |
| Sending workers | They arrive at once                       | They travel, and can be late                      |
| War in Kush     | The whole barracks leaves for two seasons | You choose how many, and see them on the river    |
| Enemies         | You go to them                            | They also come to you, with warning               |
| Losing a battle | You lose men                              | You may also lose a city and its harvest          |
| Turns           | One season                                | One season, stopping early if something needs you |

## To decide

- How often should an enemy come? The suggestion is every three or four years.
- Can you win back a lost city? On the test map you can.
- Should some cities become soldier cities that train every flood?

[Open the page online](https://claude.ai/artifact/2QUXLTpBnDFkBxegtK813c) (private)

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
dead it is gone. This doesn't make the mine any deadlier. The dead all come out of the same hundred, which goes back to
where they died if anybody is there, and otherwise joins the busiest place. The Workers sheet says so in red.

Decided: grain ships cost more the more food is missing. Up to 12 grain costs 4 gold, then 1 more gold for every 3 grain
past that (`src/rules/hunger.js`).

### What the test games showed

300 games for each row, up to 12 seasons long, averages. Run them again with `node tools/gold-rush.mjs` after changing any
number that touches gold, grain or people, and update this table. The people's opinion runs from 0 (hate) to 100 (love).

| At the mine | Gold dug up | Spent on grain ships | Other gold | Gold at the end | Died of thirst | People at the end | Opinion | Games over by then |
| ----------- | ----------- | -------------------- | ---------- | --------------- | -------------- | ----------------- | ------- | ------------------ |
| 0           | 0           | 0                    | 16         | 20              | 0              | 1,580             | 54      | 30%                |
| 200         | 23          | 0.5                  | 15         | 43              | 0              | 1,560             | 53      | 34%                |
| 400         | 53          | 11                   | 8          | 55              | 300            | 920               | 15      | 64%                |
| 600         | 93          | 39                   | 5          | 63              | 950            | 630               | 5       | 65%                |
| 1,000       | 110         | 68                   | 3          | 51              | 1,550          | 600               | 2       | 72%                |

Every game starts with 5 gold. The simulated player always buys grain. Earlier tries, gold at the end for 200, 600 and
1,000 people:

- 1 gold for every hundred, ships at a flat 4 gold: 43, 45, 44. A gold rush earned nothing extra.
- 1 gold for every hundred, dearer ships: 43, 29, 13. Too punishing: the gold rush left you broke.
- 2 gold for each hundred past the first two, dearer ships: 43, 69, 53. The one we kept. (51 now that a hundred with dead in it does less.)

## Built: deaths, and crews that get better

Being tried out with the gold mine. Deaths are in `src/rules/deaths.js`, crews in `src/rules/crews.js`, their words in
`src/text/crews.js`.

Decided: hunger, sickness, revolts and war kill smaller, varied numbers, not whole hundreds. Work units specialize, and you
may want to keep an elite one out of a war. How it works, with proposed numbers:

- **Deaths:** sickness 20 to 60 if you make people work through it (60 to 140 for the spotted sickness), a revolt 60 to 140,
  a won war 10 to 60, a lost war 50 to 150 or more. These kill about as many people on average as before.
- **Children grow up** and take the places of the dead, 10 people a season. Not in a season when people died or went hungry.
- **Skill belongs to the place,** because parents teach their children, as the tomb builders at Deir el-Medina did. Nobody
  has to follow anyone's age. So far the Aswan quarry and your builders have crews.
- **Levels:** practiced after 2 seasons of work (15% more), skilled after 4 (30%), elite after 7 (50%).
- **Losing it:** newcomers bring the average down, a year away starts the forgetting, and the dead take their share along.
- **War:** the commander asks for a hundred of a skilled or elite crew. Taking them makes the army one stronger, and puts
  their skill at risk. You can keep them at home.
- **Memphis:** its master masons (pull request 7) count as an elite building crew while they are lent to you, and your own
  builders learn twice as fast beside them.

Under a pharaoh who follows random advisers, crews reach skilled but seldom elite (`node tools/crews-over-time.mjs`).

## Proposed: children and hunger, by city

- Children learn the trade of the city they grow up in: stone at Aswan, building at Memphis, farming in the farm towns. A fed
  and safe city raises more of them, and they join the workforce years later. **First city built:** Elephantine, whose
  children feed the Aswan quarry (`src/rules/children.js`). Four years after they are born, 20 of them start work. It is up
  to 40 if the city was happy, and none if it went hungry. Good years add to the crew's skill, bad years take some away.
- Time spent with children on a city visit counts like three good seasons for them (`teachChildren`). The visit itself is on
  pull request 7. Teaching scribes does nothing yet.

## Built: farmland, the full population, and summoning more people

Being tried out with the gold mine. Rules in `src/rules/farmland.js` and `src/rules/population.js`. The numbers are proposed.

- **Three different areas.** Change in the harvest compared with before:

  | Area   | Weak flood | Fair or great flood | Flood too high |
  | ------ | ---------- | ------------------- | -------------- |
  | Delta  | 15% less   | 15% more            | 40% less       |
  | Middle | the same   | the same            | the same       |
  | South  | 35% more   | 10% less            | 20% more       |

- **Each area feeds its own towns first.** Under 10 grain, its towns ask for the rest from the royal store. If you refuse,
  people die there and only those towns turn against you.
- **What is known:** the land gave one crop a year. The river reached the south first, and the first basins there were dry by
  early October, while the north was covered four to six weeks later and drained by late November. Weak floods left basins dry
  and very high ones broke banks (Karl Butzer, _Early Hydraulic Civilization in Egypt_, 1976, free from isac.uchicago.edu).
  Which area suffers most from which flood is our simplification. The earlier southern harvest isn't in the game yet.
- **The workers are not everybody.** The counter says "Workers", and the Workers sheet says how many people live in the Two
  Lands. It starts at 2,900,000, inside Baer's estimate of 2.4 to 3.6 million for the time of the Ramesses pharaohs. It
  grows in good years and shrinks in hungry, sick or angry ones. New workers only come of age in years when it grows.
- **Summoning more people.** 100 to 300 from the masses for one season, labeled "Disgruntled" where they work. They do 40% less. Every town gets
  angrier for each hundred, and more so if it happens again within a year.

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

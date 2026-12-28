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
| 300                | 3             | 4                    | 10              |
| 400                | 4             | 7                    | 30              |
| 500                | 5             | 11                   | 60              |
| 600                | 6             | 16                   | 100             |

- Advisers never suggest more than 200. Going past that is always your own choice.
- In 300 test games for each plan, 12 seasons long, keeping 600 at the mine left about the same gold as keeping 200
  there (45 against 43), with no grain, less than half the people, and a country that had turned against its pharaoh.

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

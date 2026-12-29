# Enemies at the border

**Status:** decided by Yousef on 2026-12-28: "Yes, rarely, with warning". Every so often an enemy marches, the spy or the border
warns you first, and a lost city has its god broken. How it works below is Claude's, built in `src/invasion/` and waiting for a
verdict.

![The enemy's camp, a lost city in the north and south, and people who were given land](on-the-map.jpg)

## Who comes, and why

| Who                    | Which cities                             | Why                                |
| ---------------------- | ---------------------------------------- | ---------------------------------- |
| The Libyans            | Sais, Bubastis, Herakleopolis or Memphis | They're starving, or want the gold |
| The men of Kush        | Elephantine or Edfu                      | Gold                               |
| The men of the coast   | Bubastis or Memphis                      | Gold                               |
| Anybody you've wronged | As above                                 | Revenge                            |

You earn a grudge by winning the gold of Kush, or by killing prisoners or sending them to the mine.

**Nobody says outright why they came.** Scouts only report what they saw: grandmothers and thin cattle, or empty sacks and no
children. The chief may lie. A guarded thief says he's hungry, and a proud hungry man won't admit it. So the pharaoh has to judge.

## How it goes

1. **The warning.** An honest spy may see them two seasons ahead and knows how strong they are. Otherwise a soldier runs in
   from the last watchtower, one season ahead, with a guess.
2. **The council.** Meet them on open ground, wait behind the wall, or bring the villagers in too. Or keep it secret, and the
   leader of the city finds out alone.
3. **The talks.** The chief comes to court. Give grain, gold or land, refuse, or seize him although he was promised safety.
   Grain ends it for hungry people. A thief takes it and comes back, and if he's given land he is already inside the wall. Senu
   notices the signs a month later, if you spend a month.
4. **The gate.** A baker saw the city's leader at supper with four men in cloaks. Either the leader has agreed to open the gate,
   or has tried to buy the enemy off with the family silver and is ashamed. Judging it wrong costs you either way.
5. **The battle.** It uses the battle there is today. The new [war game](../war-game/) can take its place.
6. **After a victory,** the chief is on his knees. Land, bread and a way home, the mine, or death. Each comes back later.
7. **A lost city** is raided in front of you, has its god broken, sends no taxes and can't be visited. Its leader lives in exile at court.
   - Thieves strip it and leave after three seasons.
   - The hungry stay, and their chief offers to hold the city in your name.
   - Those with a grudge will leave for the gold you took, or after nine seasons.
   - The commander can storm it whenever there are two hundred men in the barracks.

## What is real

- When Libyans invaded under Merneptah, their chief [brought his wife and children](https://en.wikipedia.org/wiki/Meryey), and the
  army left its baggage and families behind when it ran. That's what is found after the battle.
- The Kushite king Piye told the cities he besieged: ["Open, you will live; close, you will die."](https://www.attalus.org/egypt/piye.html)
  The chief with a grudge says much the same in other words.
- From memory, not checked against a source: families of Libyan chiefs settled in the Delta and ended up ruling cities there, and
  later all of Egypt. That's why a hungry chief can hold a city in your name. Kapur, Mesher, Didi and Meryey were real chiefs.

## How often

`node tools/enemies-over-time.mjs 400` plays 400 whole games, with random choices. A game there is about 46 seasons, or four reigns.

- An enemy marches 1.2 times a game, or once in about three reigns. One game in six never sees one, and the most was three.
- None comes in the first eight seasons, or for twelve seasons after the last one.
- The first try was 3.5% a season, with fourteen seasons of peace. Then 42 games in 100 never saw an enemy at all, which was too
  rare for something with this much to it. It's 6% now.
- With random work orders, half of the battles were lost, because there was often nobody in the barracks. A pharaoh who sends
  seven hundred men there after the warning won three in four. So the warning is worth something. The tool guesses who wins from
  the strengths. It doesn't play the board.

## Open

- Is once in three reigns right?
- Should a city stay lost for longer, or for good?
- Being talked about, not decided: small raids out in the desert, such as a mine raided by a neighbour, that press you to act.
  They'd be smaller and come more often than these marches.

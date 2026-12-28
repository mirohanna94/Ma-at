# Copper, gold and specialists

![The copper mine](copper-mine.jpg)
![The boat with copper for Edfu](copper-boat.jpg)
![The specialists' part of the workers' wall](specialists.jpg)

## Asked for

- People find copper in the desert, and that lets you start a mine there.
- Copper is made into weapons and gold is refined. Any city can do it, but you'd want the city whose people do it best.
- So the metal has to be taken there, over a month or so, and you see it go down the river in a little boat.
- People who do this stay at it in their own city. They have a part of their own on the workers' wall, and don't come up
  among the season's ordinary work.

## What is built

- **Finding it.** A herder brings a lump of copper to court, usually in the first year or two. If you send people to look,
  they report a season later. The only well there belongs to the herders: pay them, dig your own, or take theirs.
- **Digging it.** The mine is in the eastern hills, on the way to the Red Sea. Copper is melted there and leaves as bars.
- **Specialists.** Refine gold, or make weapons. A crew works in its own city, so choosing the crew chooses where the metal
  goes. It stays until it's taken out. Gold that nobody refines comes to the palace as before, and copper that nobody works
  waits at the river.
- **Getting better.** Edfu's coppersmiths are the best at weapons and good with gold. So are Thebes's painters with gold, and
  Memphis sends goldsmiths once it is big enough for a second crew. Anybody else is good after 4 seasons with metal and the
  best after 9. They forget half a season for each season away, and what the dead knew is lost.
- **The boat** takes one month, or two to a far city. Its label says what it carries and where to.
- **Losing some.** A city on the way whose leader dislikes you may take some. Herders whose well you took may stop the
  donkeys. You can question the leader, have the Medjay search or ride along, or let it go.

## Numbers (Claude's choice, not reviewed)

- Refined gold is worth 1.15, 1.6 or 2 times what it was as dug, for beginners, good people and the best.
- A crew works up to 60 deben of gold or 40 bars of copper a season, and eats 800 sacks.
- Ten bars arm a hundred men. The best weapons add up to 1.5 to the army's strength of 5, rough ones about 0.5. A battle won
  costs a fifth of them, and a battle lost costs half.

## What the test games showed

`node tools/metals-over-time.mjs` plays the same reigns with and without specialists.

- At 1.3 and 1.5 times, refining earned nothing: the first gold comes a season late, and the crew no longer pays tax or helps
  with the harvest. At 1.6 and 2 it brings about 5 deben more a season, from a crew that digs about 17. Beginners bring nearly
  as much, because most of them become good within the reign.
- An army that had been given Edfu's weapons averaged 4.9 of 5, and one with beginners' weapons 4.2. Without copper it
  averaged 3.6, over all seasons.
- With the mine near Edfu, the best smiths needed no boat, so the mine was moved north. Now the best weapons are two months
  away, past several cities.

## Real, and made up

- Real: a king of Babylon wrote to the pharaoh, around 1350 BC, that of twenty minas of Egyptian gold put into the kiln, not
  even five came out ([Amarna letter EA 10](https://www.wikiwand.com/en/articles/Amarna_letter_EA_10)). Copper and gold came mainly from the
  hills between the Nile and the Red Sea ([The Past](https://the-past.com/?p=111605)).
- Not checked: how much was melted at the mine itself, and Edfu's and Memphis's trades, which are the game's own. Weapons of
  the time were mostly bronze, and the game only says copper.

## Open

- Should copper also be for tools, so that builders and the army want the same copper?
- Can a mine run dry?

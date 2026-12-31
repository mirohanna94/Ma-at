# Stone carving

![A statue, a sphinx and a stone with names coming out of their blocks](out-of-the-block.jpg)

![A finished statue at the gate of Abydos](standing-at-abydos.jpg)

## Asked for

- The other workshops. Stone carving comes after papyrus, linen, acacia and wine.
- Stone could be used to glorify yourself.
- What the pharaoh orders should be seen on the land.

## What is built

- **One big stone at a time.** A crew works on it in its own city, over several seasons, and it comes out of its block on the
  map. Abydos is best. Memphis and Elephantine are good at it.
- **Three things to carve:** a statue of the pharaoh, a sphinx for a temple, or a stone with the names of poor people who died.
- **Where it stands.** When it's done the pharaoh chooses a city, and the view goes there. It stays on the map. A city that
  hates the pharaoh pulls their statue down.
- **Which face.** As you look today, young and strong, or the face of the pharaoh before you.
- **A crack** in the stone, which can be hidden with plaster, cut away, or mended where everybody can see it.
- **A drawing of you** asleep and unshaven, by a young carver.
- **A statue under the sand,** much older and better than anything the carvers could make, with a forgotten name on it.
- **A name that was left out** because the man had been a thief.
- Nearly all of these come back months later.

## Placing statues yourself

Built 2026-12-31, **not published yet**. Asked for by the owner after Dynasty of the Sands, where "you could pick exactly where to
place them and where they'd face and you could put two or four in a square together".

- **Decided:** small statues are quick, so there can be many, and giants are few. Giants need the artisans' guild. Small ones are
  still bigger than a person. A giant needs the boatmen's big boat to travel, and if its guild is gone it stays unfinished.
- **The place.** You see the city from close by, drag the statue, and turn it with the ring round it. It only stands on open
  ground: never on a house, a street with houses in the way, a wall or the river. Near another statue it goes in line with it, so
  that pairs and squares of four are easy.
- **The name.** Three to choose from, or your own.
- **What people think of the place.** In the way to the god's gate it makes the priest angry. A sphinx beside it pleases the god more than elsewhere.
  At the market more people see it, for better or for worse. Where they love you they bring bread. Where they don't, mud.
- **How it comes.** On a sledge, with somebody who pours water in front of it. A team pulls it upright. In a narrow street, where
  there's no room for ropes, four people push a small one up by hand.
- **The next pharaoh** can leave it, move it, turn its face away, or cut their own name on it.
- **A giant that nobody finishes** lies in the yard. The next pharaoh can leave it, have it cut up, or wait for a new guild.
- **Tap a statue** from close by to read its name and whose it is.
- Not yet: statues given to Thebes don't show when you go inside the city.

Code: `src/map/statue-ground.js` (where one can stand), `src/rules/placed-statues.js`, `src/ui/place-statue.js`,
`src/center-stage/hauling-statue.js`. Words: `src/text/placed-statues.js`.

| Claude's numbers, not reviewed | Small statue | Giant      | Sphinx     | Names      |
| ------------------------------ | ------------ | ---------- | ---------- | ---------- |
| Stone                          | 80 blocks    | 600 blocks | 200 blocks | 100 blocks |
| Seasons for a full guild       | 1            | 6          | 2          | 2          |
| How high                       | 2 people     | 8 people   |            |            |

## Numbers of the first version (Claude's choice, not reviewed)

- A statue or a sphinx uses 200 blocks, and a stone with names uses 100.
- The best crew needs three seasons for a statue and two for the others. A school needs four for a statue, and people who have only practised eight.

## What the test games showed

`node tools/statues-over-time.mjs 150` plays the same 150 reigns in each way. Feelings are out of 100.

| What Abydos carves     | Stone in store | How people feel | Soldiers and officials | Priests | Finished in a reign | Pulled down |
| ---------------------- | -------------- | --------------- | ---------------------- | ------- | ------------------- | ----------- |
| Nothing                | 2,791 blocks   | 52              | 40                     | 41      | 0                   | 0           |
| Statues of the pharaoh | 1,798          | 53              | 43                     | 42      | 4.4                 | 0.4         |
| Sphinxes               | 1,672          | 52              | 42                     | 55      | 6.7                 | 0           |
| Names of the dead      | 1,796          | 53              | 43                     | 44      | 6.6                 | 0           |

- At first the names were best at everything: people were 5 points happier and priests 12. The deed counted for the gods too,
  and it was quick. Now it takes longer and counts only as kindness.
- At first statues of the pharaoh did nothing at all. Now they please soldiers and officials as well.
- Sphinxes still help the most, because priests are hard to please in other ways.

## Changed on the way

- Palms no longer stand in front of the places where cities have statues.
- Weavers and papyrus makers no longer have a cold metal furnace beside their city.

## Real, and made up

In the Sebayt, on the page about statues, with sources.

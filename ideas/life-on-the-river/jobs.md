# Every job changes the map

Asked for on 2026-12-28: any work the pharaoh orders should show on the map during that season, with its own stage for each month. Taking stone from the old temple should visibly destroy a temple.

A season has four months, so every job has four stages. The work of a month takes about 45 seconds of watching, and the stage is worked out from the month in the save. Nothing here changes a number in the game, and nothing new is saved. Which stages, and how they look, is Claude's pick.

| Job                        | Month 1                                 | Month 2                        | Month 3                      | Month 4                         | With nobody there                 |
| -------------------------- | --------------------------------------- | ------------------------------ | ---------------------------- | ------------------------------- | --------------------------------- |
| Vineyards, planting        | Bare canes tied up                      | First leaves                   | In full leaf                 | Lush, small green grapes        | Brown leaves on the ground        |
| Vineyards, harvest         | Grapes darken                           | Heavy with purple grapes       | Picked row by row            | Trodden in the vat, jars fill   | Whatever was planted rots         |
| Canals                     | Reeds cut                               | Mud dug out and heaped         | Banks made good              | Water runs in, land turns green | Silts up, land beside it dries    |
| Old temple                 | Ladders and ropes, the priest comes out | Columns pulled over            | More columns pulled over     | Cut up and dragged off          | Stumps, broken wall and sand stay |
| Stone                      | One great stone marked in red           | Granite pounded away around it | Levered on to a sledge       | Hauled to a raft                | Sand and chips                    |
| Gold                       | Fires crack the rock                    | Rock broken into heaps         | Washed on sloping tables     | Packed in jars and counted      | Shafts fill with sand             |
| Copper                     | Ore dug                                 | Charcoal burnt                 | Furnaces lit                 | Bars stacked                    | Cold                              |
| Soldiers                   | Straw men                               | Archery                        | Wrestling and stick fighting | Parade behind the standards     | Sand over the ground              |
| Bakers                     | Grain comes in                          | Ground to flour                | Ovens lit, loaves pile up    | People come for bread           | Cold ovens                        |
| Building                   | Stone comes by sledge                   | A ramp climbs beside the walls | The ramp grows               | Ramp dug away, painters come    | The walls wait                    |
| Refiners and weapon makers | Metal comes in                          | Furnace lit                    | Bars or spears made          | The rest made                   | Empty bench                       |

- The vines follow their real order: they aren't worked in the flood, when the last leaves fall. More people means more rows tended.
- The canal chokes a little again between seasons. A canal that nobody worked last season starts choked.
- Each hundred people sent to the old temple pulls down two of its fourteen columns, which is what the rules already took as stone.
- The walls of a monument now rise each month by a share of the season's work, not only at the end of the season.

## The old priest

Decided on 2026-12-28: he isn't praying there. When the ropes go up he comes outside, very upset, and begs the men not to do it. He walks out, stands in their way with his arms held out, and his words are written over his head, one line for each month. In the last month he's gone.

## People who call out

Yousef liked the priest's words and asked for the same at other events, as something you can click away (2026-12-28).

- A tap on the words closes them, and that person stays quiet for the rest of the season.
- The priest always speaks while his temple comes down. Besides him one person at most calls out in a month, so that the map stays calm. Trouble goes first: two crews who are quarrelling, a death at that place, an empty store, a flood that stays low. Otherwise the workplaces take turns.
- Who speaks is decided in `src/rules/map-voices.js`, and the lines are in `src/text/map-voices.js`. They're Claude's first draft.

## Boats

Yousef asked for the orange sailboats to go completely (2026-12-28). Feluccas, cedar boats and reed boats are in their place, drawn in the thread about cargo boats (`src/art/sailing-boats.js`). Tied-up boats used to lie on the river bed with only the sail showing, and now they float. A reed boat that sailed about with nobody in it is a felucca with a man at the rudder. The mint green plants on the banks are the green of reeds, and smoke is no longer a row of balls.

## What it rests on

Treading grapes in stone or plaster vats, twisting the pulp in a cloth and labelling the jars: https://egypt-museum.com/wine/ . Upkeep of canals was the local governor's duty: https://www.worldhistory.org/article/997/ancient-egyptian-agriculture/ . The order of the vine's year, fire-setting, washing tables, pounding granite, wrestling and earth ramps are from general knowledge and weren't checked against a source.

## Cost

On the same save, the busiest view draws 3 to 9% more triangles than before. Not tried on a real phone.

# Ideas

Every idea for the game lives here, one folder each. Nothing in this folder is part of the game.

## Where each idea stands

| Idea                                        | What it is                                                                            | Status                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [How people feel](how-people-feel/)         | Each person remembers what you did, and reacts in their own way                       | Approved, being built. Each person's cares and lines are waiting for approval |
| [Tomb paintings](tomb-paintings/)           | Real tomb scenes, carved into the game's wall, on dialogue screens                    | In the game: `src/text/walls.js`, `src/ui/wall-picture.js`, `public/walls/`   |
| [Temple walls](temple-walls/)               | You commission a painting for a temple, and it tells the truth or a lie               | Idea approved. The mock-up is waiting for a verdict                           |
| [Signs of your reign](signs-of-your-reign/) | Farms, grain bins, the mine and villages show what you did                            | Built across the whole map: `src/rules/land.js`. Waiting for a yes            |
| [Orders and travel](orders-and-travel/)     | You give orders to groups, and the river decides when they arrive                     | Orders to groups approved. The rest is proposed                               |
| [War game](war-game/)                       | Battles on a field grown out of the senet board, with spies                           | Direction approved. The rough version is waiting for a verdict                |
| [Events from history](events-from-history/) | 63 real situations from Egyptian writings, 8 written out                              | Proposed                                                                      |
| [Matters](matters/)                         | What people bring to court and to you in the cities, with no end of them              | The theft is approved, and the rest are being rewritten like it               |
| [How people speak](how-people-speak/)       | The voice for all dialogue, what to read for tone, and what still has to be rewritten | Approved, and being carried through the game                                  |
| [Serious workers](serious-workers/)         | People on the map look and work like those in the tomb paintings                      | In the game: `src/art/people-models.js`, `src/movement/poses.js`              |
| [Mehen](mehen/)                             | The snake game, playable                                                              | Set aside                                                                     |
| Idea                                        | What it is                                                                            | Status                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------              | ----------------------------------------------------------------------------- |
| [How people feel](how-people-feel/)         | Each person remembers what you did, and reacts in their own way                       | Approved, being built. Each person's cares and lines are waiting for approval |
| [Tomb paintings](tomb-paintings/)           | Real tomb scenes, carved into the game's wall, on dialogue screens                    | In the game: `src/text/walls.js`, `src/ui/wall-picture.js`, `public/walls/`   |
| [Temple walls](temple-walls/)               | You commission a painting for a temple, and it tells the truth or a lie               | Idea approved. The mock-up is waiting for a verdict                           |
| [Signs of your reign](signs-of-your-reign/) | Farms, grain bins, the mine and villages show what you did                            | In the game: `src/rules/land.js`, `src/art/living-land.js`                    |
| [Orders and travel](orders-and-travel/)     | You give orders to groups, and the river decides when they arrive                     | Orders to groups approved. The rest is proposed                               |
| [War game](war-game/)                       | Battles on a field grown out of the senet board, with spies                           | Direction approved. The rough version is waiting for a verdict                |
| [Events from history](events-from-history/) | 63 real situations from Egyptian writings, 8 written out                              | Proposed                                                                      |
| [Serious workers](serious-workers/)         | People on the map look and work like those in the tomb paintings                      | In the game: `src/art/people-models.js`, `src/movement/poses.js`              |
| [Watching the barge](watching-the-barge/)   | People come to the docks to see the barge, and the season changes slowly              | In the game: `src/movement/barge-watchers.js`, `src/text/on-the-water.js`     |
| [Mehen](mehen/)                             | The snake game, playable                                                              | Set aside                                                                     |

## Decided for the whole game

- In the game, say pharaoh, not king. People address the player as "Pharaoh", with "my lord" now and then so it doesn't
  get stiff. Otherwise it's "the pharaoh", for earlier rulers too. Foreign rulers stay kings.
- The one exception is set formal titles, kept rare: "King of Upper and Lower Egypt" at the coronation, or "Amun, King of
  the Gods".
- People speak in whole, joined-up sentences, as in letters and trials of the time. Short phrases are for weighty moments
  only. A meeting goes on after a check, and doesn't end with one choice. See [How people speak](how-people-speak/).
- The people who patrol the desert and watch over the tombs and stores are the Medjay, never police. Their leader comes to
  court but doesn't live there, and that's how the player first hears of them.
- Blue with stars, behind a portrait, belongs to the royal family. Everybody else has a painted wall in another colour.
- The player's wife and children mostly use neither word, so it means something when one of them does.
- Somebody who is turning against the player quietly stops saying "Pharaoh". Nothing on screen points it out. This one is
  not built yet.
- You play only as the pharaoh. Orders go to groups of people, and nobody is moved one by one.
- Workers are never dragged around the map. Advisers bring plans, and you follow one or give your own order.
- The main screen stays calm and simple.
- You can build only where the land allows it. The river can shift. The gold mine is in the eastern desert.
- Every turn should leave a mark on the land that you can see.
- People's feelings show in faces and words, never as a number, and some people lie. A spy can give you an idea of
  where somebody stands.
- Characters and names should vary between games. A high priest can be devout, or after your gold.
- People have lifespans of their own. You can exile, fire or execute anybody who serves you, and somebody with their own
  personality takes over.
- Art starts from real pictures that are free to use, edited to fit. Avoid art made by AI.
- Newly made walls have full, fresh colour. Old temples are worn, and your own walls fade with each heir.
  You can pay the scribes to restore them, carve yourself over them, or loot them for gold and stone.
- Each season has time for its audiences and then one more thing: another audience or a trip by boat, never both.
  When the season ends, the barge brings the pharaoh home.
- Ordinary senet is for playing at home with the children. War gets a game of its own.
- No camels, and nothing on screen that hints how many reigns the game lasts.

## Questions waiting for an answer

- Do enemies march on your cities every few years, or is war only what you start?
- Can you win back a city you lost?
- How fast should a farm grow into a village? It takes four and a half years of work now.
- Which piece goes into the game first?

## Adding or changing an idea

1. Give a new idea a folder with a plain name, and a `README.md` that says what it is, what is approved and what is only
   proposed.
2. Keep its mock-ups, notes and pictures in the same folder.
3. Add it to the table above, and change its status there when a decision is made.
4. When it goes into the game, change the status to "In the game" and say which files in `src/` hold it.

This repository is public, so leave personal details out.

Most mock-ups open in a browser straight from the folder. The game's words, and the page for editing them, are on the
[script page](https://claude.ai/artifact/GTdxjKX8rAFAYeAD4sTNZK) (private).

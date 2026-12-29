# Ma'at: Generations

A turn-based game about ruling Egypt from 1070 BC, one generation after another. It runs in a web page.

Play it: https://mirohanna94.github.io/Ma-at/

## Changing the game

You need Node 20 or newer.

```
npm install        once
npm run dev        play your copy at http://localhost:8080 and see changes as you save files
npm test           play 25 long games without a screen, to catch crashes
npm run build      make dist/, the finished game
```

Everything about the game is in this repository: the code, and every idea for it in [ideas/](ideas/README.md). The miro
repository has an old copy of the game. Never change it.

Every change to `main` is tested, built and put on the `gh-pages` branch by `.github/workflows/publish.yml`. GitHub Pages
serves that branch at the address above. So only merge into `main` what is ready to be played.

## Where things are

| To change                     | Look in                                                                                         | It holds                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Words, names, cities, oaths   | `src/text/`                                                                                     | Text and lists, almost no logic                                                                                                                                                                                                                                                                                                                      |
| What can happen to the player | `src/events/`                                                                                   | Events, scenes with the children, audiences, city visits, journeys, going out at night                                                                                                                                                                                                                                                               |
| How the game works            | `src/rules/`                                                                                    | Workers, seasons, factions, family, war, the river, the end of a reign                                                                                                                                                                                                                                                                               |
| Sleeping on a court case      | `src/evening/`                                                                                  | The night before a judgement, guests in the palace, the spymaster, and evenings that take no time. Words: `src/text/night.js`, `night-spy.js`                                                                                                                                                                                                        |
| Gods, priests and faith       | `src/gods/`                                                                                     | How cities keep or lose their god, and the long scenes about it                                                                                                                                                                                                                                                                                      |
| Where places are              | `src/map/`                                                                                      | The river, cities, building sites and workplaces                                                                                                                                                                                                                                                                                                     |
| The shape of the land         | `src/map/waters.js`                                                                             | The Delta, the Fayum, the coasts and the oases. Hills and sand are in `src/map/heights.js`. The names on it: `src/text/land-names.js`                                                                                                                                                                                                                |
| How the map looks             | `src/art/`                                                                                      | The 3D models, colours, water, fields and faces                                                                                                                                                                                                                                                                                                      |
| How things move               | `src/movement/`                                                                                 | People walking, boats, the barge, the camera                                                                                                                                                                                                                                                                                                         |
| Animals                       | `src/movement/wild-*.js`, `*-herds.js`, `herd-steps.js`, `water-beasts.js`, `pets.js`, `sky.js` | Birds, hippos, crocodiles, desert animals, horses, sheep, pigs, dogs and cats, with something to do in each season. Where each lives is `src/map/wild-spots.js`, what they look like `src/art/beast-models.js` and `bird-models.js`                                                                                                                  |
| Horses                        | `src/horses/`, `src/movement/riders.js`, `src/movement/clear-way.js`                            | The pharaoh's stable: food, foals, riders, what they are sent to do, and the way they take on the map. `tools/horses-over-time.mjs` shows how a stable grows                                                                                                                                                                                         |
| Animals that attack people    | `src/rules/animal-attacks.js`, `src/movement/animal-attacks.js`                                 | Where they gather, who warns the pharaoh (`src/events/animal-warnings.js`), how soldiers keep them away, and what is seen on the map (`src/movement/attacks/`). `tools/attacks-over-time.mjs` counts them                                                                                                                                            |
| Going to court                | `src/ui/court-visit.js`                                                                         | The flight to the wall in the palace court, and to the four stones (`stones-visit.js`). The camera is in `src/movement/court-flight.js` and, low over the Nile, `river-camera.js`, the wall in `src/art/court-wall.js`                                                                                                                               |
| What each job does to the map | `src/movement/jobs/`                                                                            | One file for each workplace: what every month of the work there looks like                                                                                                                                                                                                                                                                           |
| Praying and mourning          | `src/movement/worship.js`                                                                       | Families who walk from their doors to pray, and in `mourners.js` the widows at the stones in `src/rules/memorials.js`. `town-ways.js` finds ways round houses, walls and water                                                                                                                                                                       |
| What people call out          | `src/text/map-voices.js`                                                                        | The words over people on the map. Who speaks is in `src/rules/map-voices.js`                                                                                                                                                                                                                                                                         |
| Growing up, and the lessons   | `src/text/childhood.js`                                                                         | What your father teaches you. The lessons run in `src/ui/childhood.js`                                                                                                                                                                                                                                                                               |
| A random reign                | `src/rules/random-reign.js`                                                                     | Starting in the middle of a reign. The game plays the years before it by itself                                                                                                                                                                                                                                                                      |
| Buttons and screens           | `src/ui/`                                                                                       | The top bar, dialogs, sheets, title wall, the weighing of the heart                                                                                                                                                                                                                                                                                  |
| Senet and battles             | `src/senet/`                                                                                    | The board, its rules and the opponent                                                                                                                                                                                                                                                                                                                |
| Enemies who march on Egypt    | `src/invasion/`                                                                                 | The warning, the talks, the battle, and a city that is lost                                                                                                                                                                                                                                                                                          |
| The lands around Egypt        | `src/lands/`                                                                                    | Nubia, Libya and Canaan: trade, visits, marriage, conquest and who holds them (`neighbour.js` is the shared rules). The map of all three is in `src/map/foreign-lands.js` and `src/art/foreign-lands.js`                                                                                                                                             |
| City guilds                   | `src/guilds/`                                                                                   | Fourteen trades: schools, yearly supplies, what each gives, research, spreading sickness, the border. The stone is `src/ui/guild-stone.js`                                                                                                                                                                                                           |
| Soldiers and whom they follow | `src/army/`                                                                                     | Training spearmen and archers, sending them, living in their camp, and a leader who takes them with him. The stone is `src/ui/army-stone.js`, the camps are `src/movement/soldiers-camps.js`, and the one in Thebes `src/cities/soldiers-ground.js`                                                                                                  |
| Cities at their true size     | `src/cities/`                                                                                   | Thebes drawn whole, for when you're there: `view.js` opens it, `spots.js` says where each place is, `thebes-plan.js` where people can walk. It is a bundle of its own, `dist/thebes/city.js`, opened by `src/ui/city-view.js`. Pictures: `public/thebes/`, credits in `ideas/egypt-showcase/credits.md`. To photograph it: `tools/city-pictures.mjs` |
| What happens in Thebes        | `src/events/thebes.js`                                                                          | The granary, the painters, the cedar boat and the priests' street. Guild quarters: `guild-quarter.js`. Where people live: `thebes-street.js`. What the city shows: `thebes-look.js`                                                                                                                                                                  |
| The Book of the Dead          | `src/ui/scroll.js`                                                                              | The papyrus you unroll. Its scenes are in `src/events/house-of-life.js`                                                                                                                                                                                                                                                                              |
| Music and sounds              | `src/sound/`                                                                                    | Tunes, instruments and small sounds                                                                                                                                                                                                                                                                                                                  |
| The page itself               | `src/page/`                                                                                     | The page, its styles, fonts and pictures                                                                                                                                                                                                                                                                                                             |
| What is real and what isn’t   | `src/text/sebayt.js`                                                                            | The pages of the Sebayt, the book about the real Egypt. Shown by `src/ui/sebayt.js`                                                                                                                                                                                                                                                                  |
| Faces in the dialogs          | `src/art/forty-faces.js`                                                                        | Forty carved faces shared by everybody, and who gets which. Pictures in `public/faces/`, made by `tools/real-faces/`. The bands above and below come from `src/art/grounds.js`. The small faces elsewhere are drawn by `src/art/faces.js`                                                                                                            |
| Carved wall pictures          | `src/text/walls.js`                                                                             | Which wall shows where. Pictures in `public/walls/`, made by `tools/carve-walls/`                                                                                                                                                                                                                                                                    |
| Rooms of the palace           | `src/text/rooms.js`                                                                             | Which rooms have a picture. They are in `public/rooms/`, made by `tools/palace-room/`                                                                                                                                                                                                                                                                |
| Walking through the palace    | `src/ui/palace.js`                                                                              | The palace from above. What is in each place is in `src/events/palace.js`. Pictures: `tools/palace-walk/`                                                                                                                                                                                                                                            |

The first line of every file says what it is for.

`src/art/build-world.js` lists everything on the map in the order it is built. `src/movement/frame.js` lists everything
that moves. `src/main.js` starts it all.

## Working on several things at once

These areas can be worked on at the same time, each on its own branch:

- **Movement:** `src/movement/`, and `src/art/people-models.js` and `src/art/people-bodies.js`
- **Workers and war:** `src/rules/work.js`, `src/rules/crews.js`, `src/rules/city-crews.js`, `src/rules/metals.js`, `src/rules/boats.js`, `src/rules/workshops.js`, `src/rules/papyrus.js`, `src/rules/linen.js`, `src/rules/acacia.js`, `src/rules/wine.js`, `src/rules/statues.js`, `src/rules/copper-goods.js`, `src/rules/quarrels.js`, `src/rules/agendas.js`, `src/rules/deaths.js`, `src/rules/war.js`, `src/rules/battle.js`
- **Events and words:** `src/events/`, `src/text/`
- **How people react:** `src/rules/` files for factions, family, cities, king and moods
- **Art:** `src/art/`, `src/page/images/`

To let a meeting go on, give its scene a list of `asks`: questions the player can put before deciding. The answers don't end
the scene. How it works is in `src/rules/questions.js`, and `src/rules/river.js` has examples.

To bring somebody back months later, call `comeBackLater` from `src/rules/later.js`. The scenes that come back are in
`src/events/coming-back.js`.

`src/rules/state.js` and `src/rules/season.js` are the two files most areas meet in. Keep changes there small.

`src/text/`, `src/events/`, `src/rules/` and `src/map/` never use the screen, the 3D map or sound. That is what lets the
tests play whole games in seconds, so keep it that way.

## Rules that protect saved games

- Never rename a field in the saved game, an event `id`, or a city, site or workplace key. [docs/STATE.md](docs/STATE.md)
  explains the short names.
- Never change the save name in `src/ui/saves.js`.
- A new field needs a fallback, because older saves will not have it: `state.newThing || 0`.

## Flagging lines for review

Test copies have a Flag button on every window where somebody speaks, and a list of flagged lines in the menu. The live
game shows them only when its address ends in `?review`. On a test copy that declares a database, flags are saved in its
`flags` collection. Set a flag's `status` to `done` once its line is fixed, and it leaves the player's list. See
`src/ui/review-flags.js`.

## Checking that nothing changed

After moving code around, play the old and new builds side by side with the same dice and the same clicks:

```
node tools/compare.mjs old.html dist/index.html
```

It compares the page, the saved game, the dice, the sounds and pictures of the screen, and stops at the first difference.

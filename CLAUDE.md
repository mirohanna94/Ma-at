# Working on this repository

Read README.md first: it has the file map, the commands and the rules that protect saved games.

- Run `npm test` before every commit. After moving code without meaning to change the game, also run
  `node tools/compare.mjs <old build> dist/index.html`.
- `dist/` is not committed. The live copy is the `maat/` folder of the miro repository.
- Use plain, whole-word names for new code. Only the saved fields in docs/STATE.md are short.
- Stay in your own area's folder where you can. Several people may be working at once.
- No camels in the game, and nothing on screen that hints how many reigns it lasts.

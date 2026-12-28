# Working on this repository

Read README.md first: it has the file map, the commands and the rules that protect saved games.

- Run `npm test` before every commit. After moving code without meaning to change the game, also run
  `node tools/compare.mjs <old build> dist/index.html`.
- Never touch the miro repository, not even its copy of the game. All work happens here.
- Every idea, mock-up and decision goes in `ideas/`. Read `ideas/README.md` before starting, and update it when a
  decision is made.
- A push to `main` publishes the game. Work on a branch, and leave `dist/` and the `gh-pages` branch to the workflow.
- This repository is public. Leave personal details out.
- Use plain, whole-word names for new code. Only the saved fields in docs/STATE.md are short.
- Stay in your own area's folder where you can. Several people may be working at once.
- No camels in the game, and nothing on screen that hints how many reigns it lasts.

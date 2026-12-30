# The art review page

One page that shows what has been made for the game, with every form of a thing side by side: a god whole and hacked, a city
grown, rioting and taken, each month of a job. Yousef looks here instead of playing, so when you make or change something that
can be seen, put it on the page. The page's address and its folder are in project memory (`/art-review.md`).

| File                          | What it is                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| `things.js`                   | Everything that is filmed, and what each form needs. New things go here                  |
| `jobs.js`                     | The jobs, month by month                                                                 |
| `game-on-film.js`, `film.mjs` | Plays the real game and films it                                                         |
| `gather.mjs`                  | Puts the forms of a thing side by side, and adds it to the page. The still pictures too  |
| `page.html`                   | The page. It reads `things.json`, which `gather.mjs` writes, so it doesn't change itself |

## To add or change a thing

1. Add it to `things.js`, or add a form to a thing that is there already. The top of the file explains the fields.
2. Check the camera: `node tools/art-review/film.mjs --stills /tmp/look <id>` makes one picture of each form in seconds.
3. Film it: `node tools/art-review/film.mjs /tmp/forms <id>`. A form on the map takes about 20 seconds, a single model about 10, and a raid two minutes or more.
4. Get the live `things.json` first, because others add to it too. Then
   `node tools/art-review/gather.mjs /tmp/forms <page folder>`.
5. Publish only `things.json` and the new `clips/<id>.mp4` and `clips/<id>.jpg` to the page.

What Yousef thinks of each thing is saved in the page's `reviews` collection, under the thing's id: `verdict` is `good` or
`change`, and `words` is what should change. Once you have changed it and filmed it again, delete that review.

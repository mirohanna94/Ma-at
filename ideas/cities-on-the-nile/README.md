# Big cities on the banks of the Nile

Asked for on 2026-12-29: a city shouldn't look like one thing on the map and another once it opens, and there shouldn't be a
black screen in between. Other cities wait until these drawings have a verdict. Nothing here is in the game.

1. `1-all-nine-on-the-nile.jpg`: all nine cities on a shortened, wider Nile, at the size they'd be next to Thebes.
2. `2-one-way-down-into-thebes.jpg`: the view sinks from the map into the same city. The last picture is from the game.
3. `3-how-different-they-are.jpg`: six cities at one scale, each with its own shape.

## The proposal

- One Thebes at every height, drawn simply from far away and in full close by, and loaded while the boat is on its way.
- The map is laid out again, because the cities take land that farms and new towns use now. Two or three cities fit in a view.
- People are tiny from high up. At today's size they'd be as tall as the temples, and a Thebes to match them would be 600 to
  800 map units wide, when all of Egypt is about 170.
- Thebes alone first, in a separate copy, tried on a phone before the other eight.

The shapes are rough guesses from what is known of each place, not researched plans. `mock-up.js` is the page that draws them: bundle
it with esbuild, open it with the pictures from `public/`, call `start(canvas, "/thebes/")`, and then `shot(...)`.

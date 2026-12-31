# Day and night

The map goes from day to night and back every two and a half minutes, so that there is something to see while a season's
decisions are made. In the game since 2026-12-30.

## What was asked for

- A cycle of two or three minutes or less, because a turn is long.
- Trick it as much as possible instead of making real shadows all the time.
- Shadows of buildings once a second when zoomed out, more often up close, and a little more often for the pyramids.
  People keep live shadows.

## How it works

- About 100 seconds are day, and the dark hours are under 40. The sun rises in the east and goes down in the west, over the south.
- One light is both the sun and the moon. It changes places while it gives no light, so the shadows never jump.
- Shadows of what stands still are drawn once and kept (`src/art/still-shadows.js`). They are drawn again once a second far away,
  every half second near the pyramids, and four times a second up close. They are also drawn again when the view moves a long
  way or a building changes. What moves is drawn over them in every picture. Nothing has to be marked by hand.
- In Thebes, grown for thirty years, that takes about a quarter off all the triangles drawn in a picture. The picture is the
  same, pixel for pixel, as when every shadow is drawn.
- Lamps light up in the doorways of the cities and small towns, at the palace gate and on the royal barge. A wrecked city has few.
- In the court and in the palace it is always day, so that everything can be read.

## Where people go at night

Asked on 2026-12-31: "Where do people go at night". Built the same day, and waiting for a yes to go live.

- At dusk everybody puts down what they hold, straightens up and walks to the nearest house. Nobody walks more than 13 seconds.
- Whoever is further from a house sits by a camp fire with up to five others, and so does one in six of those who live nearby.
- In the great cities the streets empty. About one person in thirty has a torch and keeps watch.
- Fishermen stay out with a lamp in the boat. Herdsmen stay with their animals, the border guards at their post.
- At dawn they all walk back and pick up what they left. Nobody appears or disappears except through a door.
- The trick: the work on the land stands still from dusk to dawn (`src/movement/night-clock.js`), the same way as in a raid. So
  each person has one place to leave and to come back to, and `src/movement/going-home.js` can do it for every scene at once.
  Whoever is drawn inside `awake()` (`src/movement/skeleton.js`) stays up.
- Lights that move are given to `shineAt()` in `src/art/moving-lights.js` in every picture.

## Not decided

- The night doesn't follow the story. Going out at night, or sleeping on a court case, could bring it.
- The length of the day and the night, and the colours, are first guesses.

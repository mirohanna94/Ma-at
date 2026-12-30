# Flying to the court

Since 2026-12-30 the camera turns to the scribe (`src/ui/scribe-visit.js`) where the four stones stood.

**Asked for:** the court should be a tangible place in the world, and not a menu that opens. Going to court, the camera flies
past the Nile from wherever it is, without a cut, to the building that stands for the court. It ends facing a wall that has
everybody on it, just as in the court menu. Backing out goes back to the view of the Nile.

**Status:** in the game since 2026-12-29, after a yes.

## How it works now

- The palace was rebuilt with an open gate, a court with columns on the right, and the great wall at the back.
- The people are carved on that wall in the 3D world. You can already make them out through the gate from the river.
- The flight takes about three seconds, and up to four and a half from far away. A tap hurries it. It passes over the royal barge
  and in through the gate.
- From anywhere else, also with all of Egypt in view, the camera comes down to the Nile, turns to face along it and flies
  up the middle just above the sails, with both banks going past, and then turns in through the gate. It was asked to be
  cinematic, looking along the river and not across it. It sees wider down there, and nothing hangs over the picture. From
  the far end of Egypt it takes nine or ten seconds. The way back is straight and quick.
- The same camera follows the royal barge whenever the pharaoh sails, from behind and a little to one side
  (`src/movement/river-camera.js`). Sailing is slower than it was: about eleven seconds from the palace to Thebes, and
  fourteen home at the end of a season. A tap skips it. Making choices on the way was mentioned as a maybe, for later.
- Once the camera stands still, the page lies over the wall, to the pixel, so that people can be pressed as before.
- “Back to the Nile”, Escape, or zooming out with the wheel flies back to the view you left from.

## A quiet map while the camera flies

**Asked for (2026-12-30):** a lot of moving things have been added to the map since, so simplify the movement during the zoom, to
make sure that it always reads well. **Status:** in the game since 2026-12-30, after a yes.

- On the way to the court and the stones, everybody and every boat slows down to about a fifth of their pace, the birds and
  the fish are out of sight, and the thin lines on the water fade. It takes under a second to come and a little longer to go
  (`src/movement/calm.js`), so nothing stops or disappears at once.
- Behind the royal barge the birds, the fish and the lines go too, but people keep their pace, because they stop to watch and
  wave, and other boats have to make way.
- After a tap that takes the view far across the map, people only slow down until it is there.
- No boat fight begins during a flight.
- It also stuttered. In the season of the flood the water sways a little, and every time it did, the boat fight worked out
  all of its splashes again, in every frame. The height of the ground was also measured against every arm of the river for
  everybody on the map. Without both, a frame on the way up the river takes half as much work, and all of the map gains by it.

## The four stones

Asked for after the flight: the stones where the season’s work is given out should be a physical place that you go to as well.

- They stand in a row along the left side of the same court, where the left columns were, with whoever wants something looking
  out from behind them. “Crews” flies in through the gate and turns left to them. Closing goes out the same way.
- What is on them, and the people, are drawn on the 3D stones on the way in and out (`src/ui/draw-stones.js`), and the page lies
  over them while you work (`src/ui/stones-visit.js`). Everything on the page works as before, and stepping closer moves the
  camera closer too.
- Where they stand is a pick that hasn’t been reviewed. A job added to a stone needs nothing here.

## Chosen on the way, not reviewed

- After a talk you are still in front of the wall, so you can see several people without flying each time. Before, every talk
  ended on the map.
- A pharaoh who is away in a city can look at the wall, but sails home before anybody is seen, and then flies in.
- The frame of the menu is gone, and its buttons are cut into the stone.
- A small phone hides the top corners while you are at the wall, to make room.

## Could come next

- The walk through the palace is now a flight too, on a branch: see [palace walk](../palace-walk/).
- Choices to make while sailing.

The path is checked in `tests/court-flight.test.js`, from eleven different views.

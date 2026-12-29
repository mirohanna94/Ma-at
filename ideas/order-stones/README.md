# Orders on stones or scrolls

**Status:** in the game, and since 2026-12-29 the stones stand in the 3D court (see `../flying-to-court/`). The mock-up it came from is
`zoom.html`, `zoom.js` and `zoom.css`.

Decided: you can look at one stone, two, or all four. Whoever has an agenda stands behind the stone they want, at every
distance, so the people aren't fixed to a stone, and a stone can have nobody or two people behind it.

The crews' wall would be split into four, each with somebody from court who wants your people: War (the commander),
Building (a master builder), The land (the vizier) and The desert (a treasurer). It happens in the court room at the centre
of the palace. The four are in front of you as faces, and hallways lead out to the other places.

- `court.jpg`: all four stones at once.
- `stones.jpg`: two up close on a laptop, a full one beside an empty one. The other two show at the edges.
- `scrolls.jpg` and `sealed.jpg`: the same with papyrus, rolled up and sealed with clay after "So be it".
- `phone.jpg`: one stone at a time.

The field of banners stays at the bottom, so there is no stone for farming. Guarding the border and raiding are agreed ideas
that aren't built. The four groups, who stands beside them, what they say and which doorways there are were picked for
the drawings and can change. The mock-up uses people who are
already at court, and hallways that match the palace.

## What was built

- The stones, the zoom and the faces are in `src/ui/court-stones.js` and `src/page/court-stones.css`. The banners are still in
  `src/ui/banner-wall.js`. A laptop starts with four stones and a phone with one.
- War has training and weapon making. Building has the building site, Aswan and the old temple. The land has the canals and
  the vineyards. The desert has gold, copper and refining.
- Who wants what is worked out in `src/rules/agendas.js` from how Egypt is doing: the commander, the high priest, the
  vizier, the governor and the trader. The words are in `src/text/agendas.js`.
- Being given at least one crew makes that person's side at court a little warmer (+1 a season). Being given nobody three
  seasons running makes it colder (-5) and they stop asking for three seasons. Before that they say that it's the third time.
  The vizier and the trader have no side at court, so they only stop asking.
- The four advisers who plan everything are behind "Let an adviser plan it". In the lesson with his father they're open.

`node tools/agendas-over-time.mjs` plays whole games. In 100 games of 24 seasons for each way of playing, 2 to 3 people
want something in a season, and all four stones have somebody behind them in 4 to 16 of every 100 seasons. With the
effects on loyalty switched off, the ends of the games were within 8 points of these, which is about as much as they vary
by chance, so listening helps a little and never decides a reign.

The hallways out of the room lead into the [palace](../palace-walk/). Not built: guarding the border and raiding.

- When a stone has more on it than fits, `fitJobs()` in `src/ui/court-stones.js` makes it smaller step by step, `tight-1` to
  `tight-5` in `court-stones.css`, until every word and banner can be seen. It measures the stone, so new jobs need no
  sizes of their own. On a small phone the last step lets the stone be pushed up.

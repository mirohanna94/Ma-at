# Matters

**Status:** asked for by Yousef, 2026-12-28. The first four kinds are written and tested, and wait for a verdict.

People bring matters to the pharaoh, at court and in the cities. There should be no end of them, or of how they turn out:
plots, but also plenty of peacetime, and sometimes just "this one's stealing, get rid of him".

## How one is made

1. **Who and what** are drawn from lists: who came, who it's about, what it's about.
2. **The truth** is decided in secret. The thief may be greedy, or feeding somebody, or innocent. The person who came to
   tell you may be the thief. The game never says so outright.
3. **You can find out more once**, by asking somebody or having it checked. People lie, and checks can be wrong.
4. **You decide**, or hand it to one of your officials, or leave it. An official settles it the way their own nature
   likes, and a greedy one may lie to you about what they did.
5. **It comes back**, often months later, depending on what you decided and what was true.

So the same thief can end in a stall by the river, five children at your gate, or a floor nobody had looked under.

## Kinds so far

| Kind      | Where            | File                          |
| --------- | ---------------- | ----------------------------- |
| A thief   | Court and cities | `src/matters/thief.js`        |
| A quarrel | Court and cities | `src/matters/quarrel.js`      |
| A favour  | Court            | `src/matters/favour.js`       |
| Peacetime | Court            | `src/matters/small-things.js` |

Mixing keeps one kind fresh for a while, but a player notices the shape in the end. What makes it feel endless is more
kinds, so that is the next job: plots in the cities first, then kinds from [events from history](../events-from-history/).

## Adding to it

- **A quiet visit:** add one to `small-things.js`. It's a few lines and nothing else needs to change.
- **A kind:** copy `quarrel.js`, and add it to `MADE` in `matters.js`. The tests check that every line has the names it
  needs, and that every way of settling it has an ending for every truth.
- `{thief}` is a name, `{he:thief}` is "he" or "she", and `{goods}` is one of the parts.

Rules: `src/matters/matters.js`. The month at court and the city stays call it.

## What is real

- Fat of lion, hippopotamus, crocodile, cat, snake and goat for baldness is from the Ebers Papyrus, about 1550 BC.
- Neighbours swearing before a god, and quarrels over donkeys and walls that last for years, are in the records of the
  tomb builders' village. A scribe checking a delivery and finding the measure wrong is in a letter of about 1080 BC.
- Everything else, all the dialogue included, is invented.

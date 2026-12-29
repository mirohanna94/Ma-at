# Matters

**Status:** asked for by Yousef, 2026-12-28. Yousef approved the theft ("pretty great"). The other kinds and the plots have been rebuilt the same way, and wait for a verdict.

People bring matters to the pharaoh, at court and in the cities. There should be no end of them, or of how they turn out:
plots, but also plenty of peacetime, and sometimes just "this one's stealing, get rid of him".

## How one is made

1. **Who and what** are drawn from lists: who came, who it's about, what it's about.
2. **The truth** is decided in secret. The thief may be greedy, or feeding somebody, or innocent. The person who came to
   tell you may be the thief. The game never says so outright.
3. **You can go on finding out more.** Each answer opens the next question, and what people say depends on the truth. You
   can bring in the other side, ask the neighbours, send upriver for somebody and wait a month, or decide without asking.
4. **You decide**, or hand it to one of your officials, or leave it. An official settles it the way their own nature
   likes, and a greedy one may lie to you about what they did.
5. **It comes back**, often months later, depending on what you decided and what was true.

So the same thief can end in a stall by the river, five children at your gate, or a floor nobody had looked under.

## How it comes back

Yousef wants decisions to be heard of again 1, 3 and 9 months later, more than once, and to depend on what was answered.

- The first time is the `echoes` of each kind. The second, third and later times are in `src/matters/afterwards.js`, by the path that led there: `thief.sack.hungry.0.1` is a theft, sent away, taken for the hungry, then the first answer, then the second. `then` stands for a time when nothing was asked. Each has its own `months`.
- Court events, audiences, nights out and plots use `hearLater("name", [1, 3], facts)`, and the stories are in `src/events/later-events.js`. A story can ask for the next one. Each is told once in a game.
- Yousef wants it to be a fairly high chance, never a guarantee. A story has a 75% chance of beginning, and once it has begun, each later part has a 95% chance, so that most of them play out (`chance` in `src/rules/later.js`, for the whole game). A later one can only come if the one before it did. The exception is when you tell somebody to look into it and report in a month: they always do.
- One person comes back in a month at most. Matters and the rest take turns at going first, so neither waits for ever.
- To add one, write the scene and ask for it from the choice it follows. The tests say so if a path leads nowhere or a story is never asked for.

## Kinds so far

| Kind             | Where            | File                          |
| ---------------- | ---------------- | ----------------------------- |
| A thief          | Court and cities | `src/matters/thief.js`        |
| A quarrel        | Court and cities | `src/matters/quarrel.js`      |
| A favour         | Court            | `src/matters/favour.js`       |
| Short sacks      | Court and cities | `src/matters/short.js`        |
| A will           | Court and cities | `src/matters/will.js`         |
| The god's answer | Court and cities | `src/matters/oracle.js`       |
| A husband home   | Court and cities | `src/matters/husband.js`      |
| A runaway        | Court and cities | `src/matters/runaway.js`      |
| Two nobles       | Court            | `src/matters/nobles.js`       |
| Peacetime        | Court            | `src/matters/small-things.js` |

Mixing keeps one kind fresh for a while, but a player notices the shape in the end. What makes it feel endless is more
kinds, so that is the next job: more kinds from [events from history](../events-from-history/).

The three newest each ask something different, so that they don't feel like another theft. In the god's answer it's the god
who accuses somebody, and he may have been bribed, or tripped. In the husband's return the question is who somebody is. With
the runaway, everybody knows who did it, and the question is why. What there is to see is in `looking-places.js`, and what
comes later still is in `afterwards-more.js`.

## Plots in the cities

Now and then somebody in a city is up to something: emptying the granary, robbing tombs, making spears, forging your seal
or swapping the god's statue. Most months, in most cities, nobody is.

- **Four people could be behind it**, the city's leader always among them. You can see five things about each: tall or
  short, left- or right-handed, incense or onions, a limp or not, a cough or a hum.
- **Each place in the city has one witness**, who noticed one of those things. Any three honest witnesses point to one
  person.
- **Half of the plots have a witness who lies.** Ask why they're telling you, or go back to the same place, and it shows.
- **You accuse somebody.** Right: ask why, and who helped, then put them on trial, send them away, or make them work for
  you. Wrong: the city thinks less of you, the guilty one hurries, and you can say sorry or keep watching.
- **Nobody has to look.** After four to nine months the plot goes off by itself, and you choose what to do about it.

The rules are in `src/matters/plots.js`, and the words in `plots-text.js`. A new scheme is one entry in `SCHEMES`.

## Swearing before the god

Yousef asked for this: when somebody says that they'd swear to it, take them to swear, and be able to talk to them about
what they believe. It works in every matter with somebody accused (the theft, the quarrel, the boat and the will). In the
theft and the quarrel, the accuser can be taken as well, once the accused has sworn. The rules are in `src/matters/oath.js`.

| Who they are   | Lying                             | Telling the truth              |
| -------------- | --------------------------------- | ------------------------------ |
| Very devout    | Can't say it, and owns up         | Steady if brave, shakes if not |
| Fairly devout  | Changes the words, or owns up     | Steady                         |
| A bit doubting | Steady if brave, or changes words | Steady                         |
| Very doubting  | Steady                            | Says it with a shrug           |

A good liar and an honest person say the same words, so an oath is worth only what the swearer believes. What they say about
the god never gives away whether they're lying. A true oath that did no good, or a false one that was believed, can come back
months later.

The accuser can be punished on a guess, right or wrong. In the theft you tell them that you think it was them, and they
answer. In the quarrel the loser can be made to pay, in the boat it's whoever filled the sacks, and in the will all of it can
go to the one who was left out.

## Going deeper

Yousef, 2026-12-28: "this level of depth is the rule not the exception. Even deeper we must go." So a new kind of matter
should have all of this, and not only questions and a judgement.

- **Go and look** (`looking.js`, words in `looking-text.js`): the store, the lane, the boat, the mother's house, or a morning
  at the new job. There's time for two of the three things there. What you find fits the truth, and never proves it.
- **Tell them that you've been.** Somebody with something to hide owns up, or holds on, depending on their sliders.
- **Ask the one who was wronged what they want** (`pleading.js`, words in `pleading-text.js`). Somebody gentle asks you to be
  kind, somebody harsh wants a beating, and somebody grasping has brought a list.
- **Hear the one you've punished, alone.** Then hold firm, make it lighter, or take a bribe from somebody grasping. The
  punished may have told the truth all along. What you did then is what comes back months later, in place of the judgement.

## People who come back

Somebody whom the pharaoh has judged can turn up in a later matter, at least four months on (`familiar.js`, words in
`familiar-text.js`). The one who was accused at a store may be accused there again, a captain may come in light a second time,
and anybody can end up in a quarrel or be left out of a will.

- They remember what became of them: wronged, caught, spared, believed, bribed, or never found out.
- The pharaoh can say so, and then say sorry, ask for the truth, or put it aside. Somebody treated kindly finds it harder to lie.
- The vizier says aloud what everybody is thinking. It proves nothing: being caught once doesn't mean that they did it now.
- Somebody punished wrongly for the second time says so when you hear them alone.

`returning` in `familiar.js` holds how often it happens. Nobody comes back twice from the same hearing.

## Adding to it

- **A quiet visit:** add one to `small-things.js`. It's a few lines and nothing else needs to change.
  An answer can have its own `opts`, and so can an echo, so a visit can go on.
- **A kind:** follow `quarrel.js`, and add it to `MADE` in `matters.js`. It lists the questions in `asks`: who answers,
  what they say for each truth, `when` the question can be asked, and `shows` for the ones that bring the truth out.
  `asking.js` runs it. The tests check that every line has the names it needs, that asking to the end always finds the
  truth, that advice can be followed, and that every way of settling it has an ending for every truth. The theft came
  first and has rules of its own (`thief.js`).
- **Somebody to swear:** list them in the kind's `oaths`: `when` they can be asked, the truths in which it `lies`, the
  `claim` they'd swear to, what they say when they own up (`owns`), and which ways count as `punishedBy`.
- `{thief}` is a name, `{he:thief}` is "he" or "she", and `{goods}` is one of the parts.

Rules: `src/matters/matters.js`. The month at court and the city stays call it.

## What is real

- "As Amun endures, and as the ruler endures, whose power is worse than death" is how people swore, and they named the blows or
  the exile to Kush that they'd take if they lied. The workman Neferabu had it carved that he swore falsely by Ptah, and that
  the god made him "see darkness by day".
- Fat of lion, hippopotamus, crocodile, cat, snake and goat for baldness is from the Ebers Papyrus, about 1550 BC.
- Neighbours swearing before a god, and quarrels over donkeys and walls that last for years, are in the records of the
  tomb builders' village. A scribe checking a delivery and finding the measure wrong is in a letter of about 1080 BC.
- A delivery that came up short because the measuring jar was too big, and a crew who admitted taking three big sacks, are
  in letters of about 1080 BC. Naunakhte really left three of her children nothing, for not caring for her.
- The cat and the goose fat, the draftsman nobody asked for a beer, and the wife who was blind in one eye for twenty years
  come from letters and a story ([events from history](../events-from-history/), 26, 20 and 54). The endings are invented.
- The god carried on men's shoulders, who came forward for yes and went back for no, is from the tomb builders' village. A man
  whom one god had named as a thief went on to others and still denied it. A priest was once charged with bending the answers.
- Officers followed two people who had run away past the last fort, and reported on the tracks in a letter.
- The husband who comes home and isn't known is invented. That a wife could own her house and marry again is real.
- Everything else, all the dialogue included, is invented.

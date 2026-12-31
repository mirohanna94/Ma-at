# Changing palaces

**Status:** in the game since 2026-12-30, after Yousef's "Put them in, put them in." Code: `src/palace/`. How often things
happen: `node tools/palaces-over-time.mjs`.

![Two pharaohs' palaces in the game](in-the-game.jpg)

No two pharaohs live in the same palace. Who lives there, and what the rooms are for, comes from who you're close to and what
you value.

## Asked for by Yousef

- People can ask to move in, so that they can give you better counsel, and you can invite people.
- Somebody you invite can say no, because it's best to keep a distance. If they say yes, it's usually because they like you,
  but it can be because they hate you and you've just given them a chance to harm you.
- The wife's rooms and the children's rooms aren't always in the same place. Without children, that room can become something
  else, such as a library or a shrine, depending on what this pharaoh values.
- You don't decide that yourself. It's brought to you: a devout pharaoh is visited by the high priest, who has a statue and
  would like to place it in the palace.
- How a plotter comes for you follows from the person and not from their job. A coward uses poison. A brave one can sneak into
  your room and stab you.
- The heir can throw people out. The room then stays empty until somebody else moves in.

## Suggested by Claude, and built that way

Yousef said yes to the whole, not to each of these.

- Whoever lives with you can be visited in the evening without using up time in court. That's why it's worth the risk.
- There's only room for two people, so having one close leaves somebody else out, and they notice.
- **Your own room always stays where it is**, and so do the court, the garden and the kitchens. Otherwise you get lost.
- **Who sleeps next to you matters.** The room beside yours is the best one to have. A brave friend there hears the man with the
  knife. An enemy there doesn't have to pass anybody.
- **A room begins as one thing.** The statue stands in a corner of your chambers first. Offerings gather around it, then a
  priest comes every morning, and years later it needs a room of its own. You could have said no at each step.
- A gift can also be a way in: a shrine is a reason for the priest to walk past your bed.
- No more than one change a year, so that each one is noticed.
- An empty children's room stays empty until somebody dares to ask for it, and your wife has something to say about that.
- When somebody is thrown out, a few of their things stay behind, and they remember it.
- The game never says why somebody said yes. Their words are a little too glad, or your wife saw them near the kitchens.

## How it works in the game

- **The rooms.** Your own is always in the middle. The four others hold your wife, the children, a second wife, somebody from
  court, a gift, or nobody. Each pharaoh starts with one of six arrangements.
- **Moving in.** The vizier, the commander, the high priest and the spymaster can ask, or you invite them from your own rooms.
  Whoever is left out may bring it up a few months later. A newborn gets a room even if somebody has to make way.
- **Evenings.** Going to see whoever lives there takes no time. Friends name a plotter if there is one. Enemies say that all is
  quiet.
- **Gifts.** The high priest brings a statue, the vizier scrolls, the commander spears, and each only to a pharaoh who has shown
  that it matters to them. It stands in your own room first, then grows, then asks for a room.
- **Harm.** An enemy in the house takes gold, reaches your cup or comes with a knife, by whether they're greedy, timid or brave.
  A brave friend in the next room, or guards in the yard, can stop the knife. Plots by people who live with you ripen faster.
- **The heir** can put somebody out while you're away, and you can have them brought back.
- **After a death** the people go home. One gift stays for the next pharaoh.
- **Left behind.** Their painting stays on the wall and a few of their things on the floor until somebody else moves in.

In 200 games of six years where every answer is a throw of the dice, a room changes about once in five years, somebody comes
about the house about once a year, and an enemy lives there in 4 of 100 seasons. A pharaoh who says yes sees more of all of it.

## What the game had before

- Loyalty, and who is brave or timid: `src/rules/feelings.js`, `src/rules/sliders.js`.
- Plots: `src/rules/plotters.js`. The timid already send poisoned figs. The brave send somebody with a bow or saw through the
  rail of the barge. The taster only helps against poison.
- Free evenings with the wife, the children and the spymaster: `src/evening/visits.js`.

## The draft

![The draft: two palaces, and one room before and after somebody is thrown out](two-palaces.jpg)

`draft/` puts a different plan of rooms into the real 3D palace and takes the pictures. `draft/make.mjs` says what is in each
room. It needs the test copy's starting script, which isn't in this repository.

The walls in the draft weren't restored yet. The ones in the game are, and `tools/palace-room/README.md` lists them.

# Changing palaces

**Status:** being discussed with Yousef (2026-12-29). Drawn, not built. Nothing of it is in the game.

![Two palaces, and one room before and after somebody is thrown out](two-palaces.jpg)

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

## Suggested by Claude, not ruled on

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

## What the game has already

- Loyalty, and who is brave or timid: `src/rules/feelings.js`, `src/rules/sliders.js`.
- Plots: `src/rules/plotters.js`. The timid already send poisoned figs. The brave send somebody with a bow or saw through the
  rail of the barge. A knife in the night by somebody who lives with you would be new. The taster only helps against poison.
- Free evenings with the wife, the children and the spymaster: `src/evening/visits.js`.

## The draft

`draft/` puts a different plan of rooms into the real 3D palace and takes the pictures. `draft/make.mjs` says what is in each
room. It needs the test copy's starting script, which isn't in this repository.

The new walls are painted copies marked Public Domain (CC0) by The Metropolitan Museum of Art. They aren't restored yet.

| Room          | Its wall                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------- |
| Shrine        | [Userhat kneeling before Osiris](https://www.metmuseum.org/art/collection/search/557802)          |
| The commander | [Hunting from a chariot, tomb of Userhat](https://www.metmuseum.org/art/collection/search/548561) |
| The spymaster | [Foreigners, tomb of Menkheperraseneb](https://www.metmuseum.org/art/collection/search/544600)    |
| Guards' yard  | [Military musicians](https://www.metmuseum.org/art/collection/search/557733)                      |
| Scroll room   | The scribes from the game's own walls (`public/walls/scribes-old.webp`)                           |

# Marrying again

**Status:** asked for by voice (2026-12-29). Built, and waiting for a yes before it goes live. Code: `src/marriage/`. Words:
`src/text/marriage.js` and `src/text/marriage-her.js`.

## What was asked for

- A pharaoh and his wife love each other and have no child. Marrying somebody else for the sake of a child is a decision you can make.
- The child comes, and you don't have the heart to send the first wife away. She's angry, gets part of the army behind her, and
  they come for you. It's "one of the possible plots".
- There are signs, and it can be stopped. Asked to bring up the child, she can mean her yes or not.
- If she wins, you play the throne, so you go on as her. Whether she spares the child depends on her sliders.
- She may rule by herself, or marry. A new husband may want a child with somebody else, and may want her dead, because everybody
  knows what she did to the last one.
- She may adopt a child from the streets, or from another city.

## How it works

- One male heir in four comes to the throne without a child, and he and his wife won't have one. Nobody tells them so.
- The vizier brings it up three times at the most. You can marry again, adopt, or say that you want nobody else. You can also
  talk about it with her first.
- There are three women to choose from. One brings a city closer, one brings the priests, and one is liked by the people. Then you
  choose who tells your wife: you, you once it's settled, or the vizier. It hurts least from you, and most from him.
- The child comes three seasons after the wedding. You can ask your first wife to bring it up, leave it with its mother, or name it
  as your heir at once.
- Her grudge is one hidden number, 0 to 100. It falls when you sit with her and rises when you don't. Over 50, there are three
  signs, two seasons apart: she's polite at supper, her brother in Kush is put forward for a post near you, and a letter is found.
- It can be mended in between. You can swear in court that she comes first, tell her the truth, or give her a house. What works
  depends on what she's like. You can also part from her, and then the second wife takes her place.
- If nothing is done, she comes at night. Her brother's archers make it harder, unless you've kept him in Kush. Before that, she may
  try something quieter, as every plotter does: the timid send poison and the brave don't (`src/rules/plotters.js`).
- If she loses, you decide about her. If she wins, you're her, on the next morning, with no years in between.
- A gentle wife keeps the child in the palace, a harder one sends it to an oasis, and only the hardest has it killed. One who had
  been bringing it up is a step softer.
- On the throne, her brother sits where a husband would. She can adopt, marry one of three men, or go on alone, which the governors
  and priests like less every year. A husband asks for a child with somebody else after three seasons. He has three signs of his own.
- An adopted child brings people with it: somebody from the bakery who had fed it, or a father who now expects favours. If it's the
  dead pharaoh's child, a nurse asks you what to say about him. What you say comes back on the page that opens the child's own reign.

## Whose ideas these are

Yousef's: everything under "What was asked for". Claude's, not ruled on yet: the brother, who tells her, the three signs, the three
ways to mend it, the women and men to choose from, the child kept in the palace after she wins, every number, and every line.

## What simulated games showed

`node tools/marriage-over-time.mjs` plays 400 second marriages for each kind of pharaoh, for 15 seasons.

| The pharaoh                           | Ends in a night attack | Ends in peace | Still undecided | An attack comes after |
| ------------------------------------- | ---------------------- | ------------- | --------------- | --------------------- |
| Never sits with her                   | 78%                    | 22%           | 0%              | 10 seasons            |
| Tells her himself, then forgets her   | 52%                    | 35%           | 13%             | 12 seasons            |
| Sits with her now and then            | 23%                    | 48%           | 29%             | 13 seasons            |
| Tries to mend it once there are signs | 20%                    | 75%           | 5%              | 11 seasons            |

The peaceful ones who are never visited had a gentle, open wife. Answers were chosen at random, so a careful player does better. An
attack isn't always lost either, because it's played on the board like any other.

## What is real

- A stable master under Ramesses XI adopted his own wife, and she later made her servant's three children her heirs.
- Tausret, a pharaoh's widow, ruled alone, and the next pharaoh put his pictures over hers in her tomb.
- In the plot against Ramesses III, a commander of the archers of Kush was among the plotters. That is where the brother comes from.

The first two have pages in the Sebayt. We don't know of a wife who killed a pharaoh and then ruled in his place.

## Left for later

- A room for the second wife. For now you choose between two doors in "The women's rooms".
- Only a pharaoh who is a man starts without a child. A woman who inherits the throne always has children.

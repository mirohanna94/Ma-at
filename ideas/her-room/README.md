# Her rooms

**Status:** the room and the evening were asked for by Yousef, and are built on a branch, waiting for a verdict. The words and
numbers are Claude's picks.

![Her door, her prayer, and the talk](her-room.jpg)

## Decided

- You walk up and hear your wife's prayers from outside her door. Then you can go in and talk to her.
- The room is a historical one, nice enough to playtest in and to show an artist what the game is going for. Human-made
  art replaces it later.
- You can talk about your rulings, Egypt, her home city, her dreams, yours and what she thinks they mean, and people she thinks
  are dangerous. She can be wrong.
- If she's disappointed in you she doesn't want you near her. If she's open she says why, and a good answer or a promise to
  do better can win her back.
- Making love isn't the goal. A lot has to go right, and it doesn't always mean a child. Nothing is shown: the lamp goes out.
- She can turn against you whether or not you ever visit her.

- After seeing her drawn in the chair (2026-12-28): she looks weird, so nobody is shown sitting there. Kneeling with her back
  to you is right, but she isn't praying every time you come. Special graphics for conversations can wait.

## Built

- The prayer is always true, unless she is plotting and guarded. Then it sounds like a festival hymn, and that's the clue.
- Three subjects fit in an evening. Which answers she accepts depends on her character.
- She lets you stay only if she's fond of you, there's no quarrel or grief, and the evening went well. A wife who is plotting
  and guarded says yes anyway. Both are grown up. A child follows about one time in four, and you hear months later.
- A promise to rule better comes back after three months. A promise to take her home comes back after a year.
- The doctor guesses boy or girl with barley and emmer, as in a medical papyrus about 3,500 years old. In the game it's
  a coin toss. A 1963 trial also found that it can't tell boy from girl, though the grain did
  often sprout for women who were pregnant.
- Her room is a space you visit, with nobody drawn in it, and the conversation is like every other one in the game. She's seen
  only from behind, while she prays. She always prays the first time in a reign, then on about a third of evenings, and on
  more than half when something weighs on her.
- A female pharaoh's husband has no room yet, and keeps the talk he had.

Her betrayal needed nothing new. `src/rules/plotters.js` runs every season, visited or not.

The code is `src/events/her-room.js` (what happens), `src/text/her-room.js` (words) and `src/ui/palace-room.js` (the picture).
Pictures: `tools/palace-room/README.md`.

## Not decided

- Whether she leaves the court wall and is only met here. For now you still reach her from the court, and it takes a month.
- The other rooms of the palace, and walking between them.

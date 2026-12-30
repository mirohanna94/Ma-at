# Egypt changing takes center stage

Asked for (2026-12-30): a golden god was given to a temple, and it went up behind the priest while he was still talking. "Our
Egypt changing at the pharaoh's hand should always be a visual priority." It can be skipped by whoever is bored of it.

## The rule

When the pharaoh changes Egypt, the words and the buttons make way, the camera goes there, and the change is watched from its
beginning to its end. Whoever was speaking goes on afterwards. There is always a Skip button, and Escape does the same. If the map
can't be seen just then, because the pharaoh is at court or in a room of the palace, the map waits with it until it can.

## What has a scene now

| Change                                  | What you see                                                                                                                                                                                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A golden god for a temple               | It lies on a sledge at the river end of the way to the temple. Eight men pull it upright with ropes, haul it to the gate while one pours water in front of the runners and one beats time, and push it up a ramp onto its plinth. The city cheers. |
| A finished monument                     | The last stones are laid, and the people nearby come and cheer                                                                                                                                                                                     |
| A monument pulled down                  | It goes stone by stone, from the top. Before, it was gone at once                                                                                                                                                                                  |
| A new statue, sphinx, stela or memorial | The camera goes there and stays until it stands                                                                                                                                                                                                    |
| A channel dug out again                 | The water comes back                                                                                                                                                                                                                               |

The sledge, the water and the man who beats time come from the tomb of Djehutihotep at Deir el-Bersha (about 1850 BC), where a
team hauls his statue.

## How to add another

`src/ui/center-stage.js`: call `rememberEgypt()` before the pharaoh's decision, `noteChanges(before)` after it, and
`await showChanges()` before anybody speaks. Dialogs and seasons do this already, so a new kind of change usually only needs its
own entry in `noteChanges`. The scenes themselves are in `src/center-stage/`.

## Claude's picks, not ruled on

- The golden god takes 32 seconds. The others take 10 to 20.
- In a big city two gods stand at the gate. The first is up already when the scene begins, and you watch the second.
- The golden god always comes by daylight. If it is evening or night, the scene begins the next morning.
- Season changes that nobody decided on, like growing villages, are still only seen on the map.
- Still without a scene: a city that moves.

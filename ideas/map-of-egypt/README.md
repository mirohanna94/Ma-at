# The map of Egypt

**Status:** asked for by Yousef on 2026-12-28, and in the game since 2026-12-29 with Yousef's yes.

![Before and after](before-and-after.jpg)

## Asked for

The Delta wasn't right, the Fayum and the Red Sea were missing, and the hills stood in the west. They belong in the eastern
desert. The western desert is sandier, with the oases and the Qattara Depression.

## Built

| Place             | How it looks now                                                                                                                                                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Delta         | A green fan from Memphis to the sea, with four arms leaving the main river. It turns to mud and pools in the flood                                                                                                                              |
| The Fayum         | A green basin with Shedet in it and its lake on the far side. A band of desert lies between it and the farmland by the river, and one channel crosses it. Yousef asked on 2026-12-28 whether it should be deeper in the desert, so it moved out |
| The Red Sea       | Its gulf ends near Suez, with Sinai behind it. It can be seen from high up, and by moving the map east                                                                                                                                          |
| Eastern desert    | Stony red hills that get higher towards the Red Sea. They stay clear of the mines, tracks, wells, woods and farms                                                                                                                               |
| Western desert    | Low sand, and long dunes further out. The one hill that's left is the real one across from Thebes, where the pharaohs are buried                                                                                                                |
| Qattara and oases | The Depression in the north, then Siwa, Bahariya, Farafra, Dakhla and Kharga. Settlers go to Kharga while Egypt does well                                                                                                                       |

The names stand on the map in slanted letters and give way to every other name. Nothing happens when you tap them.

## How it's made

- `src/map/waters.js` has the shapes: coasts, arms, lake, oases. `src/map/heights.js` has the hills and the sand.
- No city, building site, mine or field has moved, so older saved games look right. A few farms and trees that stood where an
  arm runs now stand on its bank, and keep their number in their list.
- Shedet moved out with the Fayum. The woods are still laid out around its old place, so no tree changes.
- The river still runs straight, so places off to the sides are drawn nearer to it than they are.
- `tests/lie-of-the-land.test.js` checks that nothing stands in the water.

## Still not like the real map

- Abydos is south of Thebes in the game, and really lies north of it.
- The palace at Tanis is on the west bank, and Tanis was in the east of the Delta.
- The pyramid site called "The edge of the lake country" is south of Herakleopolis. The real one, Hawara, is beside the Fayum.

Moving these would move farms and woods in saved games, so that's Yousef's choice.

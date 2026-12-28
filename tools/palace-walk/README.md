# Pictures of the palace

No generative AI was used. The palace is a 3D model, and the only paintings in it are the museum's.

The walls come from `public/rooms/`, and `tools/palace-room/` makes them. Draw the palace again whenever one changes.

1. `python scene.py shape=wide out=<folder>/wide.png`, then the same with `shape=tall out=<folder>/tall.png`. Each takes
   several minutes. Add `samples=16 size=0.5` for a quick look. It needs the Python package `bpy`.
2. `python finish.py <folder>` puts both pictures in the game, with where each place is. Then run `npm run format`.

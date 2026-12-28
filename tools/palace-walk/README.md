# Pictures of the palace

No generative AI was used. The palace is a 3D model, and the only paintings in it are the museum's.

1. Download the pictures listed in `ideas/palace-walk/README.md` from the Met, and name each by its number in the link,
   such as `548566.jpg`.
2. `python panels.py <that folder>` cuts the walls that fill the screen. Her wall is made by `tools/palace-room/`.
3. `python scene.py shape=wide out=<folder>/wide.png`, then the same with `shape=tall out=<folder>/tall.png`. Each takes
   several minutes. Add `samples=16 size=0.5` for a quick look. It needs the Python package `bpy`.
4. `python finish.py <folder>` puts both pictures in the game, with where each place is. Then run `npm run format`.

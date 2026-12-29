# Wildlife

Asked for by Yousef on 29 December 2026: more wildlife around the map wherever it can be added, birds that like certain areas,
and birds that match the look of the rest of the game better. For the court case about the loud hippos there also had to be
"some sort of body of water where you can actually see hippos". Built on a branch, waiting for a verdict.

![The pool, the river, the lake, birds on the bank, hippos and crocodiles up close, and the coast](on-the-map.jpg)

## Who lives where

| Where                 | Who                                                                                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The banks of the Nile | Herons, ibises, geese with goslings, kingfishers that hover and dive. Crocodiles from the Fayum southwards, only where nobody comes to the water                                                        |
| The arms of the Delta | Ducks, most of them at planting time                                                                                                                                                                    |
| The lake of the Fayum | Pelicans that fish in a row, ducks, flamingos, crocodiles on the shore                                                                                                                                  |
| The coast             | Flamingos in the shallows, pelicans                                                                                                                                                                     |
| The desert            | Gazelles, ostriches, jackals, two prides of lions far in the south                                                                                                                                      |
| The eastern hills     | Ibexes                                                                                                                                                                                                  |
| The far south         | Hippos in the river                                                                                                                                                                                     |
| The sky               | Kites over the cities, a falcon over Edfu, vultures over the cliffs at Nekheb and over cities in despair. Cranes, storks, ducks, geese, pelicans and flamingos pass over, different ones in each season |

Birds fly up when the royal barge comes. Crocodiles slide into the water and river hippos go under. The old ibises, vultures and
gazelles were made of boxes, and have been replaced with rounded shapes like those of the farm animals.

## The hippos' pool

It's on the east bank just north of Thebes, on the side of Coptos, with a short channel to the river. Six hippos live in it: a big
one, four more, one of them a mother, and her calf. They float, yawn, go under and come up somewhere else. When the pharaoh has them
driven out (`state.hippos` is `"gone"`) they go under and don't come back. The place is `HIPPO_POOL` in `src/map/waters.js`.

It moved one wild tree across the road and took one garden plot and one place on the bank. All farms, ditches, yards and cities keep
their places and numbers, so saved games are safe.

## What is known, and what is a guess

- Hippos lived in the Egyptian Nile until the early nineteenth century
  ([The Met](https://www.metmuseum.org/essays/hippopotami-in-ancient-egypt)).
- Elephants, giraffes and oryxes had gone from Egypt long before the game begins, so they aren't here. Lions are still in pictures up
  to about the 20th Dynasty, just before it, so there are only a few
  ([Yeakel and others, 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4210013/)).
- Flamingos at the coastal lakes, kites over towns, vultures and kingfishers are described in
  [Whymper's Egyptian Birds](https://www.gutenberg.org/ebooks/46825), which is from 1909. That they lived in the same places three
  thousand years earlier is a guess.
- Which birds pass over in which season is from general knowledge, and hasn't been checked in a source.
- Claude's pick: the kinds, how many there are, their exact places, the pool's place and its six hippos.

## Not done

- Not tried on a real phone. From furthest away, a frame takes about 0.5 to 1.3 thousandths of a second longer to prepare on a test
  machine, and draws about a tenth more triangles.
- Nobody hunts them, and no choice in the game changes them, apart from the hippos in the pool.
- When Thebes grows to its true size (another branch), birds on that stretch of bank have to make way for its houses.

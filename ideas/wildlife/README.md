# Wildlife

Asked for by Yousef on 29 December 2026: more wildlife around the map wherever it can be added, birds that like certain areas,
and birds that match the look of the rest of the game better. For the court case about the loud hippos there also had to be
"some sort of body of water where you can actually see hippos". The same day they asked for better looking animals, for the other
land animals ("Horses? Cats and dogs?"), and for "different cycles of activities for different seasons". Built on a branch, waiting
for a verdict.

![The hippos' pool, horses, sheep, flamingos, ibexes and lions, each in the flood, at planting and in the harvest](on-the-map.jpg)

## Who lives where

| Where                 | Who                                                                                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The banks of the Nile | Herons, ibises, geese with goslings, kingfishers that hover and dive. Crocodiles from the Fayum southwards, only where nobody comes to the water                                                        |
| The arms of the Delta | Ducks, most of them at planting time                                                                                                                                                                    |
| The lake of the Fayum | Pelicans that fish in a row, ducks, flamingos, crocodiles on the shore                                                                                                                                  |
| The coast             | Flamingos in the shallows, pelicans                                                                                                                                                                     |
| The desert            | Gazelles, ostriches, jackals, foxes, hares, a few striped hyenas, two prides of lions far in the south                                                                                                  |
| Beyond the farms      | Horses with a chariot, flocks of sheep, pigs. Cattle, goats and donkeys were there already                                                                                                              |
| Where people live     | Dogs and a cat at every living city and town, dogs at the herders' camps, a cat at each threshing floor                                                                                                 |
| The eastern hills     | Ibexes                                                                                                                                                                                                  |
| The far south         | Hippos in the river                                                                                                                                                                                     |
| The sky               | Kites over the cities, a falcon over Edfu, vultures over the cliffs at Nekheb and over cities in despair. Cranes, storks, ducks, geese, pelicans and flamingos pass over, different ones in each season |

Birds fly up when the royal barge comes. Crocodiles slide into the water and river hippos go under.

## What each does in each season

When the season turns, an animal walks over from the one to the other (`bySeason` in `src/movement/wild-steps.js`). Young grow in.

| Who                  | Flood                              | Planting                     | Harvest                           |
| -------------------- | ---------------------------------- | ---------------------------- | --------------------------------- |
| Hippos               | Mostly under water                 | Two come out to graze        | Close together, mouths wide open  |
| Crocodiles           | Drift along the edge               | Lie in the sun               | Some guard a nest with hatchlings |
| Ibises               | At the water's edge                | Follow the plough            | At the water's edge               |
| Geese, ducks         | A few ducks                        | Goslings, most ducks         | Goslings                          |
| Flamingos            | Feed                               | March together               | Nests of mud, grey chicks         |
| Gazelles             | Lie down, the male goes round them | Big herd that runs           | Fawns                             |
| Ibexes               | Lie down                           | Two males clash their horns  | Kids                              |
| Ostriches            | Eggs                               | Dance                        | A row of chicks                   |
| Lions                | Sleep                              | Creep forward in a line      | Cubs                              |
| Jackals              | Look for leavings                  | Howl in pairs                | Pups                              |
| Foxes, hyenas, hares | Sleep                              | Fox jumps on mice, hares box | Young                             |
| Horses               | Eat cut fodder                     | Two pull a chariot           | A foal                            |
| Sheep                | Eat cut fodder                     | Tread seed into the ground   | Stubble, lambs                    |
| Pigs                 | Wallow                             | Dig about                    | Piglets                           |
| Dogs, cats           | Sleep in the shade                 | Out and about                | Dogs bark, cats hunt mice         |

## How they look

People were drawn smooth and the animals flat and angular, which is why they didn't match. All animals now have rounded bodies, coats
with a paler belly, eyes, knees that bend, and can lie down. Each is made three times, for close by, further off and high up
(`src/art/animal-body.js`, `beast-models.js`, `bird-models.js`). Every cow, goat, donkey and dog on the map uses them.

## The hippos' pool

It's on the east bank just north of Thebes, on the side of Coptos, with a short channel to the river. Six hippos live in it: a big
one, four more, one of them a mother, and her calf. They float, yawn, go under and come up somewhere else. When the pharaoh has them
driven out (`state.hippos` is `"gone"`) they go under and don't come back. The place is `HIPPO_POOL` in `src/map/waters.js`.

It moved one wild tree across the road and took one garden plot and one place on the bank. All farms, ditches, yards and cities keep
their places and numbers, so saved games are safe.

## Animals that attack people

Yousef (2026-12-29): "Animals can also attack people working in the fields or the mines, even circling around city walls / More
reason to keep at least a small army during peace time". Built, waiting for a verdict. The rules are in
`src/rules/animal-attacks.js`, the words in `src/text/animal-attacks.js`, the map in `src/movement/animal-attacks.js`.

- **Where:** crocodiles in the flooded fields, hippos in the young barley, hyenas on the threshing floors, lions at the mines, the
  quarry and round the walls of a city.
- **Why soldiers help:** every season without soldiers in Egypt makes the animals bolder. One company keeps its own city safe and the
  next one a little safer. Men in the barracks and guards at the border help too. An army that is abroad helps nobody.
- **With soldiers** the animals are driven off, usually without anybody dying. **Without**, ten or twenty die, people there grow
  unhappy, and the city's leader asks for help: send soldiers, hunt them yourself (you may be hurt), pay hunters, or wait.
- **What simulated games showed** (`node tools/attacks-over-time.mjs`, twenty years, 60 games each): with nobody, about 10 attacks
  and 150 dead. With one hundred in the barracks, about 3 attacks and 25 dead. With three hundred, 2 attacks and 5 dead. The first
  hundred matters most, because the animals stay shy, so a small army is enough.
- **Sources:** the [Satire of the Trades](https://worldhistory.org/article/1074) is about a washerman and a fisherman beside the
  crocodiles, and Amenhotep III told of the lions that he had killed on
  [scarabs](https://www.liverpoolmuseums.org.uk/artifact/lion-hunt-scarab-0). Herdsmen singing against crocodiles is from general
  knowledge. Lions at mines and round city walls are made up.
- Claude's picks: all numbers, the four answers and every line.

## Knees

Yousef (2026-12-29), on the ibexes: "The ibex rearing has straight knees, looks vexing", then "Similar logic to all creatures". So
every leg has a joint that bends as it is lifted, also the heels of birds. Rearing and jumping animals fold their front legs.

## What is known, and what is a guess

- Hippos lived in the Egyptian Nile until the early nineteenth century
  ([The Met](https://www.metmuseum.org/essays/hippopotami-in-ancient-egypt)).
- Elephants, giraffes and oryxes had gone from Egypt long before the game begins, so they aren't here. Lions are still in pictures up
  to about the 20th Dynasty, just before it, so there are only a few
  ([Yeakel and others, 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4210013/)).
- Flamingos at the coastal lakes, kites over towns, vultures and kingfishers are described in
  [Whymper's Egyptian Birds](https://www.gutenberg.org/ebooks/46825), which is from 1909. That they lived in the same places three
  thousand years earlier is a guess.
- Horses came with the Hyksos, belonged to the rich, and mostly [pulled chariots](https://www.thecollector.com/horses-ancient-egypt/),
  so only the pharaoh’s own riders sit on one here ([horses](../horses/)). Most homes [had a cat](https://www.worldhistory.org/article/875/pets-in-ancient-egypt/) against rats and
  snakes, and dogs hunted and kept watch.
- At the flood herds went to higher ground and got fodder, and pigs and sheep were
  [kept widely](https://the-past.com/review/books/a-view-from-the-herd-cattle-sheep-goats-and-pigs-in-pharaonic-egypt/).
- Ibexes [clash from October to December and have kids in May and June](https://animaldiversity.org/accounts/Capra_nubiana). Dorcas
  gazelles [mate in autumn](https://animaldiversity.org/accounts/Gazella_dorcas). Nile crocodiles
  [nest in the dry season and guard the nest](https://ielc.libguides.com/sdzg/factsheets/nile_crocodile/reproduction).
- Guesses: the seasons of all other animals, above all lions, hyenas, foxes, hares, ostriches and flamingos. In the game most young
  come in the harvest, because that is simplest to read. Foxes, hares and striped hyenas are from general knowledge.
- Which birds pass over in which season is from general knowledge, and hasn't been checked in a source.
- Claude's pick: the kinds, how many there are, their exact places, the pool's place and its six hippos.

## Not done

- Not tried on a real phone. On a test machine a frame takes about 0.3 to 1.6 thousandths of a second longer to prepare than before
  there was any wildlife, and draws about a third more triangles.
- Mongooses and baboons, which were also kept, aren't here.
- The animals that wander on the map are not the ones that attack, and no choice changes them, apart from the hippos in the pool.
- When Thebes grows to its true size (another branch), birds on that stretch of bank have to make way for its houses.

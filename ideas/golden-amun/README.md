# The golden Amun

The god that stands at Thebes was made of blocks. Now he is modelled on a real gold statue of Amun from about the time
the game begins.

![Before and after](before-and-after.jpg)

**Asked for:** a model for a temple statue in the game, based on a real statue.

**The real one:** [Statuette of Amun](https://www.metmuseum.org/art/collection/search/544874), solid gold, 17.5 cm tall,
about 945-721 BC. The Metropolitan Museum of Art, New York, 26.7.1412. The museum marks its photographs Public Domain.

**How it was made:** measured off the museum's front, back and side photographs, then shaped in code. No AI art, and no
scan. Two missing pieces are put back: the tall plumes of the crown, of which only the roots are left, and the toes of the
left foot. The plumes follow how Amun is usually shown, so their height is a guess.

**Verdict from Yousef:** "Great statue model. Will want to see more of these." They asked for the broken neck to look hacked
off and not cut, and for it to happen in riots.

**The hacked neck:** jagged pale stone with torn gold round it, and pieces at his feet. The game treats him as gold over
stone, so there is something to break. The real one is solid gold.

![Hacked](hacked.jpg)

**Riots:** if a city throws out its leader and also hates the pharaoh, the crowd takes the god's head for its gold. You can
ask their new leader about it, the god is less pleased with you, and you can pay for a new statue. Before this, only an
heir's own men could do it. Rules: `src/rules/statue-damage.js`. It works for the gods of all nine cities.

**Invaders:** nobody invades a city in the game yet. Yousef decided on 28 December 2026 that foreign enemies should march on
your cities rarely, and with a warning first. A city lost to them has its god hacked, which `src/rules/statue-damage.js` can
do once invasions are built.

## The other eight

Yousef asked for more, so all nine gods are now modelled.

![Eight gods beside the real ones](eight-gods.jpg)

| City          | God      | The real statue                                                                                                        |
| ------------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| Bubastis      | Bastet   | [Bronze cat](https://www.metmuseum.org/art/collection/search/544118), 332-30 BC                                        |
| Memphis       | Ptah     | [Lapis lazuli Ptah](https://www.metmuseum.org/art/collection/search/549169), about 945-600 BC                          |
| Abydos        | Osiris   | [Wooden Osiris](https://www.metmuseum.org/art/collection/search/925594), 945-721 BC                                    |
| Hermopolis    | Thoth    | [Faience Thoth](https://www.metmuseum.org/art/collection/search/544092), 332-30 BC                                     |
| Edfu          | Horus    | [Bronze falcon](https://www.metmuseum.org/art/collection/search/570717), 664-30 BC                                     |
| Elephantine   | Khnum    | [Seated ram god](https://www.metmuseum.org/art/collection/search/552738), 664-525 BC. The museum thinks he may be Amun |
| Sais          | Neith    | [Bronze Neith](https://clevelandart.org/art/1942.775), 305-30 BC, Cleveland Museum of Art                              |
| Herakleopolis | Heryshef | Put together from the others. One gold Heryshef is known from his temple, but no free photograph was found             |

The Metropolitan Museum marks its six public domain, and Cleveland marks Neith CC0. Put back or added: Osiris's side plumes, Horus's cobra and
feathers, Neith's staff, the flat horns and the cobra of Khnum, and Bastet's collar.

Code: `src/art/gods.js`, placed by `src/art/city-models.js`. The model is `src/assets/amun-model.js`, made by
`tools/statues/amun.py`, and the others are in `src/assets/gods-model.js`, made by `tools/statues/gods.py`. He appears when the player gives Thebes a statue, and loses his head to an heir or a crowd.
People now walk round the statue in front of a city, and not over its plinth.

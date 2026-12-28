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

**Proposed next:** the other eight golden gods are still blocks. Each could follow a real statue in the same way.

Code: `src/art/amun.js`, placed by `src/art/city-models.js`. The model is `src/assets/amun-model.js`, made by
`tools/statues/amun.py`. He appears when the player gives Thebes a statue, and loses his head to an heir or a crowd.
People now walk round the statue in front of a city, and not over its plinth.

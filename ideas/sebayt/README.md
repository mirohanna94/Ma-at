# The Sebayt

A book inside the game about the real Egypt, like the Civilopedia in Civilization. Every page says what is real, what is a
good guess and what was made up, and names where it was checked.

## Asked for

- A book with all the information about the real things in the game, that says "this is fake, this is real".
- Its name is whatever the Egyptians would have called an encyclopedia.
- It should look more stylized.
- The scribe's stories stay out of the book until he has told them in that game. A new game hides them again, and no other
  page may give one away.

## The name

No Egyptian word for an encyclopedia was found. The nearest thing is a list of 610 things that exist, by the scribe
Amenope, from about the time the game begins. It calls itself a teaching, which is _sebayt_ in Egyptian.

Egyptologists say it "seb-ah-eet", or "seb-ite" when it's said fast. That is a custom, because Egyptian vowels weren't
written. In Coptic, which has vowels, the word is _sbo_.

## The look

- A wall was sketched in red, then carved, then painted. So what is real has a scribe who is carved and painted, a good
  guess has the same scribe carved but bare, and what was made up has only his red sketch.
- The list is a set of registers. People from the court's wall stand on a ground line, and the pages are ruled below them.
- New pages are in red, the colour scribes used for what mattered.
- The word sebayt is spelled out in signs under the title and down both sides of the wall.

## Proposed, and built to try

- The book opens from the corner menu. It is one big stone, like the other menus.
- Eight pages are open from the start. The rest open when somebody mentions the thing, and stay open in later games.
- The first time a page opens, a quiet line under the answers leads to it.
- Pages show the real tomb paintings that the game already has.

## Adding a page

Add it to `PAGES` in `src/text/sebayt.js`. Check every fact in the `real` part, and name the source. When something new goes
into the game that a player might wonder about, give it a page. Say so plainly when nothing could be found: the royal
taster is an example.

## Found while checking

- No Egyptian record of a royal food taster turned up. The certain ones are Roman.
- The scribe says that a doctor was in the plot against Ramesses III, and that Pepi II outlived his sons. Neither was in
  the sources that were checked. The pages say so.
- The word Medjay drops out of the records after the dynasty that ends as the game begins.

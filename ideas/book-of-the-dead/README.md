# The Book of the Dead

You sit down in the House of Life and unroll a real Book of the Dead with your hands, with its own pictures and words.
Reading it changes who the pharaoh is.

**Status:** asked for, with everything below except where it says "Claude's choice". Built on a branch, waiting for a
verdict.

## What was asked for

- The real pages, with the drawings and the actual words, to go through by hand. It was a scroll, so you unroll it.
- It is kept in a holy place, and moving it is a big deal.
- Several parts to look at, and you can leave whenever you like. Nobody has to reach the end.
- Reading moves the pharaoh's own sliders.
- A child comes in and wants to play. You go, or say no, or read together, and it moves the child's sliders too.
- A scroll of the pharaoh's own, put together from real pictures that you choose, with the name written in the gaps.

## What is real, what is a guess and what is made up

**Real**

- The scroll. It was made for Nauny, who sang for Amun at Thebes and was buried in about 1050 BC, twenty years into the
  game. It is 5.2 metres long. Metropolitan Museum of Art 30.3.31, public domain:
  https://www.metmuseum.org/art/collection/search/548344
- The words. E. A. Wallis Budge's translation of 1901, which is out of copyright, and for chapter 125 his later booklet:
  https://archive.org/details/bookofdeadenglis0001unse (and 0002, 0003) and https://archive.org/details/8bkdd10
  Only his brackets and line numbers are left out.
- The House of Life at Abydos, and that Ramesses IV had an inscription put up there about going through the writings of
  Thoth in it: https://www.ucl.ac.uk/museums-static/digitalegypt//museum/houseoflifesources.html (number 14)
- Scrolls made in advance with the name added later, sometimes misspelled or forgotten, as in the famous scroll of Ani:
  https://en.wikipedia.org/wiki/Book_of_the_Dead
- There was no single holy copy. People chose their own chapters. The number each chapter has is modern.
- The magician who told Khufu that he wouldn't be the one to bring him the secret of Thoth's rooms is from an old tale.

**A good guess**

- The English comes from other scrolls with the same chapters, matched to Nauny's pictures by what they show. Nobody has
  checked it sign by sign against the columns under them.
- That living people read these scrolls in the House of Life. They were copied there, but most that we have come from graves.
- About half of the scroll was photographed only in grey. Those stretches have the colour of the papyrus and ink of the
  rest, and the brown border carried through, so any green or red paint in them doesn't show.
- How each royal name is spelled in signs.

**Made up**

- That Nauny's scroll was ever at Abydos, the keeper and everything people say, the festival that went wrong, and moving
  the scrolls.
- In a scroll of your own, the columns under the pictures are still the ones from Nauny's.

## How it works

- `src/events/house-of-life.js` has the scenes, `src/events/reading-with-a-child.js` the child, and `src/rules/books.js`
  where the scrolls are. The words are in `src/text/house-of-life.js` and `src/text/coming-forth.js`.
- The part you look at for longest pulls on the pharaoh a little, and what you then say about it pulls more. Two or three
  readings change a slider by a step. A pharaoh who has stopped believing only doubts more. (Claude's choice)
- The child says one line and gets one answer, and then it is over. They come in the first time a pharaoh reads, and after
  that about three times in ten. The first version had them ask questions about the pictures, and it was too much:
  "everybody's going to hate the kid".
- A child who reads with you, or who stays to watch, leans towards the gods. One who is sent away leans the other way and
  loves you less. Months later they may bring you a scroll of their own.
- A scroll of your own costs 3 gold, takes four months and has up to four parts, besides the scales. One gap was forgotten.
  Leave it empty, and a child may write their own name in it. (Claude's choice)
- Moving the scrolls to Hermopolis, Thebes, Memphis or Bubastis makes Abydos bitter for years, and pleases the city that
  gets them. It is heard of three times over the next months, and they can be sent home. (Claude's choice)
- Everything stays with the city from one reign to the next.

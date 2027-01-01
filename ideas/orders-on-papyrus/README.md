# Orders on papyrus

The season's orders as papyrus scrolls round a scribe on the floor, instead of the four standing stones. **Approved on 2026-12-30
("add scrolls") and in the game**: `src/scribe/`. What follows is how it came about. `draft/` and `table/` are the last draft.

How the game differs from the draft:

- The vizier writes with the game's own rules and leaves about 4,000 sacks in the store. In 60 played games the grain ran out in 1 to 2
  of every 100 seasons, the same as with the old advice. Without that reserve it was 3.
- A wish that you tell the vizier is carried out: a canal is begun, or people are sent to the building, the gold or the soldiers.
- A crooked vizier writes that one group digs for gold, sends more and keeps what they bring. See below for what you can do about it.
- Left out: the family's evening wishes, and dragging seals. You touch a seal and then the work.
- The palace is reached from the court, not from beside the orders.

The draft: https://claude.ai/artifact/9yA6qYX6MYMp1BbybrzVWM or open `draft/index.html` through a small web server.

## Catching a crooked vizier

Yousef (2026-12-30): confront them, then forgive, dismiss or put them on trial, "or just full on execute with no trial". In the game:
`src/events/crooked-vizier.js`. "You're hiding something" is always among the things you can say to the vizier, and the answers you can
give are always the same, so nothing gives away whether you're right.

- **Forgive:** more than half of the gold comes back quietly, and they behave for three years.
- **Dismiss:** they go, and take the gold along.
- **Trial:** the scribe reads out the truth to the whole court. All of the gold comes back, or the commander's letter is found, or
  you've shamed somebody who did nothing. Then you decide.
- **Execute with no trial:** it frightens the court, and only months later do you hear whether you were right.

## Making it less cluttered (second idea chosen, 2027-01-01)

Yousef asked for the work page to be less cluttered, and for ideas. They chose the second one only.

1. Only work that somebody does is written out. The rest is one quiet line of names, and touching a name opens it.
2. Icons and numbers in place of sentences, as on the tablet at the top. The words come when you touch a place.
3. The vizier's page first: what changes this season in a few lines, to seal at once. The scrolls open only to change something.

They asked for three more things. Each job keeps a sentence that says what it is. Pointing at a job gives the exact implications
in words (a phone: touch the job). And a plan that will starve people is counselled against, but you can go ahead with it.

Built as a rough version: the numbers and sentences are in `src/scribe/sheet.js` (`redInk`, `exactly`), the words in
`src/scribe/text.js`, and the vizier's warning in `src/scribe/vizier.js` (`warning`). The vizier warns whenever the grain runs out
before the harvest, and never lies about that, whoever they are. There's no warning in the childhood lessons or the first morning.

## Why

Yousef said that the stones look like a menu in disguise, that the etching at the top of them doesn't look good, and that
the winged sun is good. The picture in mind was something taller, with hieroglyphs written down it, that moves. They asked
for papyrus with handwritten ink, where a sign looks like it's being written when you put it down.

They liked the first version. They weren't sure about pulling it sideways on a laptop, or about the pieces of stone that stood
for the cities (which looked like ripped paper), and it didn't show what anything costs. Whether papyrus or stone is better
is still open. Then they asked for the seals to change with what a city's people specialise in.

About the second version they said that the resource is spent where you place people, so that part should stay in your hands.
They asked to see how many workers each city has, and for the grain to go down each time you take somebody away, more in a
green place than in a dry one.

The third version was bad on a phone, and "you completely forget what you saw on one scroll when you look at the next". They
asked for real scrolls on a table that you zoom up to: five of them, the cities and the four kinds of work. "Typically you see
2 scrolls: the cities scroll, and the scroll with the orders you're working on", and then all of them next to each other before
you finalize. The special work of a guild is on the scrolls only while that guild is active. At least one of its groups has to be
there, and others can help, "as if they're being directed by the experts".

About the fourth version they said that you couldn't see how many units each city has or which one you're moving, that every working
group should have a seal of its own, and that the table had to look a lot more real. They suggested the scribe's office, where you
stand behind your scribe and see the scrolls being taken and opened.

They liked the fifth version's animation, but it was "very, very quick and fluid", and they wanted it more tactile. A city should have
one row: its name, an icon for each group you can move, and the food that they bring in if they stay, going down as you take them
out. Craftsmen should bring in less food than farmers, and nothing should say so: you see it when the grain drops less. They doubted
that a royal scribe would work at a wooden table, and they were right. Scribes are mostly shown cross-legged on the ground, writing
on their laps. The scrolls lie on the ground instead, so that you can read them. They also asked for people from court to come in with
suggestions, in a tone that depends on how they feel about you.

They tried the sixth version on a phone. They didn't know what the seals mean, and wanted a seal to say "Theban builders" when you pick
it up, with a key only for those who ask for it. The scribe shouldn't thump the seals down, but place them gently and press with the
thumb. The papyrus looked too neat to be real, and every scroll should say which season it's for, in hieroglyphs too. The best parts of
the game happen over years and not in moving people about, so the vizier should fill in the scrolls and you'd look them over. You can
ask why, which teaches you the game if the vizier is honest, and shows you a snake in the grass if not. You can also say what you want to
see built one day. Anybody can try to get in your ear, your wife and children too, and what they want depends on who they are.

Of the seventh version they said that "the switching between scrolls has a moment where it looks unconvincing - when the scrolls are
switching hands". Going back to all five, "he grabs 2 and then the third rolls out automatically". They'd rather not have them roll up:
the scribe slides a scroll up "and brings it all the way over", and you see the tops of the others the whole time.

## What the draft does (seventh version)

- You stand behind your scribe, who sits cross-legged on a mat on an alabaster floor. Five scrolls lie in a bow round them, dated in
  red: "Planting, year 3". Touch one and you lean in on two: the cities on the left, and that work on the right.
- **Your vizier has written the plan already** (`table/vizier.js`). You can put your seal on it as it is, or change it. Whoever you
  placed yourself stays there in the next plan.
- **Ask your vizier**, and then touch a seal, a city or any work. An honest one tells you why, with the numbers. One in three wants the
  gold: the scroll says less than two groups really dig up, and says that people won't be missed while the row beside it says how much
  is lost. One in three helps a commander who is turning against you. Kush is said to be coming, but ask about Elephantine, on the
  border with Kush, and it's quiet there. Every lie goes against something that you can see. "Another Egypt" goes through all three.
- **"I'd like to see…"** gives the vizier a big wish: a canal, a temple, a fleet, full stores. The plans then work towards it, and you hear
  what has to wait.
- **Court** (`table/court.js`): at most one visitor a season, and often nobody. Friends may tell you what they saw, never what it means.
- **Home** (`table/family.js`): in the evening, after you've sealed the season, your wife, daughter or son may ask for something. If you say
  yes, it's in the next plan. In the game this belongs in the free evenings (`ideas/night-before-judging/`).
- Each city has a row: its name, a seal for each of its groups, and its heap of grain. Lift a seal out and the grain drops at once. A slip
  of papyrus with their name goes along with it. On a laptop you can also point at a seal. "The seals" opens the key.
- A guild's people grow 0.4 of what farmers do (`CRAFTSMEN_FARM` in `src/rules/city-crews.js`). This is in the game's rules on this
  branch, not live. In a year with a fair flood the harvest comes to 74 where it was 78.
- Guild work is in blue ink, with a blue ring for the experts. The rule comes from the guilds' branch (`claude/project-thread-22hfxf`).
- You never have to wait for the scribe: touch something else, and what's unfinished is finished at once.
- The draft jumps two years after the first season. The sample game has 20 groups, more than a new game does.

Nothing happens yet to a crooked vizier whom you find out, or to a pharaoh who doesn't. The spelling of the dates, like the other signs,
hasn't been checked by anybody who reads Egyptian.

What is real: Khafre's valley temple is paved with alabaster. The palace at Malqata had painted plaster floors, so a stone floor in an
office is borrowed from the temple.

The numbers are the game's own, for one sample sowing season, except for guild work. The harvest is for a normal flood. The coil of
rope is a hundred sacks, as in the game.

Left out: guarding the border, and the real people of the court and the family with their real feelings. Nobody has tried it on a real laptop or phone yet, only in a
browser at those sizes.

## How it's made

- `table/` is the code. `draft/table.js` is made from it, with three.js:
  `npx esbuild ideas/orders-on-papyrus/table/main.js --bundle --minify --format=iife --charset=utf8 --loader:.bin=binary --loader:.glb=binary --outfile=ideas/orders-on-papyrus/draft/table.js`
- `making/strokes.py` turns the signs of Noto Sans Egyptian Hieroglyphs into pen strokes. `signs.txt` lists them.
- `making/numbers.mjs` works out the numbers. Run it again if the rules change: `node ideas/orders-on-papyrus/making/numbers.mjs`.
- `making/seals.py` makes a seal for every group. For more guilds, add them to `drawn`.
- `making/floor.py` makes the floor from photographs of two alabaster vessels.
- `making/scribe.mjs` takes the scribe's body from the people in the game. The hands are the generic hands of the WebXR Input Profiles
  (MIT licence, Copyright (c) 2019 Amazon), with skin, nails and creases drawn by `table/scribe.js`.
- `making/cut.py` and `pictures.py` cut out the pictures. They expect the museum's pictures in `/tmp/pap/dl`.
- The words in hieroglyphs were put together by Claude and nobody who reads Egyptian has checked them.
- Letters: Fondamento (Open Font License).

The faces are the game's own (`public/faces/`). The floor is Egyptian alabaster from the Cleveland Museum of Art (CC0): a flask with a lid
(94064) and a bowl (96313). The other pictures are public domain, from the Metropolitan Museum of Art:

| Picture     | What it is                                                                                              | Object |
| ----------- | ------------------------------------------------------------------------------------------------------- | ------ |
| Papyrus     | A blank sheet, 664 to 332 BC, made lighter, with its holes filled                                       | 550134 |
| Seals       | Seal amulet of blue faience, about 1386 to 1347 BC. Recoloured, and the signs were drawn in by a script | 551390 |
| Tied scroll | Sealing of one of Heqanakht's letters, about 1956 to 1953 BC                                            | 572490 |
| Palette     | Palette of Smendes, High Priest of Amun, about 1000 BC                                                  | 545113 |

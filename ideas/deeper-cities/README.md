# Deeper cities

Each city has one thing no other city can give you. You have to go there and ask. While you have it, the city does
without it. If the city turns against you, you can lose it.

**Status:** the direction is approved: one special thing per city, and much more depth. The details below are proposed.
Memphis, the months and the stay in a city can be tried on a branch.

## Why

Today the nine cities have different leaders, people and gods, but the choices in them are nearly the same: a gift, bread,
wine, tax, a trade. Losing one costs a little tax at harvest, so it hardly matters which city you visit.

## Memphis: the master masons (built, to try)

- With a building under way, sail to Memphis and ask for the master masons. If things are good there, they come, and
  the building rises half as fast again. If things aren't, the leader says they're busy, and that is all the player is told.
- While they're away, Memphis slowly grows less happy. They go home when the building is finished.
- If Memphis turns against you first, they want to go home. You can let them go, send bread to their families, or
  forbid them to leave. Masons who are kept by force carve what they think of you low on the back wall.

The numbers are a first guess. The code is in `src/rules/masons.js` and `src/text/masons.js`.

## Cities become what you make them (proposed backbone)

A city grows or fades over generations with what you do there, and the heir inherits it. Later: cities are jealous of each
other, and the leader, the priests and the people of a city each tell you their own side.

## The season in months (approved, built)

Three audiences in a season never read right. An Egyptian season was four months, so each month is spent at court, with
the workers or in a city. At court two matters are waiting: you settle one, and choose who handles the other or leave it.
The matters are in [Matters](../matters/). The code is in `src/rules/time.js` and `src/rules/court-month.js`.

### Talking it over at home (built, waiting for a verdict)

Yousef suggested that the pharaoh's wife could give her opinion on matters, and then asked whether there's a precedent for
it during court. We found none for a public hearing. In private there is: around 1080 BC a general wrote to three people,
Nodjmet among them, to have [two Medjay investigated](https://papyrus-stories.com/2022/08/23/death-by-nile/). So the
pharaoh can put off a judgment until the morning and hear what their partner would do that evening. How warm the partner is
decides how it goes, and taking or ignoring the advice is remembered. The partner can also be sent a matter to settle. Only
the theft has advice so far. The code is in `src/rules/evening-talk.js` and `src/text/evening-talk.js`.

### The chief of the Medjay (built, waiting for a verdict)

Yousef decided that the game says Medjay, not police or guards, and that their chief introduces them by coming to court
without living there. He lives across the river from Thebes, near the royal tombs, and comes once a year in the season after
the flood. The pharaoh already knows who the Medjay are, so after the first visit a
child asks who that strange man was, and the pharaoh's wife explains. Later he brings grain that never came, footprints below the
tombs, or two of his own men who spoke against you, which is the case in the real letter above. Leave his men hungry and one
of them may be among the tomb robbers. While he's at court he can be sent to settle a matter. The first chief is Sermontu, a
real one from the letters. Records stop using the word soon after our game begins, but we keep it. The code is in
`src/rules/medjay.js` and `src/text/medjay.js`.

## A stay in a city (built, waiting for a verdict)

- A month is about three weeks there. Each week you pick one place: the leader's house, the market, the temple, the quay,
  where the children learn, or the back streets after dark in a borrowed cloak. You can stay another month.
- One child can come. They love or hate a city because of their own nature, and it goes in their book. If they rule one
  day, the city remembers, and is warmer or colder to them.
- A leader has something new for you to decide each year, and you can ask two questions about it first. Each city has three
  of its own, which come up once, and only one in each reign. Mixed in with them are eight that could happen in any city, and each of those then stays
  away for three reigns. The code is in `src/text/cities.js` and `src/text/city-problems.js`.
- You can spend a week where the children learn, which was Yousef's idea. Most children learned their parents' work beside
  them, and each city has its own: masons at Memphis, weavers at Sais, granite cutters at Elephantine. A few boys went to a
  [school beside a temple](https://repository.uwtsd.ac.uk/566/1/Education%2C%20Pharaonic%20Egypt.pdf) to become scribes. The
  temple's House of Life copied and kept sacred books, and isn't called a school in the
  [sources we read](https://www.ucl.ac.uk/museums-static/digitalegypt//museum/houseoflifesources.html), so we don't use the
  name. Each week is counted in `taught`. What it changes when they grow up comes with the workforce idea.
- On the last day there you can share your bread with one child. Years later that child comes to court as a successful
  trader, on the way home, with tribute for you or for whoever rules after you. Yousef wrote the speech. The code is in
  `src/rules/grown-children.js`.
- In the back streets, somebody who works for the leader tells you what the leader really thinks of you.
- Now and then there is a plot. People in each place tell you one thing they noticed, and one of them may be lying. You
  can name one of four people, and naming the wrong one costs you.

The code is in `src/events/city-stay.js` and `src/text/city-stays.js`.

## What only each city gives (proposed, apart from Memphis none is built)

| City          | What it's like                  | What only it can give                           |
| ------------- | ------------------------------- | ----------------------------------------------- |
| Bubastis      | Cats, wine and a wild festival  | Cheers up all of Egypt                          |
| Sais          | Weavers who hear everything     | Warns you of plots                              |
| Memphis       | Dust and hammers                | Lends its master masons                         |
| Herakleopolis | The gate on the river           | Can shut out an enemy, or you                   |
| Hermopolis    | Scribes and scrolls             | Finds old secrets, including your family's      |
| Abydos        | The dead                        | Lets you ask your forefathers for a blessing    |
| Thebes        | Gold and priests                | Its god can name your heir in front of everyone |
| Edfu          | Proud falcon people             | Your bravest soldiers                           |
| Elephantine   | The island at the edge of Egypt | Knows the flood before anyone                   |

## Questions for later

- Are there enough problems that could happen in any city? There are eight, and a city visited every year can run out of
  them. Yousef chose to wait with writing more, and to limit a city's own to one in each reign for now.

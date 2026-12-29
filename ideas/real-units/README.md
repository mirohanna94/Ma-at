# Real units

**Status:** approved, and in the game. Code: `src/text/amounts.js` and the top corner in `src/ui/hud.js`.

Bare numbers such as "gold 1" make the economy feel strange. This only changes what is shown. Saved games and rules keep
their numbers.

| Kept in the save | Shown as  | Example                                                                             |
| ---------------- | --------- | ----------------------------------------------------------------------------------- |
| 1 grain          | 400 sacks | 100 people eat 400 sacks a season, which is one sack a month each                   |
| 1 gold           | 10 deben  | 100 people at the mine bring 10 deben a season, nearly a kilogram                   |
| 1 stone          | 10 blocks | Big ones, four to a boat. 100 people at the quarry cut 10 a season, 20 in the flood |
| 1 wine           | 50 jars   | 100 people in the vineyards make 100 jars                                           |

A new game opens with 20,800 sacks, 50 deben, 60 blocks and 100 jars.

**Decided:** wherever somebody names an amount of grain, it is said in hundreds of sacks with the coil, "32 𓍢 of grain" and not "3,200 sacks".

**Decided:** the top corner shows only signs and numbers. Grain is counted in hundreds of sacks, with the Egyptian sign for a
hundred, a coil of rope, after it: 208 𓍢. The words come up under a mouse, or after a tap on a phone. The
pharaoh explains the coil and the signs to his son in [Growing up](../growing-up/).

- **Sacks.** The sack (khar) held about 77 litres. A workman at Deir el-Medina was paid 4 sacks of wheat and 1½ of barley a
  month, and the wheat alone could feed
  [four or five adults](https://egmasterclass.org/blog/what-the-egyptians-ate-in-numbers). So a sack a month each is about right.
- **Deben.** One deben was [about 91 grams](https://www.ucl.ac.uk/museums-static/digitalegypt//weights/weight.html).
- **Is so little gold right?** Yes. [Klemm and others](https://personal.utdallas.edu/~rjstern/egypt/PDFs/CE%20Desert/KlemmAU.JAES01.pdf)
  estimate about 7 tonnes from Egypt's desert in all of pharaonic times. Over 2,000 years, that averages about 40 deben a year.
  200 people in the game bring 60. So 100 deben for each hundred people, our first guess, was too much.
- **Buying grain.** A sack cost [about 2 deben of copper](https://encyclopedia.com/history/news-wires-white-papers-and-books/prices-commodities),
  silver was worth 60 to 100 times as much as copper, and gold
  [twice as much as silver](https://journalpub.escholarship.org/nelc_uee/article/3952/galley/2528/download). So 1 deben of gold
  bought 60 to 100 sacks. The grain ships in the game sell up to 120. Close, and a little generous.
- **Blocks and jars** are our own guess. We found no good source for how much a hundred people made.

Amounts in dialogue and on buttons change in the same way: a line written as "four gold" is shown as "40 deben of gold".

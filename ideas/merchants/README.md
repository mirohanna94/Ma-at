# Merchants, far voyages and tribute

**Status:** the first part is live since 2026-12-31: thriving guilds sell their extra, merchants pay tax on it and may hide some
of it, and copper plates can be sold. The go-ahead for that part came on 2026-12-31. Voyages, luxuries, Punt and demanded tribute are
still only a plan.

## Built

- Weavers, winemakers, papyrus makers and smiths make extra while they are thriving. Each pays about 15 deben of tax a year through
  the merchants, and half as much again if its city loves the pharaoh. The fixed yearly gold went from 50 deben to 10. Cedar and myrrh are
  as before. Rules: `src/guilds/sold-abroad.js`.
- Linen, papyrus, wine and copper plates from the stores sell for half as much again with merchants. Plates bring 15 deben for each ten
  bars, and 22 or 23 with merchants.
- A grasping master hides a third of the tax when there are no good scribes. Scribes find it. Without them, somebody who sold to the
  merchants may wonder, and the harbour can be counted in secret (`src/guilds/sold-abroad-scenes.js`).
- On the map the goods of the thriving guilds are carried from a boat to the merchants' yard, bargained for, and loaded again
  (`src/movement/merchants-trade.js`).
- The merchants have a painted boat of their own (`src/art/merchant-boat.js`), and somebody stands in it who hands every load over the
  side or takes it (`src/movement/boatman.js`). Asked for on 2026-12-31, because the goods floated between the boat and the landing and
  the reed boat was only shades of brown. Goes live once it's approved.
- All numbers and scenes are Claude's picks, and so is the hiding.

## Asked for (2026-12-30)

- If you give the merchants' guild a cedar boat of its own, it can sail to far-off places.
- People from distant places pass through Egypt and bring tribute, or you demand it. Libya, Kush and Canaan can send it too:
  spice, incense and so on.
- Plates and other copper goods bring in gold, and more of it if there is a merchants' guild.
- Merchants make cities richer, so there is more to tax. Collecting and catching cheats stays with the scribes. Having both pays best.
- Guilds feed each other's success, so a good Egypt has as many as possible. A collapse is felt in the same way: it can ruin a
  reign, and the next one puts it right.
- A thriving guild makes extra, maybe more than the pharaoh even sees, and sells it to the merchants. They sell it on, and the
  pharaoh gets taxes and tribute from it (2026-12-31). So merchants earn by what Egypt makes, and not a fixed amount.

## Proposed

- **Selling** (built). Anybody can sell plates, linen, wine and papyrus to a passing ship. Merchants get about half as much again: 45
  deben in place of 30 for the plates from 20 bars of copper.
- **The extra** (built). Only a guild with everything it needs makes any. The pharaoh's share comes to the palace as it does now, and
  the extra never enters the stores. Tax on it is about 15 deben a year for each thriving guild, in place of most of the
  fixed yearly gold, and a city that loves the pharaoh sends tribute on top. Without merchants the extra stays in its town.
- **Hidden sales** (built). Without scribes, merchants can sell more than they admit to. Good scribes notice, and somebody says so.
- **A voyage** is two choices: whether to give them the boat (20 beams of cedar, 20 bolts of linen), and what you'd like brought
  home. It takes about a year. They come home, come late, or are lost.
- **Luxuries** have one use each: incense for the gods and priests, spice for the family and feasts, ebony and ivory for artisans.
- **News from abroad** reaches an old guild before it reaches the spies.
- **Punt** is the great prize, only after generations: the boat is carried over the desert in pieces, and living myrrh trees come home.
- **Tribute** is brought by a land on good terms with a strong Egypt, or demanded. Each demand makes a land colder, and it can
  refuse or march. Visitors are seen walking through the cities, and wait at the door like everybody else.
- **A collapse** spreads about a year at a time, with somebody warning you at each step. Weavers fail, merchants run short of
  linen (wine would do instead), a year later the myrrh stops, and then more people die of a sickness.
- **The oath** to bring new goods to Egypt is kept when something comes home that this Egypt has never seen.

## Waiting for an answer

1. Are merchants the only way to get luxuries from places that aren't on the map?
2. Can demanding tribute too often start a war?
3. Is about a year for each step of a collapse right?

## What is real

- Frankincense and myrrh grow in [southern Arabia and eastern Africa](https://asia-archive.si.edu/exhibition/ancient-incense-trade),
  so Egypt had to bring them in.
- Hatshepsut's ships brought 31 living incense trees from Punt. Ramesses III is the last pharaoh known to
  mention it ([Punt](https://www.worldhistory.org/Punt/)). That page says that the trees grew well in Egypt, which isn't confirmed elsewhere.
- Boats for Punt were built on the Nile, taken apart and [carried about 100 miles to the Red Sea](https://www.pbs.org/wgbh/nova/article/egypt-punt/).
- Traders mostly [worked for temples and rich households](https://journalpub.escholarship.org/nelc_uee/article/3952/galley/2528/download).
  A merchants' guild is made up.
- Rekhmire's tomb shows [men from Punt](https://www.metmuseum.org/art/collection/search/544606) and
  [Cretans](https://www.metmuseum.org/art/collection/search/544611) bringing gifts.

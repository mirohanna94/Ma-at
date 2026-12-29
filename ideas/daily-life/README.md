# Daily life

Asked for on 2026-12-29: people eating beer and bread, walking and laughing, haggling and weighing in markets, carrying
baskets in, unloading ships, and something to do in each season. Built, and waiting for a yes. Smiths and sawing are a piece
of work of their own in [Serious workers](../serious-workers/).

![A market, a boat being unloaded, a meal, dancing at the harvest, a fight between boats and wrestling](daily-life.jpg)

## What people do

- **The market.** Each city has one, with more sellers as the city grows. They sit behind mats with bread, fish, cloth and
  greens, and one pours beer under a canopy. Customers leave their own door with a basket of grain, haggle in turns, and pay
  with the grain. One man lays copper on the scales piece by piece until the beam tips.
- **Goods boats.** One comes to the bank beside the dock every month. Three men carry its load ashore over a plank while a
  scribe counts, load it with what the city sends away, and then sit down to eat. Porters take the goods to the market, where the stack
  of baskets grows.
- **Meals.** Neighbours sit round a mat near their houses with bread and onions, and somebody goes round with the beer. The
  bread runs out as they eat.
- **Walks.** Two people go for a walk together and talk, and now and then they laugh.
- **The flood.** There's no work in the fields, so men wrestle while people watch, and boatmen push at each other with poles.
- **The sowing.** Ibises come down for the seed. Children run at them with clapping sticks, and the birds fly off.
- **The harvest.** Women dance to a flute and clapping in front of a small shrine of Renenutet, the snake goddess of the grain.

All of it stops in a city that is sick, taken by an enemy, or hates the pharaoh. Nothing changes the numbers of the game.

## Where it comes from

- Sellers behind mats, sandals and beer for grain, a seller under a canopy, and stalls on the quay:
  Nicky van de Beek, [Women in the marketplace](https://nickyvandebeek.com/wp/wp-content/uploads/Beek_N_van_de_Saqqara_scenes_Women_in_the_marketplace.pdf),
  about the tombs at Saqqara and those of Ipuy and Kenamun at Thebes.
- Markets on the river bank and grain unloaded at the quay:
  [The Complete Cities of Ancient Egypt](https://erenow.org/ancient/the-complete-cities-of-ancient-egypt/16.php).
- Paying with goods, and why weighing mattered: [Royal Ontario Museum](https://rom.on.ca/fr/node/8998).
- Wrestling, fights between boats, the flute and Renenutet at the harvest are well known from tomb paintings, but no source was read
  for them.
- **Made up:** the places, the numbers, copper as the thing that is weighed, and children scaring ibises with clapping sticks.

## How it works

- `src/daily-life/places.js` finds open ground for each scene once a season, away from houses, walls, trees, rocks, fields,
  water, camps and memorials, and where few trees hide it from the player. A city without room goes without the scene.
- Looking for places and for ways through a town was slow enough to stop the picture when the season changed with the whole map
  in view. It now gets a few thousandths of a second in each picture, and the rest waits for the next one.
- New movements are in `src/movement/poses.js`. People at the market move smoothly from one to the next
  (`eases` in `river-people.js`).
- Along the river a picture takes about as long as before. Everything was measured on a computer without a graphics
  chip, and nothing has been tried on a real phone.
- When the wider Nile goes in, the goods boat and the boat fights need a place from `berth()` in
  `src/movement/river-traffic.js`.

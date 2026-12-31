# Horses

**Status:** asked for by Yousef on 2026-12-29, and built in `src/horses/`. It waits for a verdict, with the wildlife.

Yousef: "Is there something to be said of pursuing horses as a resource then being able to use horses in battle? Rewards you for
successfully farming (to feed horses), for taming horses, and for having good army to train them". Then: "They can be a scouting
mechanic for quicker scouts or for having fewer soldiers more effectively patrol border". And on whether soldiers rode at all: "It's
ok they'll ride".

## How it works

- **Getting them.** Once the granary is well filled, somebody comes from Gaza with four horses and offers to stay as their keeper.
  The trader can bring more, and some are caught after a battle that was won.
- **Farming.** Five horses eat one grain a season. After a year with enough food many foals are born, and after a hungry year few.
  When there isn't enough grain, the keeper asks whether people or horses eat first.
- **Taming.** Young horses are taught slowly, by one of your children, or by the soldiers in a day, which costs a horse. Each is
  heard of again months later.
- **A good army.** Only soldiers learn to ride, so none at home means no riders. A well trained army and men who have seen a battle
  learn faster.
- **What riders do**, once there are four:
  - _Far out:_ they see an enemy two seasons ahead, as a good spy does, and also when the spy lies or misses it.
  - _Along the border:_ enemies set out less often, nearly as with a whole camp there, and the two add up.
  - _Near the cities:_ they drive off wild animals almost anywhere.
- The commander sends for the keeper, who says how the horses are and gives the riders something else to do.
- On the map the herd grows in its field west of Giza, riders learn beside it, and later they ride out on ways that go round
  farms, towns, rocks and herds.

## What simulated games showed

`node tools/horses-over-time.mjs`, twenty years, 25 games each. With good farming and two hundred soldiers there were about 10 horses
after ten years, and the stable was full (24) after about fifteen. With random advisers, who let Egypt go hungry two or three times a
game, hardly any horses were left at the end. Without soldiers nobody ever rode. So all three things that Yousef named matter.

## What is known, and what is a guess

- Piye was angry to find the horses of Hermopolis starving, around 728 BC, and horses from Kush were wanted as far away as Assyria
  ([Heidorn, 1997](https://asor.org/wp-content/uploads/2022/04/Heirdon1997_HorsesofKush.pdf)).
- Egyptian armies used horses for
  [chariots](https://faculty.uml.edu/ethan_spanier/Teaching/documents/CP3.5CarneyEgyptianchariot.pdf). Riding soldiers are Yousef's
  choice for the game.
- Claude's picks: all numbers, the keeper, every line, and where the riders go.

## Not done

- Horses don't change a battle yet, neither the one on the senet board nor the live one.
- A stable can't be clicked on the map.

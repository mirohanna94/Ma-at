// How Thebes looks now, as plain values for the picture of it (src/cities/view.js). Nothing here changes the game.
import { companiesAt } from "../army/companies.js";
import { booksAreIn } from "../rules/books.js";
import { hasWholeStatue } from "../rules/statue-damage.js";
import { state } from "../rules/state.js";
import { girlIsGrown, guildsBySide, home, THEBES, thebes, workIsDone } from "../rules/thebes.js";
import { clamp } from "../lib/maths.js";

// What has been decided since the boat tied up, which people can be seen doing. It isn't saved.
export const today = {};
// Gives the name of the city to show.
export function comeAshore() {
  for (const thing in today) {
    delete today[thing];
  }
  return "thebes";
}

export function weekPasses() {
  today.weeks = (today.weeks || 0) + 1;
  delete today.dark;
}

const LEVELS = { learning: "young", thriving: "thriving", struggling: "struggling", fading: "fading" };
const HOURS = [16.2, 10, 17.3, 8.6]; // one for each week that has been used
const DARK = 20.6;
export const bins = () => clamp(Math.ceil(state.grain / 14), 0, 6);

const MOST_TENTS = 8;
// The soldiers' camp, bigger when there are more of them.
const tents = () => {
  const companies = companiesAt(THEBES).length;
  return companies ? Math.min(MOST_TENTS, 3 + companies) : 0;
};

function quarterLook(guild) {
  return guild
    ? {
        trade: guild.trade,
        level: guild.closed ? "fading" : LEVELS[guild.how],
        done: workIsDone(guild),
      }
    : { trade: "", level: "empty", done: false };
}

export function thebesLook() {
  const city = state.cities[THEBES];
  const { street } = thebes();
  const { south, north } = guildsBySide();
  const h = home();
  const broken = !!city.statue && !hasWholeStatue(city) && !!(city.statue.crowd || city.statue.enemy);
  return {
    city: city.dead ? "sand" : "day",
    temple: city.dead ? "sand" : broken ? "sacked" : "new",
    season: state.season,
    hour: today.dark ? DARK : HOURS[(today.weeks || 0) % HOURS.length],
    bins: bins(),
    tents: tents(),
    books: booksAreIn(THEBES), // whether there is a House of Life
    quarters: { south: quarterLook(south), north: quarterLook(north) },
    street:
      street && today.street
        ? street.how === "god"
          ? "god"
          : "stay"
        : street || city.noble.plain
          ? ""
          : "waiting",
    home: {
      bread: h.shared === state.turn ? "shared" : h.checked === state.turn ? "checked" : "",
      well: !!h.well,
      fight: h.fight || "",
      quiet: !!h.fight && !today.fight, // they have all gone home by now
      child: h.child || "",
      goose: !!h.goose,
      lame: !!h.lame,
      grown: girlIsGrown(),
    },
    today: {
      donkeys: !!today.donkeys,
      bread: !!today.opened,
      paint: !!today.paint,
      gifts: city.fed === state.turn && !city.dead,
      cedar: !!today.cedar,
      street: !!today.street,
      fight: !!today.fight,
      loaves: !!today.bread,
    },
  };
}

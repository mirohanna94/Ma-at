// The boats, on the stone beside the season's orders: the river people's feluccas, how to get more of them and keep them sound, where each
// cedar boat is, what the donkeys carry instead, and building another.
import { workTime } from "./city-work-panel.js";
import { byId, make } from "../lib/dom.js";
import { acaciaCanBeBoats, boatmenBuild } from "../guilds/benefits.js";
import {
  boatOf,
  boatsKnown,
  boatReadyIn,
  boatTakes,
  boatToMend,
  boatWithTornSail,
  buildBoat,
  canBuild,
  canMakeSail,
  canMendWith,
  canShape,
  fleet,
  freeBoats,
  goalName,
  letHerSail,
  mendBoat,
  newSail,
  sailTakes,
  TO_MEND,
} from "../rules/boats.js";
import {
  areHired,
  BATCH,
  buildFeluccas,
  canBuildFeluccas,
  canGive,
  canHire,
  canMend,
  feluccas,
  feluccasKnown,
  FISHING,
  GIFT,
  giveGold,
  HIRE,
  hireFishermen,
  inStore,
  likes,
  mendedThisYear,
  mendFeluccas,
  mendingTakes,
  needMending,
  spareFeluccas,
} from "../rules/feluccas.js";
import { fetchesStone, waitingAtQuarry } from "../rules/stone-boats.js";
import { boatsLoading, canStepIn } from "../rules/loading.js";
import { loadsOnTheRiver } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { BAND } from "../text/boats.js";
import { RIVER_BAND } from "../text/headman.js";
import { WHEN } from "../text/metals.js";
import { QUAY_PANEL } from "../text/harbour-master.js";
import { openQuay } from "./quay-view.js";
import { saveGame } from "./saves.js";
import { openSheet } from "./sheets.js";
import { closeTrades } from "./trades-panel.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);
const things = (thing, amount) =>
  (amount ? `${amountOf(thing, amount)} ${unitOf(thing)}` : "no") + ` of ${thing}`;
const amounts = (stock, names) =>
  Object.fromEntries(names.map((name) => [name, things(name, stock[name] || 0).replace("no of", "no")]));
const wood = (stock) => amounts(stock, ["cedar", "linen"]);
const reeds = (stock) => amounts(stock, ["acacia", "papyrus", "linen"]);
const line = (text) => make("small", "", text);

function choice(words, price, possible, act) {
  const button = make("button", "", words);
  button.type = "button";
  button.disabled = !possible;
  button.append(make("small", "", price));
  button.onclick = () => {
    act();
    sound.sfx("drop");
    saveGame();
    showBoats();
  };
  return button;
}

// It says if they were mended this year, and nothing once they need it, because telling the pharaoh is the headman's choice.
function riverPeople() {
  const { n, making, given, tight } = feluccas();
  const words = make("p");
  words.append(make("b", "", RIVER_BAND.title), ". ", fill(RIVER_BAND.about, { fishing: FISHING }));
  const spare = spareFeluccas();
  const gold = (amount) => ({ gold: things("gold", amount) });
  return [
    words,
    line(fill(RIVER_BAND[spare ? "have" : "tooFew"], { all: n, spare })),
    ...(tight === state.turn ? [line(RIVER_BAND.full)] : []),
    ...(mendedThisYear() ? [line(RIVER_BAND.mended)] : []),
    ...(areHired() ? [line(RIVER_BAND.hired)] : []),
    ...(making ? [line(fill(RIVER_BAND.making, { count: making.n }))] : []),
    ...(given ? [line(fill(RIVER_BAND.given, { count: GIFT.feluccas }))] : []),
    ...(making
      ? []
      : [
          choice(
            fill(RIVER_BAND.build, { count: BATCH.feluccas }),
            fill(RIVER_BAND.buildTakes, reeds(BATCH)),
            canBuildFeluccas(),
            buildFeluccas,
          ),
        ]),
    choice(RIVER_BAND.mend, fill(RIVER_BAND.mendTakes, reeds(mendingTakes())), canMend(), () => {
      likes(needMending() ? 8 : 1);
      mendFeluccas();
    }),
    ...(areHired()
      ? []
      : [choice(RIVER_BAND.hire, fill(RIVER_BAND.hireTakes, gold(HIRE)), canHire(), hireFishermen)]),
    ...(given
      ? []
      : [
          choice(
            fill(RIVER_BAND.give, { count: GIFT.feluccas }),
            fill(RIVER_BAND.giveTakes, gold(GIFT.gold)),
            canGive(),
            giveGold,
          ),
        ]),
    line(fill(RIVER_BAND.stock, reeds(inStore()))),
  ];
}

export function showBoats() {
  const band = byId("boats");
  // Nobody needs to think about boats before something has been carried.
  band.hidden = !!state.childhood || !(boatsKnown() || feluccasKnown());
  if (band.hidden) {
    return false;
  }
  const words = make("p");
  words.append(make("b", "", BAND.title), ". ", BAND.about);
  const loads = loadsOnTheRiver();
  const about = (load) => ({
    things: things(load.metal, load.n),
    city: goalName(load.to),
    when: WHEN[load.months],
  });
  const lines = [
    ...loads.filter(boatOf).map((load) => fill(BAND.sailing, { ...about(load), boat: boatOf(load).n })),
    ...freeBoats().map((boat) =>
      fill(BAND[boat.waits ? "waits" : boat.plain ? "waitingPlain" : "waiting"], { boat: boat.n }),
    ),
    ...(fleet().boats.length ? [] : [BAND.none]),
    ...loads.filter(({ by }) => by === "donkey").map((load) => fill(BAND.donkeys, about(load))),
    ...(waitingAtQuarry() ? [fill(BAND.stone, { things: things("stone", waitingAtQuarry()) })] : []),
    ...(fleet().building ? [BAND.building] : []),
    ...(fleet().yard
      ? [
          boatReadyIn()
            ? fill(BAND[fleet().yard.plain ? "beingBuilt" : "inTheYard"], { time: workTime(boatReadyIn()) })
            : BAND.yardWaits,
        ]
      : []),
  ].map(line);
  band.replaceChildren(...(feluccasKnown() ? riverPeople() : []), words, ...lines);
  if (canStepIn() && boatsLoading().length) {
    band.append(
      choice(
        QUAY_PANEL.go,
        boatsLoading()
          .map((boat) => fill(QUAY_PANEL.loading, { boat: boat.n }))
          .join(". "),
        true,
        () => {
          closeTrades();
          openSheet(null).then(() => openQuay());
        },
      ),
    );
  }
  const worn = boatToMend();
  if (worn) {
    band.append(
      ...(worn.waits ? [] : [line(fill(BAND.worn, { boat: worn.n }))]),
      ...Object.keys(TO_MEND).map((wood) =>
        choice(
          fill(BAND.mendWith, { wood }),
          fill(BAND[canShape(wood) ? "mendTakes" : "unshaped"], { things: things(wood, TO_MEND[wood]) }),
          canMendWith(wood),
          () => mendBoat(worn, wood),
        ),
      ),
      ...(worn.waits ? [choice(BAND.letHerSail, BAND.letHerSailTakes, true, () => letHerSail(worn))] : []),
    );
  }
  const torn = boatWithTornSail();
  if (torn) {
    band.append(
      line(fill(BAND.torn, { boat: torn.n })),
      choice(
        BAND.newSail,
        fill(BAND.mendTakes, { things: things("linen", sailTakes()) }),
        canMakeSail(),
        () => newSail(torn),
      ),
    );
  }
  if (!fleet().building && !fleet().yard) {
    band.append(
      choice(
        BAND.build,
        fill(BAND[boatmenBuild() ? "needs" : "needsPlain"], wood(boatTakes("cedar"))),
        canBuild(),
        () => buildBoat(),
      ),
      ...(acaciaCanBeBoats()
        ? [
            choice(
              BAND.buildFromAcacia,
              fill(BAND.needsAcacia, reeds(boatTakes("acacia"))),
              canBuild("acacia"),
              () => buildBoat("acacia"),
            ),
          ]
        : []),
      line(`${fill(BAND.have, wood(state))} ${canBuild() ? "" : BAND.where}`),
      ...(boatmenBuild() ? [] : [line(BAND.boatmen)]),
    );
  }
  return true;
}

// The end of one reign and the start of the next: the verdict, succession and the new court.
import { clearLine } from "../audience/waiting-list.js";
import { citiesRemember } from "../events/city-stay.js";
import { childWho } from "../events/events.js";
import { marchForgotten } from "../invasion/march.js";
import { rememberedFrom } from "../marriage/adopting.js";
import { whoTakesTheThrone } from "../marriage/takes-it.js";
import { clamp } from "../lib/maths.js";
import { MONUMENTS } from "../map/sites.js";
import { askWhatToBuild } from "./building.js";
import { newHolder, peopleGrowOld } from "./characters.js";
import { rollNature } from "./sliders.js";
import { queueScene, shiftLoyalty } from "./chronicle.js";
import { doctorOnTrial, newDoctor } from "./doctor.js";
import { FACTION_LEADER, FACTIONS, REIGNS, resetFactions } from "./factions.js";
import { forgetChangedOrders } from "./changed-orders.js";
import { clearFeelings } from "./feelings.js";
import { childDies, heirsAlive, newChild, newRoyalChild, writeInBook } from "./family.js";
import { addCousins } from "./kin.js";
import { askForOath, makeKing } from "./king.js";
import { cheerEveryone } from "./moods.js";
import { inTheirNames, pickName } from "./people-names.js";
import { freshName, pick, randInt, random, rollTraits } from "./random.js";
import { newScribe, scribeAges } from "./scribe.js";
import { monthsNextSeason } from "./time.js";
import { staffChangeWithReign } from "./staff.js";
import { state } from "./state.js";
import { fitWorkers } from "./work.js";
import { CITIES } from "../text/cities.js";
import { CONFESSIONS } from "../text/oaths.js";
import { COURT, ROYAL_NAMES } from "../text/people.js";

const QUEEN_NAMES = ["Nodjmet", "Henuttawy", "Karomama", "Mutemhat"];
const NO_CHILD = 0.25; // how often an heir and his wife have no child when he is crowned (src/marriage/)
const HUSBAND_NAMES = ["Amenemope", "Siese", "Pentaware", "Nesamun"];

export function reignEnds(how) {
  state.away = null;
  state.q = [];
  clearLine();
  const king = state.king;
  if (how === "coup") {
    state.off = 0;
  }
  state.gone.push({
    n: king.n,
    f: king.f,
    nick: king.nick,
    like: king.past ? king.past.like : king.like || 0,
    book: (king.past ? king.past.book : []).concat(king.book),
    tr: king.tr,
    king: 1,
    r: state.reign,
    how,
    teeth: king.teeth,
  });
  if (king.oath === "giver" && king.fed && !king.brk && state.turn - king.oathAt >= 5) {
    king.met = 1;
  }
  state.dead = how;
  queueScene({
    kind: "end",
    how,
  });
}

export function reignVerdict() {
  const king = state.king;
  const deeds = state.deeds.filter((deed) => deed.r === state.reign);
  const deeds2 = deeds.filter((deed) => !deed.good && CONFESSIONS[deed.k]);
  const deeds3 = deeds.filter((deed) => deed.good && deed.k !== "coup");
  return {
    king: king.n,
    nick: king.nick,
    met: !!king.met,
    oath: king.oath,
    years: state.year - king.start + (state.season ? 1 : 0),
    bad: deeds2,
    good: deeds3,
    how: state.dead,
    mon: state.built.filter(
      (building) => building.r === state.reign && !building.cut && MONUMENTS.includes(building.type),
    ).length,
  };
}

export function claimsBeforeGods(verdict) {
  const deeds = verdict.bad
    .slice()
    .sort((deed, otherDeed) => CONFESSIONS[otherDeed.k].w - CONFESSIONS[deed.k].w)
    .slice(0, 5);
  const deeds2 = Object.keys(CONFESSIONS)
    .filter(
      (deed) =>
        !verdict.bad.some((deed2) => deed2.k === deed) &&
        !["blood", "name", "robbers", "kill", "crush"].includes(deed),
    )
    .sort(() => random() - 0.5)
    .slice(0, Math.max(2, 6 - deeds.length));
  return [
    ...deeds.map((deed) => ({
      k: deed.k,
      sin: deed,
    })),
    ...deeds2.map((deed) => ({
      k: deed,
    })),
  ].sort(() => random() - 0.5);
}

export function finishReign(verdict, weight, passed) {
  const ending = {
    ...verdict,
    priests: Math.round(state.fac.priests.L),
    weight,
    pass: passed,
  };
  state.ends.push(ending);
  state.parF = state.king.f;
  if (state.reign >= REIGNS) {
    state.over = 1;
    return ending;
  }
  state.blessed = passed ? 1 : 0;
  state.shadow = passed ? 0 : 1;
  return ending;
}

export function succession() {
  state.regency = null;
  state.lines = [];
  const usurp = state.usurp;
  state.usurp = null;
  state.newHouse = null;
  if (usurp === "partner") {
    crownPartner();
    return;
  }
  if (usurp && usurp !== "family") {
    crownOutsider(
      inTheirNames((state.court[FACTION_LEADER[usurp]] || COURT[FACTION_LEADER[usurp]]).n),
      false,
      usurp,
    );
    return;
  }
  const heirs = heirsAlive();
  const child = state.heir == null ? null : state.kids[state.heir];
  if (!heirs.length) {
    return distantHeir();
  }
  if (usurp === "family") {
    const others =
      heirs.filter((item) => item !== child).sort((one, other) => one.love - other.love)[0] || heirs[0];
    return crownChild(others, "took");
  }
  const child2 = child || heirs.slice().sort((one, other) => other.age - one.age)[0];
  const child3 = heirs.filter((item) => item !== child2).sort((one, other) => other.fav - one.fav)[0];
  if (child3 && child3.fav > child2.fav + 12 && child3.age >= 12) {
    queueScene({
      kind: "claim",
      who: childWho(state.kids.indexOf(child3)),
      mood: "angry",
      text:
        (child
          ? "The heir was named, I know. It was " + child2.n + ". We all heard it. "
          : "Nobody was ever named. ") +
        "But look behind me, and look behind " +
        child2.n +
        ", and count.",
      opts: [
        {
          t: "Stand by " + child2.n + ". Pay whoever needs paying.",
          sub: "Costs 4 gold",
          ok: () => state.gold >= 4,
          f: () => {
            state.gold -= 4;
            crownChild(child2, "heir", -10);
            return null;
          },
        },
        {
          t: "Stand by " + child2.n + ", with the army.",
          ok: () => state.fac.army.L > 50,
          f: () => {
            crownChild(child2, "heir", -16);
            return null;
          },
        },
        {
          t: "Let " + child3.n + " have it.",
          f: () => {
            crownChild(child3, "took");
            return null;
          },
        },
      ].filter((item) => !item.ok || item.ok()),
    });
  } else {
    crownChild(child2, "heir");
  }
}

function distantHeir() {
  const relative = state.kin
    .filter((relative2) => relative2.age >= 14)
    .sort((relative2, otherRelative) => otherRelative.age - relative2.age)[0] || {
    n: pickName(ROYAL_NAMES.k),
    f: false,
    age: 22,
    rel: "nephew",
  };
  state.kin = state.kin.filter((relative2) => relative2 !== relative);
  const baby = newChild(state.king.tr, relative.age, relative.f);
  baby.n = relative.n;
  baby.book = [];
  writeInBook(
    baby,
    "A " +
      relative.rel +
      " of the last pharaoh. Nobody was paying attention to " +
      (relative.f ? "her" : "him") +
      ".",
    "A " + relative.rel + " of the last pharaoh. I was paying attention, I’d like that noted.",
  );
  state.kids.push(baby);
  state.sibN = "";
  crownChild(baby, "kin");
}

function beginReign(from, past) {
  clearFeelings();
  forgetChangedOrders();
  state.pers.queen = rollNature();
  state.taster = null;
  state.catAsked = 0;
  staffChangeWithReign();
  state.tasterOffered = 0;
  state.cities.forEach((city, index) => {
    city.bond = city.bond * 0.55 + 22;
    city.you = city.you * 0.55 + 24;
    city.folk = city.folk * 0.6 + 22;
    city.spoil *= 0.5;
    city.stage = 0;
    city.hot = 0;
    city.hold = 0;
    city.free = 0;
    city.kin =
      state.kin.some((relative) => relative.city === index) ||
      state.kids.some((child) => child.city === index)
        ? 1
        : 0;
  });
  citiesRemember(state.king);
  marchForgotten();
  state.cities.forEach((city) => delete city.greeted);
  state.barge = 1;
  state.reign++;
  state.king.start = state.year;
  state.heir = null;
  state.usurp = null;
  state.dead = null;
  state.scarab = 0;
  state.temple = 0;
  state.asked = 0;
  state.aud = state.audM = monthsNextSeason();
  state.seen = {};
  state.glory = 0;
  state.TK = {};
  state.sick = null;
  state.grief = 0;
  state.due = 0;
  state.nights = 0;
  state.caravan = null;
  state.stand = null;
  state.out = 0;
  state.owe = null;
  state.guests = 0;
  state.nomine = 0;
  state.pop = 0;
  if (state.blessed) {
    FACTIONS.forEach((faction) => shiftLoyalty(faction, 7));
  }
  if (state.shadow) {
    FACTIONS.forEach((faction) => shiftLoyalty(faction, -6));
  }
  fitWorkers();
  if (!state.site) {
    askWhatToBuild();
  }
  askForOath();
  const scene = state.q.pop();
  state.q.unshift(scene);
  if (past) {
    doctorOnTrial();
  }
}

function yearsPass(years, king) {
  state.year += years;
  state.king.age += years;
  for (const relative of state.kin) {
    relative.age += years;
  }
  const newPeople = peopleGrowOld(years);
  if (scribeAges(years) || state.scribe.age > 70) {
    const scribeName = state.scribe.n;
    state.scribeWas = scribeName;
    newScribe();
  } else {
    state.scribeWas = "";
  }
  state.doc.age += years;
  if (state.doc.age > 60 && !state.doc.off) {
    newDoctor(state.doc);
  }
  state.cities.forEach((city) => {
    if (city.wait) {
      city.wait = 0;
    }
  });
  return newPeople;
}

function growFamily(king, years) {
  state.consort =
    king.spouse && king.spouse.n && !king.spouse.plant
      ? king.spouse.n
      : freshName(king.f ? HUSBAND_NAMES : QUEEN_NAMES, state.used);
  state.used.push(state.consort);
  if (!king.f && random() < NO_CHILD) {
    state.kids = [];
    state.marriage = { reign: state.reign + 1, people: {}, noChild: 1 }; // for the reign that is about to begin
    return;
  }
  const kidsAge = Math.max(2, Math.min(years - 1, 13));
  const child = newRoyalChild(king.tr, clamp(randInt(kidsAge - 3, kidsAge), 1, 14), random() < 0.45);
  const child2 = newRoyalChild(king.tr, clamp(child.age - randInt(2, 4), 1, 11), random() < 0.5);
  state.kids = [child, child2];
  if (random() < 0.45) {
    state.kids.push(newRoyalChild(king.tr, Math.max(1, child2.age - randInt(1, 3)), random() < 0.5));
  }
  for (const child3 of state.kids) {
    if (king.famine && random() < 0.6) {
      child3.grain = 1;
      child3.tr[3] = clamp(child3.tr[3] + 1, 0, 3);
    }
    if (king.scar && !king.healed && random() < 0.4) {
      child3.tr[0] = clamp(child3.tr[0] + 1, 0, 3);
    }
    if (king.teeth) {
      child3.tr[3] = clamp(child3.tr[3] - 1, 0, 3);
    }
    if (king.quake && random() < 0.5) {
      child3.quake = 1;
    }
  }
}

function crownChild(child, from, familyShift = 0) {
  const children = state.kids.filter((child2) => child2 !== child && child2.at !== "dead");
  const child2 = children.find((child3) => child3.at === "home") || children[0];
  state.sibN = child2 ? child2.n : "";
  const tooYoung = child.age < 15;
  let regent = null;
  if (tooYoung) {
    const worstFaction = ["family", "priests", "army", "gov"].sort(
      (one, other) => state.fac[other].L - state.fac[one].L,
    )[0];
    const bestFaction =
      FACTIONS.filter((faction) => faction !== worstFaction).reduce(
        (soFar, faction) => soFar + state.fac[faction].L,
        0,
      ) / 3;
    const consort =
      worstFaction === "family" ? state.consort : inTheirNames(COURT[FACTION_LEADER[worstFaction]].n);
    regent = {
      w: worstFaction,
      who: consort,
      ok: state.fac[worstFaction].L > 38 && bestFaction > 34 - random() * 14,
    };
    state.regency = regent;
    if (!regent.ok) {
      const faction = FACTIONS.filter((faction2) => faction2 !== "family" && faction2 !== worstFaction).sort(
        (faction2, otherFaction) => state.fac[otherFaction].amb - state.fac[faction2].amb,
      )[0];
      state.lines = [
        child.n + " was " + child.age + " when the crown came. It was too big, so they put cloth inside it.",
        consort +
          " ruled in " +
          (child.f ? "her" : "his") +
          " place, and nobody else at court could stand " +
          (worstFaction === "family" && !state.king.f ? "her" : "him") +
          ". It lasted eleven days.",
      ];
      state.regency = {
        ...regent,
        fell: faction,
      };
      childDies;
      child.at = "gone";
      crownOutsider(inTheirNames(COURT[FACTION_LEADER[faction]].n), false, faction, 1);
      return;
    }
  }
  state.gold = Math.ceil(state.gold / 2);
  const yearsLeft = Math.max(tooYoung ? 16 - child.age + 8 : 5, randInt(25, 31) - child.age, randInt(5, 9));
  state.king = makeKing(child.n, child.f, child.tr, child.age, from);
  state.king.god = child.god; // the one their mother taught them to love, if she did
  Object.assign(state.king, {
    nick: child.nick,
    kid: 1,
    past: child,
    teeth: child.teeth,
    like: child.like,
    famine: child.famine,
    grain: child.grain,
    quake: child.quake,
    scar: child.scar,
    healed: child.healed,
    duty: child.duty,
    forced: child.forced,
    likes: child.likes,
    wine: child.wine,
    knows: child.knows,
  });
  for (const child3 of children) {
    state.gone.push({
      ...child3,
      r: state.reign,
    });
    if (child3.at === "home" || child3.at === "fields") {
      state.kin.push({
        id: "s" + child3.id,
        n: child3.n,
        f: child3.f,
        age: child3.age,
        rel: child3.f ? "sister" : "brother",
        city: null,
      });
    }
    if (child3.at === "wed" && child3.city != null) {
      state.kin.push({
        id: "s" + child3.id,
        n: child3.n,
        f: child3.f,
        age: child3.age,
        rel: child3.f ? "sister" : "brother",
        city: child3.city,
      });
    }
    if (child3.id === state.next2) {
      state.wife = {
        n: child3.n,
        r: "God’s Wife of Amun, your " + (child3.f, "sister"),
        look: {
          hat: "queen",
          skin: "#c08a55",
          dark: "#a06d3e",
          robe: "#e9d9b0",
        },
        id: child3.id,
      };
      state.next2 = 0;
      shiftLoyalty("priests", 14);
    }
  }
  for (const faction of FACTIONS) {
    state.fac[faction].L = clamp(state.fac[faction].L * 0.5 + randInt(26, 36), 30, 75);
    state.fac[faction].plot = 0;
    state.fac[faction].clue = 0;
    state.fac[faction].seen = 1;
    state.fac[faction].exposed = 0;
    if (random() < 0.5) {
      state.fac[faction].amb = +(0.7 + random() * 0.75).toFixed(2);
    }
  }
  shiftLoyalty("family", familyShift + (child2 ? (child2.love - 50) * 0.2 : 0));
  const relatives = state.kin
    .filter((relative) => relative.city != null || relative.rel === "sister" || relative.rel === "brother")
    .slice(-6);
  state.kin = relatives;
  addCousins(3);
  const newPeople = yearsPass(yearsLeft, child);
  growFamily(child, yearsLeft);
  state.lines = [...state.lines, ...childhoodLines(child)];
  if (child.teeth) {
    cheerEveryone(14);
  }
  if (child.scar) {
    shiftLoyalty("army", child.healed ? 6 : -9);
  }
  if (child.tr[2] === 0) {
    shiftLoyalty("priests", 9);
  }
  if (child.famine) {
    state.grain += 10;
  }
  if (child.trip) {
    cheerEveryone(6);
  }
  if (child.likes) {
    state.doc.skill = clamp(state.doc.skill + 0.2, 0, 1);
  }
  if (child.forced) {
    shiftLoyalty("family", -8);
  }
  if (child.duty) {
    FACTIONS.forEach((faction) => shiftLoyalty(faction, 4));
  }
  if (regent) {
    state.lines.push(
      "You were " +
        child.age +
        ". " +
        regent.who +
        pick([
          " ruled until you were tall enough to reach the table, and then, to everyone’s surprise, stopped.",
          " ruled for you, and sat beside the chair and never once in it. You noticed that. You were meant to.",
          " ruled for you, and ruled well, and has reminded you of it every day since.",
        ]),
    );
  }
  state.skipN = yearsLeft;
  state.lost = newPeople;
  beginReign(from, child);
}

function childhoodLines(king) {
  const parts = [];
  if (rememberedFrom(king)) {
    parts.push(rememberedFrom(king));
  }
  if (king.teeth) {
    parts.push("You still have the broken tooth. The farmers point it out to their children.");
  }
  if (king.scar) {
    parts.push(
      king.healed
        ? "You went back to the marsh once, on your own two feet, and the army never forgot it."
        : "You don’t go near the marsh. Everybody knows it, and nobody says it.",
    );
  }
  if (king.famine) {
    parts.push("You count the granary yourself, at night. You know that it’s full. You count it.");
  }
  if (king.quake) {
    parts.push("You sleep in the garden, under the open sky, and the builders pretend not to mind.");
  }
  if (king.tr[2] === 0) {
    parts.push("You wash before dawn and go in to the god before you’ve spoken to anyone.");
  }
  if (king.likes) {
    parts.push("You still read what the doctors write, and you correct it.");
  }
  if (king.wine === "drink") {
    parts.push(
      "There’s a cup by the throne. It’s never empty for long, and people have learned to come early.",
    );
  }
  if (king.wine === "hate") {
    parts.push("You won’t have wine in the room. The ambassadors have learned to bring figs.");
  }
  if (king.wine === "sober") {
    parts.push("You put the cup down once and you’ve never picked it up. You still count the days.");
  }
  if (king.forced) {
    parts.push("You asked for another life once. You sit in this one very straight.");
  }
  if (king.duty) {
    parts.push("You gave something up for this chair. You’ve never said what it was called.");
  }
  return parts.slice(0, 3);
}

function crownOutsider(name, female, faction, afterRegency) {
  const traits = rollTraits();
  if (faction === "priests") {
    traits[2] = randInt(0, 1);
  }
  if (faction === "army") {
    traits[0] = randInt(0, 1);
  }
  state.king = makeKing(name, false, traits, randInt(38, 50), "took");
  resetFactions();
  state.fac[faction].L = 82;
  state.fac.family.L = 70;
  FACTIONS.filter((faction2) => faction2 !== faction).forEach((faction2) => (state.fac[faction2].L -= 8));
  state.newHouse = faction;
  state.gold = Math.ceil(state.gold / 2);
  for (const child of state.kids) {
    state.gone.push({
      ...child,
      r: state.reign,
    });
  }
  state.kin = [];
  state.wife = null;
  state.next2 = 0;
  yearsPass(randInt(1, 2));
  // The old leader is on the throne now, so somebody else has the job.
  newHolder(FACTION_LEADER[faction]);
  state.fac[faction].L = 82;
  state.consort = freshName(QUEEN_NAMES, state.used);
  state.used.push(state.consort);
  state.kids = [
    newRoyalChild(traits, randInt(10, 14), random() < 0.4),
    newRoyalChild(traits, randInt(6, 9), random() < 0.6),
  ];
  addCousins(3);
  state.skipN = 0;
  if (!afterRegency) {
    state.lines = [];
  }
  state.off = 0;
  beginReign("took");
}

// The pharaoh's wife or husband had them killed, and the player goes on as whoever sits down in the chair. It's the next
// morning, so no years go by.
function crownPartner() {
  const next = whoTakesTheThrone();
  for (const child of state.kids) {
    state.gone.push({ ...child, r: state.reign });
  }
  state.king = makeKing(next.n, next.f, next.tr, next.age, "took");
  state.king.partner = 1; // for the page that opens the reign
  resetFactions();
  state.fac.army.L = Math.max(state.fac.army.L, 62);
  state.fac.gov.L -= 8;
  state.fac.priests.L -= 10;
  state.gold = Math.ceil(state.gold / 2);
  state.kin = [];
  state.wife = null;
  state.next2 = 0;
  state.sibN = "";
  state.scribeWas = "";
  state.lost = [];
  state.kids = next.kids;
  addCousins(3);
  state.consort = next.consort;
  state.skipN = 0;
  state.off = 0;
  beginReign("took");
  next.settle();
  state.lines = next.lines;
}

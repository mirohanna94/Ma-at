// Finds a person from their id ("kid2", "noble3", "priest" and so on).
import { stablePerson } from "../horses/scenes.js";
import { keeperPerson } from "./books.js";
import { foremanPerson } from "./city-crews.js";
import { grownPerson } from "./grown-children.js";
import { guestPerson } from "./later.js";
import { medjayPerson } from "./medjay.js";
import { landPerson } from "../lands/all-lands.js";
import { isMarriagePerson, marriagePerson } from "../marriage/store.js";
import { state } from "./state.js";
import { servantPerson } from "./staff.js";
import { teacherPerson } from "./teachers.js";
import { priestOf } from "./temples.js";
import { callerPerson } from "../matters/tools.js";

export function findPerson(who) {
  if (isMarriagePerson(who)) {
    return marriagePerson(who);
  }
  if (who.startsWith("land")) {
    return landPerson(who);
  }
  if (who.startsWith("holy")) {
    return priestOf(+who.slice(4));
  }
  if (who === "chief") {
    return state.invasion ? state.invasion.chief : null;
  }
  if (who === "keeper") {
    return keeperPerson();
  }
  if (who === "stable") {
    return stablePerson();
  }
  if (who === "medjay") {
    return medjayPerson();
  }
  if (who.startsWith("foreman")) {
    return foremanPerson(who);
  }
  if (who.startsWith("staff")) {
    return servantPerson(who);
  }
  if (who.startsWith("grown")) {
    return grownPerson(who);
  }
  if (who.startsWith("teacher")) {
    return teacherPerson(who);
  }
  if (who.startsWith("guest")) {
    return guestPerson(who);
  }
  if (who.startsWith("caller")) {
    return callerPerson(who);
  }
  if (who.startsWith("kin")) {
    const key = who.slice(3);
    const relative =
      state.kin.find((relative2) => String(relative2.id) === key) ||
      state.kids.find((child) => String(child.id) === key);
    return relative
      ? {
          n: relative.n,
          r: "Your " + (relative.rel || (relative.f ? "daughter" : "son")),
          look: {
            hat: relative.f ? "girl" : "short",
            skin: relative.f ? "#c08a55" : "#a8683c",
            dark: "#8f5630",
            robe: "#f3ead3",
            young: relative.age < 20,
          },
        }
      : null;
  }
  return who === "doctor"
    ? {
        n: state.doc.n,
        r: "The palace doctor" + (state.doc.from ? ", from " + state.doc.from : ""),
        look: state.doc.look,
      }
    : who === "trader"
      ? {
          n: "Ahiram",
          r: "Leader of the caravans",
          look: {
            hat: "libyan",
            skin: "#b5774a",
            dark: "#94603a",
            robe: "#8c5a2a",
          },
        }
      : null;
}

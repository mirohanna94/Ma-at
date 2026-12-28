// Choosing a building site on the map.
import { siteSpot } from "../art/spots.js";
import { byId, make, narrowScreen } from "../lib/dom.js";
import { riverZ, VIEW_MAX_X, VIEW_MIN_X } from "../map/geography.js";
import { inUnits } from "../text/amounts.js";
import { BUILDING_COSTS, SITE_BY_ID } from "../map/sites.js";
import { levelView, viewGoal } from "../movement/camera.js";
import { sound } from "../sound/music.js";
import { BUILDINGS } from "../text/places.js";
import { refreshHud } from "./hud.js";
import { say } from "./people.js";
import { setBusy } from "./session.js";

export const siteMarks = [];

export function chooseSite(request) {
  return new Promise((done) => {
    setBusy(true);
    levelView();
    byId("info").hidden = true;
    byId("tip").hidden = true;
    byId("dlg").hidden = true;
    byId("hud").classList.add("placing");
    byId("tags").classList.add("placing");
    const placebEl = byId("placeb");
    placebEl.hidden = false;
    const sites = request.list
      .map((item) => ({
        ...item,
        s: SITE_BY_ID[item.id],
        can: !item.ok || item.ok(),
      }))
      .sort((one, other) => other.s.x - one.s.x);
    let chosen = null;
    const finish = (site) => {
      siteMarks.splice(0).forEach((item) => item.e.remove());
      placebEl.hidden = true;
      byId("hud").classList.remove("placing");
      byId("tags").classList.remove("placing");
      site();
      refreshHud();
      done();
    };
    const choose = (site) => {
      chosen = site;
      sound.sfx("page");
      const [siteX, siteZ] = siteSpot(site.id);
      viewGoal.x = Math.max(VIEW_MIN_X, Math.min(VIEW_MAX_X, siteX));
      viewGoal.z = (siteZ - riverZ(siteX) * 0.6) * 0.55 + (narrowScreen.matches ? 1.5 : 1.2);
      viewGoal.d = Math.min(viewGoal.d, narrowScreen.matches ? 34 : 27);
      [...byId("pl").children].forEach((element, index) =>
        element.classList.toggle("on", sites[index] === site),
      );
      byId("pl").children[sites.indexOf(site)].scrollIntoView({
        block: "nearest",
        inline: "center",
      });
      siteMarks.forEach((mark) => mark.e.classList.toggle("on", mark.id === site.id));
      byId("pd").textContent = site.s.t;
      byId("pgo").disabled = !site.can;
      byId("pgo").textContent =
        (request.type === "city" ? "Move them here" : "Build it here") + ", " + inUnits(site.cost);
    };
    byId("ph").textContent =
      request.type === "city" ? say(request.text) : BUILDINGS[request.type].n + ". Where will it stand?";
    byId("pk").textContent = inUnits(BUILDING_COSTS[request.type].what);
    byId("pl").replaceChildren(
      ...sites.map((item) => {
        const button = make("button", "", item.s.n);
        button.type = "button";
        button.append(make("small", "", inUnits(item.cost)));
        button.onclick = () => choose(item);
        return button;
      }),
    );
    for (const site of sites) {
      const button = make("button", "mark");
      button.type = "button";
      button.append(make("i"), make("span", "", inUnits(site.cost)));
      button.onclick = () => choose(site);
      byId("marks").append(button);
      siteMarks.push({
        e: button,
        id: site.id,
      });
    }
    byId("pgo").onclick = () => {
      if (chosen && chosen.can) {
        sound.sfx("drop");
        finish(() => request.pick(chosen.id));
      }
    };
    byId("pback").onclick = () => {
      sound.sfx("page");
      finish(() => request.back());
    };
    choose(sites[Math.floor(sites.length / 2)]);
  });
}

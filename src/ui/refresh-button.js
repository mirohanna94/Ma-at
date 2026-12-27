// Shows when this version was built, and offers a newer one if there is one.
import { byId } from "../lib/dom.js";

export function setUpRefresh() {
  const thisBuild = +(document.querySelector("meta[name=build]") || {}).content;
  if (thisBuild) {
    const showBuild = (text) => (byId("bld").textContent = text);
    const niceDate = (time) =>
      new Date(time * 1e3).toLocaleString("en-CA", {
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    byId("fresh").hidden = false;
    showBuild("Build of " + niceDate(thisBuild));
    byId("renew").onclick = async () => {
      const renewEl = byId("renew");
      renewEl.disabled = true;
      showBuild("Looking for a newer build…");
      try {
        const reply = await fetch(location.pathname, {
          cache: "reload",
        });
        if (!reply.ok) {
          throw 0;
        }
        if (+((await reply.text()).match(/name="build" content="(\d+)"/) || [])[1] > thisBuild) {
          showBuild("Found one. Opening it…");
          location.reload();
          return;
        }
        showBuild("You have the newest build, " + niceDate(thisBuild));
      } catch {
        showBuild("Could not check. Are you online?");
      }
      renewEl.disabled = false;
    };
  }
}

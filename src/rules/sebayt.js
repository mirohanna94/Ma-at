// Which pages of the Sebayt a player may see. It never uses the screen, so the tests can read it.
import { PAGES } from "../text/sebayt.js";
import { state } from "./state.js";

export const FIRST_PAGES = PAGES.filter((page) => page.opens === "always").map((page) => page.id);

export const pageOfStory = (story) => story && PAGES.find((page) => page.story === story)?.id;

// A page about one of the scribe's stories stays hidden until he has told it in this game. Older saves only remember the
// stories of the present reign, in TK.
export function isHidden(id) {
  const { story } = PAGES.find((page) => page.id === id);
  return !!story && !state.heard?.[story] && !state.TK?.["h" + story];
}

// The pages that somebody's words bring up.
export function pagesIn(text, who) {
  return PAGES.filter(
    ({ opens, who: speaker }) =>
      opens && opens !== "always" && ((who && speaker === who) || opens.test(text || "")),
  ).map((page) => page.id);
}

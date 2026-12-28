// Which pages of the Sebayt a player has met. It never uses the screen, so the tests can read it.
import { PAGES } from "../text/sebayt.js";

export const FIRST_PAGES = PAGES.filter((page) => page.opens === "always").map((page) => page.id);

// The pages that somebody's words bring up.
export function pagesIn(text, who) {
  return PAGES.filter(
    (page) => page.opens !== "always" && ((who && page.who === who) || page.opens.test(text || "")),
  ).map((page) => page.id);
}

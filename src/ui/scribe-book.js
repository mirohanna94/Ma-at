// The scribe's book about the court.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { inScribesWords } from "../text/scribe-words.js";
import { familiesNow } from "../families/families.js";
import { openFamilies } from "./family-scroll.js";
import { childLook, kingLook } from "./people.js";
import { busy } from "./session.js";

const aboutPharaoh = (book, woman) => book.map((line) => ({ ...line, t: inScribesWords(line.t, woman) }));

export function openBook() {
  const bookEl = byId("book");
  const blEl = byId("bl");
  const parts = [];
  const bookTitle = (byId("bh").firstChild.textContent = "The book of the court, kept by " + state.scribe.n);
  const addPage = (name, look, role, lines, nickname, className) =>
    parts.push({
      n: name,
      look,
      r: role,
      l: lines,
      nick: nickname,
      cls: className,
    });
  if (!state.over) {
    const king = state.king;
    addPage(
      king.n,
      kingLook(),
      "You" + (king.age ? ", " + king.age : ""),
      aboutPharaoh((king.past ? king.past.book : []).concat(king.book || []), king.f),
      king.nick,
    );
    state.kids.forEach((child) =>
      addPage(
        child.n,
        childLook(child),
        (child.f ? "Your daughter" : "Your son") +
          ", " +
          {
            home: child.age,
            journey: child.age + ", on the road",
            fields: child.age + ", working with the " + (child.work || "farmers"),
            temple: "at the temple",
            house: "at the House of Life",
            gone: "gone",
            dead: "dead",
            wed: "married",
          }[child.at],
        child.book,
        child.nick,
        child.at === "dead" || child.at === "gone" ? "past" : "",
      ),
    );
  }
  if (state.doc && !state.over) {
    addPage(
      state.doc.n,
      state.doc.look,
      "The palace doctor",
      state.doc.book.map((line) => ({
        t: line,
      })),
    );
  }
  state.kin
    .filter((relative) => relative.city != null)
    .forEach((relative) =>
      addPage(
        relative.n,
        {
          hat: relative.f ? "girl" : "short",
          skin: "#a8683c",
          robe: "#f3ead3",
        },
        "Your " + relative.rel + ", in " + CITIES[relative.city].n,
        [],
      ),
    );
  state.gone
    .slice()
    .reverse()
    .forEach((forebear) =>
      addPage(
        forebear.n,
        forebear.king
          ? {
              hat: forebear.f ? "crownf" : "nemes",
              skin: "#a8683c",
              robe: "#f3ead3",
            }
          : childLook(forebear),
        forebear.king
          ? "Pharaoh, reign " + forebear.r
          : "Of the " + ["", "first", "second", "third", "fourth"][forebear.r] + " reign",
        forebear.king ? aboutPharaoh(forebear.book, forebear.f) : forebear.book,
        forebear.nick,
        "past",
      ),
    );
  blEl.replaceChildren(
    ...parts.map((item) => {
      const box = make("div", "bk " + (item.cls || ""));
      const box2 = make("div");
      const box4 = make("div", "bf");
      box4.innerHTML = drawFace(item.look, item.cls === "past" ? "hurt" : "calm");
      box2.append(
        make("h3", "", item.n + (item.nick ? ", “" + item.nick + "”" : "")),
        make("div", "br", item.r),
        ...(item.l.length
          ? item.l.map((item2) => {
              const paragraph = make("p", "", item2.t);
              if (item2.y > 0) {
                paragraph.prepend(make("b", "", "Year " + item2.y + " "));
              }
              return paragraph;
            })
          : [make("p", "no", "Nothing written yet.")]),
      );
      box.append(box4, box2);
      return box;
    }),
  );
  byId("bfamilies").hidden = !!state.over || !familiesNow();
  bookEl.hidden = false;
  blEl.scrollTop = 0;
}

export function setUpBook() {
  byId("bshut").onclick = () => {
    byId("book").hidden = true;
    sound.sfx("page");
  };
  byId("bfamilies").onclick = () => {
    sound.sfx("page");
    openFamilies();
  };
  byId("bookb").onclick = () => {
    if (!busy) {
      byId("mpop").hidden = true;
      sound.sfx("page");
      openBook();
    }
  };
}

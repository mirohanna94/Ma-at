// Somebody whom a crooked vizier sent home with nothing comes back to ask the pharaoh about it.
import { sendAwayOption } from "../rules/characters.js";
import { doDeed } from "../rules/feelings.js";
import { newGuest, guestPerson, onLater } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { withQuestions } from "../rules/questions.js";
import { clamp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { SENT_AWAY } from "./text.js";
import { nameNow } from "./line.js";

const LEARNS_FROM_IT = 0.35; // how much more honest a vizier is who had to give it back in public

const listOf = (kept) =>
  Object.keys(kept)
    .map((thing) => `${kept[thing]} ${thing}`)
    .join(" and ");

onLater({
  "sent-away-at-the-door"({ who, name, person, vizier, asked, kept }) {
    if (nameOfPost("vizier") !== vizier || !Object.keys(kept).length || (!person && nameNow(who) !== name)) {
      return null;
    }
    let speaker = who;
    if (person) {
      speaker = newGuest(person.r);
      Object.assign(guestPerson(speaker), person);
    }
    const what = listOf(kept);
    const fill = (text) =>
      text.replaceAll("{vizier}", vizier).replaceAll("{what}", what).replaceAll("{asked}", asked);
    const honest = state.pers.vizier.honest >= 0.3;
    const pay = {
      t: SENT_AWAY.pay,
      sub: "Costs " + what,
      ok: () => Object.keys(kept).every((thing) => state[thing] >= kept[thing]),
      f: () => {
        Object.keys(kept).forEach((thing) => (state[thing] -= kept[thing]));
        doDeed("You gave somebody what your vizier had kept from them", { justice: 2, truth: 1, bread: 1 });
        return { mood: "pleased", text: SENT_AWAY.paid };
      },
    };
    const facingHim = () => ({
      who: "vizier",
      mood: honest ? "hurt" : "calm",
      text: honest ? SENT_AWAY.honest : SENT_AWAY.liar,
      opts: [
        {
          t: SENT_AWAY.back,
          unlike: "very guarded",
          f: () => {
            // It goes to the person it was meant for, so the stores don't gain by it.
            const { pers } = state;
            pers.vizier.honest = clamp(pers.vizier.honest + LEARNS_FROM_IT, 0, 1);
            delete pers.vizier.caught;
            doDeed("You made your vizier give back what he had kept", { justice: 3, truth: 2 });
            return { who: "vizier", mood: "afraid", text: SENT_AWAY.gaveBack };
          },
        },
        sendAwayOption("vizier"),
        {
          t: SENT_AWAY.believe,
          unlike: "very open",
          f: () => {
            doDeed("You believed your vizier and sent somebody home with nothing", {
              justice: -2,
              truth: -1,
            });
            return { who: "vizier", mood: "pleased", text: SENT_AWAY.believed };
          },
        },
      ],
    });
    return withQuestions({
      who: speaker,
      mood: "hurt",
      text: fill(SENT_AWAY.text),
      asks: SENT_AWAY.asks.map((ask) => ({ ...ask, text: fill(ask.text) })),
      opts: [
        { t: fill(SENT_AWAY.call), f: facingHim },
        pay,
        {
          t: fill(SENT_AWAY.no),
          f: () => {
            doDeed("You stood by your vizier against somebody he had robbed", { justice: -2, bread: -1 });
            return { mood: "hurt", text: SENT_AWAY.refused };
          },
        },
      ],
    });
  },
});

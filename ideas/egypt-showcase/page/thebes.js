// Thebes as its own menu: a granary, two guild quarters, the temple gate, the harbour and the mayor. You tap one, somebody
// comes out to talk, and what you decide can be seen in the city afterwards.
import * as THREE from "./three.js";
import { Builder, ball, chance, copies, lathe, shared, tube } from "./lib.js";
import { river } from "./land.js";
import { cargoBoat } from "./city.js";
import { GROUND, place, quarters } from "./quarters.js";
import { EMPTY, FADING, GUILDS } from "./guild-words.js";

const MUD = "#dcc199",
  LIME = "#f2e7d0",
  WOOD = "#6d4a2c",
  GRAIN = "#d8a53c";
export const MOORING = 66; // the empty place on the quay
const DOCK = river(MOORING);

// What you decided, and when. A number is the moment it was decided.
export const orders = {
  bins: 5,
  donkeys: 0,
  bread: 0,
  paint: 0,
  gifts: 0,
  cedar: 0,
  street: "",
  streetAt: 0,
  met: {},
};
const now = () => shared.uTime.value;
const since = (when) => now() - when;

// ---- the granary: six open bins, so that you can see how much is left
const bin = (k) => [-35 - (k % 2) * 11, 0, 43 + Math.floor(k / 2) * 13];
function granary(g, life, r) {
  const b = new Builder();
  b.use("mud", MUD).box(-27, 0, 56, 1, 3, 46).box(-42, 0, 33.5, 31, 3, 1).box(-42, 0, 78.5, 31, 3, 1);
  for (const [z, d] of [
    [42, 17],
    [70, 17],
  ])
    b.box(-57.5, 0, z, 1, 2.6, d);
  for (const z of [51.2, 60.8]) b.use("mud", LIME).box(-57.5, 0, z, 1.8, 4.2, 1.8, { top: [1.5, 1.5] });
  for (let k = 0; k < 6; k++) {
    const [x, , z] = bin(k);
    b.use("mud", "#cfae80");
    for (const s of [-1, 1]) b.box(x + s * 4.2, 0, z, 0.6, 2.7, 9).box(x, 0, z + s * 4.2, 9, 2.7, 0.6);
    b.use("plain", k < orders.bins ? GRAIN : "#8d6f4c").box(x, 0, z, 7.8, k < orders.bins ? 2.1 : 0.12, 7.8);
    if (k < orders.bins)
      b.add(
        lathe(
          [
            [4.1, 0],
            [2.6, 0.8],
            [1.1, 1.5],
            [0, 1.75],
          ],
          14,
        ),
        x,
        2.1,
        z,
      );
    for (let i = 0; i < 6; i++)
      b.use("mud", "#b89268").box(x + 4.8 + i * 0.05, 0, z - 3 + i * 0.55, 1, 0.45 * (i + 1), 0.55);
  }
  for (let k = 0; k < 26; k++)
    b.use("plain", r.pick(["#c69a66", "#b88a58"])).add(
      ball(7, 5),
      -54 + r.between(-1.5, 2),
      0.35,
      36 + r() * 12,
      { s: [0.6, 0.45, 0.5] },
    );
  b.meshes(g);
  for (const z of [38, 66, 73]) life.person([-53, 0, z], [-60, 0, z], { pose: "sit", woman: false });
  for (let k = 0; k < Math.min(5, orders.bins); k++) {
    const [x, , z] = bin(k);
    life.person([x - 1, 2.6, z], [x, 2.6, z + 2], { pose: "work", woman: false });
  }
  for (let k = 0; k < 9; k++) life.person([-41, 0, 38 + k * 4], [-52, 0, 40 + k * 3.4], { pose: "carry" });
  for (const z of [51, 61]) life.lamp(-59, 3.4, z, 3);
  if (orders.donkeys)
    for (let k = 0; k < 14; k++) {
      life.beast("donkey", [-60 - k * 3.1 + 34, 0.02, 56], [-236, 0.02, 56 + 60], {
        load: true,
        loop: 3,
        speed: 1.6,
        phase: orders.donkeys,
      });
      if (k % 3 === 0)
        life.person([-60 - k * 3.1 + 34, 0.02, 58], [-236, 0.02, 118], {
          loop: 3,
          speed: 1.6,
          phase: orders.donkeys,
          woman: false,
        });
    }
  if (orders.bread)
    for (let k = 0; k < 70; k++) {
      const row = k % 5,
        back = Math.floor(k / 5);
      life.person(
        [-104 + r() * 8, 0.02, 36 + r() * 44],
        [-64 - back * 1.5 - r() * 0.5, 0.02, 50 + row * 2.6 + r()],
        { pose: k % 4 ? "walk" : "carry", loop: 2, speed: r.between(3.2, 5), phase: orders.bread },
      );
    }
}

// ---- the temple gate
function gate(g, life, r) {
  if (orders.paint) {
    const b = new Builder();
    b.use("plain", "#8b6a48");
    for (let i = 0; i < 8; i++)
      for (const x of [-9, -6.4]) b.add(tube(0.1, 0.13, 23, 5), x, 0, -13 - i * 4.4);
    for (let h = 1; h < 6; h++) {
      b.use("plain", "#a5814f")
        .box(-7.7, h * 4, -28.4, 2.7, 0.16, 32, { under: true })
        .use("plain", "#8b6a48")
        .box(-9, h * 4 + 1, -28.4, 0.12, 0.12, 32, { under: true });
      for (let k = 0; k < 6; k++)
        life.person([-7.4, h * 4 + 0.16, -14 - k * 5.3 - r() * 2], [-5, h * 4, -14 - k * 5.3], {
          pose: k % 3 ? "work" : "stand",
          woman: false,
        });
    }
    b.meshes(g);
    for (let k = 0; k < 12; k++)
      life.person([-30 - r() * 10, 0, -16 - r() * 20], [-10.5, 0, -14 - k * 2.6], {
        pose: "carry",
        woman: false,
      });
  }
  if (orders.gifts) {
    for (let k = 0; k < 26; k++)
      life.person(
        [-62 - Math.floor(k / 2) * 2.2 + 28, 0.1, k % 2 ? 1.2 : -1.2],
        [-3, 0.1, (k % 2 ? 1 : -1) * 0.9],
        {
          pose: "carry",
          loop: 3,
          speed: 0.9,
          phase: orders.gifts + Math.floor(k / 2) * 1.6,
          priest: k < 6,
          woman: false,
        },
      );
    for (const s of [-1, 1]) life.smoke(-7, 1, s * 4.6, { size: 0.55, count: 12, dark: 0.05, up: 0.9 });
  }
}

// ---- the mayor, with people who need something
function mayor(life, r) {
  const there = [-62, 0.08, 5.5],
    done = orders.street;
  life.person(there, [-74, 0, 1.5], {
    pose: "stand",
    woman: false,
    robe: true,
    cloth: "#c9a227",
    skin: "#7f4a29",
    size: 1.04,
  });
  if (done === "god") {
    for (let k = 0; k < 24; k++)
      life.person([-58 + r() * 5, 0.08, 6 + r() * 5], [-112, 0.08, 30 + k * 3], {
        pose: k % 3 ? "walk" : "carry",
        loop: 3,
        speed: 0.9,
        phase: orders.streetAt + r() * 3,
        woman: r() < 0.5,
      });
    return;
  }
  for (let k = 0; k < 24; k++) {
    const x = -59.6 + (k % 5) * 1.15 + r() * 0.4,
      z = 3 + Math.floor(k / 5) * 1.3 + r() * 0.4;
    life.person([x, 0.08, z + 2.2], [-74, 0, 2 + r()], {
      pose: done ? "cheer" : k % 9 === 2 ? "cheer" : "stand",
      woman: r() < 0.55,
      size: k % 4 === 1 ? 0.62 : undefined,
    });
  }
}

// ---- the harbour
function mooring(g, life) {
  const boat = new THREE.Group();
  copies(cargoBoat(true, "#c9553a"), [[0, 0, 0, 0]], boat);
  boat.traverse((m) => {
    m.castShadow = false;
    m.frustumCulled = false;
  });
  g.add(boat);
  life.person([DOCK + 142, 0.42, MOORING - 7], [DOCK + 142, 0.42, MOORING + 7], {
    pose: "stand",
    woman: false,
  });
  if (orders.cedar)
    for (let k = 0; k < 8; k++)
      life.person([DOCK + 141, 0.42, MOORING - 6 + k * 1.6], [DOCK + 100, 0, MOORING - 30], {
        pose: "cheer",
      });
  return () => {
    boat.visible = !!orders.cedar;
    if (!boat.visible) return;
    const t = Math.max(0, since(orders.cedar) - 1),
      out = 1 - Math.exp(-t * 0.16),
      away = Math.max(0, t - 2) ** 1.6 * 0.9;
    if (away > 900) {
      boat.visible = false;
      return;
    }
    const z = MOORING - away;
    boat.position.set(river(z) + 130 - 88 * out, -3.2 + Math.sin(now() * 1.1) * 0.05, z);
    boat.rotation.y = Math.PI / 2;
    boat.scale.setScalar(1.15);
  };
}

export function square(state, life) {
  const g = new THREE.Group(),
    r = chance(417);
  if (state === "gone") return { group: g };
  granary(g, life, r);
  gate(g, life, r);
  mayor(life, r);
  const tick = mooring(g, life);
  // whoever has come out to talk to you
  for (const id in orders.met) {
    const s = SPOTS[id];
    if (s.from)
      life.person(s.from, s.stand, {
        loop: 2,
        speed: 2.6,
        phase: orders.met[id],
        woman: !!s.woman,
        priest: s.priest,
        cloth: s.cloth,
        size: 1.02,
        robe: true,
      });
  }
  return { group: g, tick };
}

// ---- where each place is, who answers, and what you can say
const later = { say: "Another time.", leave: true };
export const SPOTS = {
  granary: {
    name: "Granary",
    at: [-46, 4, 56],
    eye: [-76.5, 7.4, 63],
    look: [-55, 1.2, 56.5],
    from: [-52, 0, 56],
    stand: [-66.5, 0, 58.6],
    who: "The granary scribe",
    talk: () =>
      orders.bins < 1
        ? {
            text: "There’s nothing left but dust and beetles, Pharaoh, and I’ve swept up the dust. I’d ask you not to come again until after the harvest, because it frightens people to see you look into an empty bin.",
            say: [later],
          }
        : {
            text: `You can see it as well as I can, Pharaoh. ${["", "One bin is all that’s left", "Two of the six bins are full", "Three of the six bins are full", "Four of the six bins are full", "Five of the six bins are full"][orders.bins]}, and each of them feeds Thebes for a month.`,
            say: [
              {
                say: "Send grain to Memphis.",
                cost: "One bin",
                do: () => {
                  orders.bins--;
                  orders.donkeys = now();
                },
                text: "I’ll have the donkeys loaded before you’ve turned round, Pharaoh. The people here will count them as they go past, so it may be as well if you’re seen in the market tomorrow.",
              },
              {
                say: "Give some to the people here.",
                cost: "One bin",
                do: () => {
                  orders.bins--;
                  orders.bread = now();
                },
                text: "Then I’d stand back from the gate, Pharaoh, because they’ll have heard you before I’ve finished writing it down.",
              },
              later,
            ],
          },
  },
  temple: {
    name: "Temple of Amun",
    at: [-2, 13, 0],
    eye: [-41, 4.2, 8],
    look: [-13, 7.6, -5.5],
    from: [-4, 0.1, 0],
    stand: [-28.5, 0.1, 2.6],
    who: "A priest of Amun",
    priest: true,
    cloth: "#f4eddc",
    talk: () => ({
      text: orders.paint
        ? "The painters start before it’s light, Pharaoh, and they sing, and the god has not complained so far. Is there something else that you’d like done for him?"
        : "Amun is glad of you, Pharaoh. I’ll tell you the truth, since you’ve come yourself. The paint on the left tower is coming away, and people have begun to pick up the pieces and sell them.",
      say: [
        ...(orders.paint
          ? []
          : [
              {
                say: "Put painters on the tower.",
                cost: "Gold, and a season’s work",
                do: () => {
                  orders.paint = now();
                },
                text: "They can have the poles up today, Pharaoh. Whoever comes up that road will see it long before they see me.",
              },
            ]),
        {
          say: "Bring the god his gifts.",
          cost: "Bread, beer and incense",
          do: () => {
            orders.gifts = now();
          },
          text: "They’re coming up the road now, Pharaoh. If you stand here with me until the last of them has gone in, the whole city will know by evening that you did.",
        },
        later,
      ],
    }),
  },
  harbour: {
    name: "Harbour",
    at: [DOCK + 132, 5, MOORING],
    eye: [DOCK + 158, 7.6, MOORING + 13],
    look: [DOCK + 139, 1.6, MOORING + 1],
    from: [DOCK + 163, 0.3, MOORING - 6],
    stand: [DOCK + 146.5, 0.42, MOORING + 3],
    who: "The harbour master",
    talk: () =>
      orders.cedar
        ? {
            text: "She’s gone north with a full sail, Pharaoh. If the weather holds I’d look for her after the harvest, and if it doesn’t hold then I’d sooner not say.",
            say: [later],
          }
        : {
            text: "You see that gap along the quay, Pharaoh? That’s where the cedar boat used to lie. Nobody has been sent to Byblos since your father’s time, and the old sailors come down and look at the gap and go home again.",
            say: [
              {
                say: "Send a boat to Byblos for cedar.",
                cost: "Gold for the trade, and thirty men",
                do: () => {
                  orders.cedar = now();
                },
                text: "I’ve had a crew waiting on that word for two years, Pharaoh. They’d untied her before you finished saying it.",
              },
              later,
            ],
          },
  },
  mayor: {
    name: "The mayor needs you",
    at: [-61, 4.5, 7],
    eye: [-76.5, 3.5, -3.2],
    look: [-61, 1.7, 5.6],
    who: "The mayor of Thebes",
    needs: () => !orders.street,
    talk: () =>
      orders.street
        ? {
            text:
              orders.street === "god"
                ? "They’ve nearly all gone now, Pharaoh. The priests have sent me a very good goose."
                : "They’d have stood here until dark if I’d let them, Pharaoh. I think that the woman in front means to name a child after you.",
            say: [later],
          }
        : {
            text: "The priests want to pull down a whole street, Pharaoh, so that the god’s boat has room to turn when they carry it out at the festival. Sixty families live there, and these are some of them. I told them that you’d want to see their faces first.",
            say: [
              {
                say: "The houses stay.",
                cost: "The priests won’t like it",
                do: () => {
                  orders.street = "stay";
                },
                text: "Listen to them, Pharaoh. I’ll go and tell the priests myself, and I’ll walk there slowly.",
              },
              {
                say: "Build the families better houses first.",
                cost: "Stone, and a season’s work",
                do: () => {
                  orders.street = "stay";
                },
                text: "That’s sensible, Pharaoh, and it’s going to be expensive. I’ll say that it was your idea as often as I can.",
              },
              {
                say: "The god’s boat comes first.",
                cost: "Sixty families lose their homes",
                do: () => {
                  orders.street = "god";
                  orders.streetAt = now();
                },
                text: "They’ll be very pleased, Pharaoh. I mean that the priests will.",
              },
              later,
            ],
          },
  },
};

// ---- the two guild quarters. `change` starts a new look of the quarter, and `veil` is what is said while it changes
export let whose = "mine";
export const show = (name) => {
  whose = name;
};
export const standing = (side) => quarters[whose][side];
const other = (side) => standing(side === "south" ? "north" : "south");
const choose = (side, text, who) => ({
  who,
  text,
  say: [
    ...Object.keys(GUILDS)
      .filter((t) => t !== other(side).trade && t !== standing(side).trade)
      .map((t) => ({
        say: GUILDS[t].ask,
        cost: GUILDS[t].start,
        veil: "The children begin to learn",
        change: { trade: t, level: "young", done: false },
      })),
    later,
  ],
});
function talk(side) {
  const q = standing(side),
    g = GUILDS[q.trade];
  if (!g) return choose(side, EMPTY.text, EMPTY.who);
  if (q.level === "young")
    return {
      text: g.young,
      say: [
        { say: "Let ten years go by.", plain: true, veil: "Ten years later", change: { level: "thriving" } },
        later,
      ],
    };
  if (q.level === "fading")
    return {
      text: FADING,
      say: [
        {
          say: "Send everything they need.",
          cost: "Three years of supplies",
          veil: "Three years later",
          change: { level: "thriving" },
        },
        {
          say: "Give this ground to another guild.",
          next: () =>
            choose(
              side,
              "Then tell me who’s coming, Pharaoh, so that I can leave them the key to the gate and show them which wall leaks.",
            ),
        },
        later,
      ],
    };
  return {
    text: q.done ? g.after : g.thriving,
    say: [
      ...(q.done ? [] : [{ ...g.order, change: { done: true } }]),
      {
        say: "Stop sending them supplies.",
        cost: "They’ll begin to leave",
        veil: "Four years later",
        change: { level: "fading", done: false },
      },
      later,
    ],
  };
}
for (const side of ["south", "north"])
  SPOTS[side] = {
    quarter: side,
    at: place(side, 0, 21, 8),
    eye: place(side, -5, 9, -69),
    look: place(side, 1, 4.6, -34),
    from: place(side, -8, 0, -34),
    stand: place(side, 1.2, 0, -52),
    cloth: "#d9b04a",
    get name() {
      return standing(side).trade ? GUILDS[standing(side).trade].name : EMPTY.name;
    },
    get who() {
      return standing(side).trade ? GUILDS[standing(side).trade].who : EMPTY.who;
    },
    get woman() {
      return !standing(side).trade || standing(side).trade === "weavers";
    },
    talk: () => talk(side),
  };
export { GROUND };

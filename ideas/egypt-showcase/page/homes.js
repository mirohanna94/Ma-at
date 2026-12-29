// A small square between the houses of Thebes, where the people live who belong to no guild. Bread, a well, a quarrel and a girl
// who draws. What you do here can be seen in the square, and ten years later somebody tells you what became of it.
import * as THREE from "./three.js";
import { Builder, ball, chance, lathe, shared, tube } from "./lib.js";
import { HOMES } from "./land.js";
import { GUILDS } from "./guild-words.js";
import { orders, standing } from "./thebes.js";

const MUD = "#dcc199",
  WOOD = "#6d4a2c",
  CLAY = "#a8623c",
  CRUST = "#b9803f";
const at = (x, y, z) => [HOMES.x + x, y, HOMES.z + z];
const now = () => shared.uTime.value;
const fresh = () => ({
  bread: "",
  breadAt: 0,
  fight: "",
  fightAt: 0,
  asked: {},
  child: "",
  goose: 0,
  well: false,
  later: false,
  lame: Math.random() < 0.5,
});
export const home = fresh();

// The goose, as lines from one point to the next
const GOOSE = [
  [
    [0.02, 0.98],
    [0.2, 1.05],
    [0.3, 1.17],
    [0.44, 1.2],
    [0.55, 1.1],
    [0.55, 0.95],
    [0.47, 0.8],
    [0.48, 0.66],
    [0.6, 0.56],
    [0.85, 0.55],
    [1.2, 0.56],
    [1.55, 0.6],
    [1.85, 0.7],
    [2.05, 0.78],
    [1.9, 0.55],
    [1.65, 0.36],
    [1.35, 0.22],
    [1.0, 0.18],
    [0.7, 0.24],
    [0.47, 0.38],
    [0.35, 0.58],
    [0.34, 0.78],
    [0.4, 0.93],
    [0.32, 1.0],
    [0.2, 1.0],
    [0.02, 0.98],
  ],
  [
    [0.42, 1.09],
    [0.45, 1.09],
  ],
  [
    [0.8, 0.48],
    [1.0, 0.32],
    [1.35, 0.34],
    [1.75, 0.56],
  ],
  [
    [1.0, 0.47],
    [1.3, 0.44],
    [1.62, 0.55],
  ],
  [
    [0.98, 0.18],
    [0.95, -0.02],
    [0.8, -0.05],
  ],
  [
    [1.18, 0.19],
    [1.2, -0.02],
    [1.05, -0.05],
  ],
];
function goose(b, x, y, z, size, turn, colour, upright = false) {
  b.use("plain", colour);
  b.at(x, y, z, turn, () => {
    for (const line of GOOSE)
      for (let k = 1; k < line.length; k++) {
        const [x0, y0] = line[k - 1],
          [x1, y1] = line[k],
          long = Math.hypot(x1 - x0, y1 - y0) * size,
          a = Math.atan2(y1 - y0, x1 - x0),
          mx = ((x0 + x1) / 2 - 1) * size,
          my = ((y0 + y1) / 2) * size;
        upright
          ? b.at(mx, my, 0, 0, () => b.box(0, -0.025, 0, long + 0.04, 0.05, 0.03, { low: 1 }), 0, a)
          : b.at(mx, 0, -my, a, () => b.box(0, 0, 0, long + 0.03, 0.01, 0.045, { low: 1 }));
      }
  });
}
const jar = () =>
  lathe(
    [
      [0.12, 0],
      [0.32, 0.35],
      [0.28, 0.75],
      [0.12, 1],
      [0.17, 1.1],
    ],
    9,
  );
const loaf = () =>
  lathe(
    [
      [0.26, 0],
      [0.3, 0.07],
      [0.2, 0.16],
      [0, 0.2],
    ],
    10,
  );

function well(b, life, x, z, isNew) {
  b.use("mud", isNew ? "#efe2c6" : "#c9ab7e")
    .add(
      lathe(
        [
          [1.5, 0],
          [1.5, 0.75],
          [1.15, 0.75],
          [1.12, 0.1],
        ],
        18,
      ),
      x,
      0,
      z,
    )
    .use("plain", "#24343a")
    .add(tube(1.12, 1.12, 0.05, 18), x, 0.2, z);
  b.use("plain", WOOD);
  for (const s of [-1, 1]) b.add(tube(0.1, 0.13, 2.7, 6), x + 2.3, 0, z + s * 0.55);
  b.box(x + 2.3, 2.5, z, 0.16, 0.16, 1.4, { under: true });
  b.at(x + 2.3, 2.6, z, 0, () => b.box(-0.6, 0, 0, 6, 0.12, 0.12, { under: true }), 0, -0.2);
  b.use("mud", "#a5825a")
    .add(ball(9, 7), x + 4.7, 2.1, z, { s: 0.5 })
    .use("plain", "#cbb184")
    .add(tube(0.025, 0.025, 2.6, 4), x - 1.2, 0.9, z);
  for (let k = 0; k < 7; k++)
    b.use("plain", k % 2 ? CLAY : "#c08a5a").add(
      jar(),
      x - 2.4 + (k % 4) * 0.5,
      0,
      z + 1.9 + (k > 3 ? 0.55 : 0),
      { s: 0.8 },
    );
  life.person(at(x + 1.9, 0, z + 1), at(x, 0, z), { pose: "pull", still: true, woman: true });
}

export function neighbourhood(life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(518),
    old = home.later;
  g.position.set(HOMES.x, 0, HOMES.z);
  // a low wall here and there, washing, mats, and what people leave outside their doors
  b.use("mud", MUD)
    .box(-19, 0, 19, 12, 1.5, 0.45)
    .box(20, 0, -19, 13, 1.4, 0.45)
    .box(-24.5, 0, -4, 0.45, 1.5, 12);
  b.use("plain", WOOD);
  for (const x of [-22, -14]) b.add(tube(0.07, 0.09, 2.6, 5), x, 0, 14.5);
  b.add(tube(0.025, 0.025, 8, 4), -14, 2.45, 14.5, { rz: Math.PI / 2 });
  ["#f3ecdc", "#e9dcc0", "#9c5a3a", "#f3ecdc", "#5b7f8c"].forEach((c, k) =>
    b.use("cloth", c).box(-20.9 + k * 1.45, 1.1, 14.5, 1.1, 1.35, 0.04, { low: 0.95 }),
  );
  for (let k = 0; k < 34; k++) {
    const a = r() * 6.28,
      q = r.between(17, 23),
      x = Math.cos(a) * q * 1.12,
      z = Math.sin(a) * q * 0.92;
    b.use("plain", r.pick([CLAY, "#b87a4c", "#c69a66"]));
    k % 3
      ? b.add(jar(), x, 0, z, { s: r.between(0.6, 1) })
      : b.add(ball(7, 5), x, 0.25, z, { s: [0.55, 0.36, 0.45] });
  }
  for (const [x, z] of [
    [4, 12],
    [-8, 15],
    [17, 13],
  ])
    b.use("plain", r.pick(["#c9ab74", "#b9975e"])).box(x, 0.02, z, 2.6, 0.04, 1.7, { low: 1 });

  // the ovens and the grindstones
  b.use("mud", "#9a6f4c");
  for (const [x, z] of [
    [-17, -12],
    [-14, -13],
    [-11, -12.4],
  ]) {
    b.add(
      lathe(
        [
          [0.95, 0],
          [1, 0.5],
          [0.72, 1.15],
          [0.5, 1.3],
          [0.46, 1.25],
        ],
        14,
      ),
      x,
      0,
      z,
    );
    life.smoke(...at(x, 1.35, z), { size: 0.45, count: 9, dark: 0.4, up: 0.9 });
    life.smoke(...at(x, 0.9, z), { size: 0.35, count: 5, fire: 1 });
    life.lamp(...at(x, 1.4, z), 4);
  }
  b.use("plain", WOOD);
  for (const x of [-18.4, -9.4]) for (const z of [-9.6, -5.4]) b.add(tube(0.08, 0.1, 2.7, 5), x, 0, z);
  b.use("cloth", "#c8a76c").at(
    -13.9,
    2.9,
    -7.5,
    0,
    () => b.box(0, 0, 0, 10, 0.06, 5, { low: 1, under: true }),
    0.1,
  );
  b.use("plain", "#8a5f3a").box(-13.6, 0, -7, 6.4, 0.8, 1.2);
  const loaves = home.bread === "shared" ? 58 : 26;
  for (let k = 0; k < loaves; k++)
    b.use("plain", r.pick([CRUST, "#a87236", "#c8924e"])).add(
      loaf(),
      -16.4 + (k % 13) * 0.46,
      0.8 + Math.floor(k / 26) * 0.18,
      -7.3 + (Math.floor(k / 13) % 2) * 0.5,
      { s: 0.85 },
    );
  for (const x of [-20.5, -20.9]) {
    b.use("granite", "#9c8b7a").at(
      x,
      0.25,
      x === -20.5 ? -3 : -6,
      0.2,
      () => b.box(0, 0, 0, 0.9, 0.18, 0.55),
      0,
      0.15,
    );
    life.person(at(x + 0.95, 0, x === -20.5 ? -3 : -6), at(x, 0, x === -20.5 ? -3 : -6), {
      pose: "work",
      woman: true,
    });
  }
  life.person(at(-12.2, 0, -8.4), at(-9, 0, -4), { pose: "stand", woman: true, cloth: "#efe4cb" });
  life.person(at(-15.4, 0, -10.6), at(-15, 0, -13), { pose: "work", woman: true });
  if (home.bread === "shared")
    for (let k = 0; k < 40; k++)
      life.person(
        at(r.between(-20, 20), 0, r.between(14, 20)),
        at(-17 + (k % 10) * 0.95, 0, -4.4 + Math.floor(k / 10) * 1.2),
        {
          pose: k % 3 ? "walk" : "cheer",
          loop: 2,
          speed: r.between(2.6, 4),
          phase: home.breadAt,
          size: k % 2 ? 0.62 : undefined,
        },
      );
  if (home.bread === "checked") {
    b.use("plain", WOOD)
      .add(tube(0.07, 0.09, 1.9, 5), -8, 0, -4)
      .box(-8, 1.85, -4, 2.2, 0.08, 0.08);
    for (const s of [-1, 1])
      b.use("plain", "#c69a66").add(ball(8, 6), -8 + s, 0.9, -4, { s: [0.42, 0.36, 0.42] });
    for (const s of [-1, 1])
      life.person(at(-8 + s * 1.5, 0, -3.2), at(-8, 0, -4), { pose: "work", woman: false, robe: true });
  }

  // the well, and the second one
  well(b, life, 0, 3, false);
  for (let k = 0; k < (home.well ? 3 : 9); k++)
    life.person(at(-2.2 - k * 0.85, 0, 3.4 + Math.sin(k) * 0.4), at(0, 0, 3), {
      pose: k % 2 ? "carry" : "stand",
      still: true,
      woman: true,
    });
  for (let k = 0; k < 5; k++)
    life.person(at(-1.8, 0, 2), at(r.pick([-22, 22]), 0, r.between(-14, 14)), { pose: "carry", woman: true });
  if (home.well) {
    well(b, life, 9.5, 15, true);
    for (let k = 0; k < 6; k++)
      life.person(at(7 - k * 0.8, 0, 16.2), at(9.5, 0, 15), {
        pose: k % 2 ? "cheer" : "carry",
        still: true,
        woman: k !== 2,
      });
  }

  // the quarrel about the donkey
  const over = home.fight,
    stand = (x, z, o) =>
      over
        ? life.person(at(x, 0, z), at(x * 2.4, 0, z < -6 ? -26 : 24), {
            loop: 3,
            speed: 1.3,
            phase: home.fightAt + 1,
            ...o,
          })
        : life.person(at(x, 0, z), at(13, 0, -7), { pose: "stand", ...o });
  if (!old) {
    stand(12, -7, { pose: over ? "walk" : "cheer", woman: false, cloth: "#efe4cb" });
    stand(14.2, -7, { pose: over ? "walk" : "cheer", woman: false, cloth: "#c9a06a" });
    for (let k = 0; k < 17; k++) {
      const a = 0.3 + (k / 17) * 4.6;
      stand(13 + Math.cos(a) * (3.7 + r()), -7 + Math.sin(a) * (3.4 + r()), {
        woman: r() < 0.5,
        size: k % 5 === 1 ? 0.62 : undefined,
        pose: over ? "walk" : k % 6 === 2 ? "cheer" : "stand",
      });
    }
  }
  if (!over || over !== "back") life.beast("donkey", at(16.6, 0, -9.6), at(18, 0, -9), { still: true });
  b.use("mud", "#b8895c");
  for (let k = 0; k < 16; k++)
    b.box(19 + (k % 4) * 0.5, Math.floor(k / 8) * 0.2, -11 + Math.floor((k % 8) / 4) * 0.4, 0.44, 0.18, 0.3);

  // the girl and her drawings
  if (!old) {
    life.person(at(13.1, 0, 6.5), at(12.3, 0, 7.4), {
      pose: "work",
      woman: true,
      size: 0.66,
      cloth: "#efe4cb",
    });
    for (let k = 0; k < 5; k++)
      life.person(at(15.4 + (k % 3) * 0.8, 0, 8.6 + Math.floor(k / 3)), at(12, 0, 7.5), {
        pose: k % 2 ? "sit" : "stand",
        size: 0.6,
      });
  }
  if (home.child !== "home") {
    goose(b, 12.1, 0.02, 7.9, 0.85, -0.3, "#6b4c33");
    goose(b, 14.5, 0.02, 5.2, 0.7, -0.5, "#7a5a3e");
    if (home.goose) goose(b, 10.7, 0.02, 9.4, 1.05, -0.35, "#4f3625");
  }
  if (old && home.child && home.child !== "home") {
    b.use("mud", "#f4ead4").box(21, 0, 5, 0.5, 3.4, 11);
    b.at(20.7, 0, 5, -Math.PI / 2, () =>
      ["#2f6f96", "#b5342f", "#4f8a55", "#c98f3a"].forEach((c, k) =>
        goose(b, -3.7 + k * 2.6, 1.3 + (k % 2) * 0.4, 0, 1, 0, c, true),
      ),
    );
  }
  if (old) {
    life.person(at(3.6, 0, 15), at(-3, 0, 30), { pose: "stand", woman: true, cloth: "#f4eddc" });
    for (let k = 0; k < 16; k++)
      life.person(
        at(r.between(-18, 18), 0, r.between(-12, 16)),
        at(r.between(-18, 18), 0, r.between(-12, 16)),
        { size: k % 2 ? 0.62 : undefined, pose: k % 5 ? "walk" : "carry" },
      );
  }

  // everybody else: children running, an old man on a mat, goats
  for (let k = 0; k < 12; k++)
    life.person(at(r.between(-6, 20), 0, r.between(8, 18)), at(r.between(-20, 6), 0, r.between(10, 18)), {
      size: 0.6,
      speed: r.between(2, 3.2),
    });
  for (const [x, z] of [
    [4, 12],
    [4.8, 11.6],
    [-8, 15],
    [17, 13],
  ])
    life.person(at(x, 0.05, z), at(0, 0, 3), { pose: "sit" });
  for (let k = 0; k < 26; k++)
    life.person(at(r.pick([-24, 24]), 0, r.between(-16, 18)), at(r.between(-22, 22), 0, r.pick([-19, 19])), {
      pose: r() < 0.3 ? "carry" : "walk",
    });
  for (let k = 0; k < 7; k++)
    life.beast(
      "goat",
      at(r.between(-22, 0), 0, r.between(15, 18)),
      at(r.between(-22, 0), 0, r.between(15, 18)),
      { speed: 0.4 },
    );
  for (const [x, z] of [
    [-24, 16],
    [23, -16],
    [-23, -16],
    [23, 17],
  ])
    life.lamp(...at(x, 2.2, z), 3);
  b.meshes(g);
  return {
    group: g,
    trees: [
      { x: HOMES.x - 7, y: 0, z: HOMES.z + 9.5, kind: "tree", s: old ? 1 : 0.72 },
      { x: HOMES.x + 22, y: 0, z: HOMES.z + 0.5, kind: "palm", s: 0.8 },
      ...(old
        ? [
            { x: HOMES.x + 5, y: 0, z: HOMES.z + 17, kind: "palm", s: 0.7 },
            { x: HOMES.x - 20, y: 0, z: HOMES.z + 6, kind: "palm", s: 0.9 },
          ]
        : []),
    ],
  };
}

// ---- what people say
const later = { say: "Another time.", leave: true };
const say = (who, text, list) => ({ who, text, say: list });

const BAKER = "The baker";
const sack = () =>
  say(
    BAKER,
    "I’ll tell you what would make it better, and that’s more of it. The sack gets lighter every month, Pharaoh, and I’m always told that it’s the same sack.",
    [
      {
        say: "Who tells you that?",
        next: () =>
          say(
            BAKER,
            "The boy who brings it from the granary. He’s a good boy, and he looks at his feet while he says it. So last week I laid a plank over a stone, with my sack on one end and my neighbour’s old one on the other, and mine went up in the air.",
            [
              {
                say: "I’ll have the measures checked.",
                cost: "The granary scribe will hear of it",
                do: () => {
                  home.bread = "checked";
                },
                text: "Would you? Then don’t say that it was me, Pharaoh. Say that it was the plank.",
              },
              ...give(),
              later,
            ],
          ),
      },
      ...give(),
      later,
    ],
  );
const give = () => [
  {
    say: "Bring this street a full sack.",
    cost: "One sack",
    do: () => {
      home.bread = "shared";
      home.breadAt = now();
    },
    text: "It’ll be gone before it’s dark, Pharaoh. Look at that, they’ve smelled it already, and I haven’t even lit the second oven.",
  },
];
const bread = () =>
  home.bread === "shared"
    ? say(
        BAKER,
        "I’ve had to hide one behind the oven for my own husband, Pharaoh. The small boy at the front has been round three times, and each time he tells me that he’s his brother.",
        [later],
      )
    : home.bread === "checked"
      ? say(
          BAKER,
          "They came with a proper measure and two scribes to watch each other. I’ve never been so polite to anybody in my life. This is a real sack, Pharaoh. You can taste it, because I’ve stopped being careful.",
          [later],
        )
      : say(
          BAKER,
          "You’re standing in the smoke, Pharaoh, so come round to this side. It’s emmer, and it’s only just out of the oven. Pull it apart before you put it in your mouth, or you’ll burn yourself and I’ll be blamed for it.",
          [
            {
              say: "Taste the bread.",
              plain: true,
              next: () =>
                say(
                  BAKER,
                  "Well? If something crunched, that’s the grindstone. It gets into every loaf in Egypt, and my father hadn’t a tooth left that met another one.",
                  [
                    {
                      say: "It’s the best I’ve had this year.",
                      next: () => ({
                        ...sack(),
                        text: "Then they’re feeding you badly up there. " + sack().text,
                      }),
                    },
                    {
                      say: "It’s mostly sand.",
                      next: () => ({
                        ...sack(),
                        text: "It’s a good deal of sand, but there’s bread in between. " + sack().text,
                      }),
                    },
                  ],
                ),
            },
            later,
          ],
        );

const NEXT = "The woman next door",
  BUYER = "The man with the brick",
  SELLER = "The man who sold it";
const judge = (how, who, text) => ({
  do: () => {
    home.fight = how;
    home.fightAt = now();
  },
  who,
  text,
});
function quarrel(who, text) {
  const a = home.asked,
    L = home.lame,
    ask = (id, q, w, t) =>
      a[id]
        ? []
        : [
            {
              say: q,
              plain: id === "look",
              next: () => {
                a[id] = 1;
                return quarrel(w, t);
              },
            },
          ];
  return say(who, text, [
    ...ask(
      "seller",
      "What do you say to that?",
      SELLER,
      "It walked out of my yard on four good legs, Pharaoh, and half of the street saw it go. What he did with it afterwards is what I’d like to hear about, and I notice that he hasn’t told you.",
    ),
    ...ask(
      "woman",
      "Who else saw it?",
      NEXT,
      L
        ? "I’ve nothing against either of them, Pharaoh. But that donkey was limping a month ago, long before it was sold, because my daughter asked me why it walked like her grandfather."
        : "I’ve nothing against either of them, Pharaoh. But he came past here with it the day after he bought it, and there were so many bricks on its back that I only knew it for a donkey by the ears.",
    ),
    ...ask(
      "look",
      "Look at the donkey yourself.",
      "What you see",
      L
        ? "One hoof is swollen and hot. Higher up the leg the hair has grown back white in a ring, where somebody once kept it bandaged for a long time."
        : "The legs are sound. On both sides of its back the skin is rubbed raw, where a load has sat that was far too heavy for it.",
    ),
    {
      say: "Give him back what he paid.",
      ...(L
        ? judge(
            "back",
            SELLER,
            "I meant to tell him, Pharaoh. I meant to tell him on the day that I sold it, but by then he’d already brought the goats, and my wife liked the goats.",
          )
        : judge(
            "back",
            SELLER,
            "As you say, Pharaoh. He’ll have his goats back by tonight. I only hope that nobody ever sells him anything else that breathes.",
          )),
    },
    {
      say: "The sale stands.",
      ...(L
        ? judge(
            "stands",
            BUYER,
            "Then I’ve paid for a donkey that couldn’t walk, and everybody here knows it. They’re all looking at the ground, Pharaoh. You could ask yourself why.",
          )
        : judge(
            "stands",
            BUYER,
            "How many bricks is too many, then? I’m really asking, Pharaoh, because nobody has ever told me.",
          )),
    },
    {
      say: "Each of you bears half.",
      ...judge(
        "half",
        NEXT,
        "Neither of them’s happy, Pharaoh, so I think that it’ll hold. By the feast they’ll be drinking together, and telling it as if it had happened to somebody else.",
      ),
    },
  ]);
}
const fight = () =>
  home.fight
    ? say(
        NEXT,
        {
          back: home.lame
            ? "He gave the goats back, and he carried the brick home for him as well. It’s been so quiet since then that I can hear my husband."
            : "He gave the goats back, Pharaoh, because you said so. But I saw those bricks, and so did everybody else, and nobody’s talking about it.",
          stands: home.lame
            ? "The donkey’s still lying there. He brings it water every evening and he doesn’t look at anybody. I think that you were told wrong, Pharaoh."
            : "He’s asked my boy to help him count the bricks from now on. The donkey’s on its feet again, and it’s decided that it doesn’t like him.",
          half: "They’ve agreed to share the donkey until it’s well, and now they’re arguing about which half eats.",
        }[home.fight],
        [later],
      )
    : say(
        NEXT,
        "It’s about the donkey, Pharaoh. Yesterday it was only shouting, but today that one has picked up a brick, so I’d be glad if somebody stood between them.",
        [
          {
            say: "Put the brick down, and tell me.",
            next: () =>
              quarrel(
                BUYER,
                "I gave him two goats and a bed for that animal, Pharaoh. On the third day it lay down in the road, and it’s hardly stood up since. He knew. You can’t tell me that he didn’t know.",
              ),
          },
          later,
        ],
      );

const GIRL = "The girl",
  COME = {
    artists: "Send her to the artists.",
    smiths: "Send her to the smiths.",
    weavers: "Send her to the weavers.",
    boatmen: "Send her to the boat builders.",
    winemakers: "Send her to the winemakers.",
    scribes: "Send her to the scribes.",
  };
function girl(text, first) {
  const open = ["south", "north"]
    .map((s) => standing(s))
    .filter((q) => q.trade && q.level !== "fading")
    .map((q) => q.trade);
  return say(GIRL, text, [
    ...(first
      ? [
          {
            say: "Who taught you to draw?",
            next: () =>
              girl(
                "Nobody. I look at them down at the river, and when I come home they’re still in my head, so I put them here before the wind gets them. The wind’s had four since this morning.",
              ),
          },
        ]
      : []),
    ...(home.goose
      ? []
      : [
          {
            say: "Draw one for me.",
            do: () => {
              home.goose = 1;
            },
            next: () =>
              girl(
                "Now? All right. Most people make all the feathers go the same way, because they’ve never looked at one. This is the big one who lives by the steps, and he’s angry with you because you’re standing in his place.",
              ),
          },
        ]),
    ...open.map((t) => ({
      say: COME[t],
      cost: "A place in their school",
      do: () => {
        home.child = t;
      },
      text: "My mother says that they only take their own children. But if it’s you who asks them, then I don’t think they can say that. Do I have to go now? I haven’t done his feet.",
    })),
    {
      say: "Give her the reed pen and ink that you sign your orders with, so that she can draw on more than dust.",
      cost: "Your own pen",
      do: () => {
        home.child = "pen";
      },
      text: "To keep? My brother’s going to say that it’s his. Could you tell him that it isn’t, while you’re still here, so that he hears it from you?",
    },
    {
      say: "That’s enough drawing. Help your mother.",
      do: () => {
        home.child = "home";
      },
      who: "What you see",
      text: "She doesn’t answer you. She rubs out the goose with her foot, beginning with the head, and then she picks up a water jar that’s nearly as tall as she is.",
    },
    later,
  ]);
}
const child = () =>
  !home.child
    ? girl("Don’t stand on the goose!", true)
    : home.child === "home"
      ? say(
          "What you see",
          "The ground where she was drawing has been swept. She’s in the line at the well, and she’s looking at the river.",
          [later],
        )
      : say(
          GIRL,
          home.child === "pen"
            ? "I’ve written on the wall, the step, the goat and my brother. I’m not allowed to do the door."
            : "I start tomorrow. I’ve shown everybody, and my mother has washed my dress twice, and she’s crying, but she says that it’s the onions.",
          [later],
        );

const WOMEN = "The women at the well";
function street(text) {
  const a = home.asked,
    ask = (id, q, t) =>
      a[id]
        ? []
        : [
            {
              say: q,
              next: () => {
                a[id] = 1;
                return street(t());
              },
            },
          ];
  return say(WOMEN, text, [
    ...ask("food", "Is there enough to eat?", () =>
      orders.bread
        ? "It’s been better since you opened the granary, Pharaoh. My youngest has stopped asking what’s for supper, because now there’s an answer."
        : orders.donkeys
          ? "We stood here and counted the sacks that went past on their way to Memphis. I’m sure that they’re hungry in Memphis, Pharaoh. We only counted them."
          : "Nobody’s hungry, and nobody’s full. My mother would have called that a good year, but she’d seen some of the others.",
    ),
    ...ask("me", "What do they say about me?", () =>
      orders.street === "god"
        ? "My cousin lived in the street that the priests wanted, so I’d ask somebody else, Pharaoh. She’s sleeping on my roof with five children, and there’s a boat turning round where her kitchen was."
        : orders.street
          ? "That sixty families stood in front of you and you didn’t look away. I’ll be honest with you, we’d all laid bets, and I lost a very good pot."
          : "That there’s a mayor at the temple gate with half of a street standing behind him, and that he’s waiting to hear what you’ll do. We’re waiting too, Pharaoh. We’ve just got more to carry.",
    ),
    ...ask("guilds", "What about the guilds?", () => {
      const q = ["south", "north"].map((s) => standing(s)),
        sad = q.find((x) => x.level === "fading"),
        good = q.find((x) => x.level === "thriving"),
        none = q.find((x) => x.level === "empty"),
        name = (x) => GUILDS[x.trade].name.toLowerCase();
      return sad
        ? `My brother was somebody in the ${name(sad)}, Pharaoh. Now he comes and stands here with us, because he can’t get used to the quiet over there.`
        : none && good
          ? `The ${name(good)} is doing well, and don’t they let us know it. But there’s all that empty ground across the avenue, and a hundred children on it with nothing to do but throw things at mine.`
          : good
            ? `You can’t cross the road now without meeting somebody’s son from the ${name(good)} in clean linen. We complain about it, Pharaoh, but we’ve all started washing ours.`
            : "There are children learning now, where it used to be goats. Come and ask me again in ten years, Pharaoh, because at the moment it’s mostly noise.";
    }),
    ...(home.well
      ? []
      : [
          {
            say: "What do you need most?",
            next: () =>
              say(
                WOMEN,
                "Another well. You can see for yourself, Pharaoh. There are four hundred houses and one rope, so a girl who ought to be learning something stands here for half of every day with a jar on her head.",
                [
                  {
                    say: "Then you’ll have another well.",
                    cost: "30 workers for a month",
                    do: () => {
                      home.well = true;
                    },
                    veil: "A month later",
                    text: "It’s sweeter than the old one, Pharaoh, and nobody will say so in front of the old one. We’ve let the smallest girls go first, and now none of them will come out.",
                  },
                  later,
                ],
              ),
          },
        ]),
    later,
  ]);
}
const talkers = () =>
  street(
    home.well
      ? "We don’t know what to do with ourselves now that there’s no line, Pharaoh. We’ve started standing here on purpose."
      : "We’d have swept if anybody had told us, Pharaoh. You’re welcome to some water, but you’ll have to wait behind her, because she’s been here since before the sun was up.",
  );

const GREW = {
  artists:
    "The geese on the new gate of the temple are mine, and every one of their feathers goes its own way.",
  smiths:
    "I draw what they’re going to pour, so there isn’t a door in Thebes now that didn’t begin as lines of mine in the dust.",
  weavers: "There are geese along the hem of what you’re wearing, and I’m the one who put them there.",
  boatmen: "I paint the eyes on the ships, so when yours finds its way home, that’s partly me.",
  winemakers: "I write the year on your jars, and when nobody’s looking I give the jar a goose.",
  scribes:
    "They told me that a girl couldn’t, so I wrote down exactly what they’d said, and I spelled it better than they had.",
  pen: "I wore your pen down to the wood, and then I taught this whole street to write their names with what was left of it.",
};
function became() {
  const c = home.child,
    parts = [
      c === "home"
        ? "You told a girl here to stop drawing, Pharaoh. That’s her by the well, with the baby. No, she never did it again. I asked her once, and she said that she couldn’t remember what it was that she used to draw."
        : c
          ? "I’m the girl with the goose, Pharaoh. " + GREW[c]
          : "You came here once when I was small, Pharaoh. I was drawing a goose, and you went past.",
    ];
  if (home.bread === "shared")
    parts.push(
      "The boy who came round three times for your bread trades with Byblos now. He’s sent you a chest made of cedar, because he says that he still owes you for a supper.",
    );
  if (home.bread === "checked")
    parts.push("They found the man with the small measure, and a sack has weighed the same ever since.");
  if (home.well) parts.push("And that’s your well. The girls who’d have stood in line for it can read.");
  if (home.fight === "half" || ((home.fight === "back") === home.lame && home.fight))
    parts.push(
      "Those two still tell everybody about the donkey, and the way they tell it they were always friends.",
    );
  else if (home.fight)
    parts.push(
      "Nobody here has settled a quarrel in front of a pharaoh since the donkey, though. They do it at night.",
    );
  return say(c === "home" ? "A woman with a jar" : "A young woman", parts.join(" "), [
    {
      say: "Go back ten years.",
      plain: true,
      veil: "Ten years earlier",
      do: () => Object.assign(home, fresh()),
      again: true,
    },
    { say: "Leave the street.", leave: true },
  ]);
}
const arrive = () =>
  home.later
    ? became()
    : say(
        "A street by the harbour",
        "Most of Thebes lives like this and belongs to no guild. Nobody was told that you were coming, so the children have seen you first.",
        [
          ...(home.bread || home.fight || home.child || home.well
            ? [
                {
                  say: "Let ten years go by.",
                  plain: true,
                  veil: "Ten years later",
                  do: () => {
                    home.later = true;
                  },
                  again: true,
                },
              ]
            : []),
          { say: "Leave the street.", leave: true },
        ],
      );

const inHere = (id, name, sign, eye, look, talk, who) => [
  id,
  { name, parent: "homes", part: "homes", at: at(...sign), eye: at(...eye), look: at(...look), who, talk },
];
export const STREET = {
  homes: {
    name: "Where people live",
    part: "homes",
    wide: true,
    at: at(0, 9, 0),
    eye: at(-9, 21, 42),
    look: at(0, 0, 0),
    who: "",
    talk: arrive,
  },
  ...Object.fromEntries([
    inHere("bread", "Fresh bread", [-14, 3.6, -8], [-10.4, 2.5, -0.2], [-13.4, 1.2, -8], bread, BAKER),
    inHere("well", "Women at the well", [-2, 3.2, 3], [-5.4, 2.7, 10.4], [-1.6, 1.1, 3], talkers, WOMEN),
    inHere("fight", "Two men shouting", [13, 3, -7], [9.8, 2.7, 0.4], [13.2, 1.2, -7.4], fight, NEXT),
    inHere("child", "A girl drawing", [13, 2.4, 6.4], [9.8, 2.9, 11.6], [12.6, 0.5, 6.2], child, GIRL),
  ]),
};

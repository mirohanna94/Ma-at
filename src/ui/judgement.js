// The weighing of the heart: the scales and the forty-two gods.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { claimsBeforeGods } from "../rules/reign.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CONFESSIONS } from "../text/oaths.js";
import { kingLook } from "./people.js";

const GOD_FACES = [...Array(42)]
  .map((item, index) => {
    const hat = ["wig", "bald", "nemes", "queen", "hood", "short", "crownf"];
    const hat2 = hat[(index * 5 + ((index / 7) | 0)) % 7];
    return (
      '<span style="--d:' +
      (-(index * 2.37) % 11).toFixed(2) +
      "s;--t:" +
      (6 + ((index * 7) % 5)) +
      's">' +
      drawFace(
        {
          hat: hat2,
          skin: ["#7f9a6a", "#a8683c", "#5a7a86", "#8f5630", "#c08a55", "#6b4a3a"][index % 6],
          dark: "#4a3a2a",
          robe: ["#f3ead3", "#e6d3a4", "#d9c49a"][index % 3],
          grey: index % 4 === 0,
          old: index % 3 === 0,
        },
        ["calm", "calm", "hurt", "angry", "calm", "pleased", "afraid"][index % 7],
      ) +
      "</span>"
    );
  })
  .join("");

const SCALE_LIMIT = 2.4;

function drawScales(tilt, look, mood) {
  const degrees = Math.max(-13, Math.min(17, (tilt - SCALE_LIMIT * 0.5) * 7.5));
  const angle = (degrees * Math.PI) / 180;
  const leftX = 380 - Math.cos(angle) * 170;
  const leftY = 92 - Math.sin(angle) * -170 * -1;
  const rightX = 380 + Math.cos(angle) * 170;
  const rightY = 92 - Math.sin(angle) * 170;
  const leftPan = [380 - 170 * Math.cos(angle), 92 + 170 * Math.sin(angle)];
  const rightPan = [380 + 170 * Math.cos(angle), 92 - 170 * Math.sin(angle)];
  const pan = ([panX, panY], contents) =>
    `<g style="transition:transform .9s cubic-bezier(.4,1.6,.5,1)" transform="translate(${panX} ${panY})"><path d="M0 0L-38 86M0 0L38 86" stroke="#8a5f1a" stroke-width="2"/><path d="M-46 86h92q-8 20-46 20t-46-20Z" fill="#c9912a" stroke="#0d1b38" stroke-width="2"/>${contents}</g>`;
  return `<svg class="sc" viewBox="-140 0 940 268" aria-hidden="true"><path d="M-140 249h940" stroke="#5b4022" stroke-width="3"/><g transform="translate(28 116)"><path d="M46 58 Q50 30 72 30 Q96 34 92 64 L98 132 L42 132Z" fill="#a8683c"/><path d="M42 132 L48 88 H92 L98 132Z" fill="#f3ead3"/><path d="M58 32 Q54 -4 78 -6 Q100 -2 92 22 L84 34Z" fill="#23406e"/><path d="M92 4 Q124 12 126 46 Q112 24 90 18Z" fill="#17120f"/><circle cx="86" cy="6" r="4" fill="#f7edd2"/><circle cx="86.5" cy="6" r="2" fill="#17120f"/><path d="M88 60 L128 74" stroke="#a8683c" stroke-width="9" stroke-linecap="round"/><path d="M112 50 l30 10 -8 34 -30 -10Z" fill="#e9d9b0" stroke="#0d1b38" stroke-width="2"/></g>${`<g transform="translate(640 196) ${tilt > SCALE_LIMIT ? "translate(-70 -8)" : ""}" style="transition:transform .9s"><path d="M20 52 Q18 22 56 20 Q100 18 116 30 Q134 36 132 60 L122 60 L120 48 L100 50 L98 60 L86 60 L84 50 L52 50 L48 60 L36 60 L34 48Z" fill="#7a6a78"/><path d="M58 20 Q46 8 34 8 L20 14 L-22 22 L-20 28 L16 30 L${tilt > SCALE_LIMIT ? "-16 42" : "-20 32"} L18 40 L36 44Z" fill="#4f8f5a"/><path d="M-14 26l3 5 3-5 3 5 3-5 3 5 3-5 3 5" stroke="#f7edd2" stroke-width="2" fill="none"/><path d="M34 8 Q58 -6 72 12 Q80 34 62 46 Q50 30 40 14Z" fill="#c9912a"/><circle cx="26" cy="16" r="3.4" fill="#f0c24a"/></g>`}<path d="M374 84h12v166h-12Z" fill="#c9912a"/><path d="M344 246h72v8h-72Z" fill="#c9912a"/><g transform="translate(318 118)" stroke="#17120f" stroke-width="1" stroke-linejoin="round"><path d="M10 62 Q8 30 30 26 L52 28 Q66 34 62 64 L70 128 L4 128Z" fill="#1c1a20"/><path d="M6 128 L12 84 H62 L70 128Z" fill="#f0c24a"/><path d="M12 92h52M10 104h56M8 116h60" stroke="#1f5fa8" stroke-width="4"/><path d="M28 28 L26 -2 L32 -34 L38 -8 L46 -34 L50 -4 L88 14 Q90 20 82 21 L56 20 L52 32Z" fill="#1c1a20"/><path d="M50 6 l11 1" stroke="#f0c24a" stroke-width="3"/><path d="M22 28 Q40 42 60 30" stroke="#3aa394" stroke-width="7" fill="none"/></g><g transform="rotate(${-degrees} 380 92)" style="transition:transform .9s cubic-bezier(.4,1.6,.5,1)"><path d="M206 88h348v8H206Z" fill="#c9912a"/></g><circle cx="380" cy="88" r="11" fill="#b5432b"/>${pan(leftPan, '<g transform="translate(0 62)"><path d="M-17 -12Q-20 22 0 25Q20 22 17 -12Q0 -4 -17 -12Z" fill="#b5432b" stroke="#0d1b38" stroke-width="2"/><path d="M-17 -8q-8 2-7 9M17 -8q8 2 7 9M-10 -16h20" stroke="#b5432b" stroke-width="5" fill="none" stroke-linecap="round"/></g>')}${pan(rightPan, '<path d="M0 84Q-15 40 1 -2Q20 16 9 52L0 84Z" fill="#f7edd2" stroke="#0d1b38" stroke-width="2"/><path d="M0 84Q-2 40 2 6M0 60l9-8M-1 44l12-9M0 28l11-8M-2 60l-7-8M-3 42l-6-9" stroke="#8fa3c7" stroke-width="1.5" fill="none"/>')}<g transform="translate(-112 129) scale(.9)"><svg x="0" y="0" width="112" height="136" viewBox="-4 -8 130 138">${drawFace(look, mood).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g></svg>`;
}

export async function weighHeart(verdict) {
  const hwEl = byId("hw");
  const look = kingLook();
  const claims = claimsBeforeGods(verdict);
  let badWeight = Math.max(0, 0.9 - Math.min(2, verdict.good.length * 0.4) * 0.45);
  const goodWeight = Math.min(2, verdict.good.length * 0.4);
  badWeight = 0;
  let mood = "afraid";
  let scarab = state.scarab;
  byId("hall").hidden = false;
  layoutGods();
  addEventListener("resize", layoutGods);
  const ask = (note, choices) =>
    new Promise((done) => {
      hwEl.innerHTML = drawScales(badWeight - goodWeight * 0.5, look, mood) + note;
      const box = make("div");
      box.id = "hopts";
      choices.forEach((item, index) => {
        const button = make("button");
        button.type = "button";
        button.append(item[0]);
        if (item[1]) {
          button.append(make("small", "", item[1]));
        }
        button.onclick = () => done(index);
        box.append(button);
      });
      hwEl.append(box);
    });
  await ask(
    '<div id="claim">My heart, my mother; my heart, my mother. My heart whereby I come into being.</div><div id="mem" style="color:var(--dim)">Forty-two judges are listening, one from every province you ruled. Your heart is on the scale, and a feather is on the other side. Say what you did not do.</div>',
    [["Begin"]],
  );
  for (const claim of claims) {
    const confession = CONFESSIONS[claim.k];
    const when = claim.sin ? "Year " + (claim.sin.y - state.king.start + 1) + ". " + confession.m : "";
    const parts = [["Swear it", ""]];
    parts.push(["Confess", ""]);
    if (scarab && claim.sin) {
      parts.push(["Let the scarab speak", "It works once"]);
    }
    const chosen = await ask(
      '<div id="claim">“' + confession.d + '”</div><div id="mem">' + when + "</div>",
      parts,
    );
    let message;
    if (claim.sin) {
      if (chosen === 2) {
        scarab = 0;
        state.scarab = 0;
        mood = "calm";
        message =
          "The green stone says nothing, and your heart says nothing. Thoth’s pen hangs in the air, and then moves on.";
      } else if (chosen === 1) {
        badWeight += confession.w;
        mood = "hurt";
        message = "You say it out loud. The heart sinks a little, and stops.";
        sound.sfx("heavy");
      } else {
        badWeight += confession.w * 2;
        mood = "afraid";
        message = "The heart knows. It drops, hard.";
        sound.sfx("gong");
      }
    } else {
      if (chosen === 1) {
        badWeight += 0.15;
        message = "You confess to something you never did. Thoth stops writing and looks at you for a while.";
      } else {
        message = "It’s true. The scale doesn’t move.";
      }
      mood = "calm";
    }
    await ask('<div id="claim">' + message + '</div><div id="mem"></div>', [["Go on"]]);
  }
  const tilt = badWeight - goodWeight;
  const pure = tilt <= SCALE_LIMIT;
  mood = pure ? "pleased" : "afraid";
  badWeight = tilt + goodWeight * 0.5;
  sound.sfx(pure ? "good" : "bad");
  await ask(
    '<div id="claim">' +
      (pure
        ? "The heart rises. The feather is heavier. Anubis lets go of the cord, and somebody opens a door behind him."
        : "It does not come back up. Ammit has been lying there the whole time with her chin on her paws. She stands.") +
      '</div><div id="mem" style="color:var(--dim)">' +
      (goodWeight > 0.3 ? "What you gave away was counted too." : "") +
      "</div>",
    [[pure ? "Go in" : "Close your eyes"]],
  );
  byId("hall").hidden = true;
  removeEventListener("resize", layoutGods);
  return [tilt, pure];
}

function layoutGods() {
  const windowWidth = innerWidth;
  const windowHeight = innerHeight;
  const godsEl = byId("gods");
  if (!godsEl.children.length) {
    godsEl.innerHTML = GOD_FACES;
  }
  const upright = windowWidth < windowHeight * 0.8;
  const parts = [];
  if (upright) {
    const cell = windowWidth / 8;
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 8; j++) {
        parts.push([cell * (j + 0.5), cell * (i + 0.55), cell, 0]);
        parts.push([cell * (j + 0.5), windowHeight - cell * (i + 0.5), cell, 1]);
      }
    }
    for (let i = 0; i < 5; i++) {
      const y = cell * 2.6 + ((windowHeight - cell * 5.2) * (i + 0.5)) / 5;
      parts.push([cell * 0.45, y, cell * 0.9, 2], [windowWidth - cell * 0.45, y, cell * 0.9, 3]);
    }
  } else {
    const cell = Math.min(windowWidth / 14, windowHeight / 7.6);
    for (let i = 0; i < 14; i++) {
      parts.push(
        [(windowWidth * (i + 0.5)) / 14, cell * 0.55, cell, 0],
        [(windowWidth * (i + 0.5)) / 14, windowHeight - cell * 0.5, cell, 1],
      );
    }
    for (let i = 0; i < 7; i++) {
      const y = cell * 1.25 + ((windowHeight - cell * 2.5) * (i + 0.5)) / 7;
      parts.push([cell * 0.55, y, cell * 0.92, 2], [windowWidth - cell * 0.55, y, cell * 0.92, 3]);
    }
  }
  [...godsEl.children].forEach((element, index) => {
    const [godX, godY, godSize, godTurn] = parts[index];
    element.style.cssText += `;left:${godX}px;top:${godY}px;width:${godSize}px;height:${godSize}px`;
    element.classList.toggle("fl", godTurn === 3 || (godTurn < 2 && godX > windowWidth / 2));
  });
}

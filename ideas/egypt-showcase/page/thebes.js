// Thebes as its own menu: a granary, a street of workshops, the temple gate, the harbour and the mayor. You tap one, somebody
// comes out to talk, and what you decide can be seen in the city afterwards.
import * as THREE from "./three.js";
import { Builder, ball, chance, copies, lathe, shared, tube } from "./lib.js";
import { river } from "./land.js";
import { cargoBoat } from "./city.js";

const MUD = "#dcc199", LIME = "#f2e7d0", WOOD = "#6d4a2c", GRAIN = "#d8a53c";
export const MOORING = 66; // the empty place on the quay
const DOCK = river(MOORING);

// What you decided, and when. A number is the moment it was decided.
export const orders = { bins: 5, donkeys: 0, bread: 0, paint: 0, gifts: 0, cedar: 0, painters: 0, street: "", streetAt: 0, met: {} };
const now = () => shared.uTime.value;
const since = (when) => now() - when;

// ---- the granary: six open bins, so that you can see how much is left
const bin = (k) => [-35 - (k % 2) * 11, 0, 43 + Math.floor(k / 2) * 13];
function granary(g, life, r) {
  const b = new Builder();
  b.use("mud", MUD).box(-27, 0, 56, 1, 3, 46).box(-42, 0, 33.5, 31, 3, 1).box(-42, 0, 78.5, 31, 3, 1);
  for (const [z, d] of [[42, 17], [70, 17]]) b.box(-57.5, 0, z, 1, 2.6, d);
  for (const z of [51.2, 60.8]) b.use("mud", LIME).box(-57.5, 0, z, 1.8, 4.2, 1.8, { top: [1.5, 1.5] });
  for (let k = 0; k < 6; k++) {
    const [x, , z] = bin(k);
    b.use("mud", "#cfae80");
    for (const s of [-1, 1]) b.box(x + s * 4.2, 0, z, 0.6, 2.7, 9).box(x, 0, z + s * 4.2, 9, 2.7, 0.6);
    b.use("plain", k < orders.bins ? GRAIN : "#8d6f4c").box(x, 0, z, 7.8, k < orders.bins ? 2.1 : 0.12, 7.8);
    if (k < orders.bins) b.add(lathe([[4.1, 0], [2.6, 0.8], [1.1, 1.5], [0, 1.75]], 14), x, 2.1, z);
    for (let i = 0; i < 6; i++) b.use("mud", "#b89268").box(x + 4.8 + i * 0.05, 0, z - 3 + i * 0.55, 1, 0.45 * (i + 1), 0.55);
  }
  for (let k = 0; k < 26; k++) b.use("plain", r.pick(["#c69a66", "#b88a58"])).add(ball(7, 5), -54 + r.between(-1.5, 2), 0.35, 36 + r() * 12, { s: [0.6, 0.45, 0.5] });
  b.meshes(g);
  for (const z of [38, 66, 73]) life.person([-53, 0, z], [-60, 0, z], { pose: "sit", woman: false });
  for (let k = 0; k < Math.min(5, orders.bins); k++) { const [x, , z] = bin(k); life.person([x - 1, 2.6, z], [x, 2.6, z + 2], { pose: "work", woman: false }); }
  for (let k = 0; k < 9; k++) life.person([-41, 0, 38 + k * 4], [-52, 0, 40 + k * 3.4], { pose: "carry" });
  for (const z of [51, 61]) life.lamp(-59, 3.4, z, 3);
  if (orders.donkeys) for (let k = 0; k < 14; k++) { life.beast("donkey", [-60 - k * 3.1 + 34, 0.02, 56], [-236, 0.02, 56 + 60], { load: true, loop: 3, speed: 1.6, phase: orders.donkeys }); if (k % 3 === 0) life.person([-60 - k * 3.1 + 34, 0.02, 58], [-236, 0.02, 118], { loop: 3, speed: 1.6, phase: orders.donkeys, woman: false }); }
  if (orders.bread) for (let k = 0; k < 70; k++) { const row = k % 5, back = Math.floor(k / 5); life.person([-104 + r() * 8, 0.02, 36 + r() * 44], [-64 - back * 1.5 - r() * 0.5, 0.02, 50 + row * 2.6 + r()], { pose: k % 4 ? "walk" : "carry", loop: 2, speed: r.between(3.2, 5), phase: orders.bread }); }
}

// ---- the street of workshops
export const SHOPS = [
  { id: "weavers", name: "Weavers", z: 98 },
  { id: "smiths", name: "Goldsmiths", z: 114 },
  { id: "joiners", name: "Boat builders", z: 130 },
  { id: "potters", name: "Potters", z: 146 },
  { id: "painters", name: "Empty workshop", z: 162 },
];
const FRONT = -44;
function workshops(g, life, r) {
  const b = new Builder();
  for (const { id, z } of SHOPS) {
    const open = id !== "painters" || orders.painters, x = FRONT + 5;
    b.use("mud", id === "smiths" ? LIME : MUD).box(x + 5, 0, z, 0.6, 4.4, 14).box(x, 0, z - 7, 10, 4.4, 0.6).box(x, 0, z + 7, 10, 4.4, 0.6);
    b.use("mud", "#b08d63").box(x, 4.4, z, 10.6, 0.3, 14.6, { under: true, low: 1 });
    b.use("mud", MUD).box(x - 5, 4.7, z, 0.4, 0.8, 14.6).box(x + 5, 4.7, z, 0.4, 0.8, 14.6).box(x, 4.7, z - 7.1, 10, 0.8, 0.4).box(x, 4.7, z + 7.1, 10, 0.8, 0.4);
    if (!open) { b.use("mud", "#c9a87a").box(FRONT, 0, z, 0.5, 4.4, 14).use("plain", "#4b321f").box(FRONT - 0.3, 0, z, 0.15, 2.6, 2.4).use("plain", "#8b6a48").at(FRONT - 0.5, 1.2, z, 0, () => b.box(0, 0, 0, 0.12, 0.3, 3.4, { under: true }), 0.35); b.use("mud", "#d9bc8c"); for (let k = 0; k < 5; k++) b.add(ball(9, 6), FRONT - 1, 0, z - 5 + k * 2.4, { s: [1.8, 0.55, 1.9] }); continue; }
    b.use("plain", WOOD); for (const s of [-1, -0.33, 0.33, 1]) b.add(tube(0.11, 0.14, 4.4, 6), FRONT, 0, z + s * 6.6).add(tube(0.07, 0.08, 2.9, 5), FRONT - 4, 0, z + s * 6.6);
    b.use("cloth", { weavers: "#477493", smiths: "#c9a24a", joiners: "#c8a76c", potters: "#a9573a", painters: "#f0e6d0" }[id]).at(FRONT - 2, 3.6, z, 0, () => b.box(0, 0, 0, 4.4, 0.07, 14.2, { low: 1, under: true }), 0, 0.24);
    life.lamp(FRONT - 1, 3, z - 5, 3.4); life.lamp(FRONT + 4, 2.6, z + 4, 3.4);
    if (id === "weavers") {
      for (const s of [-4.6, 0, 4.6]) { b.use("plain", WOOD); for (const e of [-1.3, 1.3]) b.add(tube(0.07, 0.07, 2.4, 5), x - 1, 0, z + s + e); b.box(x - 1, 2.3, z + s, 0.12, 0.12, 2.9, { under: true }).use("cloth", "#f3ecdc").box(x - 1, 0.7, z + s, 0.04, 1.6, 2.2, { low: 1 }); life.person([x - 2.1, 0, z + s], [x - 1, 0, z + s], { pose: "work", woman: true }); }
      b.use("plain", WOOD).add(tube(0.03, 0.03, 13, 4), FRONT - 4.1, 2.75, z - 6.5, { rx: Math.PI / 2 }); ["#b5523a", "#f3ecdc", "#3f6d86", "#e6d4ae", "#c98f3a"].forEach((c, k) => b.use("cloth", c).box(FRONT - 4.1, 0.75, z - 4.8 + k * 2.4, 0.05, 2, 1.8, { low: 0.9 }));
    } else if (id === "smiths") {
      b.use("mud", "#8d6748").add(lathe([[1.1, 0], [1, 0.8], [0.6, 1.2], [0.5, 1.2]], 12), x - 2, 0, z - 3); life.smoke(x - 2, 1.2, z - 3, { fire: 1, size: 0.5, count: 9 }); life.smoke(x + 1, 5.2, z - 3, { size: 0.7, count: 12, dark: 0.7, up: 1.2 }); life.lamp(x - 2, 1.6, z - 3, 6);
      b.use("plain", "#8a5f3a").box(FRONT - 1, 0, z + 2.6, 1.4, 0.8, 5).use("gold", "#ffffff"); for (let k = 0; k < 7; k++) b.add(k % 2 ? ball(10, 7) : lathe([[0.1, 0], [0.24, 0.12], [0.2, 0.4], [0.28, 0.55]], 12), FRONT - 1, 0.8 + (k % 2 ? 0.2 : 0), z + 0.6 + k * 0.68, { s: k % 2 ? [0.22, 0.2, 0.22] : 1 }); b.box(x + 1, 0, z + 3, 1.2, 1.5, 1.2, { top: [0.9, 0.9] });
      for (const [a, c] of [[-3.4, -4], [-3.2, -1.8], [0.4, 1.6], [-0.4, 4.6]]) life.person([x + a, 0, z + c], [x - 2, 0, z - 3 + (c > 0 ? 6 : 0)], { pose: "work", woman: false });
    } else if (id === "joiners") {
      b.use("cloth", "#a87b4a"); copies(cargoBoat(false), [[FRONT - 8, 0.7, z, Math.PI / 2, 0.5]], g); b.use("plain", WOOD); for (const s of [-3, 0, 3]) b.box(FRONT - 8, 0, z + s, 3, 0.7, 0.4); for (let k = 0; k < 10; k++) b.use("plain", r.pick(["#a87b4a", "#8b5e36", "#b98a55"])).box(x + 1 + (k % 2) * 0.7, Math.floor(k / 2) * 0.18, z + 1.5, 0.6, 0.16, 9); for (let k = 0; k < 6; k++) life.person([FRONT - 8 + (k % 2 ? 2.4 : -2.4), 0, z - 4 + k * 1.6], [FRONT - 8, 0, z - 4 + k * 1.6], { pose: "work", woman: false });
    } else if (id === "potters") {
      for (let k = 0; k < 60; k++) b.use("plain", r.pick(["#a8623c", "#b87a4c", "#c98a5a"])).add(lathe([[0.12, 0], [0.32, 0.35], [0.28, 0.75], [0.12, 1], [0.17, 1.1]], 8), FRONT - 3.4 + (k % 4) * 0.75, 0, z - 6 + Math.floor(k / 4) * 0.8, { s: r.between(0.7, 1.1) });
      b.use("mud", "#9a6f4c").add(lathe([[1.7, 0], [1.6, 1.8], [1, 2.6], [0.8, 2.6]], 12), x + 1, 0, z + 2); life.smoke(x + 1, 5, z + 2, { size: 1, count: 14, dark: 0.55, up: 1.2 }); life.smoke(x - 0.6, 0.4, z + 2, { size: 0.4, count: 6, fire: 1 }); for (const c of [-4, -1, 5]) life.person([x - 2, 0, z + c], [x - 1, 0, z + c], { pose: c > 0 ? "work" : "sit" });
    } else {
      b.use("walls", "#ffffff").box(x + 1, 0.6, z, 0.4, 3.2, 8, { fit: 0.47 }); ["#b5523a", "#3f6d86", "#d5a83f", "#4f7a45", "#f0e6d0", "#241a14"].forEach((c, k) => b.use("plain", "#a8623c").add(lathe([[0.2, 0], [0.34, 0.3], [0.3, 0.42]], 10), FRONT - 1.6, 0, z - 4 + k * 1.5).use("plain", c).add(tube(0.29, 0.29, 0.04, 10), FRONT - 1.6, 0.4, z - 4 + k * 1.5));
      for (const c of [-3, -1, 1.4, 3.2]) life.person([FRONT - 34, 0, z + c * 4], [x - 0.4, 0, z + c], { loop: 2, speed: 5, phase: orders.painters, woman: false });
    }
    for (let k = 0; k < 7; k++) { const a = FRONT - r.between(7, 16); life.person([a, 0, z + r.between(-7, 7)], [FRONT - 5.4, 0, z + r.between(-4, 4)], { pose: k % 3 ? "stand" : "carry" }); }
  }
  b.meshes(g);
}

// ---- the temple gate
function gate(g, life, r) {
  if (orders.paint) {
    const b = new Builder(); b.use("plain", "#8b6a48");
    for (let i = 0; i < 8; i++) for (const x of [-9, -6.4]) b.add(tube(0.1, 0.13, 23, 5), x, 0, -13 - i * 4.4);
    for (let h = 1; h < 6; h++) { b.use("plain", "#a5814f").box(-7.7, h * 4, -28.4, 2.7, 0.16, 32, { under: true }).use("plain", "#8b6a48").box(-9, h * 4 + 1, -28.4, 0.12, 0.12, 32, { under: true }); for (let k = 0; k < 6; k++) life.person([-7.4, h * 4 + 0.16, -14 - k * 5.3 - r() * 2], [-5, h * 4, -14 - k * 5.3], { pose: k % 3 ? "work" : "stand", woman: false }); }
    b.meshes(g); for (let k = 0; k < 12; k++) life.person([-30 - r() * 10, 0, -16 - r() * 20], [-10.5, 0, -14 - k * 2.6], { pose: "carry", woman: false });
  }
  if (orders.gifts) { for (let k = 0; k < 26; k++) life.person([-62 - Math.floor(k / 2) * 2.2 + 28, 0.1, k % 2 ? 1.2 : -1.2], [-3, 0.1, (k % 2 ? 1 : -1) * 0.9], { pose: "carry", loop: 3, speed: 0.9, phase: orders.gifts + Math.floor(k / 2) * 1.6, priest: k < 6, woman: false }); for (const s of [-1, 1]) life.smoke(-7, 1, s * 4.6, { size: 0.55, count: 12, dark: 0.05, up: 0.9 }); }
}

// ---- the mayor, with people who need something
function mayor(life, r) {
  const there = [-62, 0.08, 5.5], done = orders.street;
  life.person(there, [-74, 0, 1.5], { pose: "stand", woman: false, robe: true, cloth: "#c9a227", skin: "#7f4a29", size: 1.04 });
  if (done === "god") { for (let k = 0; k < 24; k++) life.person([-58 + r() * 5, 0.08, 6 + r() * 5], [-112, 0.08, 30 + k * 3], { pose: k % 3 ? "walk" : "carry", loop: 3, speed: 0.9, phase: orders.streetAt + r() * 3, woman: r() < 0.5 }); return; }
  for (let k = 0; k < 24; k++) { const x = -59.6 + (k % 5) * 1.15 + r() * 0.4, z = 3 + Math.floor(k / 5) * 1.3 + r() * 0.4; life.person([x, 0.08, z + 2.2], [-74, 0, 2 + r()], { pose: done ? "cheer" : k % 9 === 2 ? "cheer" : "stand", woman: r() < 0.55, size: k % 4 === 1 ? 0.62 : undefined }); }
}

// ---- the harbour
function mooring(g, life) {
  const boat = new THREE.Group(); copies(cargoBoat(true, "#c9553a"), [[0, 0, 0, 0]], boat); boat.traverse((m) => { m.castShadow = false; m.frustumCulled = false; }); g.add(boat);
  life.person([DOCK + 142, 0.42, MOORING - 7], [DOCK + 142, 0.42, MOORING + 7], { pose: "stand", woman: false });
  if (orders.cedar) for (let k = 0; k < 8; k++) life.person([DOCK + 141, 0.42, MOORING - 6 + k * 1.6], [DOCK + 100, 0, MOORING - 30], { pose: "cheer" });
  return () => {
    boat.visible = !!orders.cedar; if (!boat.visible) return;
    const t = Math.max(0, since(orders.cedar) - 1), out = 1 - Math.exp(-t * 0.16), away = Math.max(0, t - 2) ** 1.6 * 0.9; if (away > 900) { boat.visible = false; return; }
    const z = MOORING - away; boat.position.set(river(z) + 130 - 88 * out, -3.2 + Math.sin(now() * 1.1) * 0.05, z); boat.rotation.y = Math.PI / 2; boat.scale.setScalar(1.15);
  };
}

export function square(state, life) {
  const g = new THREE.Group(), r = chance(417); if (state === "gone") return { group: g };
  granary(g, life, r); workshops(g, life, r); gate(g, life, r); mayor(life, r); const tick = mooring(g, life);
  // whoever has come out to talk to you
  for (const id in orders.met) { const s = SPOTS[id]; if (s.from) life.person(s.from, s.stand, { loop: 2, speed: 2.6, phase: orders.met[id], woman: !!s.woman, priest: s.priest, cloth: s.cloth, size: 1.02, robe: true }); }
  return { group: g, tick };
}

// ---- where each place is, who answers, and what you can say
const later = { say: "Another time.", leave: true };
export const SPOTS = {
  granary: { name: "Granary", at: [-46, 4, 56], eye: [-76.5, 7.4, 63], look: [-55, 1.2, 56.5], from: [-52, 0, 56], stand: [-66.5, 0, 58.6], who: "The granary scribe",
    talk: () => orders.bins < 1
      ? { text: "There’s nothing left but dust and beetles, Pharaoh, and I’ve swept up the dust. I’d ask you not to come again until after the harvest, because it frightens people to see you look into an empty bin.", say: [later] }
      : { text: `You can see it as well as I can, Pharaoh. ${["", "One bin is all that’s left", "Two of the six bins are full", "Three of the six bins are full", "Four of the six bins are full", "Five of the six bins are full"][orders.bins]}, and each of them feeds Thebes for a month.`, say: [
        { say: "Send grain to Memphis.", cost: "One bin", do: () => { orders.bins--; orders.donkeys = now(); }, text: "I’ll have the donkeys loaded before you’ve turned round, Pharaoh. The people here will count them as they go past, so it may be as well if you’re seen in the market tomorrow." },
        { say: "Give some to the people here.", cost: "One bin", do: () => { orders.bins--; orders.bread = now(); }, text: "Then I’d stand back from the gate, Pharaoh, because they’ll have heard you before I’ve finished writing it down." }, later] } },
  temple: { name: "Temple of Amun", at: [-2, 13, 0], eye: [-41, 4.2, 8], look: [-13, 7.6, -5.5], from: [-4, 0.1, 0], stand: [-28.5, 0.1, 2.6], who: "A priest of Amun", priest: true, cloth: "#f4eddc",
    talk: () => ({ text: orders.paint ? "The painters start before it’s light, Pharaoh, and they sing, and the god has not complained so far. Is there something else that you’d like done for him?" : "Amun is glad of you, Pharaoh. I’ll tell you the truth, since you’ve come yourself. The paint on the left tower is coming away, and people have begun to pick up the pieces and sell them.", say: [
      ...(orders.paint ? [] : [{ say: "Put painters on the tower.", cost: "Gold, and a season’s work", do: () => { orders.paint = now(); }, text: "They can have the poles up today, Pharaoh. Whoever comes up that road will see it long before they see me." }]),
      { say: "Bring the god his gifts.", cost: "Bread, beer and incense", do: () => { orders.gifts = now(); }, text: "They’re coming up the road now, Pharaoh. If you stand here with me until the last of them has gone in, the whole city will know by evening that you did." }, later] }) },
  shops: { name: "Workshops", at: [-44, 7, 130], eye: [-86, 15, 152], look: [-46, 2, 128], street: true },
  harbour: { name: "Harbour", at: [DOCK + 132, 5, MOORING], eye: [DOCK + 158, 7.6, MOORING + 13], look: [DOCK + 139, 1.6, MOORING + 1], from: [DOCK + 163, 0.3, MOORING - 6], stand: [DOCK + 146.5, 0.42, MOORING + 3], who: "The harbour master",
    talk: () => orders.cedar ? { text: "She’s gone north with a full sail, Pharaoh. If the weather holds I’d look for her after the harvest, and if it doesn’t hold then I’d sooner not say.", say: [later] }
      : { text: "You see that gap along the quay, Pharaoh? That’s where the cedar boat used to lie. Nobody has been sent to Byblos since your father’s time, and the boat builders come down and look at the gap and go home again.", say: [{ say: "Send a boat to Byblos for cedar.", cost: "Gold for the trade, and thirty men", do: () => { orders.cedar = now(); }, text: "I’ve had a crew waiting on that word for two years, Pharaoh. They’d untied her before you finished saying it." }, later] } },
  mayor: { name: "The mayor needs you", at: [-61, 4.5, 7], eye: [-76.5, 3.5, -3.2], look: [-61, 1.7, 5.6], who: "The mayor of Thebes", needs: () => !orders.street,
    talk: () => orders.street ? { text: orders.street === "god" ? "They’ve nearly all gone now, Pharaoh. The priests have sent me a very good goose." : "They’d have stood here until dark if I’d let them, Pharaoh. I think that the woman in front means to name a child after you.", say: [later] }
      : { text: "The priests want to pull down a whole street, Pharaoh, so that the god’s boat has room to turn when they carry it out at the festival. Sixty families live there, and these are some of them. I told them that you’d want to see their faces first.", say: [
        { say: "The houses stay.", cost: "The priests won’t like it", do: () => { orders.street = "stay"; }, text: "Listen to them, Pharaoh. I’ll go and tell the priests myself, and I’ll walk there slowly." },
        { say: "Build the families better houses first.", cost: "Stone, and a season’s work", do: () => { orders.street = "stay"; }, text: "That’s sensible, Pharaoh, and it’s going to be expensive. I’ll say that it was your idea as often as I can." },
        { say: "The god’s boat comes first.", cost: "Sixty families lose their homes", do: () => { orders.street = "god"; orders.streetAt = now(); }, text: "They’ll be very pleased, Pharaoh. I mean that the priests will." }, later] } },
};
const MASTERS = {
  weavers: { woman: true, who: "The head weaver", text: "We’ve eleven looms and enough flax for eight of them, Pharaoh, so three of my girls are sweeping the floor, and it’s a very clean floor.", say: [{ say: "I’ll send you more flax.", cost: "Flax from the Delta", text: "Then you’ll have your linen before the flood, Pharaoh, and I’ll have to find somebody else to do the sweeping." }, later] },
  smiths: { who: "The master goldsmith", text: "Everything on that table is for the temple, Pharaoh, and it was paid for a long time ago. If you’d like something made for yourself then I’d need the gold first. I’m sorry to say it to you, but I say it to everyone.", say: [{ say: "Make a collar for my wife.", cost: "Gold, by weight", text: "I’ll make it myself, Pharaoh, and I won’t let the boy touch it. Would she like the blue stone or the red? You could always ask her and say that it was for somebody else." }, later] },
  joiners: { who: "The master boat builder", text: "She’ll float, Pharaoh, but she’s sycamore, and sycamore drinks the river like an ox. Bring me cedar and I’ll build you something that your grandchildren will go fishing in.", say: [{ say: "The cedar is on its way.", if: () => orders.cedar, text: "I heard it from the harbour before you got here, Pharaoh. I’ve sent a boy to clear the yard, and he’s singing." }, later] },
  potters: { who: "The head potter", text: "People drop jars, Pharaoh, and so we’re never short of work. We could do with another pair of hands at the kiln, though, because the last boy went off to be a soldier.", say: [{ say: "I’ll find you another boy.", cost: "One worker", text: "One who likes the heat, if you can, Pharaoh, and who doesn’t like parades." }, later] },
  painters: { who: "A neighbour", text: "Nobody has worked in there since the painters left for Memphis, Pharaoh. My children say that somebody still walks about in it at night, but it’s only the wind and the cat.", say: [{ say: "Open it for painters again.", cost: "Gold and colours, and six seasons to learn", do: () => { orders.painters = now(); }, text: "Look at that, they’re here with their pots already. I’ll have to tell the children that it was painters all along." }, later] },
};
for (const { id, name, z } of SHOPS) SPOTS[id] = { name, shop: true, at: [FRONT - 3, 5.6, z], eye: [FRONT - 19.5, 5, z + 7.5], look: [FRONT - 5, 1.7, z + 0.6], from: [FRONT + 1, 0, z + 1], stand: [FRONT - 9.5, 0, z + 3.4 + (id === "joiners" ? 5.5 : 0)], ...MASTERS[id], talk: () => id === "painters" && orders.painters ? { text: "They’ve painted the whole of one wall just to see whether they still could, Pharaoh. My children haven’t come home since the morning.", say: [later] } : { text: MASTERS[id].text, say: MASTERS[id].say.filter((s) => !s.if || s.if()) } };
SPOTS.joiners.eye[2] += 5; SPOTS.joiners.look[2] += 5;

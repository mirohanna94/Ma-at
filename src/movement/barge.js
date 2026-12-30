// The king's barge: its model, its crew and how it sails.
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  PlaneGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
} from "three";
import { dimAtNight } from "../art/daylight.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addMesh, box, cylinder, material, paintedMaterial, placeShape } from "../art/shapes.js";
import { world } from "../art/stage.js";
import { riverZ } from "../map/geography.js";
import { midStream } from "../map/island.js";
import { quayEdge } from "../map/river-shape.js";

export function createBarge(options) {
  const { home: spot } = options;
  const FULL_TURN = Math.PI * 2;
  const point = (x, y, z) => new Vector3(x, y, z);
  const boat = new Group();
  const LENGTH = 1.55;
  world.add(boat);
  const GOLD = "#d9a84a";
  const BARGE_BLUE = "#3b6490";
  const BARGE_RED = "#98432f";
  const TEAL = "#44806f";
  const CREAM = "#eadcba";
  const BARGE_WOOD = "#8a4b25";
  const keelHeight = (along) => 0.03 + 0.62 * Math.pow(Math.abs(along), 3.4);
  const hullWidth = (along) => 0.29 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(along), 2.3)), 0.62) + 0.018;
  const hullX = (along) =>
    along * LENGTH - (Math.abs(along) > 0.93 ? Math.sign(along) * (Math.abs(along) - 0.93) * 1.1 : 0);
  {
    const parts = [];
    const parts2 = [];
    const colour = (alongStep) => new Color(alongStep);
    const hullPoint = (aroundStep, along) => {
      const around = (aroundStep / 44) * 2 - 1;
      const width = (along / 10) * Math.PI;
      const alongStep = hullWidth(around);
      return [
        hullX(around),
        keelHeight(around) - Math.sin(width) * 0.17 * (1 - 0.55 * Math.pow(Math.abs(around), 3)),
        Math.cos(width) * alongStep,
      ];
    };
    const deckPoint = (aroundStep, along) => {
      const side = Math.abs((aroundStep / 44) * 2 - 1);
      const corner = Math.min(along, 9 - along);
      return colour(
        side > 0.8
          ? aroundStep % 2
            ? GOLD
            : "#d99a2c"
          : side > 0.74
            ? BARGE_BLUE
            : side > 0.7
              ? BARGE_RED
              : corner === 0
                ? GOLD
                : corner === 1
                  ? TEAL
                  : corner === 2
                    ? GOLD
                    : BARGE_WOOD,
      );
    };
    for (let i = 0; i < 44; i++) {
      for (let j = 0; j < 10; j++) {
        const corner = hullPoint(i, j);
        const corner2 = hullPoint(i + 1, j);
        const corner3 = hullPoint(i + 1, j + 1);
        const inner = hullPoint(i, j + 1);
        parts.push(...corner, ...corner3, ...corner2, ...corner, ...inner, ...corner3);
        const row = deckPoint(i, j);
        for (let k = 0; k < 6; k++) {
          parts2.push(row.r, row.g, row.b);
        }
      }
    }
    const x = colour("#c89a5e");
    for (let i = 1; i < 43; i++) {
      const edge = (step) => {
        const along = (step / 44) * 2 - 1;
        return [hullX(along), keelHeight(along) - 0.035, hullWidth(along) * 0.95];
      };
      const here = edge(i);
      const next = edge(i + 1);
      parts.push(
        here[0],
        here[1],
        here[2],
        next[0],
        next[1],
        -next[2],
        here[0],
        here[1],
        -here[2],
        here[0],
        here[1],
        here[2],
        next[0],
        next[1],
        next[2],
        next[0],
        next[1],
        -next[2],
      );
      for (let i = 0; i < 6; i++) {
        parts2.push(x.r, x.g, x.b);
      }
    }
    const shape = new BufferGeometry();
    shape.setAttribute("position", new Float32BufferAttribute(parts, 3));
    shape.setAttribute("color", new Float32BufferAttribute(parts2, 3));
    shape.computeVertexNormals();
    const look = material("#ffffff", {
      vertexColors: true,
      side: DoubleSide,
      roughness: 0.6,
    });
    addMesh(shape, look, 0, 0, 0, 0, boat);
  }
  const lotus = (end) =>
    mergeGeometries([
      placeShape(
        cylinder(0.02, 0.075, 0.15, TEAL, 0, 0, 0, 8),
        end * (LENGTH - 0.11),
        0.62,
        0,
        0,
        0,
        -end * 0.5,
      ),
      placeShape(
        cylinder(0.055, 0.075, 0.05, BARGE_RED, 0, 0.13, 0, 8),
        end * (LENGTH - 0.11),
        0.62,
        0,
        0,
        0,
        -end * 0.5,
      ),
    ]);
  const cabinParts = [
    box(0.86, 0.27, 0.34, CREAM, -0.16, 0.03, 0),
    box(0.9, 0.035, 0.38, BARGE_BLUE, -0.16, 0.03, 0),
    box(0.92, 0.045, 0.4, GOLD, -0.16, 0.3, 0),
    box(0.84, 0.03, 0.33, BARGE_RED, -0.16, 0.345, 0),
  ];
  for (let i = 0; i < 8; i++) {
    for (const side of [1, -1]) {
      cabinParts.push(
        box(
          0.05,
          0.17,
          0.012,
          [BARGE_BLUE, BARGE_RED, TEAL, GOLD][i % 4],
          -0.52 + i * 0.103,
          0.09,
          side * 0.172,
        ),
      );
    }
  }
  for (const end of [0.42, 0.74]) {
    for (const side of [0.13, -0.13]) {
      cabinParts.push(cylinder(0.014, 0.014, 0.36, GOLD, end, 0.03, side, 6));
    }
  }
  cabinParts.push(
    box(0.42, 0.03, 0.36, BARGE_RED, 0.58, 0.39, 0),
    box(0.44, 0.022, 0.38, GOLD, 0.58, 0.42, 0),
    box(0.13, 0.09, 0.13, GOLD, 0.52, 0.03, 0),
    box(0.03, 0.2, 0.13, GOLD, 0.465, 0.03, 0),
  );
  for (const end of [-1]) {
    cabinParts.push(box(0.2, 0.2, 0.2, GOLD, end, 0.12, 0), box(0.24, 0.03, 0.24, BARGE_BLUE, end, 0.32, 0));
  }
  cabinParts.push(
    box(0.08, 0.09, 0.09, CREAM, 0.535, 0.12, 0),
    box(0.055, 0.05, 0.055, "#8a5230", 0.535, 0.21, 0),
    box(0.075, 0.05, 0.07, BARGE_BLUE, 0.525, 0.25, 0),
  );
  for (const end of [1, -1]) {
    cabinParts.push(
      placeShape(box(0.11, 0.04, 0.012, CREAM), 1, 0.055, end * 0.205, 0, end * 0.32),
      placeShape(box(0.035, 0.045, 0.016, "#1d1a22"), 1, 0.053, end * 0.208, 0, end * 0.32),
    );
  }
  cabinParts.push(
    cylinder(0.018, 0.03, 0.08, GOLD, 0.98, 0.1, 0, 8),
    cylinder(0.065, 0.03, 0.05, GOLD, 0.98, 0.18, 0, 10),
  );
  addMesh(mergeGeometries([lotus(1), lotus(-1), ...cabinParts]), paintedMaterial, 0, 0, 0, 0, boat);
  const mast = addMesh(
    mergeGeometries([
      cylinder(0.022, 0.016, 1.35, BARGE_WOOD, 0.16, 0.05, 0, 7),
      cylinder(0.03, 0.03, 0.05, GOLD, 0.16, 1.4, 0, 7),
    ]),
    paintedMaterial,
    0,
    0,
    0,
    0,
    boat,
  );
  const yard = addMesh(
    placeShape(cylinder(0.013, 0.013, 1, BARGE_WOOD, 0, -0.5, 0, 6), 0, 0, 0, Math.PI / 2),
    paintedMaterial,
    0.18,
    1.28,
    0,
    0,
    boat,
  );
  let sail;
  {
    const shape = new PlaneGeometry(1, 0.86, 14, 10);
    const parts = [];
    const position = shape.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const xHere = position.getX(i);
      const x = position.getY(i);
      position.setZ(i, 0.17 * Math.cos(xHere * Math.PI) * Math.cos((x * Math.PI) / 0.95));
    }
    const flat = shape.toNonIndexed();
    const position2 = flat.attributes.position;
    for (let i = 0; i < position2.count; i += 3) {
      let index = 0;
      let x = 0;
      for (let j = 0; j < 3; j++) {
        index += position2.getX(i + j) / 3;
        x += position2.getY(i + j) / 3;
      }
      const colour = new Color(
        Math.hypot(index, x - 0.02) < 0.17
          ? BARGE_RED
          : Math.abs(x) > 0.37
            ? BARGE_BLUE
            : Math.abs(x) > 0.3
              ? GOLD
              : "#fbf1d8",
      );
      for (let j = 0; j < 3; j++) {
        parts.push(colour.r, colour.g, colour.b);
      }
    }
    flat.setAttribute("color", new Float32BufferAttribute(parts, 3));
    flat.computeVertexNormals();
    flat.rotateY(Math.PI / 2);
    flat.translate(0, -0.43, 0);
    sail = addMesh(
      flat,
      material("#ffffff", {
        vertexColors: true,
        side: DoubleSide,
      }),
      0.18,
      1.28,
      0,
      0,
      boat,
    );
  }
  const rowers = [];
  const oarShape = mergeGeometries([
    placeShape(cylinder(0.008, 0.008, 0.52, BARGE_WOOD, 0, -0.4, 0, 5), 0, 0, 0),
    placeShape(box(0.05, 0.13, 0.012, GOLD), 0, -0.5, 0),
  ]);
  const rowerShape = mergeGeometries([
    box(0.055, 0.1, 0.07, CREAM, 0, 0, 0),
    box(0.045, 0.06, 0.05, "#9a5f38", 0, 0.09, 0),
    box(0.05, 0.03, 0.055, "#1d1a22", 0, 0.145, 0),
  ]);
  for (let i = 0; i < 7; i++) {
    for (const side of [1, -1]) {
      const oarX = -0.62 + i * 0.2 + (i > 4, 0);
      const group = new Group();
      group.position.set(oarX, 0.1, side * 0.25);
      boat.add(group);
      addMesh(oarShape, paintedMaterial, 0, 0, 0, 0, group);
      group.userData = {
        s: side,
        i,
      };
      rowers.push(group);
      addMesh(rowerShape, paintedMaterial, oarX - 0.02, 0.02, side * 0.215, 0, boat);
    }
  }
  for (const end of [1, -1]) {
    addMesh(
      mergeGeometries([
        cylinder(0.012, 0.012, 0.8, BARGE_WOOD, 0, -0.5, 0, 5),
        box(0.1, 0.26, 0.016, GOLD, 0, -0.66, 0),
        box(0.1, 0.05, 0.02, BARGE_BLUE, 0, -0.44, 0),
      ]),
      paintedMaterial,
      -1.17,
      0.42,
      end * 0.13,
      0,
      boat,
    ).rotation.set(end * -0.2, 0, -0.62);
  }
  const smokeCanvas = document.createElement("canvas");
  smokeCanvas.width = smokeCanvas.height = 64;
  {
    const pen = smokeCanvas.getContext("2d");
    const gradient = pen.createRadialGradient(32, 32, 2, 32, 32, 31);
    gradient.addColorStop(0, "rgba(255,255,255,.9)");
    gradient.addColorStop(0.45, "rgba(255,255,255,.38)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 64, 64);
  }
  const smokeTexture = new CanvasTexture(smokeCanvas);
  const smokePuffs = [...Array(44)].map((item, index) => {
    const sprite = new Sprite(
      new SpriteMaterial({
        map: smokeTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        color: "#fbf6ec",
        side: DoubleSide,
      }),
    );
    dimAtNight(sprite.material.color);
    sprite.renderOrder = 6;
    sprite.userData = {
      age: (index / 44) * 4.6,
      p: point(0, -9, 0),
      v: 0,
    };
    world.add(sprite);
    return sprite;
  });
  const berth = (x, side) => ({
    x,
    d: side * (quayEdge(x, side) - 0.42),
  });
  const status = {
    ...berth(spot.x, spot.side),
    dir: 1,
  };
  let trip = null;
  let sailRaised = 0;
  let rowing = 0;
  let placed = false;
  let time = 0;
  let lastX = 0;
  let lastZ = 0;
  const faceAlongRiver = () => {
    const acrossRiver = (x) => riverZ(x) + status.d;
    boat.rotation.y = Math.atan2(
      -(riverZ(status.x + 0.35 * status.dir) - riverZ(status.x - 0.35 * status.dir) + (status.dz || 0)),
      2 * 0.35 * status.dir,
    );
  };
  function snapTo(x, side) {
    trip = null;
    Object.assign(status, berth(x, side), {
      dz: 0,
    });
    placed = true;
  }
  function travelTo(x, side, longest, slowness = 0.07) {
    const spot2 = berth(x, side);
    if (Math.abs(spot2.x - status.x) < 0.6) {
      snapTo(x, side);
      return 0;
    }
    status.dir = spot2.x > status.x ? 1 : -1;
    trip = {
      x0: status.x,
      d0: status.d,
      x1: spot2.x,
      d1: spot2.d,
      t: 0,
      dur: longest || 2.6 + Math.abs(spot2.x - status.x) * slowness,
    };
    placed = true;
    return trip.dur;
  }
  const ease = (amount) => {
    amount = Math.max(0, Math.min(1, amount));
    return amount * amount * (3 - 2 * amount);
  };
  // Where the trip has brought it once this share of the time has gone, from 0 to 1.
  function placeAt(time2) {
    const distance =
      time2 * time2 * time2 * (time2 * (time2 * 6 - 15) + 10) * 0.55 + time2 * time2 * (3 - 2 * time2) * 0.45;
    const x = trip.x0 + (trip.x1 - trip.x0) * distance;
    const ramp = Math.min(5, Math.abs(trip.x1 - trip.x0) * 0.4);
    const fromStart = ease(Math.abs(x - trip.x0) / ramp);
    const toEnd = ease(Math.abs(trip.x1 - x) / ramp);
    return {
      x,
      d: trip.d0 * (1 - fromStart) + trip.d1 * (1 - toEnd) + midStream(x) * Math.min(fromStart, toEnd),
    };
  }
  function frame(seconds, waterHeight) {
    time += seconds;
    if (trip) {
      trip.t = Math.min(1, trip.t + seconds / trip.dur);
      const x = status.x;
      const drift = status.d;
      Object.assign(status, placeAt(trip.t));
      status.v = (status.x - x) / Math.max(0.001, seconds);
      status.dz = (status.d - drift) * (0.7 / Math.max(0.02, Math.abs(status.x - x)));
      if (trip.t >= 1) {
        status.dz = 0;
        trip = null;
      }
    }
    const moving = !!trip;
    sailRaised += ((moving && status.dir > 0 ? 1 : 0) - sailRaised) * Math.min(1, seconds * 3.2);
    rowing += ((moving && status.dir < 0 ? 1 : moving ? 0.35 : 0) - rowing) * Math.min(1, seconds * 3);
    sail.scale.set(Math.max(0.3, sailRaised), Math.max(0.07, sailRaised), 1);
    sail.rotation.y = yard.rotation.y = 1.45 - 0.8 * sailRaised;
    faceAlongRiver();
    boat.position.set(
      status.x,
      waterHeight + 0.1 + Math.sin(time * 1.3) * 0.012,
      riverZ(status.x) + status.d,
    );
    boat.rotation.z = Math.sin(time * 1.1) * 0.008;
    for (const rower of rowers) {
      const userData = rower.userData;
      const x = time * 4.6;
      rower.rotation.x = -userData.s * (0.92 - rowing * 0.22 * Math.sin(x) - (1 - rowing) * 0);
      rower.rotation.z = rowing * 0.55 * Math.cos(x);
    }
    const speedX = boat.position.x - (time > seconds ? lastX : boat.position.x);
    const speedZ = boat.position.z - (time > seconds ? lastZ : boat.position.z);
    lastX = boat.position.x;
    lastZ = boat.position.z;
    for (const puff of smokePuffs) {
      const userData = puff.userData;
      userData.age += seconds;
      if (Math.abs(speedX) < 4) {
        userData.p.x += speedX * 0.93;
        userData.p.z += speedZ * 0.93;
      }
      if (userData.age > 4.6) {
        userData.age %= 4.6;
        userData.p.set(0.98, 0.25, 0);
        boat.updateMatrix();
        userData.p.applyMatrix4(boat.matrix);
        userData.v = Math.random() * FULL_TURN;
        userData.r = 0.7 + Math.random() * 0.6;
      }
      const x = userData.age / 4.6;
      puff.position.set(
        userData.p.x + x * (0.9 + 0.25 * Math.sin(userData.v + time * 0.6)),
        userData.p.y + x * 1.25 + 0.1 * x * x,
        userData.p.z + Math.sin(userData.v + x * 5) * 0.13 * x,
      );
      const spread = (0.1 + x * 0.62) * (userData.r || 1);
      puff.scale.set(spread, spread, 1);
      puff.material.opacity = Math.min(1, x * 9) * Math.pow(1 - x, 1.3) * 0.8;
    }
  }
  return {
    g: boat,
    st: status,
    frame,
    sailTo: travelTo,
    snap: snapTo,
    // Where it will be in so many seconds, for the boats that keep out of its way.
    ahead: (seconds) => (trip ? placeAt(Math.min(1, trip.t + seconds / trip.dur)) : status),
    get moving() {
      return !!trip;
    },
    get placed() {
      return placed;
    },
  };
}

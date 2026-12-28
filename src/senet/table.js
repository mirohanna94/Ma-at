// The senet board on screen: its 3D model, throwing the sticks and playing a match.
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  RingGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { drawFace } from "../art/faces.js";
import { make } from "../lib/dom.js";
import { clamp, TAU } from "../lib/maths.js";
import {
  applyMove,
  chooseMove,
  countSticks,
  isRepeat,
  legalMoves,
  MUD_SQUARE,
  newBattle,
  newMatch,
  SAFE_SQUARE,
  throwSticks,
  winner,
} from "./rules.js";
import { sound } from "../sound/music.js";

function pickOne(list) {
  return list[(Math.random() * list.length) | 0];
}

export function createSenetTable() {
  const part = (id) =>
    document.getElementById(
      {
        c: "wc",
        panel: "wpanel",
        pf: "wpf",
        nm: "wnm",
        line: "wline",
        btns: "wbtns",
        note: "wnote",
        hint: "whint",
      }[id] || id,
    );
  let open = false;
  let floor;
  let isWar = false;
  const tableRenderer = new WebGLRenderer({
    canvas: part("c"),
    antialias: true,
  });
  tableRenderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  tableRenderer.shadowMap.enabled = true;
  tableRenderer.shadowMap.type = PCFSoftShadowMap;
  const tableStage = new Scene();
  tableStage.background = new Color("#e3cd9c");
  const tableCamera = new PerspectiveCamera(30, 1, 0.5, 90);
  tableStage.add(new HemisphereLight("#fff8ea", "#c9a878", 1.7));
  const lamp = new DirectionalLight("#fff0d0", 2.4);
  lamp.position.set(-6, 13, 5);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  Object.assign(lamp.shadow.camera, {
    left: -11,
    right: 11,
    top: 11,
    bottom: -11,
    near: 1,
    far: 40,
  });
  lamp.shadow.normalBias = 0.03;
  tableStage.add(lamp);
  const look = (colour, options = {}) =>
    new MeshStandardMaterial({
      color: colour,
      roughness: 0.7,
      ...options,
    });
  const addPiece = (shape, surface, parent = tableStage) => {
    const mesh = new Mesh(shape, surface);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#e6d2a4";
    pen.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 2) {
      pen.fillStyle = `rgba(140,100,50,${0.03 + Math.random() * 0.06})`;
      pen.fillRect(0, i, 256, 1);
      pen.fillRect(i, 0, 1, 256);
    }
    const texture = new CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(16, 16);
    texture.colorSpace = SRGBColorSpace;
    const mesh = (floor = addPiece(
      new PlaneGeometry(80, 80).rotateX(-Math.PI / 2),
      new MeshStandardMaterial({
        map: texture,
        roughness: 1,
      }),
    ));
    mesh.position.y = -0.9;
    mesh.castShadow = false;
  }
  const board = new Group();
  tableStage.add(board);
  const squareSpot = (square) => {
    const row = Math.floor((square - 1) / 10);
    const column = (square - 1) % 10;
    return [(row === 1 ? 9 - column : column) - 4.5, row - 1];
  };
  const boardWood = look("#5a2f1a", {
    roughness: 0.5,
  });
  {
    const model = addPiece(new BoxGeometry(10.7, 0.85, 3.7), boardWood, board);
    model.position.y = -0.46;
    const model2 = addPiece(
      new BoxGeometry(10.86, 0.1, 3.86),
      look("#c9952f", {
        metalness: 0.35,
        roughness: 0.4,
      }),
      board,
    );
    model2.position.y = -0.1;
    const model3 = addPiece(new BoxGeometry(10.2, 0.06, 3.2), look("#efe2c0"), board);
    model3.position.y = -0.02;
  }
  const SQUARE_SIGNS = {
    15: "𓋹",
    26: "𓄤",
    27: "𓈗",
    28: "𓅢",
    29: "𓁛𓁛",
    30: "𓇳",
  };
  const squares = [null];
  const squareTiles = [];
  function squareTexture(sign, shade = 1) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    const pen = canvas.getContext("2d");
    pen.fillStyle = shade ? "#24407c" : "#2b1d10";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    let middle = 132;
    do {
      pen.font = middle + "px Glyph";
      middle -= 6;
    } while (pen.measureText(sign).width > 156 && middle > 30);
    const measure = pen.measureText(sign);
    pen.lineWidth = 2.4;
    pen.strokeStyle = pen.fillStyle;
    const textY = 96 + (measure.actualBoundingBoxAscent - measure.actualBoundingBoxDescent) / 2;
    pen.fillText(sign, 96, textY);
    pen.strokeText(sign, 96, textY);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }
  function buildSquares() {
    for (let i = 1; i <= 30; i++) {
      const [squareX, squareZ] = squareSpot(i);
      const sign = SQUARE_SIGNS[i];
      const model = addPiece(
        new BoxGeometry(0.9, 0.12, 0.9),
        look(sign ? "#d9b971" : ["#3f9f98", "#48aaa2", "#3a968f"][i % 3], {
          roughness: 0.35,
        }),
        board,
      );
      model.position.set(squareX, 0.03, squareZ);
      model.userData.i = i;
      squares[i] = model;
      if (sign) {
        const mesh = new Mesh(
          new PlaneGeometry(0.86, 0.86).rotateX(-Math.PI / 2),
          new MeshBasicMaterial({
            map: squareTexture(sign),
            transparent: true,
          }),
        );
        mesh.position.set(squareX, 0.097, squareZ);
        board.add(mesh);
        squareTiles.push(mesh);
      }
    }
    for (const [lineX, lineZ, lineLength] of [
      [5.12, -0.5, 0],
      [-5.12, 0.5, 0],
    ]) {
      const mesh = new Mesh(new ConeGeometry(0.11, 0.24, 3).rotateX(Math.PI / 2), look("#f0c24a"));
      mesh.position.set(lineX, 0.1, lineZ);
      board.add(mesh);
    }
  }
  const turned = (profile) =>
    new LatheGeometry(
      profile.map(([radius, height]) => new Vector2(radius, height)),
      28,
    );
  const PIECE_SHAPES = [
    turned([
      [0, 0],
      [0.29, 0],
      [0.3, 0.07],
      [0.25, 0.13],
      [0.13, 0.42],
      [0.12, 0.47],
      [0.17, 0.53],
      [0.15, 0.63],
      [0.07, 0.69],
      [0, 0.7],
    ]),
    turned([
      [0, 0],
      [0.31, 0],
      [0.32, 0.09],
      [0.27, 0.14],
      [0.18, 0.2],
      [0.18, 0.32],
      [0.27, 0.38],
      [0.31, 0.43],
      [0.3, 0.52],
      [0, 0.54],
    ]),
  ];
  const PIECE_LOOKS = [
    () =>
      look("#fbf3dd", {
        roughness: 0.35,
      }),
    () =>
      look("#8f2a18", {
        roughness: 0.35,
      }),
  ];
  let match = newMatch(5);
  let pieces = [[], []];
  let busyMoving = true;
  let choices = [];
  let hovered = null;
  let instant = 0;
  const ringShape = new RingGeometry(0.35, 0.47, 36).rotateX(-Math.PI / 2);
  function placePieces() {
    pieces.flat().forEach((item) => board.remove(item));
    pieces = [0, 1].map((item) =>
      match.at[item].map((item2) => {
        const model = addPiece(PIECE_SHAPES[item], PIECE_LOOKS[item](), board);
        const [signX, signZ] = squareSpot(item2);
        model.position.set(signX, 0.09, signZ);
        model.userData = {
          p: item,
          a: item2,
        };
        const mesh = new Mesh(
          ringShape,
          new MeshBasicMaterial({
            color: "#fff3a8",
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        );
        mesh.position.y = 0.02;
        model.add(mesh);
        model.userData.r = mesh;
        return model;
      }),
    );
  }
  const targetRing = new Mesh(
    new RingGeometry(0.3, 0.43, 36).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({
      color: "#c2371c",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  targetRing.position.y = 0.12;
  board.add(targetRing);
  const offBoardSpot = (side, count) => {
    const last = count - 1;
    return [5.85 + ((last / 3) | 0) * 0.5, (side ? -1 : 1) * (1.5 - (last % 3) * 0.5)];
  };
  const throwingSticks = [0, 1, 2, 3].map((item) => {
    const group = new Group();
    const rod = new CylinderGeometry(0.14, 0.14, 2.3, 14, 1, false, 0, Math.PI)
      .rotateZ(Math.PI / 2)
      .rotateX(0);
    const endLooks = [look("#d8b06c"), look("#d8b06c"), look("#d8b06c")];
    const model = addPiece(rod, endLooks[0], group);
    model.rotation.x = Math.PI;
    const stick = addPiece(
      new BoxGeometry(2.3, 0.03, 0.28),
      look("#b3301a", {
        roughness: 0.45,
      }),
      group,
    );
    for (const across of [-0.8, -0.4, 0, 0.4, 0.8]) {
      addPiece(new BoxGeometry(0.07, 0.036, 0.285), look("#f4dda0"), group).position.set(across, 0, 0);
    }
    tableStage.add(group);
    return group;
  });
  let sticksZ = 3.2;
  let upright = false;
  const stickSpot = (index) => [
    upright ? (index - 1.5) * 0 : 0,
    -0.72,
    sticksZ + (index - 1.5) * (upright ? 0.44 : 0.38),
  ];
  function layStickFaces(faces = [1, 1, 0, 1]) {
    throwingSticks.forEach((stick, index) => {
      const [stickX, stickZ, stickTurn] = stickSpot(index);
      stick.position.set(stickX, stickZ, stickTurn);
      stick.rotation.set(faces[index] ? 0 : Math.PI, 0.04 * (index - 1.5), 0);
    });
  }
  const tableSky = tableStage.children.find((element) => element.isHemisphereLight);
  function setWar(on) {
    isWar = on;
    part("war").classList.toggle("red", on);
    tableStage.background.set(on ? "#4a1d12" : "#e3cd9c");
    floor.material.color.set(on ? "#8a3a22" : "#ffffff");
    tableSky.intensity = on ? 0.95 : 1.7;
    tableSky.color.set(on ? "#ffd9b0" : "#fff8ea");
    lamp.color.set(on ? "#ffb070" : "#fff0d0");
    lamp.intensity = on ? 3 : 2.4;
    boardWood.color.set(on ? "#1f1714" : "#5a2f1a");
    for (let i = 1; i <= 30; i++) {
      squares[i].material.color.set(
        SQUARE_SIGNS[i]
          ? on
            ? "#d2a04e"
            : "#d9b971"
          : (on ? ["#6b4a3a", "#75523f", "#624335"] : ["#3f9f98", "#48aaa2", "#3a968f"])[i % 3],
      );
    }
  }
  const animations = [];
  const animate = (ms, step) =>
    new Promise((done) => {
      if (instant) {
        step(1);
        done();
        return;
      }
      animations.push({
        t0: performance.now(),
        ms,
        f: step,
        r: done,
      });
    });
  const wait = (ms) => animate(ms, () => {});
  const ease = (amount) => (amount < 0.5 ? 2 * amount * amount : 1 - Math.pow(-2 * amount + 2, 2) / 2);
  function drawTable(now) {
    for (let last = animations.length - 1; last >= 0; last--) {
      const step = animations[last];
      const progress = clamp((performance.now() - step.t0) / step.ms, 0, 1);
      step.f(progress);
      if (progress >= 1) {
        animations.splice(last, 1);
        step.r();
      }
    }
    const canPick = choices.length && !busyMoving;
    pieces.flat().forEach((item) => {
      const choice =
        canPick && choices.find((choice2) => choice2.a === item.userData.a && item.userData.p === 0);
      const material = item.userData.r.material;
      material.opacity = choice ? 0.55 + 0.35 * Math.sin(now * 0.006) : 0;
      if (canPick || hovered) {
        item.position.y =
          0.09 + (choice ? (hovered === choice ? 0.22 : 0.05 + 0.04 * Math.sin(now * 0.006)) : 0);
      }
    });
    if (hovered && canPick) {
      const target = hovered.to === 31 ? null : squareSpot(hovered.wash ?? hovered.to);
      targetRing.material.opacity = target ? 0.95 : 0;
      if (target) {
        targetRing.position.set(target[0], 0.12, target[1]);
      }
      targetRing.scale.setScalar(1 + 0.06 * Math.sin(now * 0.01));
    } else {
      targetRing.material.opacity = 0;
    }
    tableRenderer.render(tableStage, tableCamera);
    if (open) {
      requestAnimationFrame(drawTable);
    }
  }
  function fitTable() {
    const windowWidth = innerWidth;
    const windowHeight = innerHeight;
    const panelHeight = (fitTable.ph = Math.max(fitTable.ph || 0, part("panel").offsetHeight + 22));
    upright = windowWidth < windowHeight * 0.85;
    board.rotation.y = upright ? -Math.PI / 2 : 0;
    squareTiles.forEach((tile) => (tile.rotation.y = upright ? Math.PI / 2 : 0));
    board.position.set(upright ? 0 : -0.35, 0, upright ? -1.3 : -0.7);
    sticksZ = upright ? 6.75 : 2.5;
    if (!busyMoving || !fitTable.d) {
      layStickFaces(fitTable.v);
    }
    fitTable.d = 1;
    tableRenderer.setSize(windowWidth, windowHeight, false);
    tableCamera.aspect = windowWidth / windowHeight;
    const topMargin = 44;
    const freeHeight = Math.max(180, windowHeight - panelHeight - topMargin);
    const halfHeight = upright ? 5 : 12.9;
    const halfWidth = upright ? 14 : 6.3;
    const halfAngle = Math.tan((15 * Math.PI) / 180);
    const slack = upright ? 1.2 : 1.02;
    const distance =
      Math.max(
        (halfWidth * windowHeight) / freeHeight / 2 / halfAngle,
        (halfHeight * windowHeight) / windowWidth / 2 / halfAngle,
      ) * (upright ? 0.97 : 0.94);
    tableCamera.position.set(0, Math.sin(slack) * distance, Math.cos(slack) * distance + (upright ? 1 : 0.6));
    tableCamera.lookAt(0, 0, upright ? 1 : 0.6);
    tableCamera.setViewOffset(
      windowWidth,
      windowHeight,
      0,
      (panelHeight - topMargin) / 2,
      windowWidth,
      windowHeight,
    );
    tableCamera.updateProjectionMatrix();
  }
  addEventListener("resize", () => {
    if (open) {
      fitTable.ph = 0;
      fitTable();
    }
  });
  let opponent = {
    n: "",
    look: {},
  };
  function showPanel(text, mood = "calm", buttons = []) {
    part("pf").innerHTML = drawFace(opponent.look, mood);
    part("nm").textContent = opponent.n;
    part("line").textContent = text;
    part("btns").replaceChildren(
      ...buttons.map(([label, choice, hint]) => {
        const button = make("button", hint || "", label);
        button.type = "button";
        button.onclick = () => {
          sound.sfx("page");
          choice();
        };
        return button;
      }),
    );
    requestAnimationFrame(fitTable);
  }
  const setNote = (text) => (part("note").textContent = text);
  const SCRIBE_LINES = {
    swap: [
      "After you. No, really, after you.",
      "I was only keeping it warm for you.",
      "Your piece looked tired. I’ve sent it back for a rest.",
    ],
    swapped: ["Hm.", "I liked that square.", "You waited for that one, didn’t you?"],
    wet: ["Can you swim?", "Everybody falls in once. Most of us more than once."],
    wetme: ["Cold.", "My father would have caught that stick before it landed."],
    off: ["One of mine is home.", "Out he goes. He’ll save me a seat."],
    offyou: ["Go on, then. Off he goes.", "He looks happy. They always look happy."],
    three: ["Three in a row. You see? You see it?"],
    stuck: ["You’ve nowhere to go. Neither did Pharaoh, once.", "Nothing. It happens."],
    stuckme: ["I can’t move. Don’t look so pleased."],
    five: ["A five! With those sticks?"],
  };
  const WAR_LINES = {
    swap: ["They’ve broken through on the left.", "They’ve pushed us back. Hold the rest."],
    swapped: ["That’s it! They’re running!", "We took their ground. Keep going."],
    wet: ["We lost men in the river. The rest are swimming back."],
    wetme: ["Look at that. Their chariots are in the water."],
    off: ["Some of theirs got past us."],
    offyou: ["We’re through! One company’s inside their camp.", "They’re over the wall, Pharaoh."],
    three: ["They’ve locked their shields. We can’t get by."],
    stuck: ["Nobody can move. We’re pinned."],
    stuckme: ["They’re pinned. Now, Pharaoh."],
    five: ["Everybody forward!"],
  };
  const WAR_MOODS = {
    off: "hurt",
    offyou: "pleased",
    swap: "hurt",
    swapped: "pleased",
    wet: "hurt",
    wetme: "pleased",
    three: "angry",
    stuck: "angry",
    stuckme: "pleased",
  };
  let lines = SCRIBE_LINES;
  let lastLine = "";
  const sayLine = (kind, mood) => {
    lastLine = pickOne((isWar ? WAR_LINES : lines)[kind]);
    sayLine.m = isWar ? WAR_MOODS[kind] || "calm" : mood || "calm";
  };
  async function throwAnimated(side, sticks) {
    const sticks2 = sticks || throwSticks(match);
    const spins = sticks2.map(() => [
      (3 + Math.random() * 3) | 0,
      Math.random() * 0.5 - 0.25,
      Math.random() * 0.3 - 0.15,
    ]);
    fitTable.v = sticks2;
    sound.sfx("stick");
    const starts = throwingSticks.map((stick) => stick.position.clone());
    await animate(780, (progress) =>
      throwingSticks.forEach((stick, index) => {
        const [restX, restZ, restTurn] = stickSpot(index);
        const lift = Math.sin(Math.min(1, progress * 1.12) * Math.PI) * (2.1 + index * 0.25);
        stick.position.set(
          restX + spins[index][2] * 3 * progress,
          restZ + Math.max(0, lift),
          starts[index].z + (restTurn - starts[index].z) * progress,
        );
        const eased = 1 - Math.pow(1 - progress, 2);
        stick.rotation.set(
          (sticks2[index] ? 0 : Math.PI) + (1 - eased) * spins[index][0] * TAU,
          spins[index][1] * Math.sin(progress * 3) + 0.04 * (index - 1.5),
          Math.sin(progress * Math.PI) * 0.4 * (index % 2 ? 1 : -1),
        );
      }),
    );
    sound.sfx("stick");
    return countSticks(sticks2);
  }
  async function hopThrough(piece, path) {
    for (const [toX, toZ] of path) {
      const start = piece.position.clone();
      await animate(piece.userData.p ? 165 : 140, (progress) => {
        piece.position.set(
          start.x + (toX - start.x) * progress,
          0.09 + Math.sin(progress * Math.PI) * 0.34,
          start.z + (toZ - start.z) * progress,
        );
      });
      sound.sfx("hop");
    }
  }
  async function slideTo(piece, [toX, toZ], ms = 460, lift = 1) {
    const start = piece.position.clone();
    await animate(ms, (progress) => {
      const eased = ease(progress);
      piece.position.set(
        start.x + (toX - start.x) * eased,
        start.y + (0.09 - start.y) * eased + Math.sin(progress * Math.PI) * lift,
        start.z + (toZ - start.z) * eased,
      );
    });
  }
  async function playMove(side, move) {
    const model = pieces[side].find((item) => item.userData.a === move.a);
    let model2 = null;
    if (move.swap) {
      model2 = pieces[1 - side].find((item) => item.userData.a === move.to);
    }
    const parts = [];
    for (let side2 = move.a + 1; side2 <= Math.min(move.to, 30); side2++) {
      parts.push(squareSpot(side2));
    }
    applyMove(match, side, move);
    if (move.to === 31) {
      await slideTo(model, offBoardSpot(side, match.off[side]), 620, 1.5);
      model.scale.setScalar(0.62);
      model.position.y = -0.88;
      model.userData.a = 99;
      sound.sfx("good");
      sayLine(side ? "off" : "offyou", side ? "pleased" : "calm");
      return;
    }
    await hopThrough(model, parts);
    model.userData.a = move.to;
    if (model2) {
      sound.sfx("heavy");
      model2.userData.a = move.a;
      await slideTo(model2, squareSpot(move.a), 520, 0.9);
      sayLine(side ? "swap" : "swapped", side ? "pleased" : "hurt");
    } else {
      sound.sfx("drop");
    }
    if (move.wash != null) {
      sound.sfx("bad");
      const startY = model.position.y;
      await animate(420, (progress) => (model.position.y = startY - progress * 0.75));
      model.userData.a = move.wash;
      await slideTo(model, squareSpot(move.wash), 620, 1.3);
      sayLine(side ? "wetme" : "wet", side ? "hurt" : "pleased");
    } else if (side === 1 && !move.swap) {
      const place = match.at[1];
      if (
        [0, 1, 2].some((item) =>
          [0, 1, 2].every((item2) => place.includes(move.to - item + item2) && move.to - item + item2 < 26),
        ) &&
        Math.random() < 0.7
      ) {
        sayLine("three", "pleased");
      }
    }
  }
  const moveHint = (move) =>
    move.to === 31
      ? isWar
        ? "Into their camp!"
        : "Off the board!"
      : move.wash != null
        ? "Into the water, back to " + (move.wash === 15 ? "the House of Life" : "the middle row")
        : move.swap
          ? isWar
            ? "Takes their ground and sends them back"
            : "Trades places with his piece"
          : move.to === 26
            ? "Lands on the House of Beauty"
            : move.to === match.safe
              ? "Under the god’s hand. Nobody can push you off"
              : "";
  const NUMBER_WORDS = ["", "one", "two", "three", "four", "five"];
  const tableRay = new Raycaster();
  const tablePointer = new Vector2();
  function moveUnder(event) {
    tablePointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    tableRay.setFromCamera(tablePointer, tableCamera);
    let best = null;
    let reach = event.pointerType === "touch" ? 46 : 34;
    for (const choice of choices) {
      const model = pieces[0].find((item) => item.userData.a === choice.a);
      for (const spot of [
        model.position.clone().add(new Vector3(0, 0.3, 0)),
        choice.to < 31 ? new Vector3(squareSpot(choice.to)[0], 0.1, squareSpot(choice.to)[1]) : null,
      ]) {
        if (!spot) {
          continue;
        }
        board.localToWorld(spot);
        spot.project(tableCamera);
        const gap =
          Math.hypot(
            ((spot.x + 1) / 2) * innerWidth - event.clientX,
            ((1 - spot.y) / 2) * innerHeight - event.clientY,
          ) * (choice.to < 31 && spot.y < -9, 1);
        if (gap < reach) {
          reach = gap;
          best = choice;
        }
      }
    }
    return best;
  }
  const setHover = (move) => {
    if (move !== hovered) {
      hovered = move;
      part("hint").textContent = move ? moveHint(move) : "";
      part("c").style.cursor = move ? "pointer" : "";
    }
  };
  part("c").addEventListener("pointermove", (event) => {
    if (choices.length && !busyMoving) {
      setHover(moveUnder(event));
    }
  });
  part("c").addEventListener("pointerdown", (event) => {
    sound.start();
    if (choices.length && !busyMoving) {
      setHover(moveUnder(event));
    }
  });
  part("c").addEventListener("pointerup", (event) => {
    if (!choices.length || busyMoving) {
      return;
    }
    const move = moveUnder(event);
    if (move && move === hovered && choosing) {
      part("hint").textContent = "";
      choosing(move);
    }
  });
  let choosing = null;
  const prizeMarker = new Group();
  {
    const sampleLook = look("#e6b53c", {
      metalness: 0.45,
      roughness: 0.35,
    });
    for (const [shape, sampleX, sampleY, sampleZ] of [
      [new BoxGeometry(0.5, 0.14, 0.5), 0, 0.07, 0],
      [new CylinderGeometry(0.12, 0.16, 0.42, 12), 0, 0.34, 0],
      [new SphereGeometry(0.13, 14, 10), 0, 0.66, 0],
      [new BoxGeometry(0.07, 0.3, 0.06), -0.05, 0.9, 0],
      [new BoxGeometry(0.07, 0.3, 0.06), 0.05, 0.9, 0],
    ]) {
      addPiece(shape, sampleLook, prizeMarker).position.set(sampleX, sampleY, sampleZ);
    }
    prizeMarker.scale.setScalar(0.8);
  }
  board.add(prizeMarker);
  const dangerSquare = addPiece(
    new BoxGeometry(0.92, 0.1, 0.92),
    look("#4d3a24", {
      roughness: 1,
    }),
    board,
  );
  dangerSquare.scale.set(1, 1, 1);
  let matchNumber = 0;
  let leaving = false;
  async function play(battle, rival) {
    const thisMatch = ++matchNumber;
    open = true;
    leaving = false;
    instant = 0;
    part("war").hidden = false;
    opponent = rival;
    lines = battle.lines || SCRIBE_LINES;
    busyMoving = true;
    choices = [];
    hovered = null;
    lastLine = "";
    if (!squareTiles.length) {
      buildSquares();
    }
    setWar(!battle.practice);
    match = newBattle(battle);
    placePieces();
    const [safeX, safeZ] = squareSpot(SAFE_SQUARE);
    prizeMarker.visible = !!battle.safe;
    prizeMarker.position.set(safeX + 0, 0.09, safeZ + (SAFE_SQUARE <= 20 ? -0 : 0) - 0.32);
    prizeMarker.scale.setScalar(0.62);
    const [mudX, mudZ] = squareSpot(MUD_SQUARE);
    dangerSquare.visible = !!battle.mud;
    dangerSquare.position.set(mudX, 0.05, mudZ);
    fitTable.ph = 0;
    fitTable();
    layStickFaces([1, 1, 0, 1]);
    requestAnimationFrame(drawTable);
    let redo = battle.redo || 0;
    let carried = null;
    const isBattle = !battle.practice;
    const yourTurn = isBattle ? "Your army’s turn" : "Your turn";
    const theirTurn = isBattle ? "The enemy’s turn" : opponent.n.split(",")[0] + "’s turn";
    let thrown = 0;
    const extraButtons = () => [
      ...(isBattle
        ? [
            [
              "Let them finish it without me",
              () => {
                leaving = true;
                instant = 1;
                if (choosing) {
                  choosing("auto");
                }
              },
            ],
          ]
        : [
            [
              "Put the board away",
              () => {
                if (choosing) {
                  choosing("quit");
                }
              },
            ],
          ]),
    ];
    while (thisMatch === matchNumber) {
      if (thrown === 0) {
        let count;
        for (;;) {
          if (!leaving) {
            setNote(yourTurn + (redo ? ". You can call one throw again" : ""));
            const chosen = await new Promise((done) => {
              choosing = done;
              showPanel(
                battle.coach?.throwing(match) ||
                  lastLine ||
                  (isBattle ? "Your order, Pharaoh." : "Your throw."),
                lastLine ? sayLine.m : "calm",
                [["Throw the sticks", () => done(1), "main"], ...extraButtons()],
              );
            });
            choosing = null;
            if (chosen === "quit") {
              closeTable();
              return false;
            }
            if (chosen !== "auto") {
              part("btns").replaceChildren();
            }
          }
          lastLine = "";
          count = await throwAnimated(0);
          if (redo && !leaving) {
            const moves = legalMoves(match, 0, count);
            setNote("You threw a " + NUMBER_WORDS[count] + (moves.length ? "" : ". No move"));
            const chosen = await new Promise((done) => {
              choosing = done;
              showPanel(
                "That’s a " + NUMBER_WORDS[count] + ". Do we take it, or do you want it thrown again?",
                "calm",
                [
                  ["Take it", () => done(1), "main"],
                  ["Throw again, just this once", () => done(2)],
                ],
              );
            });
            choosing = null;
            if (chosen === 2) {
              redo--;
              continue;
            }
          } else if (redo && leaving && !legalMoves(match, 0, count).length) {
            redo--;
            continue;
          }
          break;
        }
        const moves = legalMoves(match, 0, count);
        const again = isRepeat(count);
        let picked = null;
        if (moves.length) {
          if (leaving) {
            picked = chooseMove(match, 0, count);
          } else if (moves.length === 1 && match.at[0].length === 1) {
            picked = moves[0];
            setNote("You threw a " + NUMBER_WORDS[count]);
            await wait(350);
          } else {
            setNote(
              "You threw a " +
                NUMBER_WORDS[count] +
                ". Tap a glowing piece" +
                (again ? ". Then you go again" : ""),
            );
            showPanel(
              battle.coach?.choosing(moves, count) ||
                "That’s a " +
                  NUMBER_WORDS[count] +
                  (isBattle ? ". Who do we send?" : ". Which one are you moving?"),
              count === 5 ? "pleased" : "calm",
              isBattle ? extraButtons() : [],
            );
            choices = moves;
            busyMoving = false;
            picked = await new Promise((done) => (choosing = done));
            choosing = null;
            busyMoving = true;
            choices = [];
            hovered = null;
            if (picked === "auto") {
              picked = chooseMove(match, 0, count);
            }
            part("hint").textContent = "";
          }
        } else {
          sayLine("stuck", "pleased");
          setNote("You threw a " + NUMBER_WORDS[count] + ". No move" + (again ? ", but throw again" : ""));
          await wait(1100);
        }
        if (picked) {
          await playMove(0, picked);
        }
        if (winner(match) >= 0) {
          break;
        }
        if (!again) {
          thrown = 1;
        }
      } else {
        setNote(theirTurn);
        if (battle.see && !leaving) {
          carried = throwSticks(match);
          await new Promise((done) => {
            choosing = done;
            showPanel(
              (lastLine ? lastLine + " " : "") +
                "Our man says they’re about to throw a " +
                NUMBER_WORDS[countSticks(carried)] +
                ".",
              "calm",
              [["Let them come", () => done(1), "main"], ...extraButtons()],
            );
          });
          choosing = null;
          part("btns").replaceChildren();
          lastLine = "";
        } else if (lastLine && !leaving) {
          showPanel(lastLine, sayLine.m);
          await wait(1200);
          lastLine = "";
        } else {
          await wait(450);
        }
        let count;
        if (carried) {
          count = await throwAnimated(1, carried);
          carried = null;
        } else {
          count = await throwAnimated(1);
        }
        const move = chooseMove(match, 1, count);
        const again = isRepeat(count);
        setNote(
          (isBattle ? "They threw a " : opponent.n.split(",")[0] + " threw a ") +
            NUMBER_WORDS[count] +
            (move ? "" : isBattle ? ". They can’t move" : ". He can’t move"),
        );
        if (!move) {
          sayLine("stuckme", "hurt");
        }
        await wait(600);
        if (move) {
          await playMove(1, move);
        }
        if (winner(match) >= 0) {
          break;
        }
        if (!again) {
          thrown = 0;
        }
      }
    }
    const won = winner(match) === 0;
    instant = 0;
    setNote("");
    sound.sfx(won ? "good" : "gong");
    await new Promise((done) =>
      showPanel(
        isBattle
          ? won
            ? battle.place === "the palace"
              ? "It’s over. They’ve put their knives down. Stay behind me until we’ve counted them."
              : "It’s over. They’ve thrown down their shields."
            : battle.place === "the palace"
              ? "Pharaoh, there are too many. I’m sorry. Get behind me anyway."
              : "We’ve lost the field. We have to go, now."
          : won
            ? "That’s everyone home."
            : "That’s all of mine home.",
        won ? "pleased" : "hurt",
        [["Go on", done, "main"]],
      ),
    );
    closeTable();
    return won;
  }
  function closeTable() {
    open = false;
    matchNumber++;
    part("war").hidden = true;
    choosing = null;
    choices = [];
  }
  return {
    play,
    get st() {
      return match;
    },
    get opt() {
      return choices;
    },
    choose: (square) => choosing && choosing(square),
    get waiting() {
      return !!choosing;
    },
    set fast(on) {
      instant = on;
    },
    get open() {
      return open;
    },
    frame: () => tableRenderer.render(tableStage, tableCamera),
  };
}

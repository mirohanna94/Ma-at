// Which things have their shadows kept, and which are drawn again in every picture.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BoxGeometry, InstancedMesh, Mesh, MeshBasicMaterial, Object3D } from "three";
import { keepStillShadows, shadowsMoved } from "../src/art/still-shadows.js";

// Stands in for the renderer, and writes down what is drawn on which page.
function pretend() {
  const gl = { blitFramebuffer: () => (pictures.at(-1).copied = true), bindFramebuffer() {} };
  const pictures = [];
  const stage = new Object3D();
  const light = { shadow: { map: null } };
  let pages = 0;
  const renderer = {
    getContext: () => gl,
    clear() {},
    domElement: { addEventListener() {} },
    properties: { get: () => ({}) },
    shadowMap: {
      enabled: true,
      autoUpdate: true,
      render(lights, scene) {
        assert.equal(this, renderer.shadowMap);
        light.shadow.map ??= { page: pages++, width: 1, height: 1 };
        const drawn = [];
        pictures.push({ drawn, page: light.shadow.map.page });
        renderer.clear();
        scene.traverseVisible((one) => one.castShadow && drawn.push(one.name));
      },
    },
  };
  keepStillShadows(renderer, stage, light);
  const draw = () => {
    pictures.length = 0;
    stage.updateMatrixWorld();
    renderer.shadowMap.render([light], stage, {});
    return pictures.map(({ drawn, copied }) => ({ drawn, copied: !!copied }));
  };
  return { stage, draw };
}
function add(stage, name) {
  const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
  mesh.castShadow = true;
  mesh.name = name;
  stage.add(mesh);
  return mesh;
}

test("a house is drawn once and a walker in every picture", () => {
  const { stage, draw } = pretend();
  const house = add(stage, "house");
  const walker = add(stage, "walker");
  draw();
  walker.position.x = 1;
  draw();
  walker.position.x = 2;
  assert.deepEqual(draw(), [{ drawn: ["walker"], copied: true }]);
  assert.ok(house.castShadow && walker.castShadow, "both throw shadows afterwards");
  shadowsMoved();
  walker.position.x = 3;
  assert.deepEqual(draw(), [
    { drawn: ["house"], copied: false },
    { drawn: ["walker"], copied: true },
  ]);
});

test("a house that is hidden or changed doesn't leave its old shadow behind", () => {
  const { stage, draw } = pretend();
  add(stage, "hill");
  const house = add(stage, "house");
  draw();
  house.visible = false;
  assert.deepEqual(draw()[0].drawn, ["hill"]);
  house.visible = true;
  draw();
  shadowsMoved();
  draw();
  house.scale.y = 2;
  const [still, live] = draw();
  assert.deepEqual([still.drawn, live.drawn], [["hill"], ["house"]]);
});

test("copies count as changed when one is added or moved", () => {
  const { stage, draw } = pretend();
  const copies = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 5);
  copies.castShadow = true;
  copies.name = "copies";
  copies.count = 2;
  stage.add(copies);
  draw();
  assert.deepEqual(draw(), [{ drawn: [], copied: true }]);
  copies.count = 3;
  assert.deepEqual(draw().at(-1).drawn, ["copies"]);
});

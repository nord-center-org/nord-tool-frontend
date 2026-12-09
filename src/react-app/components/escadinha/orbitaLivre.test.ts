import assert from "node:assert/strict";
import test from "node:test";
import { PerspectiveCamera } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ORBITA_LIVRE } from "./orbitaLivre.ts";

class Tela extends EventTarget {
  readonly ownerDocument = new EventTarget();
  readonly style = { touchAction: "", cursor: "" };
  readonly clientHeight = 600;
  readonly clientWidth = 800;
  getRootNode() { return this.ownerDocument; }
  getBoundingClientRect() { return { top: 0, left: 0, width: 800, height: 600 }; }
  setPointerCapture() {}
  releasePointerCapture() {}
}

function cena() {
  const tela = new Tela();
  const camera = new PerspectiveCamera(40, 800 / 600, 0.05, 200);
  camera.position.set(0, 10, 16);
  const orbita = new OrbitControls(camera);
  Object.assign(orbita, ORBITA_LIVRE, { enableDamping: false });
  orbita.connect(tela as unknown as HTMLElement);
  orbita.update();
  camera.updateMatrixWorld(true);
  return { tela, camera, orbita };
}

function ponteiro(destino: EventTarget, tipo: string, id: number, x: number, y: number, dedo: boolean, button = 0) {
  destino.dispatchEvent(Object.assign(new Event(tipo, { cancelable: true }), {
    pointerId: id, pointerType: dedo ? "touch" : "mouse", button,
    clientX: x, clientY: y, pageX: x, pageY: y,
  }));
}

test("a roda aproxima para o lado do cursor e não rola a página", () => {
  const { tela, camera, orbita } = cena();
  const anterior = camera.position.distanceTo(orbita.target);
  const roda = Object.assign(new Event("wheel", { cancelable: true }), {
    deltaY: -60, deltaMode: 0, clientX: 680, clientY: 300,
  });
  tela.dispatchEvent(roda);
  assert.ok(roda.defaultPrevented);
  assert.ok(camera.position.distanceTo(orbita.target) < anterior);
  assert.ok(camera.position.x > 0.05);
  orbita.dispose();
});

test("arrastar com o botão esquerdo desloca; com o meio gira", () => {
  const { tela, camera, orbita } = cena();
  const direcao = camera.position.clone().sub(orbita.target);
  ponteiro(tela, "pointerdown", 1, 300, 250, false);
  ponteiro(tela.ownerDocument, "pointermove", 1, 400, 250, false);
  ponteiro(tela.ownerDocument, "pointerup", 1, 400, 250, false);
  assert.ok(Math.abs(orbita.target.x) > 0.01);
  assert.ok(camera.position.clone().sub(orbita.target).distanceTo(direcao) < 0.001);
  const foco = orbita.target.clone();
  ponteiro(tela, "pointerdown", 1, 300, 250, false, 1);
  ponteiro(tela.ownerDocument, "pointermove", 1, 400, 250, false, 1);
  ponteiro(tela.ownerDocument, "pointerup", 1, 400, 250, false, 1);
  assert.ok(orbita.target.distanceTo(foco) < 0.001);
  assert.ok(camera.position.clone().sub(foco).distanceTo(direcao) > 0.05);
  orbita.dispose();
});

test("a pinça aproxima no centro dos dedos e libera o toque ao sair", () => {
  const { tela, camera, orbita } = cena();
  const anterior = camera.position.distanceTo(orbita.target);
  assert.equal(tela.style.touchAction, "none");
  ponteiro(tela, "pointerdown", 1, 600, 270, true);
  ponteiro(tela, "pointerdown", 2, 700, 330, true);
  ponteiro(tela.ownerDocument, "pointermove", 1, 565, 250, true);
  ponteiro(tela.ownerDocument, "pointermove", 2, 735, 350, true);
  assert.ok(camera.position.distanceTo(orbita.target) < anterior);
  assert.ok(camera.position.x > 0.05);
  ponteiro(tela.ownerDocument, "pointerup", 2, 735, 350, true);
  ponteiro(tela.ownerDocument, "pointerup", 1, 565, 250, true);
  orbita.dispose();
  assert.equal(tela.style.touchAction, "");
});

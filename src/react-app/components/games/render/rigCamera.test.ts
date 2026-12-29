import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { RigCamera, fatorSuave, ruido, suavizar } from "./rigCamera.ts";

const passos = (rig: RigCamera, alvo: T.Vector3, vel: number, n: number, dt = 1 / 60) => { for (let i = 0; i < n; i++) rig.atualizar(alvo, vel, dt); };

test("suavização não depende do fps e a curva começa e termina parada", () => {
  const a = 1 - (1 - fatorSuave(1 / 30, 0.2)) ** 1, b = 1 - (1 - fatorSuave(1 / 60, 0.2)) ** 2;
  assert.ok(Math.abs(a - b) < 1e-12);
  assert.equal(fatorSuave(0.1, 0), 1);
  assert.equal(suavizar(0), 0); assert.equal(suavizar(1), 1); assert.equal(suavizar(0.5), 0.5);
  assert.ok(suavizar(0.01) < 0.001);
  for (let t = 0; t < 10; t += 0.37) assert.ok(Math.abs(ruido(t, 3)) <= 1);
});

test("segue o alvo e mantém o deslocamento", () => {
  const cam = new T.PerspectiveCamera(50, 1, 0.1, 100);
  const rig = new RigCamera(cam, { deslocamento: [0, 5, 5] });
  passos(rig, new T.Vector3(), 0, 1);
  assert.deepEqual(cam.position.toArray().map(v => +v.toFixed(6)), [0, 5, 5]);
  const longe = new T.Vector3(10, 0, 0);
  passos(rig, longe, 0, 120);
  assert.ok(Math.abs(cam.position.x - 10) < 0.01);
});

test("tremor some sozinho e não passa do máximo", () => {
  const cam = new T.PerspectiveCamera(50, 1, 0.1, 100);
  const rig = new RigCamera(cam, { deslocamento: [0, 5, 5], tremorMaximo: 0.3 });
  passos(rig, new T.Vector3(), 0, 1);
  rig.tremer(5);
  assert.equal(rig.traumaAtual, 1);
  let maior = 0;
  for (let i = 0; i < 30; i++) { rig.atualizar(new T.Vector3(), 0, 1 / 60); maior = Math.max(maior, Math.abs(cam.position.x)); }
  assert.ok(maior > 0 && maior <= 0.3);
  passos(rig, new T.Vector3(), 0, 90);
  assert.equal(rig.traumaAtual, 0);
  assert.ok(Math.abs(cam.position.x) < 1e-9);
});

test("FOV abre com a velocidade e o zoom de chefão aproxima", () => {
  const cam = new T.PerspectiveCamera(50, 1, 0.1, 100);
  const rig = new RigCamera(cam, { deslocamento: [0, 6, 8], fovExtra: 10, velocidadeFovMaxima: 20 });
  passos(rig, new T.Vector3(), 40, 300);
  assert.ok(Math.abs(cam.fov - 60) < 0.05);
  passos(rig, new T.Vector3(), 0, 300);
  assert.ok(Math.abs(cam.fov - 50) < 0.05);
  rig.zoom(2);
  passos(rig, new T.Vector3(), 0, 300);
  assert.ok(Math.abs(cam.position.length() - 5) < 0.01);
  const orto = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), r2 = new RigCamera(orto);
  r2.zoom(1.5); passos(r2, new T.Vector3(), 0, 300);
  assert.ok(Math.abs(orto.zoom - 1.5) < 0.01);
});

test("transição sai de onde a câmera está, sem salto, e termina no novo enquadramento", () => {
  const cam = new T.PerspectiveCamera(50, 1, 0.1, 100);
  const rig = new RigCamera(cam, { deslocamento: [0, 5, 5], meiaVida: 0 });
  passos(rig, new T.Vector3(), 0, 2);
  const antes = cam.position.clone();
  rig.transicionar(0.5);
  rig.atualizar(new T.Vector3(50, 0, 0), 0, 1 / 60);
  assert.ok(cam.position.distanceTo(antes) < 0.1, "primeiro quadro quase parado");
  assert.equal(rig.emTransicao, true);
  passos(rig, new T.Vector3(50, 0, 0), 0, 40);
  assert.equal(rig.emTransicao, false);
  assert.ok(Math.abs(cam.position.x - 50) < 1e-6);
});

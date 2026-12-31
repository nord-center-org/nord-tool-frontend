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

test("NaN e infinito em dt, alvo, velocidade e fatores não chegam à câmera", () => {
  const cam = new T.PerspectiveCamera(60, 1, 0.1, 100);
  const rig = new RigCamera(cam, { meiaVida: Number.NaN, fovBase: Infinity, velocidadeFovMaxima: 0 });
  rig.atualizar(new T.Vector3(1, 0, 1), 5, 1 / 60);
  for (const [alvo, vel, dt] of [[new T.Vector3(Number.NaN, 0, 0), 3, 1 / 60], [new T.Vector3(2, 0, 2), Number.NaN, Number.NaN], [new T.Vector3(2, 0, 2), Infinity, -1], [new T.Vector3(Infinity, 0, 0), 3, Infinity]] as const) {
    rig.tremer(Number.NaN); rig.zoom(Number.NaN, Number.NaN);
    rig.atualizar(alvo, vel, dt);
    assert.ok([cam.position.x, cam.position.y, cam.position.z, cam.fov, cam.quaternion.x, cam.quaternion.w].every(Number.isFinite), `${alvo.x} ${vel} ${dt}`);
  }
  rig.zoom(99); for (let i = 0; i < 300; i++) rig.atualizar(new T.Vector3(), 0, 1 / 60);
  assert.ok(cam.position.length() > 10 / 3 - 0.1, "zoom limitado a 3");
});

test("menos movimento tira o tremor e o FOV da velocidade; colisão segura a câmera", () => {
  const cam = new T.PerspectiveCamera(60, 1, 0.1, 100);
  const rig = new RigCamera(cam, { menosMovimento: true, colisao: (_f, p) => p.setZ(Math.min(p.z, 5)) });
  rig.atualizar(new T.Vector3(), 0, 1 / 60);
  rig.tremer(1);
  for (let i = 0; i < 120; i++) rig.atualizar(new T.Vector3(), 100, 1 / 60);
  assert.ok(Math.abs(cam.fov - 60) < 1e-9, "FOV não abre");
  assert.ok(Math.abs(cam.position.x) < 1e-9, "sem tremor");
  assert.ok(cam.position.z <= 5 + 1e-9, "parou antes da parede");
  rig.definirMenosMovimento(false); rig.tremer(1); rig.atualizar(new T.Vector3(), 100, 1 / 60);
  assert.ok(cam.fov > 60, "sem a preferência o FOV volta a abrir");
});

test("duracao invalida de transicao nao deixa camera NaN nem presa",()=>{
  for(const duracao of [NaN,Infinity,-Infinity]){
    const cam=new T.PerspectiveCamera(50,1,.1,100),rig=new RigCamera(cam,{meiaVida:0});
    passos(rig,new T.Vector3(0,0,0),0,1);rig.transicionar(duracao);rig.atualizar(new T.Vector3(3,0,0),0,1/60);
    assert.ok(cam.position.toArray().every(Number.isFinite));
    passos(rig,new T.Vector3(3,0,0),0,120);assert.equal(rig.emTransicao,false);
  }
});
test("FOV somado nunca ultrapassa 150 graus nem inverte a projecao",()=>{
  const cam=new T.PerspectiveCamera(50,1,.1,100),rig=new RigCamera(cam,{fovBase:145,fovExtra:1000,velocidadeFovMaxima:30});
  passos(rig,new T.Vector3(),100,1000);assert.ok(cam.fov>=145&&cam.fov<=150);assert.ok(cam.projectionMatrix.elements[0]>0);
});

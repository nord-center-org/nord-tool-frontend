import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { criarRuido as criarRuidoFast } from "../ruido.ts";
import { alturaEm, apoiarEsfera, caixasSeTocam, caminho, criarRuido, gerarTerreno, gradeAndavel, inclinacaoEm, normalEm, raioNoTerreno, type Terreno } from "./terreno.ts";

const OPCOES = { semente: 7, tamanho: 32, celula: 1, altura: 6, escala: 0.08 };

test("mesma semente gera o mesmo terreno; outra semente gera outro", () => {
  assert.deepEqual(gerarTerreno(OPCOES).alturas, gerarTerreno(OPCOES).alturas);
  assert.notDeepEqual(gerarTerreno(OPCOES).alturas, gerarTerreno({ ...OPCOES, semente: 8 }).alturas);
  const r = criarRuido(3);
  for (let i = 0; i < 200; i++) { const v = r(i * 0.37, i * 0.91); assert.ok(v >= -1 && v <= 1); }
});

test("altura interpolada bate com os vértices e fica dentro da faixa", () => {
  const t = gerarTerreno(OPCOES);
  assert.ok(Math.abs(alturaEm(t, 5, 9) - t.alturas[9 * 33 + 5]) < 1e-6);
  const max = Math.max(...t.alturas), min = Math.min(...t.alturas);
  for (let i = 0; i < 100; i++) { const h = alturaEm(t, i * 0.31 % 32, i * 0.73 % 32); assert.ok(h >= min - 1e-6 && h <= max + 1e-6); }
  assert.equal(alturaEm(t, -10, -10), t.alturas[0]);
});

test("esfera não atravessa o chão, e a colisão vem só dos números do terreno", () => {
  const t = gerarTerreno(OPCOES);
  const r = apoiarEsfera(t, { x: 10, y: -50, z: 10 }, 0.5);
  assert.equal(r.noChao, true);
  assert.ok(Math.abs(r.centro.y - (alturaEm(t, 10, 10) + 0.5 / normalEm(t, 10, 10).y)) < 1e-9);
  assert.ok(r.centro.y >= alturaEm(t, 10, 10) + 0.5);
  assert.equal(apoiarEsfera(t, { x: 10, y: 99, z: 10 }, 0.5).noChao, false);
  assert.equal(caixasSeTocam({ min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } }, { min: { x: 1, y: 1, z: 1 }, max: { x: 2, y: 2, z: 2 } }), true);
  assert.equal(caixasSeTocam({ min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } }, { min: { x: 1.1, y: 0, z: 0 }, max: { x: 2, y: 1, z: 1 } }), false);
});

test("raio de cima para baixo acerta o chão na altura certa e raio para o céu não acerta", () => {
  const t = gerarTerreno(OPCOES);
  const d = raioNoTerreno(t, { x: 12.3, y: 40, z: 7.8 }, { x: 0, y: -1, z: 0 }, 100);
  assert.ok(d !== null && Math.abs(40 - d - alturaEm(t, 12.3, 7.8)) < 1e-4);
  assert.equal(raioNoTerreno(t, { x: 12, y: 40, z: 8 }, { x: 0, y: 1, z: 0 }, 100), null);
});

test("navegação desvia de rampa íngreme e de obstáculo, e sem saída não há caminho", () => {
  // Terreno plano com uma parede de morro na coluna 5, exceto uma passagem na linha 8.
  const tamanho = 10, n = tamanho + 1;
  const alturas = new Float32Array(n * n);
  for (let z = 0; z < n; z++) if (z < 7 || z > 9) { alturas[z * n + 5] = 20; alturas[z * n + 6] = 20; }
  const t: Terreno = { tamanho, celula: 1, alturas };
  assert.ok(inclinacaoEm(t, 5, 2) > 40);
  const g = gradeAndavel(t, 35);
  const rota = caminho(g, tamanho, [1, 1], [9, 1]);
  assert.ok(rota, "deveria achar a passagem");
  assert.ok(rota!.some(([, z]) => z >= 7 && z <= 8), "a rota passa pela passagem");
  assert.ok(rota!.every(([x, z]) => g[z * tamanho + x] === 1));
  const fechada = gradeAndavel(t, 35, [{ min: { x: 4, y: -5, z: 6 }, max: { x: 7, y: 30, z: 9 } }]);
  assert.equal(caminho(fechada, tamanho, [1, 1], [9, 1]), null);
});

const plano = (tamanho: number, altura: (x: number, z: number) => number): Terreno => {
  const n = tamanho + 1, alturas = new Float32Array(n * n);
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) alturas[z * n + x] = altura(x, z);
  return { tamanho, celula: 1, alturas };
};

test("raio acerta no último trecho curto e entrada inválida não trava", () => {
  const t = plano(8, () => 0);
  const d = raioNoTerreno(t, { x: 2, y: 0.1, z: 2 }, { x: 0, y: -1, z: 0 }, 0.2);
  assert.ok(d !== null && Math.abs(d - 0.1) < 1e-6, `deu ${d}`);
  assert.equal(raioNoTerreno(t, { x: 2, y: 0.1, z: 2 }, { x: 0, y: -1, z: 0 }, 0.05), null);
  assert.equal(raioNoTerreno(t, { x: 2, y: 1, z: 2 }, { x: 0, y: 0, z: 0 }, 5), null);
  assert.equal(raioNoTerreno(t, { x: 2, y: 1, z: 2 }, { x: 0, y: -1, z: 0 }, Number.NaN), null);
  assert.equal(raioNoTerreno(t, { x: 2, y: 1, z: 2 }, { x: 0, y: -1, z: 0 }, Infinity), null);
  assert.equal(raioNoTerreno({ ...t, celula: 0 }, { x: 2, y: 1, z: 2 }, { x: 0, y: -1, z: 0 }, 5), null);
});

test("na rampa de 45° a esfera fica a um raio do plano, medido pela normal", () => {
  const t = plano(8, x => x);
  const n = normalEm(t, 4, 4);
  assert.ok(Math.abs(n.y - Math.SQRT1_2) < 1e-6 && Math.abs(n.x + Math.SQRT1_2) < 1e-6);
  const r = apoiarEsfera(t, { x: 4, y: 4.5, z: 4 }, 0.5);
  assert.equal(r.noChao, true);
  // Distância do centro ao plano y = x, pela normal: (y - x) / √2.
  assert.ok(Math.abs((r.centro.y - 4) * Math.SQRT1_2 - 0.5) < 1e-6);
  assert.equal(apoiarEsfera(t, { x: 4, y: 5, z: 4 }, 0.5).noChao, false);
});

test("parede fina na divisa entre duas células bloqueia a passagem", () => {
  const t = plano(10, () => 0);
  // Parede de 4 cm em x = 5, de ponta a ponta, entre os centros 4,5 e 5,5.
  const parede = { min: { x: 4.98, y: 0, z: 0 }, max: { x: 5.02, y: 2, z: 10 } };
  const g = gradeAndavel(t, 35, [parede]);
  assert.equal(g[3 * 10 + 4], 0);
  assert.equal(g[3 * 10 + 5], 0);
  assert.equal(caminho(g, 10, [1, 3], [8, 3]), null);
  // Uma caixa que só encosta na borda da célula não bloqueia a vizinha; com o raio do agente, bloqueia.
  const encostada = { min: { x: 3, y: 0, z: 0 }, max: { x: 4, y: 2, z: 10 } };
  assert.equal(gradeAndavel(t, 35, [encostada])[3 * 10 + 4], 1);
  assert.equal(gradeAndavel(t, 35, [encostada], 0.3)[3 * 10 + 4], 0);
});

test("terreno usa FastNoiseLite determinístico fixado, sem mudar contrato de coordenadas",()=>{
  const r=criarRuido(42),ref=criarRuidoFast(42,1);
  for(let i=0;i<100;i++){const x=i*.137,z=i*.217;assert.ok(Math.abs(r(x,z)-ref(x,z))<1e-10);}
});
test("opções inválidas são recusadas antes de alocar terreno",()=>{
  for(const opts of [{tamanho:0},{tamanho:1e9},{tamanho:3.2},{celula:0},{altura:Infinity},{escala:NaN},{oitavas:0},{oitavas:1e6},{semente:NaN}])assert.throws(()=>gerarTerreno({...OPCOES,...opts}),RangeError);
});
test("trocar aparência do chão e decoração visual não altera colisão e navegação numéricas",()=>{
  const t=gerarTerreno(OPCOES);const chao=new T.Mesh(new T.PlaneGeometry(32,32,32,32),new T.MeshStandardMaterial({color:0x608050}));
  const pos={x:12.25,y:-10,z:8.75},antes=apoiarEsfera(t,pos,.45),raio=raioNoTerreno(t,{x:pos.x,y:30,z:pos.z},{x:0,y:-1,z:0},60),grade=gradeAndavel(t,35);
  chao.material.color.setHex(0x305080); chao.material.roughness=.18;chao.material.wireframe=true;
  const prop=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());prop.position.set(pos.x,0,pos.z);chao.add(prop);
  assert.deepEqual(apoiarEsfera(t,pos,.45),antes);assert.equal(raioNoTerreno(t,{x:pos.x,y:30,z:pos.z},{x:0,y:-1,z:0},60),raio);assert.deepEqual(gradeAndavel(t,35),grade);
  prop.geometry.dispose();prop.material.dispose();chao.geometry.dispose();chao.material.dispose();
});
test("celula submilimetrica e malha externa degenerada sao recusadas",()=>{
  assert.throws(()=>gerarTerreno({...OPCOES,celula:Number.MIN_VALUE}),RangeError);
  assert.throws(()=>gerarTerreno({...OPCOES,celula:.000999}),RangeError);
  const t=gerarTerreno({...OPCOES,celula:.001});assert.ok(Object.values(normalEm(t,.01,.01)).every(Number.isFinite));
  assert.equal(raioNoTerreno({...t,celula:Number.MIN_VALUE},{x:0,y:100,z:0},{x:1,y:0,z:0},1),null);
});
test("raycast recusa alcance fora do orcamento de amostras sem travar",()=>{
  const t=plano(8,()=>0);
  assert.equal(raioNoTerreno(t,{x:0,y:10,z:0},{x:1,y:0,z:0},Number.MAX_VALUE),null);
  assert.ok(Math.abs(raioNoTerreno(t,{x:0,y:10,z:0},{x:0,y:-1,z:0},64)!-10)<1e-5);
});

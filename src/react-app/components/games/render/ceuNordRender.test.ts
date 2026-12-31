import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { PRESETS_LUZ, PRESETS_LUZ_LISTA, aplicarLuzECeu, direcaoSol } from "./ceuNordRender.ts";
import { PRESETS_COR } from "./posNordRender.ts";
import { criarCenaTesteNordRender } from "./cenaTesteNordRender.ts";

const falso = () => {
  const tela = { addEventListener() {}, removeEventListener() {}, remove() {} };
  return { domElement: tela, shadowMap: { enabled: false, type: 0 }, toneMappingExposure: 1, setPixelRatio() {}, setSize() {}, render() {}, dispose() {} } as unknown as T.WebGLRenderer;
};

test("5 presets com números em faixa e preset de cor que existe", () => {
  assert.equal(PRESETS_LUZ_LISTA.length, 5);
  for (const p of PRESETS_LUZ_LISTA) {
    const l = PRESETS_LUZ[p];
    assert.ok(l.elevacao >= -10 && l.elevacao <= 90 && l.nuvens >= 0 && l.nuvens <= 1, p);
    assert.ok(l.sol.intensidade > 0 && l.ambiente > 0 && l.neblina.densidade > 0 && l.neblina.densidade < 0.05, p);
    assert.ok(l.exposicao >= 0.7 && l.exposicao <= 1.2, p);
    assert.ok(PRESETS_COR[l.cor], p);
  }
  assert.ok(PRESETS_LUZ.noite.elevacao < 0 && PRESETS_LUZ.meioDia.elevacao > 45);
});

test("direção do sol segue elevação e azimute", () => {
  const cima = direcaoSol(90, 0); assert.ok(Math.abs(cima.y - 1) < 1e-9);
  const horizonte = direcaoSol(0, 90); assert.ok(Math.abs(horizonte.y) < 1e-9 && Math.abs(horizonte.x - 1) < 1e-9);
  assert.ok(direcaoSol(-6, 200).y < 0);
});

test("aplicar põe céu, sol com sombra, hemisfério e neblina; trocar não duplica", () => {
  const cena = new T.Scene();
  const teste = criarCenaTesteNordRender({ fabrica: falso }, "entardecer")!;
  assert.equal(teste.luzECeu.preset, "entardecer");
  assert.equal(teste.luz.castShadow, true);
  assert.ok(teste.cena.fog instanceof T.FogExp2);
  assert.equal(teste.nord.renderer.toneMappingExposure, PRESETS_LUZ.entardecer.exposicao);
  for (const p of PRESETS_LUZ_LISTA) {
    teste.trocarLuz(p);
    assert.equal(teste.cena.children.filter(o => o.userData.nordLuzECeu).length, 4, p);
    assert.ok(teste.luz.position.y >= 4, p);
  }
  const u = teste.luzECeu.ceu.material.uniforms;
  assert.ok(Math.abs(u.mieCoefficient.value - PRESETS_LUZ.nublado.mie * PRESETS_LUZ.nublado.turbidez / 2) < 1e-12);
  assert.equal(u.cloudCoverage.value, PRESETS_LUZ.nublado.nuvens);
  teste.destruir();
  const solto = aplicarLuzECeu(cena, "noite");
  assert.equal(cena.children.length, 4); solto.destruir();
  assert.equal(cena.children.length, 0); assert.equal(cena.fog, null);
});

test("trocar preset descarta shadow map e mapPass, e handle antigo não destrói o novo céu",()=>{
  const cena=new T.Scene(), a=aplicarLuzECeu(cena,"meioDia");
  const map=new T.WebGLRenderTarget(8,8), pass=new T.WebGLRenderTarget(8,8);
  a.sol.shadow.map=map; a.sol.shadow.mapPass=pass;
  let descartados=0;map.addEventListener("dispose",()=>descartados++);pass.addEventListener("dispose",()=>descartados++);
  const b=aplicarLuzECeu(cena,"noite");assert.equal(descartados,2);
  const fog=cena.fog;a.destruir();assert.equal(descartados,2);assert.equal(cena.fog,fog);assert.equal(cena.children.length,4);
  b.destruir();b.destruir();assert.equal(cena.children.length,0);assert.equal(cena.fog,null);
});

test("noite mantém iluminação suficiente para ler volumes sem virar dia",()=>{
  const l=PRESETS_LUZ.noite;const luz=new T.Color(l.ceuLuz);const luminancia=luz.r*.2126+luz.g*.7152+luz.b*.0722;
  assert.ok(l.ambiente*luminancia>.18,"preenchimento noturno legível");
  assert.ok(l.sol.intensidade<PRESETS_LUZ.meioDia.sol.intensidade);
  const cena=new T.Scene(),n=aplicarLuzECeu(cena,"noite");assert.match(n.ceu.material.fragmentShader,/nordNoite/);n.destruir();
});

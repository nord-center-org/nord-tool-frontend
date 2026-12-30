import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {HORARIOS_WILDDRAW} from "./iluminacaoCapituloWilddraw.ts";
import {DIRECAO_ARTE_WILDDRAW,PERFIS_ARTE_WILDDRAW,configurarRenderCartoonWilddraw,luzesEstudioCartoonWilddraw,marcasPedraDirecaoArteWilddraw,type PerfilArteWilddraw} from "./direcaoArteWilddraw.ts";
test("todos os contextos 3D compartilham a direção ACES/sRGB sem perder exposição própria",()=>{
 for(const perfil of Object.keys(PERFIS_ARTE_WILDDRAW) as PerfilArteWilddraw[]){
  const canvas={dataset:{}} as HTMLCanvasElement,renderer={domElement:canvas,toneMapping:T.NoToneMapping,toneMappingExposure:0,outputColorSpace:T.LinearSRGBColorSpace};
  configurarRenderCartoonWilddraw(renderer,perfil);assert.equal(renderer.toneMapping,T.ACESFilmicToneMapping);assert.equal(renderer.outputColorSpace,T.SRGBColorSpace);assert.equal(renderer.toneMappingExposure,PERFIS_ARTE_WILDDRAW[perfil].exposicao);assert.equal(canvas.dataset.direcaoArte,DIRECAO_ARTE_WILDDRAW);assert.equal(canvas.dataset.perfilArte,perfil);
 }
 assert.equal(new Set(HORARIOS_WILDDRAW.map(h=>h.sol)).size,4);assert.equal(new Set(HORARIOS_WILDDRAW.map(h=>h.fundo)).size,4);
});
test("estúdios de personagem, criatura e entrada preservam luz quente, recorte frio e três luzes",()=>{
 for(const perfil of ["personagem","criatura","entrada"] as const){
  const {chave,recorte,ambiente}=luzesEstudioCartoonWilddraw(perfil,[3,5,4],[-3,2,-4]);assert.deepEqual(chave.position.toArray(),[3,5,4]);assert.deepEqual(recorte.position.toArray(),[-3,2,-4]);assert.ok(chave.intensity>recorte.intensity&&ambiente.intensity>1);assert.ok(chave.color.r>chave.color.b);assert.ok(recorte.color.g>recorte.color.r);
 }
});
test("20 biomas têm marcas de pedra próprias, determinísticas e cores de origem restritas",()=>{
 const marcas=new Set<string>();
 for(const b of BIOMAS_WILDDRAW){const m=marcasPedraDirecaoArteWilddraw(b.id,b.detalhe,b.nevoa);assert.equal(m,marcasPedraDirecaoArteWilddraw(b.id,b.detalhe,b.nevoa));assert.equal(m.match(/radial-gradient/g)?.length,3);assert.ok(m.includes(b.detalhe+"52")&&m.includes(b.nevoa+"38"));marcas.add(m);}
 assert.equal(marcas.size,20);assert.ok(!marcasPedraDirecaoArteWilddraw("teste","url(invalido)","bad").includes("url("));
});

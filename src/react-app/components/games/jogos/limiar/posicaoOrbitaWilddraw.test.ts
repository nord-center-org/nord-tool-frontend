import test from "node:test";
import assert from "node:assert/strict";
import {posicaoOrbitaWilddraw,RAIO_ORBITA_WILDDRAW,ALTURA_ORBITA_WILDDRAW,VELOCIDADE_ORBITA_WILDDRAW} from "./posicaoOrbitaWilddraw.ts";
import {poseLuaVerao} from "./poderLuaVeraoWilddraw.ts";
import {poseQuatroLuas} from "./poderQuatroLuasWilddraw.ts";
import {centroLua} from "./poderLuasFerrugemWilddraw.ts";
import {poseOrbPrisma} from "./poderOrbPrismaWilddraw.ts";
import {poseTrama} from "./poderTramaWilddraw.ts";
import {estilosOrbitasWilddraw} from "./visuaisOrbitasWilddraw.ts";
import {CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {aplicarCartaLimiar,criarLimiar,passoLimiar,quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
const eps=1e-9;
const perto=(a:number,b:number)=>Math.abs(a-b)<eps;
test("n=1..13 mantém fase, raio, z uniforme e chord/ângulo 2π/n em passos inteiros e interpolados",()=>{
 for(const passo of [0,1,10.4,333.75,120000.125])for(let n=1;n<=13;n++){
  const centros=Array.from({length:n},(_,i)=>posicaoOrbitaWilddraw(passo,i,n));
  assert.ok(perto(centros[0].a,passo*.047));assert.equal(VELOCIDADE_ORBITA_WILDDRAW,.047);assert.equal(RAIO_ORBITA_WILDDRAW,1.32);
  const dist=2*RAIO_ORBITA_WILDDRAW*Math.sin(Math.PI/n);
  for(let i=0;i<n;i++){
   const c=centros[i],next=centros[(i+1)%n];assert.ok(perto(Math.hypot(c.x,c.y),1.32));assert.equal(c.z,ALTURA_ORBITA_WILDDRAW);
   assert.ok(perto(Math.hypot(next.x-c.x,next.y-c.y),dist));if(i>0)assert.ok(perto(c.a-centros[i-1].a,2*Math.PI/n));
  }
  assert.deepEqual(centros[0],posicaoOrbitaWilddraw(passo,0,n+1));
 }
});
test("Todas as aparências usam exatamente o mesmo centro físico, mesmo misturadas e com tempo visual diferente",()=>{
 for(let n=1;n<=13;n++)for(let i=0;i<n;i++)for(const passo of [0,17.25,400.5]){
  const esperado=posicaoOrbitaWilddraw(passo,i,n);
  const estilos=[poseLuaVerao(passo,i,n,5),poseQuatroLuas(passo,i,n,4),centroLua(passo,i,n,2.5),poseOrbPrisma(passo,i,n,1.7),poseTrama(passo,n,4).pontos[i]];
  for(const p of estilos)assert.deepEqual({x:p.x,y:p.y,z:p.z,a:p.a},esperado);
 }
});
test("Todas as 100 cartas, origens visuais, build misto e quadro espelho conservam distribuição",()=>{
 assert.equal(CARTAS_LIMIAR.length,100);let cartasOrbitais=0;
 for(const c of CARTAS_LIMIAR){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:17,fluxoV2:true}),j=e.jogadores[0];
  assert.ok(aplicarCartaLimiar(e,j,c.id));
  if(j.órbitas.length){cartasOrbitais++;assert.ok(estilosOrbitasWilddraw(j.cartas,j.órbitas.length)?.length!==0);for(let i=0;i<j.órbitas.length;i++)assert.ok(perto(Math.hypot(posicaoOrbitaWilddraw(14,i,j.órbitas.length).x,posicaoOrbitaWilddraw(14,i,j.órbitas.length).y),1.32));}
 }
 assert.ok(cartasOrbitais>=8);
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:17,fluxoV2:true}),j=e.jogadores[0];
 assert.ok(aplicarCartaLimiar(e,j,"trama"));assert.ok(aplicarCartaLimiar(e,j,"orbprisma"));assert.ok(aplicarCartaLimiar(e,j,"obrasa"));assert.ok(aplicarCartaLimiar(e,j,"orbconst"));assert.equal(j.órbitas.length,9);
 assert.deepEqual(estilosOrbitasWilddraw(j.cartas,9),[0,1,1,3,3,2,2,2,2]);
 const outro=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)));assert.equal(outro?.jogadores[0].órbitas.length,9);assert.deepEqual(outro?.jogadores[0].visualOrbitas,[0,1,1,3,3,2,2,2,2]);
});
test("Dano físico na posição calculada, com 3 luas mistas e fase de disparo mantida",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:21,fluxoV2:true}),j=e.jogadores[0],v={direcao:null,a:false,b:false} as const;
 assert.ok(aplicarCartaLimiar(e,j,"trama"));assert.ok(aplicarCartaLimiar(e,j,"obrasa"));assert.equal(j.órbitas.length,3);passoLimiar(e,[v]);
 const m=e.monstros[0],p=posicaoOrbitaWilddraw(12,1,3);m.x=j.x+p.x;m.y=j.y+p.y;m.vida=5000;m.proximo=9999;e.monstros=[m];e.barreiras=[];j.cdPulso=9999;e.passo=11;passoLimiar(e,[v]);assert.ok(e.eventos.some(k=>k.orbitaVisual===3));assert.ok(m.vida<5000);
});

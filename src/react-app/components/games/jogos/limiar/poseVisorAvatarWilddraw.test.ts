import {test} from "node:test";
import assert from "node:assert/strict";
import {MOVIMENTOS_VISOR_WILDDRAW,poseVisorAvatarWilddraw,limitarZoomVisorWilddraw} from "./poseVisorAvatarWilddraw.ts";
test("visor demonstra seis movimentos distintos usando o arco contínuo",()=>{
 const t=.23,p=poseVisorAvatarWilddraw("repouso",t),c=poseVisorAvatarWilddraw("caminhar",t),r=poseVisorAvatarWilddraw("correr",t);
 assert.equal(MOVIMENTOS_VISOR_WILDDRAW.length,6);assert.equal(p.pose.andando,false);assert.equal(c.pose.andando,true);
 assert.notEqual(c.pose.f,r.pose.f);
 assert.ok(poseVisorAvatarWilddraw("ataque",.0001).arco.flash>.9);
 assert.ok(poseVisorAvatarWilddraw("esquiva",.7).deslocamento>.1);
 assert.equal(poseVisorAvatarWilddraw("queda",1.6).caido,true);
 assert.equal(poseVisorAvatarWilddraw("queda",3.2).caido,false);
});
test("zoom de toque, scroll e botões permanece dentro de limites seguros",()=>{
 assert.equal(limitarZoomVisorWilddraw(0),.78);assert.equal(limitarZoomVisorWilddraw(5),1.8);
 assert.equal(limitarZoomVisorWilddraw(NaN),1);
});

test("corrida, caminhada, esquiva e repouso não armam flecha; ataque arma e recupera",()=>{
 for(const mov of ["repouso","caminhar","correr","esquiva","queda"] as const)for(let i=0;i<180;i++){
  const p=poseVisorAvatarWilddraw(mov,i/60);assert.equal(p.emMira,false);assert.equal(p.temFlecha,false);assert.equal(p.pose.semArco,true);assert.equal(p.arco.tensao,0);
  if(mov==="correr"){assert.equal(p.pose.correndo,true);assert.equal(p.pose.corridaCarregamento,true);}
 }
 const amostras=Array.from({length:49},(_,i)=>poseVisorAvatarWilddraw("ataque",i/60));
 assert.ok(amostras.some(a=>a.temFlecha));assert.ok(amostras.some(a=>!a.temFlecha));assert.ok(amostras.some(a=>a.arco.tensao>.5));assert.ok(amostras.every(a=>a.emMira&&!a.pose.semArco));
});
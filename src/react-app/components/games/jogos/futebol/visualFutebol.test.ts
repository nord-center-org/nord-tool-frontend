import test from "node:test";
import assert from "node:assert/strict";
import {encaixarFutebol,nomeFutebol,sobreposicoesFutebol,type CaixaFut} from "./visualFutebol.ts";
test("nomes exibíveis e homônimos distintos sem e-mail ou Pn",()=>{
 const vagas=[{nome:"Helena Silva"},{nome:"helena silva"},{nome:"fixture@example.invalid"},{nome:"P4"},{nome:"Bento Vilar"}];
 assert.equal(nomeFutebol(vagas,0),"Helena Silva · 1");
 assert.equal(nomeFutebol(vagas,1),"helena silva · 2");
 assert.equal(nomeFutebol(vagas,2),"Jogador · 1");
 assert.equal(nomeFutebol(vagas,3),"Jogador · 2");
 assert.equal(nomeFutebol(vagas,4),"Bento");
});
test("oito rótulos compactos no mesmo ponto, sem invadir placar nem limites",()=>{
 for(const [w,h] of [[360,800],[800,360],[700,700],[1280,800]]){
  const a=Math.max(77,Math.min(119,w*.25)),ocupados:CaixaFut[]=[{x:w/2,y:42,largura:a*2,altura:84}];
  for(let i=0;i<8;i++){const r=encaixarFutebol(w/2,h/2,142,w,h,ocupados);assert.ok(r.x-r.largura/2>=0&&r.x+r.largura/2<=w&&r.y-r.altura/2>=0&&r.y+r.altura/2<=h);ocupados.push(r);}
  assert.equal(sobreposicoesFutebol(ocupados),0);
 }
});

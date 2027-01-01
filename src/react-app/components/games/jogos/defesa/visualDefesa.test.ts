import test from "node:test";
import assert from "node:assert/strict";
import {caixaDefesa,nomeDefesa,sobreposicoesDefesa,type CaixaDefesa} from "./visualDefesa.ts";
test("nomes reais compactos, homônimos e identidade sem Pn ou e-mail",()=>{
 const v=[{nome:"Helena Silva"},{nome:"Helena Silva"},{nome:"fixture@example.invalid"},{nome:"P4"}];assert.equal(nomeDefesa(v,0),"Helena Silva · 1");assert.equal(nomeDefesa(v,1),"Helena Silva · 2");assert.equal(nomeDefesa(v,2),"Jogador · 1");assert.equal(nomeDefesa(v,3),"Jogador · 2");
});
test("oito engenheiros juntos e prévias de obra respeitam faixa, HUD e bordas",()=>{
 for(const [w,h]of [[382,238.75],[560,350],[1267,792]]){
   const b:CaixaDefesa[]=[{x:w/2,y:18,largura:w*.70,altura:26},{x:w/2,y:h*.42,largura:w*.65,altura:26},{x:w*.94,y:h*.8,largura:w*.085,altura:9}],cs:CaixaDefesa[]=[];
   for(let i=0;i<8;i++){const c=caixaDefesa(w*.9,h*.91,136,18,w,h,[...b,...cs]);assert.ok(c.x-c.largura/2>=0&&c.x+c.largura/2<=w&&c.y-c.altura/2>=0&&c.y+c.altura/2<=h);cs.push(c);}
   assert.equal(sobreposicoesDefesa(cs,b),0);
 }
});

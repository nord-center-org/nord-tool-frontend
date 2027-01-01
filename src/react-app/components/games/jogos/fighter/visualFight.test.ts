import test from "node:test";
import assert from "node:assert/strict";
import {nomeFight,caixaFight,sobreposicoesFight,alturaCorpoFight,type CaixaFight} from "./visualFight.ts";
test("nome sanitizado e homônimo distinto",()=>{const v=[{nome:"Helena Silva"},{nome:"Helena Silva"},{nome:"example@invalid"},{nome:"P4"}];assert.equal(nomeFight(v,0),"Helena Silva · 1");assert.equal(nomeFight(v,1),"Helena Silva · 2");assert.equal(nomeFight(v,2),"Jogador · 1");assert.equal(nomeFight(v,3),"Jogador · 2");});
test("oito HUDs próximos sem colisão em quatro perfis; corpo em pixels",()=>{
 for(const [w,h]of [[360,800],[800,360],[700,700],[1280,800]]){const cs:CaixaFight[]=[{x:w-72,y:17,largura:140,altura:30}];for(let i=0;i<8;i++){const c=caixaFight(w/2,h/2,142,w,h,cs);assert.ok(c.x-c.largura/2>=0&&c.x+c.largura/2<=w&&c.y-c.altura/2>=0&&c.y+c.altura/2<=h);cs.push(c);}assert.equal(sobreposicoesFight(cs),0);assert.ok(alturaCorpoFight(w,h)>30);}
});

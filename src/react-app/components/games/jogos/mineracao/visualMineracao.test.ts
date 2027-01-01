import test from "node:test";
import assert from "node:assert/strict";
import {nomeMina,caixaMina,sobreposicoesMina,textoMedidorMina,adicionarMensagemMina,type CaixaMina,type MensagemMina} from "./visualMineracao.ts";
test("nome real e homônimos, carga e pontos separados",()=>{
 const vagas=[{nome:"Helena Silva"},{nome:"Helena Silva"},{nome:"teste@example.invalid"},{nome:"P4"}];
 assert.equal(nomeMina(vagas,0),"Helena Silva · 1");assert.equal(nomeMina(vagas,1),"Helena Silva · 2");assert.equal(nomeMina(vagas,2),"Jogador · 1");
 assert.equal(textoMedidorMina({id:0,x:0,y:0,cor:"#fff",carga:3,pontos:120,itens:2,tonto:false}),"⛏ 3/8 · 120 pts · 🧨 2");
});
test("oito rótulos aglomerados cabem sem corte ou sobreposição de HUD",()=>{
 for(const [w,h]of [[382,263],[560,385],[1152,792]]){const b:CaixaMina[]=[{x:w/2,y:19,largura:w*.60,altura:26},{x:w/2,y:h*.35,largura:w*.55,altura:30}],cs:CaixaMina[]=[];
 for(let i=0;i<8;i++){const c=caixaMina(w*.48,h*.04,156,w,h,[...b,...cs]);assert.ok(c.x-c.largura/2>=0&&c.x+c.largura/2<=w&&c.y-c.altura/2>=0&&c.y+c.altura/2<=h);cs.push(c);}assert.equal(sobreposicoesMina(cs,b),0);}
});
test("limita textos e preserva alerta crítico",()=>{
 const l:MensagemMina[]=[],m={x:1,y:2,texto:"Carga cheia",cor:"#f87171",t:0};adicionarMensagemMina(l,m,4);adicionarMensagemMina(l,m,4);assert.equal(l.length,1);for(let i=0;i<40;i++)adicionarMensagemMina(l,{x:i,y:2,texto:"+"+i,cor:"#fde047",t:0},4);assert.equal(l.length,4);assert.ok(l.includes(m));
});

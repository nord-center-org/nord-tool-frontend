import test from "node:test";
import assert from "node:assert/strict";
import {nomePesca,caixaPesca,sobreposicoesPesca,textoMedidorPesca,adicionarMensagemPesca,type CaixaPesca,type MensagemPesca} from "./visualPescaria.ts";
test("nomes reais, homônimos, info de tensão e oxigênio",()=>{
 const vagas=[{nome:"Helena Silva"},{nome:"Helena Silva"},{nome:"teste@example.invalid"},{nome:"P4"}];assert.equal(nomePesca(vagas,0),"Helena Silva · 1");assert.equal(nomePesca(vagas,1),"Helena Silva · 2");assert.equal(nomePesca(vagas,2),"Jogador · 1");
 const m={id:0,x:0,y:0,cor:"#fff",profundidade:5,valor:.82,modo:"pescaria" as const,fisgado:true,carga:0,voltando:false};assert.equal(textoMedidorPesca(m),"Tensão 82%");assert.equal(textoMedidorPesca({...m,modo:"mergulho",valor:.25,carga:50}),"O₂ 25% · 💰50");
});
test("oito rótulos aglomerados cabem sem sobrepor HUD e faixa",()=>{
 for(const [w,h]of [[382,229],[560,336],[1272,763]]){const b:CaixaPesca[]=[{x:w/2,y:19,largura:w*.60,altura:26},{x:w/2,y:h*.42,largura:w*.55,altura:30}],cs:CaixaPesca[]=[];
 for(let i=0;i<8;i++){const c=caixaPesca(w*.48,h*.04,140,w,h,[...b,...cs]);assert.ok(c.x-c.largura/2>=0&&c.x+c.largura/2<=w&&c.y-c.altura/2>=0&&c.y+c.altura/2<=h);cs.push(c);}assert.equal(sobreposicoesPesca(cs,b),0);}
});
test("orçamento de mensagens agrega duplicatas e protege aviso crítico",()=>{
 const l:MensagemPesca[]=[],m={x:1,y:2,texto:"Mordida",cor:"#f87171",t:0};adicionarMensagemPesca(l,m,4);adicionarMensagemPesca(l,m,4);assert.equal(l.length,1);
 for(let i=0;i<40;i++)adicionarMensagemPesca(l,{x:i,y:2,texto:"+"+i,cor:"#fde047",t:0},4);assert.equal(l.length,4);assert.ok(l.includes(m));
});

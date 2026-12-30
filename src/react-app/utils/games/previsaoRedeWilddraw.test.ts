import assert from "node:assert/strict";
import {test} from "node:test";
import {criarMedidorLatenciaWilddraw,criarPrevisaoRedeWilddraw} from "./previsaoRedeWilddraw.ts";
import {EntradasRemotas,CONTROLE_SOLTO,type EntradaControle} from "./sala.ts";

const direita:EntradaControle={x:"direita",a:false,b:false,p:false,eixoX:1,eixoY:0};
const leitura={entrada:direita,latencia:200,conectado:true};
const base={partida:"sala-qa",andar:1,passo:10,autoridade:{x:14,y:9},agora:100,dt:1/60,ativo:true,leitura,livre:()=>true};
test("previsão imediata é só visual, limitada, suaviza o retorno e não altera entrada/estado",()=>{
 const f=criarPrevisaoRedeWilddraw(),antes=JSON.stringify(base);
 const p=f(base);assert.ok(p.x>base.autoridade.x&&p.deslocamento<.48);assert.equal(p.y,9);assert.equal(JSON.stringify(base),antes);
 for(let i=1;i<20;i++){const q=f({...base,agora:100+i*16});assert.ok(q.deslocamento<=.4800001);}
 const rec=f({...base,passo:11,autoridade:{x:14.4,y:9},agora:425,leitura:{...leitura,entrada:CONTROLE_SOLTO}});
 assert.ok(rec.deslocamento<=.48);assert.equal(rec.andando,false);
 const q=f({...base,passo:11,autoridade:{x:14.4,y:9},agora:900});assert.equal(q.deslocamento,0);
});
test("mapa e parede impedem prever atravessamento, diagonal sem velocidade extra, pausa e morte zeram",()=>{
 const f=criarPrevisaoRedeWilddraw();
 const p=f({...base,livre:x=>x<14.03});assert.equal(p.deslocamento,0);assert.equal(p.andando,false);
 const q=f({...base,passo:11,agora:120,leitura:{...leitura,entrada:{...direita,eixoY:1}}});assert.ok(q.deslocamento<=.48);assert.ok(Math.abs((q.x-14)-(q.y-9))<1e-7);
 const pausa=f({...base,passo:12,agora:140,ativo:false});assert.equal(pausa.deslocamento,0);
 const offline=f({...base,passo:13,agora:160,leitura:{...leitura,conectado:false}});assert.equal(offline.deslocamento,0);
 const nova=f({...base,partida:"outra",andar:5,passo:1,agora:180,autoridade:{x:2,y:3}});assert.ok(nova.x>=2&&nova.x<=2.48);
});
test("RTT medido por nonce próprio e mediana, respostas antigas/falsas descartadas",()=>{
 const m=criarMedidorLatenciaWilddraw(),n=m.solicitar(100);
 assert.equal(m.receber(n+1,120),false);assert.equal(m.valor(150),null);
 assert.equal(m.receber(n,220),true);assert.equal(m.valor(220),120);assert.equal(m.receber(n,240),false);
 for(const [t,rtt] of [[1000,80],[2000,500],[3000,100],[4000,110]] as const){const id=m.solicitar(t);assert.ok(m.receber(id,t+rtt));}
 assert.equal(m.valor(5000),110);assert.equal(m.valor(20000),null);
 m.limpar();assert.equal(m.valor(5000),null);
});
test("somente controle Wilddraw autenticado expira quando a rede para; retorno preserva vaga",()=>{
 const r=new EntradasRemotas();r.receber(1,direita,true,1000);
 assert.equal(r.ler(1,2500).x,"direita");assert.equal(r.vagaDesconectada(1),false);
 assert.equal(r.ler(1,2601).x,null);assert.equal(r.vagaDesconectada(1),true);
 r.receber(1,{...direita,a:true},true,2700);assert.equal(r.vagaDesconectada(1),false);assert.equal(r.ler(1,2701).a,true);
 r.receber(2,direita,false,1000);assert.equal(r.ler(2,99999).x,"direita");assert.equal(r.vagaDesconectada(2),false);
});

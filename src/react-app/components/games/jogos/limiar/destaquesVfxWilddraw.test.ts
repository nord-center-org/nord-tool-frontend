import test from "node:test";
import assert from "node:assert/strict";
import {criarDestaqueVfxWilddraw,lerDestaqueVfxWilddraw,raridadeFonteVfxWilddraw,criarRegistroDestaquesVfxWilddraw,destaquesVisiveisWilddraw,poseDestaqueVfxWilddraw} from "./destaquesVfxWilddraw.ts";
import {criarLimiar,passoLimiar,aplicarCartaLimiar} from "../../../../utils/games/limiar.ts";
import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
test("raridade corresponde a familia que realmente ativou, nao a carta mais rara da build",()=>{
 assert.equal(raridadeFonteVfxWilddraw(["quartzo","constelacao"],["meteoro"]),3);
 assert.equal(raridadeFonteVfxWilddraw(["quartzo"],["meteoro"]),0);
 assert.equal(criarDestaqueVfxWilddraw(0,3,"gelo"),undefined);
 assert.equal(criarDestaqueVfxWilddraw(12,0,"gelo"),undefined);
 assert.equal(criarDestaqueVfxWilddraw(50,0,"gelo")?.grau,1);
 assert.equal(criarDestaqueVfxWilddraw(1200,0,"gelo","chefe")?.forca,250);
});
test("orcamento de realces retendo guardiao e descartando repeticao sem apagar efeitos base",()=>{
 const r=criarRegistroDestaquesVfxWilddraw();
 for(let i=0;i<50;i++)r.capturar({tipo:"impacto",x:i%25,y:2,destaqueVfx:criarDestaqueVfxWilddraw(60,1,"gelo")});
 assert.equal(r.ativos.length,24);
 r.capturar({tipo:"abate",x:1,y:1,destaqueVfx:criarDestaqueVfxWilddraw(100,0,"brasa","chefe")});
 r.capturar({tipo:"abate",x:1,y:1,destaqueVfx:criarDestaqueVfxWilddraw(100,0,"brasa","chefe")});
 assert.equal(r.ativos.length,24);assert.equal(r.ativos.filter(a=>a.guardiao).length,1);
 assert.deepEqual([0,1,2].map(n=>destaquesVisiveisWilddraw(r.ativos,n).length),[6,4,2]);
 assert.equal(destaquesVisiveisWilddraw(r.ativos,2)[0].guardiao,true);
 r.avancar(.7);assert.equal(r.ativos.length,1);r.avancar(.3);assert.equal(r.ativos.length,0);
});
test("cores, silhueta e escala variam por elemento e dano, limites e validacao de pacote",()=>{
 const bases=(["brasa","gelo","faísca","névoa"] as const).map(elemento=>({...criarDestaqueVfxWilddraw(40,3,elemento)!,x:2,y:2,t:.2}));
 const poses=bases.map(a=>poseDestaqueVfxWilddraw(a,0));assert.equal(new Set(poses.map(p=>p.cor)).size,4);
 assert.equal(new Set(poses.map(p=>JSON.stringify(p.pecas))).size,4);
 assert.ok(poseDestaqueVfxWilddraw({...bases[0],forca:100},0).raio>poseDestaqueVfxWilddraw({...bases[0],forca:5},0).raio);
 assert.equal(poseDestaqueVfxWilddraw(bases[0],2).pecas.length,4);assert.equal(poseDestaqueVfxWilddraw(bases[0],2).anelSecundario,0);
 for(const v of [{grau:4,forca:100},{grau:3,forca:Infinity},{grau:3,forca:1,elemento:"x"},{grau:1,forca:251}])assert.equal(lerDestaqueVfxWilddraw(v),undefined);
});
const entrada={direcao:null,a:false,b:false};
function caso(oficial=false){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:19,sementeCombate:19,bots:[null],fluxoV2:true,combateV3:true});
 const j=e.jogadores[0],o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);
 if(oficial)e.tituloEvento="oficial";const m=e.monstros[0];e.monstros=[m];e.barreiras=[];e.pulsos=[];j.a={};j.cartas=[];j.cdPulso=99999;j.familiares=[];j.órbitas=[];j.invulnerável=99999;m.x=j.x+.8;m.y=j.y;m.vida=m.max=1000;m.proximo=99999;
 return {e,j,m};
}
test("meteoro lendario efetivamente atinge e emite destaque elemental com dano real, isolado de evento oficial",()=>{
 for(const oficial of [false,true]){
  const {e,j,m}=caso(oficial);j.cartas=["constelacao"];j.a={...CARTA_LIMIAR.constelacao.efeito.a};e.passo=170;
  passoLimiar(e,[entrada]);assert.ok(m.vida<1000);
  const evt=e.eventos.find(v=>v.tipo==="impacto"&&v.r===2.72);assert.ok(evt);
  if(oficial)assert.equal(evt.destaqueVfx,undefined);
  else {assert.equal(evt.destaqueVfx?.grau,3);assert.equal(evt.destaqueVfx?.elemento,evt.el);assert.equal(evt.destaqueVfx?.forca,1000-m.vida);}
 }
});
test("derrota real de guardiao recebe prioridade e normal nao recebe selo falso",()=>{
 for(const classe of ["chefe","subchefe","elite","simples"] as const){
  const {e,j,m}=caso();m.classe=classe;m.vida=1;j.cartas=[];e.pulsos=[{id:998,sx:j.x,sy:j.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:0,dano:40,t:100,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:["gelo"],r:.25}];
  passoLimiar(e,[entrada]);const ev=e.eventos.find(v=>v.tipo==="abate");assert.ok(ev);
  assert.equal(ev.destaqueVfx?.grau,classe==="simples"?undefined:classe==="elite"?2:4);
 }
});

test("troca de mapa e rewind limpam ornamentos pendentes; pacote fora do campo rejeitado",()=>{
 const r=criarRegistroDestaquesVfxWilddraw(),e={bioma:"jardim",andar:1,passo:4};
 r.sincronizar(e);const v=criarDestaqueVfxWilddraw(80,3,"gelo");
 r.capturar({tipo:"impacto",x:1e9,y:2,destaqueVfx:v});assert.equal(r.ativos.length,0);
 r.capturar({tipo:"impacto",x:1,y:2,destaqueVfx:v});assert.equal(r.ativos.length,1);
 r.sincronizar({...e,passo:5});assert.equal(r.ativos.length,1);r.sincronizar({...e,passo:3});assert.equal(r.ativos.length,0);
 r.capturar({tipo:"impacto",x:1,y:2,destaqueVfx:v});r.sincronizar({...e,bioma:"geada",passo:6});assert.equal(r.ativos.length,0);r.capturar({tipo:"abate",x:1,y:2,destaqueVfx:v,destaqueVfxMapa:"jardim:1:"});assert.equal(r.ativos.length,0);
});

test("golpe forte no guardiao vivo recebe realce sem criar eventos extras",()=>{
 const {e,j,m}=caso();m.classe="chefe";e.pulsos=[{id:998,sx:j.x,sy:j.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:0,dano:100,t:100,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:["gelo"],r:.25}];
 passoLimiar(e,[entrada]);const ev=e.eventos.find(v=>v.tipo==="impacto"&&v.destaqueVfx);assert.ok(m.vida>0&&m.vida<1000);assert.equal(ev?.destaqueVfx?.grau,2);assert.equal(ev?.destaqueVfx?.forca,1000-m.vida);assert.ok(ev?.destaqueVfxMapa?.startsWith("jardim:"));
});

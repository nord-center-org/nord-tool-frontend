import assert from "node:assert/strict";
import {test} from "node:test";
import { criarDefesaSentinelaWilddraw,avancarDefesaSentinelaWilddraw,eventoDefesaSentinelaWilddraw,atingeEstruturaSentinelaWilddraw,ferirEstruturaSentinelaWilddraw,fatoresDefesaSentinelaWilddraw,resumoDefesaSentinelaWilddraw,validarDefesaSentinelaQuadroWilddraw } from "./defesaSentinelaWilddraw.ts";
test("santuário tem integridade própria, raio de colisão, dano e proteção contra rajadas",()=>{
 const d=criarDefesaSentinelaWilddraw({x:14,y:9},1);assert.equal(d.max,130);
 assert.ok(atingeEstruturaSentinelaWilddraw(d,{x:14.9,y:9},.3));assert.equal(atingeEstruturaSentinelaWilddraw(d,{x:16,y:9},.3),false);
 assert.equal(ferirEstruturaSentinelaWilddraw(d,10,1),6);assert.equal(d.integridade,124);
 assert.equal(ferirEstruturaSentinelaWilddraw(d,10,2),0);assert.equal(ferirEstruturaSentinelaWilddraw(d,10,17),6);
 d.escudo=5;assert.equal(ferirEstruturaSentinelaWilddraw(d,10,34),6);assert.equal(d.escudo,0);assert.equal(d.integridade,117);
});
test("prêmio de onda repara, cria escudo e fortifica; não pode receber repetido",()=>{
 const d=criarDefesaSentinelaWilddraw({x:14,y:9},1);d.integridade=50;
 avancarDefesaSentinelaWilddraw(d,2,41);assert.equal(d.integridade,62);assert.equal(d.melhoria,"reparos");
 avancarDefesaSentinelaWilddraw(d,3,41);assert.ok(d.escudo>=18);assert.equal(d.melhoria,"muralha");
 const antes=d.escudo;avancarDefesaSentinelaWilddraw(d,3,41);assert.equal(d.escudo,antes);
 avancarDefesaSentinelaWilddraw(d,4,41);assert.equal(d.max,142);assert.equal(d.integridade,74);assert.equal(d.melhoria,"fortificacao");
});
test("eventos exclusivos previsíveis pela seed e onda, nunca aceleram movimento ou frequência de tiros",()=>{
 const temas=Array.from({length:120},(_,i)=>eventoDefesaSentinelaWilddraw(172,i+1));assert.equal(new Set(temas).size,5);
 assert.deepEqual(temas,Array.from({length:120},(_,i)=>eventoDefesaSentinelaWilddraw(172,i+1)));
 const d=criarDefesaSentinelaWilddraw({x:14,y:9},8);
 for(let i=2;i<120;i++){avancarDefesaSentinelaWilddraw(d,i,172);assert.ok(fatoresDefesaSentinelaWilddraw(d).movimento<=1);assert.ok(d.escudo<=64&&d.max<=400);}
 assert.ok(validarDefesaSentinelaQuadroWilddraw(d));
});
test("colapso estrutural é definitivo, não recebe mais prêmio e valida mensagem",()=>{
 const d=criarDefesaSentinelaWilddraw({x:14,y:9},1);d.integridade=2;
 assert.equal(ferirEstruturaSentinelaWilddraw(d,100,100),2);assert.equal(d.integridade,0);
 avancarDefesaSentinelaWilddraw(d,2,42);assert.equal(d.onda,1);assert.equal(d.integridade,0);
 assert.match(resumoDefesaSentinelaWilddraw(d).texto,/0\/130/);
 assert.ok(validarDefesaSentinelaQuadroWilddraw(d));assert.equal(validarDefesaSentinelaQuadroWilddraw({...d,escudo:999}),false);
});

import { criarLimiar, passoLimiar, quadroLimiar,expandirQuadroLimiar, type BiomaLimiar } from "./limiar.ts";
import { desserializar } from "./espelho.ts";
import { SENTINELA_WILDDRAW,CERCO_WILDDRAW } from "../../components/games/jogos/limiar/eventosWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { BIOMAS_JOGAVEIS } from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import { margemSentinela } from "../../components/games/jogos/limiar/inimigosSentinela.ts";
const V={direcao:null,a:false,b:false} as const;
const A={...V,a:true};
function sentinela(bioma:BiomaLimiar="jardim",ativar=true){
 const e=criarLimiar({modo:"surto",bioma,semente:311,sementeCombate:71,terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true,sentinelaDefesaV1:ativar?true:undefined,evento:SENTINELA_WILDDRAW,bots:[null]});
 passoLimiar(e,[A]);return e;
}
test("Sentinela real nos vinte biomas continua seco, centro imóvel e mobs pelas bordas",()=>{
 for(const b of BIOMAS_JOGAVEIS){
   const e=sentinela(b),d=e.defesaSentinela!,m=mapaDaPartidaWilddraw(e)!;
   assert.ok(d&&m.campo?.aberto,b);assert.equal(e.barreiras.length,0);assert.equal(e.relógio,0);assert.equal(e.limite,0);
   const j=e.jogadores[0];assert.equal(d.x,j.x);assert.equal(d.y,j.y);
   assert.ok(e.monstros.every(m=>m.x===margemSentinela||m.x===28-margemSentinela||m.y===margemSentinela||m.y===18-margemSentinela));
   passoLimiar(e,[{...V,eixoX:1,eixoY:1}]);assert.equal(j.x,d.x);assert.equal(j.y,d.y);
 }
});
test("impacto real no santuário, projétil hostil é interceptado e destruição derruba torre mas permite defender no chão",()=>{
 const e=sentinela(),d=e.defesaSentinela!,j=e.jogadores[0],m=e.monstros.find(m=>m.tipo!=="vigia")!;
 j.cdPulso=100000;j.invulnerável=100000;j.a={};j.familiares=[];j.órbitas=[];e.monstros=[m];m.proximo=e.passo+1;m.x=d.x+.55;m.y=d.y;
 const antes=d.integridade;passoLimiar(e,[V]);assert.ok(d.integridade<antes);assert.equal(j.hp,100);
 e.monstros=[];m.proximo=100000;e.monstros=[{...m,x:2,y:2,vida:1000,max:1000}];d.ultimoDano=e.passo-100;
 const hp=d.integridade;e.pulsos=[{id:999,x:d.x+.9,y:d.y,sx:d.x+.9,sy:d.y,vx:-.35,vy:0,dono:-1,dano:20,t:100,inimigo:true,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.18}];
 passoLimiar(e,[V]);assert.ok(d.integridade<hp);assert.equal(e.pulsos.some(p=>p.id===999),false);
 d.integridade=1;d.escudo=0;d.ultimoDano=e.passo-100;
 e.pulsos=[{id:1000,x:d.x+.9,y:d.y,sx:d.x+.9,sy:d.y,vx:-.35,vy:0,dono:-1,dano:20,t:100,inimigo:true,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.18}];
 passoLimiar(e,[V]);assert.equal(d.integridade,0);assert.equal(e.fase,"batalha");assert.ok(j.hp>0);j.hp=0;passoLimiar(e,[V]);assert.equal(e.fase,"fim");assert.equal(e.vitória,false);
});
test("estrutura recebe upgrades reais entre ondas e mantém arena, chefe recorrente e quadro remoto",()=>{
 const e=sentinela();const d=e.defesaSentinela!,mapa=mapaDaPartidaWilddraw(e),j=e.jogadores[0];d.integridade=70;
 for(let i=2;i<=5;i++){
   e.monstros=[];e.ofertas={};passoLimiar(e,[V]);assert.equal(e.andar,i);assert.equal(e.defesaSentinela,d);assert.equal(mapaDaPartidaWilddraw(e),mapa);assert.equal(e.relógio,0);assert.ok(e.ofertas[0]);
   passoLimiar(e,[A]);if(e.fase==="ofertas"){passoLimiar(e,[V]);passoLimiar(e,[A]);}
   assert.equal(e.fase,"batalha");assert.equal(j.x,d.x);
 }
 assert.ok(e.monstros.some(m=>m.classe==="chefe"));assert.ok(d.max>130);assert.ok(d.integridade>70);
 const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.defesaSentinela,d);
});
test("Sentinela legado e Cerco não recebem estrutura por engano",()=>{
 assert.equal(sentinela("jardim",false).defesaSentinela,undefined);
 const e=criarLimiar({modo:"surto",bioma:"jardim",semente:1,bots:[null],combateV3:true,fluxoV2:true,sentinelaDefesaV1:true,evento:CERCO_WILDDRAW});
 assert.equal(e.defesaSentinela,undefined);
});
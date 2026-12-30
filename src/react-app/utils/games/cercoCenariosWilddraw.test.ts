import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {CERCO_WILDDRAW,SENTINELA_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {proximoBiomaWilddraw} from "../../components/games/jogos/limiar/campanhaWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
function abrir(e:EstadoLimiar){for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}passoLimiar(e,[V]);}
function criar(flag=true,evento=CERCO_WILDDRAW){const e=criarLimiar({modo:"surto",bioma:"jardim",semente:71,sementeCombate:9,bots:[null],fluxoV2:true,combateV3:true,cercoCenariosV1:flag?true:undefined,evento,terrenoProcedural:true,campoNovo:true});abrir(e);return e;}
function limpar(e:EstadoLimiar){e.monstros=[];e.ofertas={};passoLimiar(e,[V]);}
function entrarOnda(e:EstadoLimiar,n:number){while(e.andar<n){limpar(e);if(e.fase==="ofertas")abrir(e);}}
test("Cerco mantém mapa, bioma e seed por quatro ondas mais o chefe da quinta; muda somente após quinta e décima",()=>{
 const e=criar(),inicial=mapaDaPartidaWilddraw(e),raiz=e.sementeTerreno!;
 assert.ok(e.cercoCenariosV1);assert.equal(e.limite,0);assert.equal(e.relógio,0);
 for(let i=2;i<=5;i++){limpar(e);assert.equal(e.andar,i);assert.equal(e.andarCenario,1);assert.equal(mapaDaPartidaWilddraw(e),inicial);abrir(e);}
 assert.ok(e.monstros.some(m=>m.classe==="chefe"));const boss=e.monstros.find(m=>m.classe==="chefe")!;
 e.monstros=[boss];passoLimiar(e,[V]);assert.equal(e.andar,5);assert.equal(e.andarCenario,1);
 // O chefe morre de disparo real; ofertas ainda pendentes precisam ser resolvidas antes da travessia.
 const j=e.jogadores[0];j.cartas=[];j.a={};j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];
 boss.vida=1;boss.x=14;boss.y=9;boss.proximo=1e6;e.pulsos=[{id:999,x:13.9,y:9,sx:13.9,sy:9,vx:.1,vy:0,dono:0,dano:10,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}];
 passoLimiar(e,[V]);assert.ok(!e.monstros.some(m=>m.id===boss.id));assert.ok(e.chefes>0);
 if(e.ofertas[0]){for(const p of e.jogadores){const o=e.ofertas[p.id];if(o)aplicarCartaLimiar(e,p,o.cartas[0]);}if(e.andar===5)passoLimiar(e,[V]);}
 assert.equal(e.andar,6);assert.equal(e.andarCenario,6);assert.notEqual(e.bioma,"jardim");assert.equal(e.bioma,proximoBiomaWilddraw(raiz,6,"jardim"));assert.notEqual(mapaDaPartidaWilddraw(e),inicial);assert.equal(e.sementeTerreno,raiz);
 const fase6=mapaDaPartidaWilddraw(e),bioma6=e.bioma;assert.equal(e.relógio,0);
 if(e.fase==="ofertas")abrir(e);
 for(let i=7;i<=10;i++){limpar(e);assert.equal(e.andar,i);assert.equal(e.andarCenario,6);assert.equal(mapaDaPartidaWilddraw(e),fase6);abrir(e);}
 assert.ok(e.monstros.some(m=>m.classe==="chefe"));limpar(e);assert.equal(e.andar,11);assert.equal(e.andarCenario,11);assert.notEqual(e.bioma,bioma6);assert.equal(e.bioma,proximoBiomaWilddraw(raiz,11,bioma6));assert.equal(e.limite,0);assert.equal(e.relógio,0);
});
test("travessia determinística e cenário sobrevivem save/resume e espelho",()=>{
 const a=criar(),b=criar();entrarOnda(a,7);entrarOnda(b,7);assert.equal(a.bioma,b.bioma);assert.equal(a.andarCenario,6);
 const outro=decodificarEstadoNativo(codificarEstadoNativo(a)) as EstadoLimiar;
 assert.equal(outro.andar,a.andar);assert.equal(outro.andarCenario,a.andarCenario);assert.equal(outro.bioma,a.bioma);assert.equal(mapaDaPartidaWilddraw(outro),mapaDaPartidaWilddraw(a));
 const remoto=expandirQuadroLimiar(desserializar(quadroLimiar(a,0)))!;assert.equal(remoto.cercoCenariosV1,true);assert.equal(remoto.andarCenario,6);assert.equal(remoto.bioma,a.bioma);
});
test("Cerco sem flag e Sentinela não mudam cenário após chefe; derrota mantém regra anterior",()=>{
 const legado=criar(false);entrarOnda(legado,6);assert.equal(legado.andarCenario,1);assert.equal(legado.bioma,"jardim");
 const sentinela=criar(true,SENTINELA_WILDDRAW);entrarOnda(sentinela,6);assert.equal(sentinela.cercoCenariosV1,undefined);assert.equal(sentinela.andarCenario,1);assert.equal(sentinela.bioma,"jardim");assert.ok(mapaDaPartidaWilddraw(sentinela)?.campo?.aberto);
 const cerco=criar();cerco.jogadores[0].hp=0;passoLimiar(cerco,[V]);assert.equal(cerco.fase,"fim");assert.equal(cerco.vitória,false);
});

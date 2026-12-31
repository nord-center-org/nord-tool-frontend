import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {criarMissaoCercoWilddraw,comecarMissaoCercoWilddraw,concluirMissaoCercoWilddraw,textoMissaoCercoWilddraw,validarMissaoCercoWilddraw} from "./missaoCercoWilddraw.ts";
import {CERCO_WILDDRAW,SENTINELA_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
import {guardarRecordeCercoWilddraw,lerRecordesCercoWilddraw,resumoRecordesCercoWilddraw} from "../../components/games/jogos/limiar/recordesCercoWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
function confirmar(e:EstadoLimiar){for(let i=0;i<12&&Object.keys(e.ofertas).length;i++){for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}passoLimiar(e,[V]);}if(e.fase==="ofertas")passoLimiar(e,[V]);}
function criar(evento=CERCO_WILDDRAW,flag=true){const e=criarLimiar({modo:"surto",bioma:"jardim",semente:71,sementeCombate:9,bots:[null],fluxoV2:true,combateV3:true,cercoCenariosV1:true,cercoMissoesV1:flag?true:undefined,evento,terrenoProcedural:true,campoNovo:true});confirmar(e);return e;}
function vencer(e:EstadoLimiar,fracasso=false){
 const anterior=e.andar,j=e.jogadores[0];j.cdPulso=1e6;j.invulnerável=1e6;j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];e.barreiras=[];
 if(fracasso&&e.missaoCercoV1?.tipo==="intacto")e.golpesNoAndar=1;
 if(fracasso&&e.missaoCercoV1?.tipo==="ritmo")e.stageTimer=e.missaoCercoV1.prazo+1;
 e.pulsos=e.monstros.map((m,i)=>{
  m.x=1+(i%12)*2;m.y=1+Math.floor(i/12)*2;m.vida=1;m.proximo=1e6;
  return {id:90000+i,sx:m.x-.1,sy:m.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:0,dano:1000,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1};
 });
 for(let i=0;i<20&&e.andar===anterior;i++){passoLimiar(e,[V]);confirmar(e);}
 assert.equal(e.andar,anterior+1,JSON.stringify({onda:e.andar,mobs:e.monstros.length,chefes:e.chefes,missao:e.missaoCercoV1}));
 confirmar(e);
}
test("missao de Cerco somente conclui com abates reais, selos opcionais, prazo nao termina partida",()=>{
 const q={andar:1,stageTimer:15,chefes:0,golpesNoAndar:0,jogadores:[{abates:0,hp:100}]};
 const m=criarMissaoCercoWilddraw(1,71,q);assert.equal(m.tipo,"ritmo");comecarMissaoCercoWilddraw(m,3);
 assert.equal(concluirMissaoCercoWilddraw(m,q),false);
 q.jogadores[0].abates=3;q.stageTimer=m.prazo+1;
 assert.match(textoMissaoCercoWilddraw(m,q),/siga lutando/);
 assert.equal(concluirMissaoCercoWilddraw(m,q),true);assert.equal(m.ondasVencidas,1);assert.equal(m.missoes,0);assert.equal(concluirMissaoCercoWilddraw(m,q),false);
});
test("Cerco real completa cinco ondas com abates confirmados, missao fracassada nao impede travessia, chefe troca bioma",()=>{
 const e=criar(),raiz=e.sementeTerreno,bioma=e.bioma;
 assert.ok(e.missaoCercoV1);assert.equal(e.relógio,0);assert.equal(e.limite,0);
 for(let i=1;i<=5;i++){assert.equal(e.andar,i);assert.equal(e.bioma,bioma);vencer(e,i===2);assert.equal(e.missaoCercoV1!.ondasVencidas,i);assert.equal(e.missaoCercoV1!.missoes,i-(i>=2?1:0));}
 assert.equal(e.andar,6);assert.equal(e.andarCenario,6);assert.notEqual(e.bioma,bioma);assert.equal(e.sementeTerreno,raiz);assert.equal(e.missaoCercoV1!.guardioes,1);
 const a=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.deepEqual(a.missaoCercoV1,e.missaoCercoV1);
 const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.missaoCercoV1,e.missaoCercoV1);assert.equal(validarMissaoCercoWilddraw({...e.missaoCercoV1,missoes:100},6),false);
});
test("chefe removido sem abate nao aciona travessia moderna; legados, outros modos e eventos nao recebem missao",()=>{
 const e=criar();for(let i=1;i<5;i++)vencer(e);e.monstros=[];e.ofertas={};passoLimiar(e,[V]);assert.equal(e.andar,5);assert.equal(e.missaoCercoV1!.guardioes,0);
 assert.equal(criar(CERCO_WILDDRAW,false).missaoCercoV1,undefined);
 assert.equal(criar(SENTINELA_WILDDRAW).missaoCercoV1,undefined);
 assert.equal(criar({...CERCO_WILDDRAW,edicao:"oficial"}).missaoCercoV1,undefined);
 assert.equal(criar({...CERCO_WILDDRAW,treinoEvento:true}).missaoCercoV1,undefined);
});
test("recorde local monotono por conta e composicao, sem duplicar missao e sem aceitar valores invalidos",()=>{
 const dados=new Map<string,string>(),loja={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);}};
 const e=criar();vencer(e);vencer(e);const m=e.missaoCercoV1!;
 assert.equal(guardarRecordeCercoWilddraw(19,0,e,loja)?.ondas,2);const antes=JSON.stringify([...dados]);
 guardarRecordeCercoWilddraw(19,0,e,loja);assert.equal(JSON.stringify([...dados]),antes);
 const pior={...e,missaoCercoV1:{...m,ondasVencidas:1,missoes:1},jogadores:[{pontos:1}]};guardarRecordeCercoWilddraw(19,0,pior,loja);
 assert.equal(lerRecordesCercoWilddraw(19,loja)["1h-0b"].ondas,2);
 guardarRecordeCercoWilddraw(19,0,{...e,jogadores:[{pontos:30},{pontos:5,bot:"medio"}]},loja);
 assert.equal(resumoRecordesCercoWilddraw(19,loja).length,2);assert.deepEqual(lerRecordesCercoWilddraw(20,loja),{});assert.equal(guardarRecordeCercoWilddraw(19,1,{...e,jogadores:[{pontos:30},{pontos:5,bot:"medio"}]},loja),undefined);
 dados.set("nord:wilddraw:recorde-cerco:v1:20",JSON.stringify({"1h-0b":{ondas:1,guardioes:999,selos:0,pontos:1}}));assert.deepEqual(lerRecordesCercoWilddraw(20,loja),{});
});

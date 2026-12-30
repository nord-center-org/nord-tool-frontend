import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {TICKS_CHEFE,TICKS_SUBCHEFE} from "../../../../utils/games/combateWilddraw.ts";
import {SENTINELA_WILDDRAW,CERCO_WILDDRAW} from "./eventosWilddraw.ts";
import {configurarPremiosModosWilddraw,observarPremiosModosWilddraw,registrarPremiosModosWilddraw,recuperarPremiosModosWilddraw,premiosModosWilddraw,saldoPremiosModosWilddraw,marcoPremiosModosWilddraw,MODOS_PREMIOS_WILDDRAW,type ModoPremioWilddraw} from "./recompensasModosWilddraw.ts";
import {saldoWilddraw} from "./saldoWilddraw.ts";
import {atualizarDiarioMissoesWilddraw,selecionarTituloWilddraw,nomeTituloWilddraw} from "./missoesWilddraw.ts";
import type {LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";

const V={direcao:null,a:false,b:false} as const,conta=9771,lock:LockEconomiaWilddraw=async(_,f)=>f();
const ctx={conta,local:0,previa:false,ranqueado:false,privada:false,treino:false,desafio:false};
function memoria(){const d=new Map<string,string>();let falha=false;return {getItem:(k:string)=>d.get(k)??null,setItem:(k:string,v:string)=>{if(falha&&k.startsWith("nord:wilddraw:premios-modos:v1"))throw Error("storage");d.set(k,v);},removeItem:(k:string)=>{d.delete(k);},get length(){return d.size;},key:(i:number)=>[...d.keys()][i]??null,falhar:(v:boolean)=>{falha=v;}};}
function montar(modo:ModoPremioWilddraw,id="a",capitulo=1){
 const op={modo:modo==="campanha"?"expedicao":modo==="sentinela"||modo==="cerco"?"surto":modo==="relicario"?"selo":modo,
  bioma:"jardim",semente:71,sementeCombate:9,bots:[null],fluxoV2:true,combateV3:true,
  capituloInicial:capitulo,arenaDiaV1:10,rotaObjetivosV2:true,relicarioProvasV1:true,cercoCenariosV1:true,cercoMissoesV1:true,
  balanceamentoModoV1:true,evento:modo==="sentinela"?SENTINELA_WILDDRAW:modo==="cerco"?CERCO_WILDDRAW:undefined} as const;
 const e=criarLimiar({...op,bots:[null]});e.idPartidaSaldo=id.repeat(32);
 assert.ok(configurarPremiosModosWilddraw(e,{...ctx,evento:op.evento?.id}));return e;
}
function tick(e:EstadoLimiar,a=false){passoLimiar(e,[{...V,a}]);observarPremiosModosWilddraw(e);}
function abrir(e:EstadoLimiar){
 for(let i=0;i<20&&Object.keys(e.ofertas).length;i++)for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 if(e.rotaObjetivos?.escolha){tick(e,true);tick(e);}
 else tick(e);
}
function limpar(e:EstadoLimiar){
 const j=e.jogadores[0];j.cdPulso=1e6;j.invulnerável=1e6;j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];
 e.barreiras=[];for(const [i,m] of e.monstros.entries()){m.x=1+i%12*2;m.y=1+Math.floor(i/12)*2;m.proximo=1e6;}
 e.pulsos=e.monstros.map((m,i)=>({id:90000+i,sx:m.x-.1,sy:m.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:0,dano:100000,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}));
 tick(e);
}
function terminarEtapa(e:EstadoLimiar){
 const a=e.andar;
 for(let i=0;i<80&&e.andar===a&&e.fase!=="fim";i++){
  abrir(e);if(e.andar!==a||(e.fase as EstadoLimiar["fase"])==="fim")break;
  if(e.provaRelicarioV1?.tipo==="resistencia")e.stageTimer=900;
  if(e.rotaObjetivos?.atual==="resistir")e.relógio=1;
  limpar(e);
  if(e.sentinela){for(let t=0;t<350&&e.andar===a&&e.fase==="batalha"&&!e.monstros.length;t++)tick(e);}
 }
 assert.ok(e.andar===a+1||e.fase==="fim"&&e.vitória, "etapa real não fechou: "+e.modo+" / "+a);
}
function concluirCampanha(e:EstadoLimiar){
 abrir(e);limpar(e);e.monstros=[];e.passo=e.tempoCapitulo=TICKS_SUBCHEFE-1;tick(e);assert.ok(e.monstros.some(m=>m.classe==="subchefe"));
 limpar(e);abrir(e);e.monstros=[];e.passo=e.tempoCapitulo=TICKS_CHEFE-1;tick(e);assert.ok(e.monstros.some(m=>m.classe==="chefe"));limpar(e);
 for(let i=0;i<40&&e.andar===1;i++)abrir(e);
 assert.equal(e.andar,2);
}
test("seis modalidades: avanço real da simulação concede troféu distinto e moedas uma vez",async()=>{
 const s=memoria();
 for(const modo of Object.keys(MODOS_PREMIOS_WILDDRAW) as ModoPremioWilddraw[]){
  const e=montar(modo);assert.ok(!marcoPremiosModosWilddraw(e));
  if(modo==="campanha")concluirCampanha(e);else{terminarEtapa(e);if(modo==="relicario")terminarEtapa(e);}
  assert.ok(marcoPremiosModosWilddraw(e),modo);
  assert.ok(await registrarPremiosModosWilddraw(conta,e,{storage:s,lock}));
  const p=premiosModosWilddraw(conta,s).find(p=>p.modo===modo)!;
  assert.equal(p.recorde,modo==="relicario"?2:1);assert.ok(p.premios[0].obtido);assert.equal(p.quantidade,1);
  const antes=saldoWilddraw(conta,s).moedas;assert.ok(await registrarPremiosModosWilddraw(conta,e,{storage:s,lock}));assert.equal(saldoWilddraw(conta,s).moedas,antes);
 }
 const p=premiosModosWilddraw(conta,s);assert.equal(new Set(p.map(m=>m.premios[0].nome)).size,6);assert.equal(saldoWilddraw(conta,s).moedas,saldoPremiosModosWilddraw(conta,s));assert.equal(saldoPremiosModosWilddraw(conta+1,s),0);
});
test("Arena progride raridade, recorde e maestria; título equipado pelas regras da coleção",async()=>{
 const s=memoria(),e=montar("arena");let ultimo=0;
 for(let i=0;i<3;i++){
  terminarEtapa(e);assert.ok(await registrarPremiosModosWilddraw(conta,e,{storage:s,lock}));
  const p=premiosModosWilddraw(conta,s).find(p=>p.modo==="arena")!;
  assert.equal(p.recorde,i+1);assert.ok(p.quantidade>=i+1);assert.ok(saldoWilddraw(conta,s).moedas>ultimo);ultimo=saldoWilddraw(conta,s).moedas;
 }
 const p=premiosModosWilddraw(conta,s).find(p=>p.modo==="arena")!;assert.equal(p.quantidade,4);assert.ok(p.melhorPontuacao>=p.pontos);assert.equal(e.vitória,true);
 assert.ok(atualizarDiarioMissoesWilddraw(conta,new Date("2026-12-29T12:00:00Z"),s).titulos.includes("maestria-arena"));
 assert.ok(selecionarTituloWilddraw(conta,"maestria-arena",s));assert.equal(nomeTituloWilddraw(conta,s),p.titulo);
});
test("treino, replay, evento oficial, convidado e grupo não geram prêmio permanente local; restauração não premia retroativo",async()=>{
 const s=memoria(),e=montar("arena");
 for(const restricao of [{previa:true},{ranqueado:true},{privada:true},{treino:true},{desafio:true},{local:1},{evento:"mensal"}]){
  const n={...e,jogadores:[...e.jogadores]};assert.equal(configurarPremiosModosWilddraw(n,{...ctx,...restricao}),false);assert.equal(await registrarPremiosModosWilddraw(conta,n,{storage:s,lock}),false);
 }
 e.andar=2;assert.ok(configurarPremiosModosWilddraw(e,ctx));observarPremiosModosWilddraw(e);assert.equal(marcoPremiosModosWilddraw(e),"");
 const n={...e,jogadores:[...e.jogadores,...e.jogadores]};assert.equal(configurarPremiosModosWilddraw(n,ctx),false);assert.equal(saldoWilddraw(conta,s).moedas,0);
});
test("resposta perdida e recuperação da pendência não duplicam moedas; livro inválido não é sobrescrito",async()=>{
 const s=memoria(),e=montar("arena");terminarEtapa(e);s.falhar(true);
 assert.equal(await registrarPremiosModosWilddraw(conta,e,{storage:s,lock}),false);assert.equal(saldoWilddraw(conta,s).moedas,0);s.falhar(false);
 await recuperarPremiosModosWilddraw(conta,{storage:s,lock});const antes=saldoWilddraw(conta,s).moedas;assert.ok(antes>0);
 await recuperarPremiosModosWilddraw(conta,{storage:s,lock});assert.equal(saldoWilddraw(conta,s).moedas,antes);
 s.setItem("nord:wilddraw:premios-modos:v1:"+conta,'{"v":1,"marcas":{"arena":{"etapas":1,"pontos":0,"maestria":true}}}');
 assert.equal(saldoPremiosModosWilddraw(conta,s),0);assert.equal(await registrarPremiosModosWilddraw(conta,e,{storage:s,lock}),false);
});

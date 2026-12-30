import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,type EstadoLimiar,type MonstroLimiar} from "../../../../utils/games/limiar.ts";
import {TICKS_CHEFE,TICKS_SUBCHEFE} from "../../../../utils/games/combateWilddraw.ts";
import {garantirAcontecimentoWilddraw} from "../../../../utils/games/acontecimentoWilddraw.ts";
import {configurarConquistasCombateWilddraw,lerConquistasCombateWilddraw} from "./conquistasCombateWilddraw.ts";
import {atualizarDiarioMissoesWilddraw,selecionarTituloWilddraw,nomeTituloWilddraw} from "./missoesWilddraw.ts";
import {equiparCosmeticoCristalinoWilddraw,lerCosmeticoCristalinoWilddraw} from "./bazarCristalinoWilddraw.ts";
import {COSMETICOS_CONQUISTA_WILDDRAW,produtoCristalinoWilddraw} from "./catalogoCristalinoWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {avatarComCosmeticoCristalinoWilddraw} from "./cosmeticosVisuaisWilddraw.ts";
import {criarAvatarArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";
import type {LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
const conta=24611,V={direcao:null,a:false,b:false} as const,ctx={conta,local:0,previa:false,ranqueado:false,privada:false,evento:false,desafioEspecial:false},dia=new Date("2026-12-28T17:00Z");
const lock:LockEconomiaWilddraw=async(_k,fn)=>fn();
function loja(){const m=new Map<string,string>();return {m,getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);},key:(i:number)=>[...m.keys()][i]??null,get length(){return m.size;}};}
function tick(e:EstadoLimiar,n=1){for(let i=0;i<n;i++){const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,e.jogadores[0],o.cartas[0]);passoLimiar(e,[V]);}}
function partida(seed=51,terreno=false){const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:seed,sementeCombate:seed,bots:[null],fluxoV2:true,combateV3:true,impactoFlechaV1:true,subchefesV1:true,chefesFinaisV1:true,terrenoProcedural:terreno?true:undefined,campoNovo:terreno?true:undefined,objetivosCapituloV1:terreno?true:undefined});tick(e,2);e.barreiras=[];e.jogadores[0].cdPulso=1e6;return e;}
function alvo(e:EstadoLimiar,classe:"subchefe"|"chefe"){e.tempoCapitulo=(classe==="chefe"?TICKS_CHEFE:TICKS_SUBCHEFE)-1;if(classe==="chefe")e.subchefeInvocado=true;e.monstros=[];tick(e);const m=e.monstros.find(m=>m.classe===classe)!;assert.ok(m);e.monstros=[m];m.x=13;m.y=9;m.proximo=1e6;return m;}
function flecha(e:EstadoLimiar,m:MonstroLimiar,arma:"arco"|"besta"|"cajado",dano:number){e.pulsos=[{id:e.sequência++,x:m.x-.1,y:m.y,sx:m.x-.1,sy:m.y,vx:.1,vy:0,dono:0,dano,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1,...(arma==="arco"?{flechaContatoV1:true as const}:{armaV1:arma})}];tick(e);}
test("guardiao real exige abate final, fases intermediarias nao concedem titulo; armas exigem impacto",async()=>{
 const s=loja(),e=partida();assert.ok(configurarConquistasCombateWilddraw(e,ctx,s));const sub=alvo(e,"subchefe");
 flecha(e,sub,"arco",100000);assert.deepEqual(lerConquistasCombateWilddraw(conta,s).guardioes,["jardim:subchefe"]);
 const m=alvo(e,"chefe"),estado=m.chefeFinalV1!;flecha(e,m,"besta",100000);assert.ok(m.vida>0);assert.ok(!lerConquistasCombateWilddraw(conta,s).guardioes.includes("jardim:chefe"));
 tick(e,Math.max(1,estado.transicaoAte-e.passo));flecha(e,m,"cajado",100000);assert.ok(m.vida>0);tick(e,Math.max(1,estado.transicaoAte-e.passo));flecha(e,m,"arco",100000);
 const c=lerConquistasCombateWilddraw(conta,s);assert.equal(e.chefeVencido,true);assert.deepEqual(c.guardioes,["jardim:subchefe","jardim:chefe"]);assert.deepEqual(c.armas,["arco","besta","cajado"]);
 const d=atualizarDiarioMissoesWilddraw(conta,dia,s);for(const t of ["primeiro-subchefe","primeiro-guardiao","armas-tres"])assert.ok(d.titulos.includes(t),t);
 assert.ok(selecionarTituloWilddraw(conta,"primeiro-guardiao",s));assert.equal(nomeTituloWilddraw(conta,s),"Libertador do Véu");
 const saldo=saldoDisponivelAposReforcosWilddraw(conta,s);assert.ok((await equiparCosmeticoCristalinoWilddraw(conta,"cosmetico-brasao-guardiao",{storage:s,lock})).ok);assert.equal(lerCosmeticoCristalinoWilddraw(conta,s),"cosmetico-brasao-guardiao");assert.deepEqual(saldoDisponivelAposReforcosWilddraw(conta,s),saldo);
 assert.equal((await equiparCosmeticoCristalinoWilddraw(conta+1,"cosmetico-brasao-guardiao",{storage:s,lock})).ok,false);
 const antes=s.m.size;atualizarDiarioMissoesWilddraw(conta,new Date("2027-03-10"),s);assert.equal(s.m.size,antes);assert.equal(lerCosmeticoCristalinoWilddraw(conta,s),"cosmetico-brasao-guardiao");
});
test("acontecimento do motor: aceitar e completar de verdade é necessário; expirado e simples vista nao contam",async()=>{
 const s=loja();let e:EstadoLimiar|undefined;for(let i=1;i<100;i++){const q=partida(i,true);garantirAcontecimentoWilddraw(q);if(q.acontecimentoV1?.tipo==="fenomeno"){e=q;break;}}assert.ok(e);
 const a=e.acontecimentoV1!,j=e.jogadores[0];assert.ok(configurarConquistasCombateWilddraw(e,ctx,s));e.tempoCapitulo=a.inicio-1;e.monstros=[];j.x=a.x;j.y=a.y;tick(e,2);assert.equal(a.fase,"oferta");assert.equal(lerConquistasCombateWilddraw(conta,s).desafios.length,0);
 tick(e,46);assert.equal(a.fase,"ativo");assert.equal(lerConquistasCombateWilddraw(conta,s).desafios.length,0);tick(e,182);assert.equal(a.fase,"concluido");assert.deepEqual(lerConquistasCombateWilddraw(conta,s).desafios,["jardim:fenomeno"]);
 assert.ok(atualizarDiarioMissoesWilddraw(conta,dia,s).titulos.includes("primeiro-desafio"));assert.ok((await equiparCosmeticoCristalinoWilddraw(conta,"cosmetico-insignia-audacia",{storage:s,lock})).ok);
});
test("previa, ranked, espelho, evento, desafio especial, outro jogador e sem armazenamento nao registram",()=>{
 for(const c of [{...ctx,previa:true},{...ctx,ranqueado:true},{...ctx,privada:true},{...ctx,evento:true},{...ctx,desafioEspecial:true},{...ctx,local:1}]){const s=loja(),e=partida();assert.equal(configurarConquistasCombateWilddraw(e,c,s),false);flecha(e,alvo(e,"subchefe"),"arco",100000);assert.deepEqual(lerConquistasCombateWilddraw(conta,s),{guardioes:[],armas:[],desafios:[]});}
});
test("três ornamentos são modelos reais, independentes do comércio e sem atributos",()=>{
 const av=avatarPadrao(1),base=criarAvatarArqueiroWilddraw(av);
 for(const c of COSMETICOS_CONQUISTA_WILDDRAW){assert.equal(produtoCristalinoWilddraw(c.id),undefined);const a=criarAvatarArqueiroWilddraw(avatarComCosmeticoCristalinoWilddraw(av,c.id));assert.equal(a.cosmetico,c.id);assert.ok(a.estatisticas.partes["conquista base"]>0,c.id);assert.deepEqual(a.equipamentos,base.equipamentos);assert.deepEqual(a.aprimoramentos,base.aprimoramentos);assert.equal(a.estatisticas.chamadas,1);assert.ok(a.estatisticas.triangulos-base.estatisticas.triangulos<1800);a.destruir();}base.destruir();
});

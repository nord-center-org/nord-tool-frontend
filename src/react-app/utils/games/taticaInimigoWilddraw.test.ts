import {test} from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar} from "./limiar.ts";
import {desserializar} from "./espelho.ts";
import {perfilClasseWilddraw,type ClasseCombateWilddraw} from "./combateWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {BIOMAS_WILDDRAW} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {sinaisTaticosWilddraw} from "../../components/games/jogos/limiar/visualTaticaWilddraw.ts";
import {TATICAS_FAMILIAS_WILDDRAW,perfilTaticoInimigoWilddraw,planejarEsquadraoWilddraw,reforcoAtivoWilddraw,fatoresReforcoInimigoWilddraw,protecaoEsquadraoWilddraw,validarTaticaQuadroWilddraw,taticasAtivasWilddraw} from "./taticaInimigoWilddraw.ts";
const entrada={direcao:null,a:false,b:false},criar=(bioma:EstadoLimiar["bioma"]="jardim")=>criarLimiar({modo:"expedicao",bioma,semente:19,sementeCombate:19,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true});
const d=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
function tick(e:EstadoLimiar,n=1){for(let i=0;i<n;i++){const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,e.jogadores[0],o.cartas[0]);passoLimiar(e,[entrada]);}}
function grupo(e:EstadoLimiar){tick(e);const j=e.jogadores[0];const base=e.monstros[0];j.x=12;j.y=9;j.cdPulso=999999;j.invulnerável=999999;j.a={};j.cartas=[];e.barreiras=[];delete e.destruicaoV1;
 function mob(id:number,classe:ClasseCombateWilddraw,x:number,y:number,variante=0):MonstroLimiar{return {...base,id,classe,tipo:perfilClasseWilddraw(classe).tipo,variante,x,y,vida:100,max:100,frio:0,proximo:999999,taticaV1:undefined};}
 const suporte=mob(201,"suporte",17,9),forte=mob(202,"forte",15.7,9),simples=mob(203,"simples",16.7,9.4),distancia=mob(204,"distancia",17.2,9.4),elite=mob(205,"elite",16,10.2);e.monstros=[suporte,forte,simples,distancia,elite];return {j,suporte,forte,simples,distancia,elite};}
test("220 espécies identificadas, três aproximações e três guardas em cada família",()=>{
 const ids=new Set<string>(),buffs=new Set();
 for(const {id:bioma} of BIOMAS_WILDDRAW){const f=TATICAS_FAMILIAS_WILDDRAW[bioma];assert.ok(f);buffs.add(f.reforco);const simples=new Set(),fortes=new Set();for(const classe of ["simples","forte","distancia","elite","suporte","subchefe","chefe"] as ClasseCombateWilddraw[]){const p=perfilClasseWilddraw(classe);for(let variante=0;variante<p.variantes;variante++){const t=perfilTaticoInimigoWilddraw(bioma,{id:1,tipo:p.tipo,classe,variante});ids.add(bioma+":"+t.id);assert.ok(t.porte>0);if(classe==="simples")simples.add(t.estilo);if(classe==="forte")fortes.add(t.estilo);}}assert.equal(simples.size,3);assert.equal(fortes.size,3);}
 assert.equal(ids.size,220);assert.equal(buffs.size,3);
});
test("guardião escolhe o suporte e só protege enquanto está na linha de ameaça",()=>{
 const e=criar(),{j,forte,suporte}=grupo(e);const p=planejarEsquadraoWilddraw(e).get(forte.id)!;assert.equal(p.guarda,suporte.id);assert.ok(p.destino&&d(p.destino,suporte)<1.6);assert.equal(protecaoEsquadraoWilddraw(e,suporte,j),.82);
 forte.y=12;assert.equal(protecaoEsquadraoWilddraw(e,suporte,j),1);
 forte.x=19;forte.y=9;assert.equal(protecaoEsquadraoWilddraw(e,suporte,j),1);
});
test("suportes de três famílias ativam reforço real, limitado e temporário no mesmo passo",()=>{
 for(const bioma of ["jardim","geada","eclipse"] as const){const e=criar(bioma),{suporte,forte,simples}=grupo(e),f=TATICAS_FAMILIAS_WILDDRAW[bioma];while((e.passo+1+suporte.id*31)%f.ritmo!==0)e.passo++;tick(e);assert.equal(reforcoAtivoWilddraw(suporte,e.passo),undefined);assert.equal(reforcoAtivoWilddraw(forte,e.passo),f.reforco);assert.equal(reforcoAtivoWilddraw(simples,e.passo),f.reforco);const fatores=fatoresReforcoInimigoWilddraw(simples,e.passo);if(f.reforco==="resistencia")assert.equal(fatores.recebido,.84);if(f.reforco==="velocidade")assert.equal(fatores.movimento,1.16);if(f.reforco==="forca")assert.equal(fatores.dano,1.15);
 const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.monstros.find(m=>m.id===simples.id)?.taticaV1,simples.taticaV1);assert.ok(sinaisTaticosWilddraw(q,q.passo).some(s=>s.tipo==="pulso"));assert.ok(sinaisTaticosWilddraw(q,q.passo).some(s=>s.tipo==="reforco"));assert.equal(reforcoAtivoWilddraw(simples,e.passo+90),undefined);assert.equal(validarTaticaQuadroWilddraw({reforco:"forca",ate:Infinity}),false);}
});
test("inimigo à distância recua quando ameaçado e forte guarda aliado no movimento real",()=>{
 const e=criar(),{j,distancia,suporte,forte}=grupo(e);const mapa=mapaDaPartidaWilddraw(e)!;const p0=mapa.pontos.find(p=>p.x>2&&p.x<21&&p.y>2&&p.y<15&&[0,1,2,3,4,5,6].every(x=>mapa.anda(p.x+x,p.y,.55)&&mapa.anda(p.x+x,p.y+.5,.45)))!;assert.ok(p0);j.x=p0.x;j.y=p0.y;distancia.x=j.x+2;distancia.y=j.y;suporte.x=j.x+4.6;suporte.y=j.y+.25;forte.x=j.x+3.4;forte.y=j.y;const anterior=d(distancia,j);const fAntes=d(forte,suporte);
 const plano=planejarEsquadraoWilddraw(e).get(distancia.id);assert.ok(plano?.retirar);tick(e,15);assert.ok(d(distancia,j)>anterior+.12,JSON.stringify({antes:anterior,depois:d(distancia,j)}));assert.ok(d(forte,suporte)<fAntes+1.5);assert.ok(forte.taticaV1?.guarda!==undefined);
});
test("eventos, arena e bots exclusivos preservam comportamento anterior e não criam sinais",()=>{
 const e=criar();grupo(e);assert.equal(taticasAtivasWilddraw(e),true);e.tituloEvento="Evento";assert.equal(planejarEsquadraoWilddraw(e).size,0);assert.equal(sinaisTaticosWilddraw(e,e.passo).length,0);delete e.tituloEvento;e.jogadores[0].bot="medio";assert.equal(taticasAtivasWilddraw(e),false);
});

test("resistência reduz o dano de flecha real, sem mudar o sorteio de crítico",()=>{
 function sim(protegido:boolean){const e=criar(),{j,simples}=grupo(e);const mapa=mapaDaPartidaWilddraw(e)!;const p=mapa.pontos.find(v=>v.x>2&&v.x<23&&v.y>2&&v.y<15&&[0,1,2].every(x=>mapa.anda(v.x+x,v.y,.35)))!;assert.ok(p);j.x=p.x;j.y=p.y;j.cdPulso=0;simples.x=p.x+1.1;simples.y=p.y;simples.taticaV1=protegido?{reforco:"resistencia",ate:e.passo+90}:undefined;e.monstros=[simples];e.pulsos=[];const vida=simples.vida;for(let i=0;i<40&&simples.vida===vida;i++)tick(e);return vida-simples.vida;}
 const comum=sim(false),protegido=sim(true);assert.ok(comum>0);assert.ok(Math.abs(protegido/comum-.84)<.01,JSON.stringify({comum,protegido}));
});
test("orçamento de esquadrão em horda densa: 90 criaturas, plano estável e reforço não acumula",()=>{
 const e=criar(),{j,forte,simples,suporte}=grupo(e);e.monstros=Array.from({length:90},(_,i)=>({...([forte,simples,suporte][i%3]),id:1000+i,taticaV1:undefined,x:j.x+2+(i%9)*.26,y:j.y+(Math.floor(i/9)-4)*.35}));
 let planos=0;const ini=performance.now();for(let i=0;i<120;i++){e.passo++;planos+=planejarEsquadraoWilddraw(e).size;}
 assert.equal(planos,10800);assert.ok(performance.now()-ini<8000);for(const m of e.monstros){const f=fatoresReforcoInimigoWilddraw(m,e.passo);assert.ok(f.movimento<=1.16&&f.dano<=1.15&&f.recebido>=.84);}
 assert.ok(sinaisTaticosWilddraw(e,e.passo).length<=74);
});

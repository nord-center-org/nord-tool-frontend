import test from "node:test";
import assert from "node:assert/strict";
import {gerarPedidoTreinoEventoWilddraw} from "./eventosWilddraw.ts";
import {criarGravadorCompeticaoV23Wilddraw,regraCompeticaoV23Suportada,resumoFestivalWilddraw,temaFestivalWilddraw,MOTOR_COMPETICAO_V23,REGRA_COMPETICAO_V23} from "./replayCompeticaoV23Wilddraw.ts";
import type {RegraCompetitivaWilddraw} from "./competicaoWilddraw.ts";
import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";
import {marcosFestivalWilddraw,montarFestivalWilddraw,animarFestivalWilddraw} from "./cenarioFestivalWilddraw.ts";
import * as T from "three";
const casos=[["junino",6,20],["aboboras",10,29],["lanternas",12,29]] as const;
function regra([festival,mes,dia]:typeof casos[number]):RegraCompetitivaWilddraw{
 const edicao="festival-"+festival+"-2026",p=gerarPedidoTreinoEventoWilddraw(edicao,new Date(Date.UTC(2026,mes-1,dia,12)))!;
 return {edicao,modo:p.modo,bioma:p.bioma!,semente:p.evento!.semente!,limite:5,dificuldade:"facil",perfil:"neutro-v1",versaoRegra:REGRA_COMPETICAO_V23,versaoMotor:MOTOR_COMPETICAO_V23};
}
test("festivais aceitam somente calendário, tema e semente oficiais",()=>{
 const temas=new Set<string>();for(const c of casos){const r=regra(c);assert.deepEqual(regraCompeticaoV23Suportada(r),r);temas.add(temaFestivalWilddraw(r).nome);
  for(const altera of [{semente:r.semente^1},{limite:4},{modo:"expedicao"},{bioma:"biblioteca-viva"},{edicao:"mensal-2026-12"}])assert.equal(regraCompeticaoV23Suportada({...r,...altera}),null);
 }assert.equal(temas.size,3);
});
test("mecânicas são ativadas por ações reais e retomadas sem perda",()=>{
 for(const c of casos){
  const r=regra(c),g=criarGravadorCompeticaoV23Wilddraw(r);let t=0;
  for(;!g.terminou()&&t<6000;t++){
   const e=g.estado,j=e.jogadores[0],theta=t/90,tx=14+5*Math.cos(theta),ty=9+4*Math.sin(theta);
   const n=e.monstros.filter(m=>m.vida>0).sort((a,b)=>Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
   const perto=n&&Math.hypot(n.x-j.x,n.y-j.y)<2,dx=perto?j.x-n.x:tx-j.x,dy=perto?j.y-n.y:ty-j.y,d=Math.hypot(dx,dy)||1;
   const of=e.ofertas[0]?.cartas??[],f=resumoFestivalWilddraw(e)!;
   g.passo({direcao:null,eixoX:dx/d,eixoY:dy/d,a:false,b:c[0]==="lanternas"&&f.progresso.includes("apagada")&&t%2===0},of[1]??of[0]??null);
   if(resumoFestivalWilddraw(e)!.ativacoes>0){const b=criarGravadorCompeticaoV23Wilddraw(r,g.checkpoint());assert.deepEqual(b.estado.jogadores,e.jogadores);assert.deepEqual(resumoFestivalWilddraw(b.estado),resumoFestivalWilddraw(e));assert.equal(e.lootConta,undefined);break;}
  }
  assert.ok(resumoFestivalWilddraw(g.estado)!.ativacoes>0,c[0]);
 }
});
test("cenários festivos usam terreno sólido, grupos distintos e sem colisões novas",()=>{
 const geometrias=new Set<string>();
 for(const c of casos){const e=criarGravadorCompeticaoV23Wilddraw(regra(c)).estado,m=mapaDaPartidaWilddraw(e)!;
  const p=marcosFestivalWilddraw(m);assert.ok(p.length>=2&&p.length<=6,c[0]);
  assert.ok(p.every(x=>m.solo(x.x,x.y,.42)===x.h&&m.campo?.classe(x.x,x.y)==="terra"));
  const barreiras=JSON.stringify(e.barreiras),g=montarFestivalWilddraw(m,c[0]);assert.equal(g.children.length,p.length);assert.equal(barreiras,JSON.stringify(e.barreiras));
  const tipos:string[]=[];g.children[0].traverse(o=>{if(o instanceof T.Mesh)tipos.push(o.geometry.type);});geometrias.add(tipos.join(","));
  animarFestivalWilddraw(g,1,true);g.traverse(o=>{if(o instanceof T.Mesh){assert.ok(o.position.toArray().every(Number.isFinite));o.geometry.dispose();(o.material as T.Material).dispose();}});
 }assert.equal(geometrias.size,3);
});

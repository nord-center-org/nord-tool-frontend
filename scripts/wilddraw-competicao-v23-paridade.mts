import fs from "node:fs";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
import {criarGravadorCompeticaoV23Wilddraw,verificarReplayCompeticaoV23Wilddraw,MOTOR_COMPETICAO_V23,REGRA_COMPETICAO_V23,resumoFestivalWilddraw} from "../src/react-app/components/games/jogos/limiar/replayCompeticaoV23Wilddraw.ts";
import {CONTRATO_COMPETICAO_WILDDRAW,particaoRankingWilddraw,type RegraCompetitivaWilddraw} from "../src/react-app/components/games/jogos/limiar/competicaoWilddraw.ts";
import {gerarPedidoTreinoEventoWilddraw} from "../src/react-app/components/games/jogos/limiar/eventosWilddraw.ts";
const bundle=process.argv[2];if(!bundle)throw Error("Informe o bundle sazonal V2.3.");
const fixtures=[],ativacoes=new Map<string,number>();
for(const [festival,mes,dia] of [["junino",6,20],["aboboras",10,29],["lanternas",12,29]] as const){
 for(const dificuldade of ["facil","medio","dificil"] as const){
  const edicao="festival-"+festival+"-2026",c=gerarPedidoTreinoEventoWilddraw(edicao,new Date(Date.UTC(2026,mes-1,dia,12)))!;
  const regra:RegraCompetitivaWilddraw={edicao,modo:c.modo,bioma:c.bioma!,limite:c.evento!.limite!,semente:c.evento!.semente!,dificuldade,versaoRegra:REGRA_COMPETICAO_V23,versaoMotor:MOTOR_COMPETICAO_V23,perfil:"neutro-v1"};
  const g=criarGravadorCompeticaoV23Wilddraw(regra);let t=0;
  while(!g.terminou()&&t<60000){
   const e=g.estado,j=e.jogadores[0],of=e.ofertas[0]?.cartas??[],carta=of[1]??of[0]??null;
   const theta=t/90,tx=14+5*Math.cos(theta),ty=9+4*Math.sin(theta);
   const nearest=e.monstros.filter(m=>m.vida>0).sort((a,b)=>Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
   const close=nearest&&Math.hypot(nearest.x-j.x,nearest.y-j.y)<2;
   const dx=close?j.x-nearest.x:tx-j.x,dy=close?j.y-nearest.y:ty-j.y,d=Math.hypot(dx,dy)||1;
   const resumo=resumoFestivalWilddraw(e)!;
   g.passo({direcao:null,eixoX:dx/d,eixoY:dy/d,a:false,b:festival==="lanternas"&&resumo.progresso.includes("apagada")&&t%2===0},carta);t++;
   if(t===180){const ret=criarGravadorCompeticaoV23Wilddraw(regra,g.checkpoint());assert.deepEqual(ret.estado.jogadores,e.jogadores);assert.deepEqual(resumoFestivalWilddraw(ret.estado),resumoFestivalWilddraw(e));}
  }
  assert.ok(g.terminou());const ativa=resumoFestivalWilddraw(g.estado)!.ativacoes;
  ativacoes.set(festival,(ativacoes.get(festival)??0)+ativa);
  const quadros=g.checkpoint(),resultado=g.resultado();
  assert.deepEqual(verificarReplayCompeticaoV23Wilddraw(regra,quadros),resultado);
  const input={contrato:CONTRATO_COMPETICAO_WILDDRAW,regra,particao:particaoRankingWilddraw(regra),quadros};
  const p=spawnSync(process.execPath,["--max-old-space-size=128",bundle],{input:JSON.stringify(input),encoding:"utf8",timeout:45000});assert.equal(p.status,0);assert.deepEqual(JSON.parse(p.stdout),resultado);
  const q=spawnSync(process.execPath,[bundle],{input:JSON.stringify({...input,quadros:[[1,0,0,0,null]]}),encoding:"utf8",timeout:45000});assert.equal(q.status,2);
  fixtures.push({...input,resultado,ticks:t,etapa:g.estado.andar,ativacoes:ativa});console.log(edicao,dificuldade,t,resultado.pontuacao,ativa);
 }
}
for(const festival of ["junino","aboboras","lanternas"])assert.ok((ativacoes.get(festival)??0)>0,"Sem ativação real: "+festival);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(fixtures)+"\n");

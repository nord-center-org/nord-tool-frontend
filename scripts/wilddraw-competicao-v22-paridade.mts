import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {criarGravadorCompeticaoV22Wilddraw,verificarReplayCompeticaoV22Wilddraw,MOTOR_COMPETICAO_V22,REGRA_COMPETICAO_V22,temaCompeticaoV22Wilddraw} from '../src/react-app/components/games/jogos/limiar/replayCompeticaoV22Wilddraw.ts';
import {CONTRATO_COMPETICAO_WILDDRAW,particaoRankingWilddraw,type RegraCompetitivaWilddraw} from '../src/react-app/components/games/jogos/limiar/competicaoWilddraw.ts';
import {desafioMensalWilddraw} from '../src/react-app/components/games/jogos/limiar/eventosWilddraw.ts';
const bundle=process.argv[2];if(!bundle)throw Error('Informe o bundle competitivo V2.2.');
const fixtures=[];let avancou=0;
const casos=Array.from({length:12},(_,i)=>[i+1,'medio'] as const).concat([]);
for(const [mes,dificuldade] of [...casos,[12,'facil'],[12,'dificil']] as const){
 const c=desafioMensalWilddraw(new Date(Date.UTC(2027,mes-1,15,12)));
 const regra:RegraCompetitivaWilddraw={edicao:c.evento.edicao!,modo:c.modo,bioma:c.bioma,limite:c.evento.limite!,semente:c.evento.semente!,dificuldade,versaoRegra:REGRA_COMPETICAO_V22,versaoMotor:MOTOR_COMPETICAO_V22,perfil:'neutro-v1'};
 const g=criarGravadorCompeticaoV22Wilddraw(regra);let t=0,etapa=0;
 while(!g.terminou()&&t<60000){
  const e=g.estado,j=e.jogadores[0],of=e.ofertas[0]?.cartas??[],c=of[1]??of[0]??null;
  if(e.andar!==etapa){etapa=e.andar;assert.equal(e.modificadorOnda?.nome,temaCompeticaoV22Wilddraw(regra,etapa).nome);}
  const item=e.itens.filter(i=>i.tipo==='moeda'||i.tipo==='diamante'||i.tipo==='coração'&&j.hp<j.teto*.75).sort((a,b)=>Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
  const nearest=e.monstros.filter(m=>m.vida>0).sort((a,b)=>Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
  const close=nearest&&Math.hypot(nearest.x-j.x,nearest.y-j.y)<2;
  const dx=close?j.x-nearest.x:item?item.x-j.x:0,dy=close?j.y-nearest.y:item?item.y-j.y:0,d=Math.hypot(dx,dy)||1;
  g.passo({direcao:null,eixoX:dx/d,eixoY:dy/d,a:false,b:false},c);t++;
 }
 assert.ok(g.terminou());if(etapa>1)avancou++;
 const quadros=g.checkpoint(),resultado=g.resultado();
 assert.deepEqual(verificarReplayCompeticaoV22Wilddraw(regra,quadros),resultado);
 const input={contrato:CONTRATO_COMPETICAO_WILDDRAW,regra,particao:particaoRankingWilddraw(regra),quadros};
 const p=spawnSync(process.execPath,['--max-old-space-size=128',bundle],{input:JSON.stringify(input),encoding:'utf8',timeout:45000});assert.equal(p.status,0,JSON.stringify({stderr:p.stderr,error:p.error}));assert.deepEqual(JSON.parse(p.stdout),resultado);
 const q=spawnSync(process.execPath,[bundle],{input:JSON.stringify({...input,quadros:[[1,0,0,0,null]]}),encoding:'utf8',timeout:45000});assert.equal(q.status,2);
 fixtures.push({...input,resultado,ticks:t,etapa});console.log(regra.edicao,dificuldade,t,resultado.pontuacao,quadros.length,etapa);
}
assert.ok(avancou>0,'nenhuma transição real');
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(fixtures)+'\n');

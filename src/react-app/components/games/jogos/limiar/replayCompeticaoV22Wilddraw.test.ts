import test from "node:test";
import assert from "node:assert/strict";
import {desafioMensalWilddraw} from "./eventosWilddraw.ts";
import {particaoRankingWilddraw,type RegraCompetitivaWilddraw} from "./competicaoWilddraw.ts";
import {criarCompeticaoV2Wilddraw,MOTOR_COMPETICAO_V2,REGRA_COMPETICAO_V2} from "./replayCompeticaoV2Wilddraw.ts";
import {criarCompeticaoV22Wilddraw,criarGravadorCompeticaoV22Wilddraw,passoCompeticaoV22Wilddraw,regraCompeticaoV22Suportada,temaCompeticaoV22Wilddraw,verificarReplayCompeticaoV22Wilddraw,MOTOR_COMPETICAO_V22,REGRA_COMPETICAO_V22} from "./replayCompeticaoV22Wilddraw.ts";

function regra(m:number,d:"facil"|"medio"|"dificil"="medio"):RegraCompetitivaWilddraw{
 const c=desafioMensalWilddraw(new Date(Date.UTC(2027,m-1,15,12)));
 return {edicao:c.evento.edicao!,modo:c.modo,dificuldade:d,versaoRegra:REGRA_COMPETICAO_V22,versaoMotor:MOTOR_COMPETICAO_V22,bioma:c.bioma,semente:c.evento.semente!,limite:c.evento.limite!,perfil:"neutro-v1"};
}
test("calendário inteiro: 12 meses, 24 regras de etapa distintas, parâmetros só do servidor",()=>{
 const nomes=new Set<string>(),combinacoes=new Set<string>();
 for(let m=1;m<=12;m++){
  const r=regra(m);assert.deepEqual(regraCompeticaoV22Suportada(r),r);
  for(let e=1;e<=2;e++){const t=temaCompeticaoV22Wilddraw(r,e);nomes.add(t.nome);combinacoes.add(JSON.stringify([t.dano,t.movimento,t.vidaInimigos]));}
  assert.equal(regraCompeticaoV22Suportada({...r,semente:r.semente^1}),null);
  assert.equal(regraCompeticaoV22Suportada({...r,limite:9}),null);
  assert.equal(regraCompeticaoV22Suportada({...r,edicao:"festival-lanternas-2027"}),null);
 }
 assert.equal(nomes.size,24);assert.equal(combinacoes.size,24);
});
test("regra altera motor real desde a primeira etapa, alterna e não acumula vida",()=>{
 const r=regra(1),base=criarCompeticaoV2Wilddraw({...r,versaoRegra:REGRA_COMPETICAO_V2,versaoMotor:MOTOR_COMPETICAO_V2}),x=criarCompeticaoV22Wilddraw(r),e=x.interno.estado;
 assert.equal(e.jogadores[0].hp,100);assert.equal(e.lootConta,undefined);
 const a=temaCompeticaoV22Wilddraw(r,1);
 assert.equal(e.modificadorOnda?.dano,a.dano);assert.equal(e.modificadorOnda?.movimento,a.movimento);
 assert.deepEqual(e.monstros.map(m=>m.max),base.estado.monstros.map(m=>Math.max(1,Math.round(m.max*a.vidaInimigos))));
 const hp=e.monstros.map(m=>m.max);passoCompeticaoV22Wilddraw(x,[1,0,0,0,null]);assert.deepEqual(e.monstros.map(m=>m.max),hp);
 // isolate stage transition in the engine adapter: no HP change to already spawned mobs
 e.andar=2;passoCompeticaoV22Wilddraw(x,[1,0,0,0,null]);assert.equal(e.modificadorOnda?.nome,temaCompeticaoV22Wilddraw(r,2).nome);
 assert.notEqual(particaoRankingWilddraw(r),particaoRankingWilddraw(base.regra));
});
test("prefixo V2.2 restaura mesma etapa, identidade, jogadores e monstros em todas dificuldades",()=>{
 for(const d of ["facil","medio","dificil"] as const){
  const r=regra(12,d),a=criarGravadorCompeticaoV22Wilddraw(r);
  for(let i=0;i<180&&!a.terminou();i++)a.passo({direcao:null,eixoX:0,eixoY:0,a:false,b:false},a.estado.ofertas[0]?.cartas[0]??null);
  const p=a.checkpoint(),b=criarGravadorCompeticaoV22Wilddraw(r,p);
  assert.deepEqual(a.estado.jogadores,b.estado.jogadores);assert.deepEqual(a.estado.monstros,b.estado.monstros);assert.deepEqual(a.estado.modificadorOnda,b.estado.modificadorOnda);
  assert.deepEqual(verificarReplayCompeticaoV22Wilddraw(r,p),a.resultado());
 }
});

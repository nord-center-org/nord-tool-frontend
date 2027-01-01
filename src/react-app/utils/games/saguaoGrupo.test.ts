import test from "node:test";
import assert from "node:assert/strict";
import {catalogoGrupoNativo,aplicarComandoGrupo,avancarRelogioGrupo,atualizarElencoGrupo,equipesGrupo,novoSaguaoGrupo,opcoesDoGrupo,todosProntosGrupo,vencedorGrupo,type ComandoGrupo,type SaguaoGrupo} from "./saguaoGrupo.ts";

const opcoes=[{id:"bombas",minJogadores:1,maxJogadores:8},{id:"cartas",minJogadores:2,maxJogadores:4},{id:"dupla",minJogadores:2,maxJogadores:2}];
const elenco=Array.from({length:4},(_,vaga)=>({idUsuario:100+vaga,vaga,conectado:true}));
const novo=()=>novoSaguaoGrupo(100,elenco,opcoes);
const cmd=(e:SaguaoGrupo,remetente:number,c:Omit<ComandoGrupo,"epoca"|"revisao"|"sequencia"> & {jogo?:string;valor?:boolean},sequencia=(e.ultimoSeq[remetente]??0)+1,agora=1000)=>aplicarComandoGrupo(e,remetente,{...c,epoca:e.epoca,revisao:e.revisao,sequencia} as ComandoGrupo,agora);
function pronto(e:SaguaoGrupo){
  e=cmd(e,100,{tipo:"fecharVotacao"});
  for(const m of e.membros)e=cmd(e,m.idUsuario,{tipo:"pronto",valor:true});
  return e;
}
test("catálogo filtra capacidade, rejeita jogo oculto/inexistente e remetente que não pertence à sala",()=>{
  let e=novo();assert.deepEqual(opcoesDoGrupo(e).map(o=>o.id),["bombas","cartas"]);
  assert.equal(cmd(e,103,{tipo:"votar",jogo:"dupla"}),e);
  assert.equal(cmd(e,103,{tipo:"votar",jogo:"oculto"}),e);
  assert.equal(cmd(e,999,{tipo:"votar",jogo:"cartas"}),e);
  assert.equal(cmd(e,101,{tipo:"fecharVotacao"}),e);
  e=atualizarElencoGrupo(e,elenco.slice(0,2));assert.deepEqual(opcoesDoGrupo(e).map(o=>o.id),["bombas","cartas","dupla"]);
});
test("votos únicos por pessoa, empate pela escolha do anfitrião, depois ordem do catálogo",()=>{
  let e=novo();assert.equal(vencedorGrupo(e),"bombas");
  e=cmd(e,101,{tipo:"votar",jogo:"cartas"});e=cmd(e,102,{tipo:"votar",jogo:"bombas"});
  assert.equal(vencedorGrupo(e),"bombas");e=cmd(e,100,{tipo:"votar",jogo:"cartas"});e=cmd(e,103,{tipo:"votar",jogo:"bombas"});
  assert.equal(vencedorGrupo(e),"cartas");e=cmd(e,101,{tipo:"votar",jogo:"bombas"});
  assert.equal(vencedorGrupo(e),"bombas");assert.equal(Object.keys(e.votos).length,4);
});
test("repetição ou voto antigo não volta a seleção, mesmo depois de idempotência",()=>{
  let e=novo();e=cmd(e,101,{tipo:"votar",jogo:"cartas"},1);e=cmd(e,101,{tipo:"votar",jogo:"bombas"},2);
  e=cmd(e,101,{tipo:"votar",jogo:"bombas"},4);
  assert.equal(cmd(e,101,{tipo:"votar",jogo:"cartas"},3),e);
  assert.equal(cmd(e,101,{tipo:"votar",jogo:"cartas"},4),e);
});
test("somente anfitrião fecha votação e inicia contagem com todos prontos",()=>{
  let e=novo();e=cmd(e,100,{tipo:"fecharVotacao"});
  assert.equal(cmd(e,100,{tipo:"contagem"}),e);
  for(const m of e.membros)e=cmd(e,m.idUsuario,{tipo:"pronto",valor:true});
  assert.equal(todosProntosGrupo(e),true);assert.equal(cmd(e,101,{tipo:"contagem"}),e);
  e=cmd(e,100,{tipo:"contagem"});assert.equal(e.fase,"contagem");assert.equal(e.inicioEm,4000);
  assert.equal(avancarRelogioGrupo(e,3999),e);assert.equal(avancarRelogioGrupo(e,4000).fase,"partida");
});
test("equipes com diferença máxima de um em elencos de 2 a 8, congeladas durante partida",()=>{
  for(let n=2;n<=8;n++){
    const ms=Array.from({length:n},(_,vaga)=>({idUsuario:100+vaga,vaga,conectado:true}));
    let e=pronto(novoSaguaoGrupo(100,ms,opcoes));
    e=cmd(e,100,{tipo:"contagem"}); const times=equipesGrupo(e);
    assert.equal(times.length,n);assert.ok(Math.abs(times.filter(t=>t.equipe===1).length-times.filter(t=>t.equipe===2).length)<=1);
    e=avancarRelogioGrupo(e,4000);e=atualizarElencoGrupo(e,ms.slice(0,-1));assert.deepEqual(equipesGrupo(e),times);
  }
});
test("desconectar durante contagem volta à votação, vaga reaproveitada não herda voto/pronto",()=>{
  let e=pronto(novo());e=cmd(e,100,{tipo:"contagem"});
  const antiga=e; e=atualizarElencoGrupo(e,elenco.map(m=>m.vaga===1?{...m,idUsuario:999}:m));
  assert.equal(e.fase,"votacao");assert.equal(e.escolhido,null);assert.deepEqual(e.prontos,[]);assert.deepEqual(e.votos,{});
  const atrasado={epoca:antiga.epoca,revisao:antiga.revisao,sequencia:100,tipo:"pronto",valor:true} as const;
  assert.equal(aplicarComandoGrupo(e,999,atrasado,5000),e);assert.equal(avancarRelogioGrupo(e,5000),e);
});
test("próximo jogo no mesmo saguão tem nova época; comandos da rodada passada não valem",()=>{
  let e=pronto(novo());e=cmd(e,100,{tipo:"contagem"});e=avancarRelogioGrupo(e,4000);
  const antiga=e;assert.equal(cmd(e,101,{tipo:"novaRodada"}),e);
  e=cmd(e,100,{tipo:"novaRodada"});assert.ok(e.epoca>antiga.epoca);assert.equal(e.fase,"votacao");assert.deepEqual(e.equipes,[]);
  assert.deepEqual(e.membros,antiga.membros);
  assert.equal(aplicarComandoGrupo(e,101,{epoca:antiga.epoca,revisao:antiga.revisao,sequencia:999,tipo:"votar",jogo:"cartas"},5000),e);
});
test("elenco e catálogo inválidos não criam saguão, e sem dois conectados não começa",()=>{
  assert.throws(()=>novoSaguaoGrupo(100,[elenco[0],elenco[0]],opcoes));
  assert.throws(()=>novoSaguaoGrupo(100,elenco,[{id:"../oculto",minJogadores:1,maxJogadores:8}]));
  assert.throws(()=>novoSaguaoGrupo(101,elenco,opcoes));
  const e=novoSaguaoGrupo(100,elenco.slice(0,1),opcoes);
  assert.equal(vencedorGrupo(e),null);assert.equal(cmd(e,100,{tipo:"fecharVotacao"}),e);
});
test("catálogo de produção não expõe ocultos nem Wilddraw antes do aceite integral",()=>{
  const op=catalogoGrupoNativo();
  assert.ok(op.some(o=>o.id==="bombas"));assert.ok(op.some(o=>o.id==="kart"));
  assert.ok(!op.some(o=>["limiar","duelo","reliquia"].includes(o.id)));
  assert.equal(new Set(op.map(o=>o.id)).size,op.length);
  assert.ok(op.every(o=>o.maxJogadores>=2));
  assert.ok(catalogoGrupoNativo(true).some(o=>o.id==="limiar"));
});
test("vaga zero não transfere a autoridade nativa por troca de elenco; ausência e retorno exigem nova votação",()=>{
  let e=novo();
  assert.throws(()=>atualizarElencoGrupo(e,elenco.map(m=>m.vaga===0?{...m,idUsuario:999}:m)));
  assert.throws(()=>atualizarElencoGrupo(e,elenco.map(m=>m.vaga===0?{...m,vaga:1}:m.vaga===1?{...m,vaga:0}:m)));
  e=atualizarElencoGrupo(e,elenco.slice(1));
  assert.equal(cmd(e,100,{tipo:"fecharVotacao"}),e);
  assert.equal(cmd(e,101,{tipo:"fecharVotacao"}),e);
  assert.equal(todosProntosGrupo(e),false);
  const ausente=e;
  e=atualizarElencoGrupo(e,elenco);
  assert.ok(e.epoca>ausente.epoca);
  assert.equal(cmd(e,100,{tipo:"fecharVotacao"}).fase,"pronto");
});

test("elenco e catálogo são minimizados e copiados, sem campos privados ou mutação de origem",()=>{
  const ms=elenco.map(m=>({...m,segredo:"fixture-nunca-no-estado"}));
  const ops=opcoes.map(o=>({...o,interno:"fixture-nunca-no-estado"}));
  const e=novoSaguaoGrupo(100,ms,ops);
  ms[0].conectado=false;ops[0].minJogadores=8;
  assert.equal(e.membros[0].conectado,true);assert.equal(e.opcoes[0].minJogadores,1);
  assert.ok(!JSON.stringify(e).includes("fixture-nunca-no-estado"));
  const mudou=atualizarElencoGrupo(e,ms);
  assert.ok(!JSON.stringify(mudou).includes("fixture-nunca-no-estado"));
  assert.throws(()=>atualizarElencoGrupo(e,[...elenco,{idUsuario:300,vaga:8,conectado:true}]));
});

test("diferentes elencos, comandos atrasados e desconexões não deixam partida avançar sem autorização",()=>{
  let rng=20270101;const rnd=(n:number)=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return (rng>>>8)%n;};
  let reinicios=0,inicios=0;const tamanhos=new Set<number>();
  for(let rodada=0;rodada<240;rodada++){
    const n=2+rnd(7),ms=Array.from({length:n},(_,vaga)=>({idUsuario:100+vaga,vaga,conectado:true}));
    let e=novoSaguaoGrupo(100,ms,opcoes);tamanhos.add(n);
    // Comandos fora da fase, do espectador e de uma época antiga.
    const original=JSON.stringify(e);
    for(let i=0;i<15;i++){
      const remetente=1000+rnd(50);
      const c={tipo:"votar",jogo:"bombas",epoca:e.epoca,revisao:e.revisao,sequencia:i+1} as const;
      assert.equal(aplicarComandoGrupo(e,remetente,c,1000),e);
      assert.equal(aplicarComandoGrupo(e,100,{...c,epoca:e.epoca-1},1000),e);
    }
    assert.equal(JSON.stringify(e),original);
    e=cmd(e,100,{tipo:"votar",jogo:"bombas"});e=cmd(e,100,{tipo:"fecharVotacao"});
    for(const m of ms)e=cmd(e,m.idUsuario,{tipo:"pronto",valor:true});
    const pre=e;
    e=cmd(e,100,{tipo:"contagem"},undefined,1000);assert.equal(e.fase,"contagem");
    assert.equal(avancarRelogioGrupo(e,3999),e);
    if(rnd(2)===0){
      reinicios++;const v=rnd(n),nova=ms.map(m=>m.vaga===v?{...m,conectado:false}:m);
      const antiga=e;e=atualizarElencoGrupo(e,nova);
      assert.equal(e.fase,"votacao");assert.ok(e.epoca>antiga.epoca);assert.deepEqual(e.prontos,[]);
      assert.equal(avancarRelogioGrupo(e,5000),e);
      assert.equal(aplicarComandoGrupo(e,100,{tipo:"contagem",epoca:pre.epoca,revisao:pre.revisao,sequencia:100},5000),e);
    }else{
      inicios++;e=avancarRelogioGrupo(e,4000);assert.equal(e.fase,"partida");
      const times=equipesGrupo(e);assert.equal(times.length,n);
      assert.equal(new Set(times.map(t=>t.idUsuario)).size,n);
      assert.ok(Math.abs(times.filter(t=>t.equipe===1).length-times.filter(t=>t.equipe===2).length)<=1);
    }
  }
  assert.equal(tamanhos.size,7);assert.ok(reinicios>=80&&inicios>=80);
});

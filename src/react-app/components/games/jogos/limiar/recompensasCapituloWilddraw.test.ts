import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,conclusoesCapituloLimiar,confirmarConclusaoCapituloLimiar,confirmarColetaEquipamentoLimiar,equipamentosColetaveisLimiar,quadroLimiar,próximoNível,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar} from "../../../../utils/games/limiar.ts";
import {TICKS_CHEFE,TICKS_SUBCHEFE} from "../../../../utils/games/combateWilddraw.ts";
import {fichaEquipamento,registrarRecompensaCapituloWilddraw,recuperarRecompensasPendentesWilddraw,lerInventarioWilddraw,lerInventarioValidadoWilddraw,chaveInventarioWilddraw,inventarioInicialWilddraw,registrarLootWilddraw,idLootWilddraw,itemDeLootWilddraw,type ItemInventario,type OrigemLootWilddraw,type BloqueioRecompensaWilddraw} from "./dadosInventarioWilddraw.ts";
import {apresentacaoItemWilddraw,compararEquipamentoWilddraw} from "./apresentacaoInventarioWilddraw.ts";
import {chaveRecompensasWilddraw,idRecompensaWilddraw,gravarRecompensaCapituloWilddraw,lerRecompensasWilddraw,premioConclusaoWilddraw,reciboCapituloValido,saldoConclusoesCapituloWilddraw,moedasConclusaoNaPartidaWilddraw} from "./recompensasCapituloWilddraw.ts";
const semConcorrencia:BloqueioRecompensaWilddraw=async(_,acao)=>acao();
const conta=1701,partida="a".repeat(32),V={direcao:null,a:false,b:false} as const;
const memoria=()=>{const d=new Map<string,string>();return {getItem:(k:string)=>d.get(k)??null,setItem:(k:string,v:string)=>{d.set(k,v);},removeItem:(k:string)=>{d.delete(k);},get length(){return d.size;},key:(i:number)=>[...d.keys()][i]??null};};
function abrir(replay=false,bot=false,novo=false){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:41,bots:[bot?"medio":null],fluxoV2:true,combateV3:true,recompensaConclusaoV1:novo?true:undefined,capituloReplay:replay?true:undefined});
  const j=e.jogadores[0];for(const o of Object.values(e.ofertas))aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[V]);
  e.lootConta=conta;e.lootVaga=0;e.lootModo="expedicao";e.idPartidaSaldo=partida;
  e.monstros=[];j.cdPulso=1e10;j.invulnerável=1e10;
  return e;
}
function matar(e:EstadoLimiar,m:MonstroLimiar){
  m.x=e.jogadores[0].x+1.5;m.y=e.jogadores[0].y;m.frio=1e10;
  e.pulsos.push({id:e.sequência++,x:m.x,y:m.y,sx:m.x,sy:m.y,vx:0,vy:0,dono:0,dano:1e5,t:2,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1});
  passoLimiar(e,[V]);assert.ok(!e.monstros.some(a=>a.id===m.id));
}
function limparOfertas(e:EstadoLimiar){
  while(Object.keys(e.ofertas).length){const o=e.ofertas[0];aplicarCartaLimiar(e,e.jogadores[0],o.cartas[0]);}
}
function concluir(e:EstadoLimiar,storage=memoria()){
  e.tempoCapitulo=TICKS_SUBCHEFE-1;e.passo=TICKS_SUBCHEFE-1;passoLimiar(e,[V]);
  const sub=e.monstros.find(m=>m.classe==="subchefe")!;assert.ok(sub);
  matar(e,sub);assert.equal(conclusoesCapituloLimiar(e).length,0);
  limparOfertas(e);e.monstros=[];e.tempoCapitulo=TICKS_CHEFE-1;e.passo=TICKS_CHEFE-1;passoLimiar(e,[V]);
  const chefe=e.monstros.find(m=>m.classe==="chefe")!;assert.ok(chefe);matar(e,chefe);
  limparOfertas(e);
  for(let tick=0;tick<35&&e.andar===1&&e.fase!=="fim";tick++){
    for(const i of e.itens.filter(i=>i.tipo==="equipamento")){e.jogadores[0].x=i.x;e.jogadores[0].y=i.y;}
    for(const i of equipamentosColetaveisLimiar(e,0,conta)){
      const r=registrarLootWilddraw(conta,i.origemLoot,{modo:"expedicao",ranqueado:false,evento:false,combateV3:true,humano:true},storage);
      assert.ok(r.ok);assert.ok(confirmarColetaEquipamentoLimiar(e,i.id,0,conta));
    }
    passoLimiar(e,[V]);limparOfertas(e);
  }
  return storage;
}
test("recompensa nasce na vitória real, separada do saque físico e não entra no quadro/checkpoint",async()=>{
  const e=abrir();assert.equal(conclusoesCapituloLimiar(e).length,0);
  const s=concluir(e);assert.equal(e.andar,2);const [r]=conclusoesCapituloLimiar(e);assert.ok(r);
  assert.equal(r.capitulo,1);assert.equal(r.conta,conta);assert.ok(r.tempo>=TICKS_CHEFE);
  assert.ok(!JSON.stringify(e).includes("recompensa:capitulo:"));
  assert.ok(!JSON.stringify(quadroLimiar(e,0)).includes("recompensa:capitulo:"));
  const antes=lerInventarioWilddraw(conta,s);assert.equal(antes.itens.filter(i=>i.origem?.fonte==="chefe").length,1);
  assert.equal(await registrarRecompensaCapituloWilddraw(conta,r,s,semConcorrencia),"recebido");
  confirmarConclusaoCapituloLimiar(e,r);assert.equal(conclusoesCapituloLimiar(e).length,0);
  assert.equal(await registrarRecompensaCapituloWilddraw(conta,{...r,partida:"b".repeat(32)},s,semConcorrencia),"duplicado");
  assert.equal(await registrarRecompensaCapituloWilddraw(conta+1,r,s,semConcorrencia),"invalido");
  const novo=lerInventarioWilddraw(conta,s),item=novo.itens.find(i=>i.id===idRecompensaWilddraw(r))!;
  assert.ok(item);assert.equal(novo.itens.length,antes.itens.length+1);const f=fichaEquipamento(item.ficha)!;
  assert.equal(f.fonte,undefined);assert.equal(f.raridade,"comum");
  assert.deepEqual(apresentacaoItemWilddraw(f,item),{raridade:"comum",rotulo:"Comum",origem:"Recompensa de capítulo",capitulo:1});
  assert.ok(compararEquipamentoWilddraw(novo,item).some(c=>c.equipado==="Espaço vazio"));
  assert.deepEqual(novo,lerInventarioWilddraw(conta,s));assert.equal(lerInventarioWilddraw(conta+1,s).itens.length,7);
});
test("sem recompensa ao repetir, para bot ou em contexto não autorizado",()=>{
  for(const e of [abrir(true),abrir(false,true),abrir()]){
    if(!e.capituloReplay&&!e.jogadores[0].bot){e.lootModo=undefined;}
    concluir(e);
    assert.equal(conclusoesCapituloLimiar(e).length,0);
  }
});
test("inventário cheio preserva o direito no ledger e libera ao abrir vaga; revisão antiga não duplica",()=>{
  const s=memoria(),estado=inventarioInicialWilddraw();
  for(let n=estado.itens.length;n<480;n++){
    const origem:OrigemLootWilddraw={partida,vaga:0,capitulo:1,evento:n,bioma:"jardim",fonte:"chefe"};
    const item:ItemInventario={id:idLootWilddraw(origem),ficha:itemDeLootWilddraw(origem)!.id,local:n<120?"bolsa":"deposito",favorito:false,origem};estado.itens.push(item);
  }
  s.setItem(chaveInventarioWilddraw(conta),JSON.stringify(estado));
  const r={conta,partida,capitulo:1,vaga:0,bioma:"jardim",tempo:TICKS_CHEFE,passo:TICKS_CHEFE};
  assert.equal(gravarRecompensaCapituloWilddraw(conta,r,s),"recebido");
  assert.equal(lerInventarioWilddraw(conta,s).itens.length,480);assert.equal(lerRecompensasWilddraw(conta,s)?.length,1);
  estado.itens.pop();s.setItem(chaveInventarioWilddraw(conta),JSON.stringify(estado));
  const projetado=lerInventarioValidadoWilddraw(conta,s)!;assert.equal(projetado.itens.length,480);
  assert.equal(projetado.itens.find(i=>i.recompensa)?.local,"deposito");assert.deepEqual(projetado.equipados,estado.equipados);
  s.setItem(chaveInventarioWilddraw(conta),JSON.stringify(projetado));assert.equal(lerInventarioWilddraw(conta,s).itens.filter(i=>i.recompensa).length,1);
  s.setItem(chaveRecompensasWilddraw(conta),"{errado");assert.equal(lerInventarioValidadoWilddraw(conta,s),null);
  assert.ok(lerInventarioWilddraw(conta,s).itens.every(i=>!i.recompensa));
});

test("duas abas serializam recibos de capítulos distintos e falha de escrita permite nova tentativa",async()=>{
  const s=memoria();let fila:Promise<unknown>=Promise.resolve(),executadas=0;
  const lock:BloqueioRecompensaWilddraw=(nome,acao)=>{
    assert.equal(nome,"nord:wilddraw:reforcos:v1:"+conta);
    const prox=fila.then(()=>{executadas++;return acao();});fila=prox;return prox;
  };
  const r={conta,partida,capitulo:1,vaga:0,bioma:"jardim",tempo:TICKS_CHEFE,passo:TICKS_CHEFE};
  const resultados=await Promise.all([registrarRecompensaCapituloWilddraw(conta,r,s,lock),registrarRecompensaCapituloWilddraw(conta,{...r,capitulo:2},s,lock),registrarRecompensaCapituloWilddraw(conta,{...r,partida:"b".repeat(32)},s,lock)]);
  assert.deepEqual(resultados,["recebido","recebido","duplicado"]);assert.equal(executadas,3);assert.equal(lerRecompensasWilddraw(conta,s)?.length,2);
  let falhar=true;const instavel={...s,setItem:(k:string,v:string)=>{if(falhar)throw new Error("quota");s.setItem(k,v);}};
  assert.equal(await registrarRecompensaCapituloWilddraw(conta,{...r,capitulo:3},instavel,lock),"falha");
  assert.equal(lerRecompensasWilddraw(conta,s)?.length,2);
  falhar=false;assert.equal(await registrarRecompensaCapituloWilddraw(conta,{...r,capitulo:3},instavel,lock),"recebido");
  assert.equal(lerInventarioValidadoWilddraw(conta,s)?.itens.filter(i=>i.recompensa).length,3);
});
test("checkpoint anterior à gravação: diário pendente local recupera direito sem repetir partida e sem outra conta",async()=>{
  const s=memoria(),e=abrir();concluir(e,s);const [r]=conclusoesCapituloLimiar(e);assert.ok(r);
  const indisponivel:BloqueioRecompensaWilddraw=async()=>"falha";
  assert.equal(await registrarRecompensaCapituloWilddraw(conta,r,s,indisponivel),"falha");
  assert.equal(lerRecompensasWilddraw(conta,s)?.length,0);assert.equal(await recuperarRecompensasPendentesWilddraw(conta+1,s,semConcorrencia),0);
  // Nova sessão, sem reaproveitar memória do motor.
  assert.equal(await recuperarRecompensasPendentesWilddraw(conta,s,semConcorrencia),1);
  assert.equal(lerInventarioWilddraw(conta,s).itens.filter(i=>i.recompensa).length,1);
  assert.equal(await recuperarRecompensasPendentesWilddraw(conta,s,semConcorrencia),0);
});
import {saldoWilddraw,creditarSaldoWilddraw} from "./saldoWilddraw.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
const xpTotal=(e:EstadoLimiar)=>{const j=e.jogadores[0];return j.xp+Array.from({length:j.nível-1},(_,i)=>próximoNível({nível:i+1},true)).reduce((a,b)=>a+b,0);};
test("Q20 conclusão real dá XP de jornada, moedas e item comum, uma única vez na carteira",async()=>{
 const a=abrir(),b=abrir(false,false,true),sa=concluir(a),sb=concluir(b);assert.equal(b.andar,2);const [r]=conclusoesCapituloLimiar(b);assert.ok(r?.premio);assert.deepEqual(r.premio,premioConclusaoWilddraw(1));assert.equal(xpTotal(b)-xpTotal(a),r.premio.xp);
 const [antigo]=conclusoesCapituloLimiar(a);assert.equal(await registrarRecompensaCapituloWilddraw(conta,antigo,sa,semConcorrencia),"recebido");assert.equal(saldoWilddraw(conta,sa).moedas,0);
 assert.ok(creditarSaldoWilddraw(conta,partida,0,{moedas:17,diamantes:2},sb));assert.equal(await registrarRecompensaCapituloWilddraw(conta,r,sb,semConcorrencia),"recebido");assert.equal(saldoWilddraw(conta,sb).moedas,17+r.premio.moedas);assert.equal(saldoWilddraw(conta,sb).diamantes,2);assert.equal(moedasConclusaoNaPartidaWilddraw(conta,partida,0,sb),r.premio.moedas);assert.equal(moedasConclusaoNaPartidaWilddraw(conta,"c".repeat(32),0,sb),0);assert.equal(moedasConclusaoNaPartidaWilddraw(conta,partida,1,sb),0);
 assert.equal(lerInventarioWilddraw(conta,sb).itens.filter(i=>i.recompensa).length,1);assert.equal(await registrarRecompensaCapituloWilddraw(conta,{...r,partida:"c".repeat(32)},sb,semConcorrencia),"duplicado");assert.equal(saldoWilddraw(conta,sb).moedas,17+r.premio.moedas);assert.equal(saldoWilddraw(conta+1,sb).moedas,0);
 const q=desserializar(quadroLimiar(b,0)) as Record<string,unknown>;assert.ok(expandirQuadroLimiar(q)?.recompensaConclusaoV1);assert.equal(expandirQuadroLimiar({...q,capituloReplay:true}),null);
});
test("Q20 prêmio versionado rejeita excedente, replay, bot e evento não ativam",async()=>{
 const s=memoria(),r={conta,partida,capitulo:2,vaga:0,bioma:"jardim",tempo:TICKS_CHEFE,passo:TICKS_CHEFE,premio:premioConclusaoWilddraw(2)};
 assert.equal(reciboCapituloValido({...r,premio:{...r.premio,moedas:10000}}),false);assert.equal(reciboCapituloValido({...r,premio:{...r.premio,estrela:3}}),false);assert.equal(await registrarRecompensaCapituloWilddraw(conta,r,s,async()=>"falha"),"falha");assert.equal(saldoConclusoesCapituloWilddraw(conta,s),0);assert.equal(await recuperarRecompensasPendentesWilddraw(conta,s,semConcorrencia),1);assert.equal(saldoConclusoesCapituloWilddraw(conta,s),r.premio.moedas);assert.equal(await recuperarRecompensasPendentesWilddraw(conta,s,semConcorrencia),0);
 assert.equal(abrir(true,false,true).recompensaConclusaoV1,undefined);assert.equal(abrir(false,true,true).recompensaConclusaoV1,undefined);
 const evento=criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,bots:[null],combateV3:true,recompensaConclusaoV1:true,evento:{id:"qa",nome:"QA"}});assert.equal(evento.recompensaConclusaoV1,undefined);
});

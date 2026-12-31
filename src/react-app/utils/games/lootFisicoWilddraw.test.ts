import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,equipamentosColetaveisLimiar,confirmarColetaEquipamentoLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {registrarLootWilddraw,lerInventarioWilddraw,idLootWilddraw,EQUIPAMENTOS_INICIAIS,EQUIPAMENTOS_LOOT,itemDeLootWilddraw} from "../../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {SENTINELA_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
const V={direcao:null,a:false,b:false} as const,conta=1701;
const vazio=()=>{const v=new Map<string,string>();return{getItem:(k:string)=>v.get(k)??null,setItem:(k:string,x:string)=>{v.set(k,x);}}};
function partida(sentinela=false,loot=true,bioma:Parameters<typeof criarLimiar>[0]["bioma"]="jardim"){
 const e=criarLimiar({modo:sentinela?"surto":"expedicao",bioma,semente:71,sementeCombate:7,bots:[null,null],fluxoV2:true,combateV3:true,evento:sentinela?SENTINELA_WILDDRAW:undefined,terrenoProcedural:true,campoNovo:true});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 passoLimiar(e,[V,V]);e.jogadores.forEach(j=>{j.a={};j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];j.cartas=[];});
 e.idPartidaSaldo="a".repeat(32);if(loot){e.lootVaga=0;e.lootConta=conta;e.lootModo=sentinela?"sentinela":"expedicao";}return e;
}
function matar(e:EstadoLimiar,dono=0,classe:"chefe"|"elite"="chefe",evento?:number){
 const m=e.monstros[0];e.monstros=[m];m.vida=1;m.proximo=1e6;m.classe=classe;if(evento!==undefined)m.id=evento;
 e.pulsos=[{id:100,x:m.x-.05,y:m.y,sx:m.x-.05,sy:m.y,vx:.05,vy:0,dono,dano:999,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.35}];
 passoLimiar(e,[V,V]);assert.ok(e.monstros.every(x=>x.id!==m.id));return m;
}
test("abate de chefe gera baú no chão, sem inventário; bloqueia avanço até coleta pelo dono",()=>{
 const e=partida(),armazenamento=vazio();matar(e);
 const item=e.itens.find(i=>i.tipo==="equipamento")!;assert.ok(item);assert.equal(item.fichaLoot,"arco-raiz-antiga");assert.equal(item.donoSaque,0);
 assert.equal(lerInventarioWilddraw(conta,armazenamento).itens.length,EQUIPAMENTOS_INICIAIS.length);assert.equal(e.andar,1);
 e.jogadores[1].x=item.x;e.jogadores[1].y=item.y;
 for(let i=0;i<25;i++)passoLimiar(e,[V,V]);
 assert.equal(equipamentosColetaveisLimiar(e,1,conta).length,0);assert.equal(equipamentosColetaveisLimiar(e,0,conta+1).length,0);
 e.jogadores[0].x=item.x;e.jogadores[0].y=item.y;
 const [pickup]=equipamentosColetaveisLimiar(e,0,conta);assert.ok(pickup);
 const r=registrarLootWilddraw(conta,pickup.origemLoot,{modo:"expedicao",evento:false,ranqueado:false,combateV3:true,humano:true},armazenamento);
 assert.equal(r.ok&&r.status,"recebido");assert.ok(confirmarColetaEquipamentoLimiar(e,pickup.id,0,conta));
 assert.ok(!e.itens.some(i=>i.tipo==="equipamento"));assert.equal(lerInventarioWilddraw(conta,armazenamento).itens.length,EQUIPAMENTOS_INICIAIS.length+1);
 passoLimiar(e,[V,V]);assert.equal(e.andar,2);
});
test("recibo impede duplicata após restaurar save anterior à coleta e quadro esconde conta/origem",()=>{
 const e=partida(),storage=vazio();matar(e);const i=e.itens.find(i=>i.tipo==="equipamento")!;
 e.jogadores[0].x=i.x;e.jogadores[0].y=i.y;for(let n=0;n<25;n++)passoLimiar(e,[V,V]);
 const save=codificarEstadoNativo(e),remoto=expandirQuadroLimiar(desserializar(quadroLimiar(e,1)))!;
 assert.equal(remoto.lootConta,undefined);assert.equal(remoto.lootVaga,undefined);assert.equal(remoto.itens.find(i=>i.tipo==="equipamento")?.origemLoot,undefined);assert.equal(remoto.itens.find(i=>i.tipo==="equipamento")?.fichaLoot,i.fichaLoot);
 const p=equipamentosColetaveisLimiar(e,0,conta)[0];assert.ok(p);
 const ctx={modo:"expedicao",evento:false,ranqueado:false,combateV3:true,humano:true};
 assert.equal(registrarLootWilddraw(conta,p.origemLoot,ctx,storage).status,"recebido");
 const restored=decodificarEstadoNativo(save) as EstadoLimiar;
 const novamente=equipamentosColetaveisLimiar(restored,0,conta)[0];assert.equal(idLootWilddraw(novamente.origemLoot),idLootWilddraw(p.origemLoot));
 assert.equal(registrarLootWilddraw(conta,novamente.origemLoot,ctx,storage).status,"duplicado");assert.ok(confirmarColetaEquipamentoLimiar(restored,novamente.id,0,conta));
 assert.equal(lerInventarioWilddraw(conta,storage).itens.length,EQUIPAMENTOS_INICIAIS.length+1);
});
test("Sentinela casual atrai o baú até o próprio dono; outro jogador não toma nem encerra a onda",()=>{
 const e=partida(true),storage=vazio();matar(e);const item=e.itens.find(i=>i.tipo==="equipamento")!;
 assert.ok(item);const a=e.jogadores[0],d=Math.hypot(item.x-a.x,item.y-a.y);
 for(let i=0;i<200&&!equipamentosColetaveisLimiar(e,0,conta).length;i++)passoLimiar(e,[V,V]);
 assert.equal(e.andar,1);assert.ok(Math.hypot(item.x-a.x,item.y-a.y)<d);
 assert.equal(equipamentosColetaveisLimiar(e,1,conta).length,0);
 const p=equipamentosColetaveisLimiar(e,0,conta)[0];assert.ok(p);
 const r=registrarLootWilddraw(conta,p.origemLoot,{modo:"sentinela",evento:false,ranqueado:false,combateV3:true,humano:true},storage);
 assert.equal(r.status,"recebido");assert.ok(confirmarColetaEquipamentoLimiar(e,p.id,0,conta));assert.ok(!e.itens.some(i=>i.tipo==="equipamento"));
});
test("sem autorização local, outro dono ou modo fora da lista não gera baú",()=>{
 const e=partida(false,false);matar(e);assert.ok(!e.itens.some(i=>i.tipo==="equipamento"));
 const f=partida();matar(f,1);assert.ok(!f.itens.some(i=>i.tipo==="equipamento"));
 const g=partida(true);g.lootModo=undefined;matar(g);assert.ok(!g.itens.some(i=>i.tipo==="equipamento"));
});

test("Todos os biomas do catálogo entregam a peça de chefe no motor, com coleta e recibo real",()=>{
 const chefes=EQUIPAMENTOS_LOOT.filter(f=>f.fonte==="chefe");
 for(const ficha of chefes){
  const e=partida(false,true,ficha.bioma as Parameters<typeof criarLimiar>[0]["bioma"]),storage=vazio();
  matar(e);
  const item=e.itens.find(i=>i.tipo==="equipamento");
  assert.ok(item,ficha.bioma);assert.equal(item.fichaLoot,ficha.id,ficha.bioma);
  e.jogadores[0].x=item.x;e.jogadores[0].y=item.y;
  for(let n=0;n<30&&!equipamentosColetaveisLimiar(e,0,conta).length;n++)passoLimiar(e,[V,V]);
  const [pickup]=equipamentosColetaveisLimiar(e,0,conta);assert.ok(pickup,ficha.bioma);
  const contexto={modo:"expedicao",evento:false,ranqueado:false,combateV3:true,humano:true} as const;
  assert.equal(registrarLootWilddraw(conta,pickup.origemLoot,contexto,storage).status,"recebido",ficha.bioma);
  assert.ok(confirmarColetaEquipamentoLimiar(e,pickup.id,0,conta));
  assert.equal(lerInventarioWilddraw(conta,storage).itens.length,EQUIPAMENTOS_INICIAIS.length+1,ficha.bioma);
  assert.equal(registrarLootWilddraw(conta,pickup.origemLoot,contexto,storage).status,"duplicado",ficha.bioma);
 }
});
test("Elites dos biomas do catálogo respeitam o sorteio real e geram a peça exclusiva somente no evento premiado",()=>{
 for(const ficha of EQUIPAMENTOS_LOOT.filter(f=>f.fonte==="elite")){
  const bioma=ficha.bioma as Parameters<typeof criarLimiar>[0]["bioma"];
  const base={partida:"a".repeat(32),vaga:0,capitulo:1,bioma,fonte:"elite"} as const;
  const eventos=Array.from({length:200},(_,i)=>1000+i);
  const ganho=eventos.find(evento=>itemDeLootWilddraw({...base,evento})?.id===ficha.id);
  const vazio=eventos.find(evento=>!itemDeLootWilddraw({...base,evento}));
  assert.notEqual(ganho,undefined,ficha.bioma);assert.notEqual(vazio,undefined,ficha.bioma);
  const a=partida(false,true,bioma),b=partida(false,true,bioma);
  matar(a,0,"elite",ganho);matar(b,0,"elite",vazio);
  assert.equal(a.itens.find(i=>i.tipo==="equipamento")?.fichaLoot,ficha.id,ficha.bioma);
  assert.ok(!b.itens.some(i=>i.tipo==="equipamento"),ficha.bioma);
 }
});
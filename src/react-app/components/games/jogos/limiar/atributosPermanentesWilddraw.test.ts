import {passoLimiar,aplicarCartaLimiar} from "../../../../utils/games/limiar.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,potênciaLimiar} from "../../../../utils/games/limiar.ts";
import {alterarInventarioWilddraw,concederLootWilddraw,registrarLootWilddraw,inventarioInicialWilddraw,interpretarInventarioWilddraw,itemDeLootWilddraw,lerInventarioWilddraw, type OrigemLootWilddraw} from "./dadosInventarioWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw,aplicarSnapshotEquipamentoWilddraw,bonusDosAtributosWilddraw,danoAposEquipamentoWilddraw,snapshotEquipamentoWilddraw,snapshotDaAparenciaWilddraw,type JogadorComEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
const ctx={modo:"expedicao",evento:false,ranqueado:false,combateV3:true,humano:true};
const origem=(evento:number,bioma="jardim",fonte:"elite"|"chefe"="chefe"):OrigemLootWilddraw=>({partida:"1234567890abcdef1234567890abcdef",vaga:0,capitulo:1,evento,bioma,fonte});
const store=()=>{const dados=new Map<string,string>();return {dados,getItem(k:string){return dados.get(k)??null;},setItem(k:string,v:string){dados.set(k,v);}};};
test("Kit inicial afeta potência no motor real, vida, movimento, crítico e redução; só na partida nova",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:20,combateV3:true,bots:[null,"medio"]});
 const j=e.jogadores[0] as JogadorComEquipamentoWilddraw,antes=potênciaLimiar(j,0,true),s=snapshotEquipamentoWilddraw(0,inventarioInicialWilddraw(),ctx)!;
 assert.equal(aplicarSnapshotEquipamentoWilddraw(j,s,ctx),true);
 assert.equal(j.teto,108);assert.equal(j.hp,108);assert.equal(potênciaLimiar(j,0,true),antes*1.04);assert.equal(j.a.passo,.01);assert.equal(j.a.crítico,.01);assert.equal(j.a.esquiva,.01);
 assert.equal(danoAposEquipamentoWilddraw(j,100,false,ctx),97);assert.ok(Math.abs(danoAposEquipamentoWilddraw(j,100,true,ctx)-96.03)<.001);
 assert.equal(aplicarSnapshotEquipamentoWilddraw(j,s,ctx),false);assert.equal(j.teto,108);
 assert.equal(aplicarSnapshotEquipamentoWilddraw(e.jogadores[1],snapshotEquipamentoWilddraw(1,inventarioInicialWilddraw(),ctx),ctx),false);
 const rem=alterarInventarioWilddraw(inventarioInicialWilddraw(),{tipo:"desequipar",slot:"arco"});assert.ok(rem.ok);
 const sn=snapshotEquipamentoWilddraw(0,rem.estado,ctx)!;assert.equal(sn.bonus.arma,0);assert.equal(sn.aparencia.arco,undefined);
});
test("Rankings/eventos/arena/combate legado intocados, vaga trocada recusada, números forjados ignorados",()=>{
 const inventario=inventarioInicialWilddraw(),e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:20,combateV3:true,bots:[null,null]});
 const s=snapshotEquipamentoWilddraw(0,inventario,ctx)!;
 for(const c of [{...ctx,evento:true},{...ctx,ranqueado:true},{...ctx,modo:"arena"},{...ctx,combateV3:false}]){
  assert.equal(snapshotEquipamentoWilddraw(0,inventario,c),undefined);assert.equal(aplicarSnapshotEquipamentoWilddraw(e.jogadores[0],s,c),false);assert.equal(danoAposEquipamentoWilddraw(e.jogadores[0],10,true,c),10);
 }
 assert.equal(aplicarSnapshotEquipamentoWilddraw(e.jogadores[1],s,ctx),false);
 s.bonus.arma=999;s.bonus.vida=999;assert.ok(aplicarSnapshotEquipamentoWilddraw(e.jogadores[0],s,ctx));assert.equal(e.jogadores[0].teto,108);
 assert.deepEqual(snapshotDaAparenciaWilddraw(0,{arco:"inexistente",pes:"arco-freixo"},ctx)?.aparencia,{});
 assert.equal(bonusDosAtributosWilddraw({vida:999,defesa:999,dano:999}).vida,40);
});
test("Loot de chefes específico dos 3 biomas, elite probabilística determinística, idempotência sem saldo",()=>{
 const s=store();s.setItem("nord:wilddraw:saldo:v1:1","saldo");
 for(const [i,bioma,ficha] of [[0,"jardim","arco-raiz-antiga"],[1,"geada","botas-estufa"],[2,"eclipse","gibao-eclipse"]] as const){
   const o=origem(i,bioma),r=registrarLootWilddraw(1,o,ctx,s);assert.ok(r.ok&&r.status==="recebido");assert.equal(r.item?.ficha,ficha);
   const rep=registrarLootWilddraw(1,o,ctx,s);assert.ok(rep.ok&&rep.status==="duplicado");
 }
 let sorteados=0;for(let n=0;n<500;n++){const o=origem(n,"jardim","elite");const a=itemDeLootWilddraw(o);assert.deepEqual(a,itemDeLootWilddraw(o));if(a)sorteados++;}
 assert.ok(sorteados>50&&sorteados<130);
 assert.equal(lerInventarioWilddraw(1,s).itens.length,10);assert.equal(lerInventarioWilddraw(2,s).itens.length,7);assert.equal(s.getItem("nord:wilddraw:saldo:v1:1"),"saldo");
 const equipado=alterarInventarioWilddraw(lerInventarioWilddraw(1,s),{tipo:"equipar",id:"loot:1234567890abcdef1234567890abcdef:0:1:0",slot:"arco"});assert.ok(equipado.ok);
 assert.equal(snapshotEquipamentoWilddraw(0,equipado.estado,ctx)?.bonus.arma,.08);
});
test("Capacidade: mochila enche, depósito recebe sem equipar, depois cheio sem registro; save inválido e evento bloqueados",()=>{
 let e=inventarioInicialWilddraw();
 for(let n=0;n<473;n++){const r=concederLootWilddraw(e,origem(n),ctx);assert.ok(r.ok&&r.status==="recebido");e=r.estado;}
 assert.equal(e.itens.filter(i=>i.local==="bolsa").length,120);assert.equal(e.itens.filter(i=>i.local==="deposito").length,360);assert.equal(interpretarInventarioWilddraw(e)?.itens.length,480);
 const r=concederLootWilddraw(e,origem(474),ctx);assert.ok(!r.ok&&r.status==="cheio");assert.equal(r.estado.itens.length,480);
 const outro=concederLootWilddraw(e,origem(5),ctx);assert.ok(outro.ok&&outro.status==="duplicado");
 const dep=e.itens.find(i=>i.local==="deposito")!;assert.equal(alterarInventarioWilddraw(e,{tipo:"equipar",id:dep.id,slot:"arco"}).ok,false);
 const adulterado={...e,itens:e.itens.map(i=>i===dep?{...i,ficha:"botas-estufa"}:i)};assert.equal(interpretarInventarioWilddraw(adulterado),null);
 assert.equal(concederLootWilddraw(inventarioInicialWilddraw(),origem(2),{...ctx,ranqueado:true}).ok,false);
 assert.equal(concederLootWilddraw(inventarioInicialWilddraw(),origem(2),{...ctx,humano:false}).ok,false);
 assert.equal(registrarLootWilddraw(1,origem(2),ctx,{getItem:()=>null,setItem(){throw Error("quota");}}).ok,false);
});

const entradaOciosa={direcao:null,a:false,b:false} as const;
function partidaEquipamentoTeste(){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:20,sementeCombate:42,combateV3:true,bots:[null],fluxoV2:true});
 const j=e.jogadores[0];
 if(e.ofertas[j.id])aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]);
 passoLimiar(e,[entradaOciosa]);
 j.a={};j.cartas=[];j.cdPulso=1e6;j.invulnerável=0;j.escudo=0;j.familiares=[];j.órbitas=[];
 e.rng=()=>.99;e.barreiras=[];e.pulsos=[];return e;
}
test("Dano do projétil realmente considera defesa e resistência da peça na campanha",()=>{
 const sem=partidaEquipamentoTeste(),com=partidaEquipamentoTeste();
 const j=com.jogadores[0];assert.ok(aplicarSnapshotEquipamentoWilddraw(j,snapshotEquipamentoWilddraw(0,inventarioInicialWilddraw(),ctx),ctx));
 for(const e of [sem,com]){
  const p=e.jogadores[0];e.monstros.forEach(m=>{m.x=1;m.y=1;m.proximo=1e6;});
  e.pulsos=[{id:999,x:p.x,y:p.y,sx:p.x,sy:p.y,vx:0,vy:0,dono:0,dano:10,t:20,inimigo:true,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:["brasa"],r:.15}];
  const antes=p.hp;passoLimiar(e,[entradaOciosa]);assert.ok(Math.abs((antes-p.hp)-(e===sem?10:9.603))<.005);
 }
});
test("Abate verdadeiro sem autorização local não concede equipamento",()=>{
 const e=partidaEquipamentoTeste(),j=e.jogadores[0],m=e.monstros[0];assert.ok(m);
 m.classe="elite";m.x=4;m.y=4;m.vida=1;m.proximo=1e6;e.monstros=[m];
 e.pulsos=[{id:999,x:3.9,y:4,sx:3.9,sy:4,vx:.1,vy:0,dono:j.id,dano:20,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.15}];
 passoLimiar(e,[entradaOciosa]);const abate=e.eventos.find(ev=>ev.tipo==="abate"&&ev.dono===j.id);
 assert.ok(abate);assert.ok(!e.itens.some(i=>i.tipo==="equipamento"));
});

test("Reforços da conta local aumentam atributos reais apenas na próxima campanha",()=>{
 const e=partidaEquipamentoTeste(),base=partidaEquipamentoTeste(),inventario=inventarioInicialWilddraw();
 const arco=inventario.equipados.arco!;const n=new Map([[arco,5]]);
 assert.ok(aplicarEquipamentoLocalWilddraw(e.jogadores[0],inventario,n,ctx));
 assert.ok(aplicarEquipamentoLocalWilddraw(base.jogadores[0],inventario,new Map(),ctx));
 assert.ok(potênciaLimiar(e.jogadores[0],0,true)>potênciaLimiar(base.jogadores[0],0,true));
 assert.equal(aplicarEquipamentoLocalWilddraw(e.jogadores[0],inventario,n,ctx),false);
 assert.equal(aplicarEquipamentoLocalWilddraw(partidaEquipamentoTeste().jogadores[0],inventario,n,{...ctx,ranqueado:true}),false);
});

test("Especializações permanentes somam com peças e reforços apenas no snapshot local da campanha",()=>{
 const base=partidaEquipamentoTeste(),especial=partidaEquipamentoTeste(),inv=inventarioInicialWilddraw();
 const evolucao=bonusDosAtributosWilddraw({dano:10,vida:6,defesa:10});
 assert.ok(aplicarEquipamentoLocalWilddraw(base.jogadores[0],inv,new Map(),ctx));
 assert.ok(aplicarEquipamentoLocalWilddraw(especial.jogadores[0],inv,new Map(),ctx,evolucao));
 assert.ok(potênciaLimiar(especial.jogadores[0],0,true)>potênciaLimiar(base.jogadores[0],0,true));
 assert.equal(especial.jogadores[0].teto-base.jogadores[0].teto,6);
 const invalid=partidaEquipamentoTeste();assert.equal(aplicarEquipamentoLocalWilddraw(invalid.jogadores[0],inv,new Map(),{...ctx,evento:true},evolucao),false);
});

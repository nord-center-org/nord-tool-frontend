import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,aplicarCartaLimiar,passoLimiar,conclusoesCapituloLimiar,confirmarConclusaoCapituloLimiar,confirmarColetaEquipamentoLimiar,equipamentosColetaveisLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar} from "../../../../utils/games/limiar.ts";
import {TICKS_SUBCHEFE,TICKS_CHEFE} from "../../../../utils/games/combateWilddraw.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
import {FAMILIARES_PERMANENTES_WILDDRAW,parceiroCompativelWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {consultarFamiliaresPermanentesWilddraw,executarCompraFamiliarPermanenteWilddraw,familiarPermanenteDaContaWilddraw,chaveFamiliaresPermanentesWilddraw} from "./familiaresPermanentesWilddraw.ts";
import {registrarRecompensaCapituloWilddraw,registrarLootProtegidoWilddraw,lerInventarioWilddraw,lerInventarioValidadoWilddraw,executarAcaoInventarioProtegidaWilddraw,chaveInventarioWilddraw,idLootWilddraw,itemDeLootWilddraw,type OrigemLootWilddraw,type ItemInventario} from "./dadosInventarioWilddraw.ts";
import {executarReforcoWilddraw,niveisReforcosWilddraw,atributosEquipadosComReforcosWilddraw} from "./reforcosWilddraw.ts";
import {executarForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {chaveEconomiaWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";

import {intervaloFamiliarPermanenteWilddraw,visualFamiliarPermanenteWilddraw} from "./familiarPermanentePartidaWilddraw.ts";
const conta=1,V={direcao:null,a:false,b:false} as const,ctx={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,humano:true};
const op=(n:number)=>n.toString(16).padStart(32,"0");
function fixture(moedas=10000){
 const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);},removeItem:(k:string)=>{dados.delete(k);},get length(){return dados.size;},key:(i:number)=>[...dados.keys()][i]??null};
 let fila:Promise<unknown>=Promise.resolve();const lock:LockEconomiaWilddraw=(nome,fn)=>{assert.equal(nome,chaveEconomiaWilddraw(conta));const p=fila.then(fn);fila=p.catch(()=>{});return p;};
 storage.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas,diamantes:7}));
 return {storage,lock,amb:{storage,lock},compra:(produtoId:string,n:number)=>executarCompraFamiliarPermanenteWilddraw(conta,{operacaoId:op(n),produtoId},{storage,lock})};
}
function abrir(bioma:EstadoLimiar["bioma"]="jardim",capituloInicial=1){
 const e=criarLimiar({modo:"expedicao",bioma,semente:41,bots:[null],fluxoV2:true,combateV3:true,capituloInicial});
 aplicarCartaLimiar(e,e.jogadores[0],e.ofertas[0].cartas[0]);passoLimiar(e,[V]);
 const j=e.jogadores[0];j.cdPulso=1e10;j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];j.nível=50;j.xp=0;j.invulnerável=1e10;e.barreiras=[];e.monstros=[];return e;
}
function matar(e:EstadoLimiar,m:MonstroLimiar){
 const j=e.jogadores[0];m.x=j.x+.4;m.y=j.y;m.frio=1e9;e.pulsos=[{id:e.sequência++,x:m.x,y:m.y,sx:m.x,sy:m.y,vx:0,vy:0,dono:0,dano:1e6,t:2,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}];passoLimiar(e,[V]);
 assert.ok(!e.monstros.some(o=>o.id===m.id));
}
async function concluir(f:ReturnType<typeof fixture>,bioma:EstadoLimiar["bioma"],capitulo=1){
 const e=abrir(bioma,capitulo);e.lootConta=conta;e.lootVaga=0;e.lootModo="expedicao";e.idPartidaSaldo=op(500+capitulo);
 e.passo=TICKS_SUBCHEFE-1;e.tempoCapitulo=TICKS_SUBCHEFE-1;passoLimiar(e,[V]);matar(e,e.monstros.find(m=>m.classe==="subchefe")!);
 e.monstros=[];e.passo=TICKS_CHEFE-1;e.tempoCapitulo=TICKS_CHEFE-1;passoLimiar(e,[V]);matar(e,e.monstros.find(m=>m.classe==="chefe")!);
 for(let t=0;t<40&&e.andar===capitulo;t++){
  for(const i of equipamentosColetaveisLimiar(e,0,conta)){assert.ok((await registrarLootProtegidoWilddraw(conta,i.origemLoot,ctx,f.storage,f.lock)).ok);assert.ok(confirmarColetaEquipamentoLimiar(e,i.id,0,conta));}
  if(Object.keys(e.ofertas).length)aplicarCartaLimiar(e,e.jogadores[0],e.ofertas[0].cartas[0]);
  passoLimiar(e,[V]);
 }
 assert.equal(e.andar,capitulo+1);const [r]=conclusoesCapituloLimiar(e);assert.ok(r&&r.bioma===bioma);
 assert.equal(await registrarRecompensaCapituloWilddraw(conta,r,f.storage,f.lock),"recebido");confirmarConclusaoCapituloLimiar(e,r);
}
test("seis pares únicos, desbloqueio por conclusão real e compras/recibos compartilhados",async()=>{
 const f=fixture(),ids=new Set<string>();assert.equal(consultarFamiliaresPermanentesWilddraw(conta,f.storage).familiares.filter(x=>x.liberado).length,0);
 assert.equal((await f.compra(FAMILIARES_PERMANENTES_WILDDRAW[0].id,1)).ok,false);
 for(const [i,familiar] of FAMILIARES_PERMANENTES_WILDDRAW.entries()){
  ids.add(familiar.id);ids.add(familiar.equipamento.id);assert.ok(parceiroCompativelWilddraw(familiar.id,familiar.equipamento.id));
  await concluir(f,familiar.bioma,i+1);
  assert.equal((await f.compra(familiar.equipamento.id,10+i*3)).ok,false);
  const [a,b]=await Promise.all([f.compra(familiar.id,11+i*3),f.compra(familiar.id,12+i*3)]);
  assert.ok(a.ok&&b.ok);assert.equal([a,b].filter(r=>r.ok&&r.status==="comprado").length,1);
  assert.ok((await f.compra(familiar.equipamento.id,13+i*3)).ok);
 }
 assert.equal(ids.size,12);
 const q=consultarFamiliaresPermanentesWilddraw(conta,f.storage);assert.equal(q.familiares.filter(x=>x.possui&&x.possuiEquipamento).length,6);assert.equal(q.historico.length,12);assert.equal(q.saldo.moedas,8200);
 assert.equal(lerInventarioWilddraw(conta,f.storage).itens.filter(i=>i.companheiro).length,12);assert.equal(q.saldo.diamantes,7);
});
test("gear incompatível não equipa, troca limpa gear antigo, reforço dedicado e sem desmontagem",async()=>{
 const f=fixture(),a=FAMILIARES_PERMANENTES_WILDDRAW[0],b=FAMILIARES_PERMANENTES_WILDDRAW[1];await concluir(f,a.bioma,1);await concluir(f,b.bioma,2);
 for(const [i,p] of [a.id,a.equipamento.id,b.id,b.equipamento.id].entries())assert.ok((await f.compra(p,20+i)).ok);
 const equip=(id:string,slot:"familiar"|"familiarEquip")=>executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"equipar",id:"companheiro:"+id,slot},f.storage,f.lock);
 assert.equal((await equip(a.equipamento.id,"familiarEquip")).ok,false);assert.ok((await equip(a.id,"familiar")).ok);
 assert.equal((await equip(b.equipamento.id,"familiarEquip")).ok,false);assert.ok((await equip(a.equipamento.id,"familiarEquip")).ok);
 const ini=familiarPermanenteDaContaWilddraw(conta,f.storage)!;assert.equal(ini.id,a.id);assert.equal(ini.equipamento,a.equipamento.id);
 for(const [n,itemId] of [a.id,a.equipamento.id].entries())assert.ok((await executarReforcoWilddraw(conta,{operacaoId:op(70+n),itemId:"companheiro:"+itemId,nivelEsperado:0},f.amb)).ok);
 const novo=familiarPermanenteDaContaWilddraw(conta,f.storage)!;assert.equal(novo.nivel,1);assert.equal(novo.nivelEquipamento,1);assert.ok(novo.forca>ini.forca);assert.ok(intervaloFamiliarPermanenteWilddraw(novo)<intervaloFamiliarPermanenteWilddraw(ini));
 const n=niveisReforcosWilddraw(conta,f.storage);assert.ok(n.ok);assert.equal(atributosEquipadosComReforcosWilddraw(lerInventarioWilddraw(conta,f.storage),n.niveis).familiar,undefined);
 assert.ok((await equip(b.id,"familiar")).ok);assert.equal(lerInventarioWilddraw(conta,f.storage).equipados.familiarEquip,undefined);assert.ok((await equip(b.equipamento.id,"familiarEquip")).ok);
 assert.equal((await executarForjaRegionalWilddraw(conta,{operacaoId:op(90),tipo:"desmontar",itemId:"companheiro:"+a.id},f.amb)).ok,false);
 assert.ok(niveisReforcosWilddraw(conta,f.storage).ok);
});
function alvo(e:EstadoLimiar,dist=1.65):MonstroLimiar{
 const j=e.jogadores[0];return {id:990,tipo:"muda",classe:"simples",variante:0,x:j.x+dist,y:j.y,vida:1000,max:1000,fase:0,frio:0,marca:0,proximo:1e10,dot:{x:0,y:0},últimoFrio:-999};
}
test("6/6 habilidades permanentes no motor real, cooldown e temporários preservados",async()=>{
 for(const [i,f] of FAMILIARES_PERMANENTES_WILDDRAW.entries()){
  const contaTeste=fixture();await concluir(contaTeste,f.bioma,i+1);assert.ok((await contaTeste.compra(f.id,1)).ok);
  assert.ok((await executarAcaoInventarioProtegidaWilddraw(conta,{tipo:"equipar",slot:"familiar",id:"companheiro:"+f.id},contaTeste.storage,contaTeste.lock)).ok);
  const adquirido=familiarPermanenteDaContaWilddraw(conta,contaTeste.storage);assert.ok(adquirido&&adquirido.id===f.id);
  const e=abrir(),j=e.jogadores[0],m=alvo(e);e.monstros=[m];j.hp=j.teto*.5;j.invulnerável=0;j.familiarPermanenteV1=adquirido;e.passo=59;
  // Mantém um temporário preexistente intacto; sua janela não coincide com este teste.
  j.familiares=["eco"];const temporarios=j.familiares.slice(),x=m.x,hp=j.hp; if(f.habilidade!=="geada")m.frio=1e9;
  passoLimiar(e,[V]);const snapshot=j.familiarPermanenteV1!;assert.equal(snapshot.sinal,60,f.id);assert.ok(snapshot.proximo>e.passo);
  assert.ok(e.eventos.some(v=>v.familiarPermanente===f.id&&v.familiarPermanenteFase===(f.habilidade==="dardo"||f.habilidade==="geada"?"lancamento":"apoio")),f.id);
  if(f.habilidade==="dardo"||f.habilidade==="geada"){
   assert.ok(e.pulsos.some(p=>p.familiarPermanente===f.id));const quadro=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.ok(quadro.pulsos.some(p=>p.familiarPermanente===f.id));
   assert.equal(m.vida,1000);assert.ok(!e.eventos.some(v=>v.familiarPermanenteFase==="impacto"));
    let impactos=0;for(let tick=0;tick<12&&e.pulsos.some(p=>p.familiarPermanente);tick++){const vida:number=m.vida;passoLimiar(e,[V]);const n=e.eventos.filter(v=>v.familiarPermanente===f.id&&v.familiarPermanenteFase==="impacto").length;assert.equal(n,m.vida<vida?1:0);impactos+=n;}
    assert.equal(impactos,1);
   assert.ok(m.vida<1000,f.id);if(f.habilidade==="geada")assert.ok(m.frio>e.passo);
  }else if(f.habilidade==="marca"){assert.ok(m.marca>e.passo);const anterior=m.vida,gerador=e.rng;e.rng=()=>.99;e.pulsos=[{id:1020,x:m.x,y:m.y,sx:m.x,sy:m.y,vx:0,vy:0,dono:0,dano:10,t:2,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}];passoLimiar(e,[V]);assert.ok(Math.abs(anterior-m.vida-12.3)<1e-6);e.rng=gerador;}
  else if(f.habilidade==="cura")assert.ok(j.hp>hp);
  else if(f.habilidade==="corrente")assert.ok(m.x>x+.2);
  else if(f.habilidade==="escudo"){assert.equal(j.escudo,1);assert.ok(snapshot.escudoAte!>e.passo);e.passo=snapshot.escudoAte!-1;passoLimiar(e,[V]);assert.equal(j.escudo,0);}
  const sinal=snapshot.sinal;passoLimiar(e,[V]);assert.equal(snapshot.sinal,sinal);assert.deepEqual(j.familiares,temporarios);
  const restaurado=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.deepEqual(restaurado.jogadores[0].familiarPermanenteV1,snapshot);
  const espelho=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.equal(espelho.jogadores[0].familiarPermanenteV1?.id,f.id);assert.equal(espelho.jogadores[0].familiarPermanenteV1?.forca,0);
  assert.equal(JSON.stringify(visualFamiliarPermanenteWilddraw(snapshot)).includes("forca"),false);
 }
});
test("rank, modo evento, legado e bot não disparam habilidade permanente injetada",()=>{
 for(const c of ["rank","evento","legado","bot"]){
  const e=abrir(),j=e.jogadores[0],m=alvo(e);e.monstros=[m];j.familiarPermanenteV1={id:"familiar-raposa-musgo",nivel:5,nivelEquipamento:0,forca:.25,proximo:0};
  if(c==="rank")e.modo="arena";if(c==="evento")e.tituloEvento="fixture";if(c==="legado")e.combateV3=undefined;if(c==="bot")j.bot="medio";
  passoLimiar(e,[V]);assert.ok(!e.pulsos.some(p=>p.familiarPermanente));assert.ok(!e.eventos.some(ev=>ev.familiarPermanente));
 }
});
test("falha antes/depois de gravar, concorrência, conta alheia e inventário cheio não duplicam moeda",async()=>{
 const f=fixture(180),a=FAMILIARES_PERMANENTES_WILDDRAW[0];await concluir(f,a.bioma);let falha:"antes"|"depois"|null="antes";
 const s={...f.storage,setItem(k:string,v:string){if(k===chaveFamiliaresPermanentesWilddraw(conta)&&falha==="antes")throw Error("quota");f.storage.setItem(k,v);if(k===chaveFamiliaresPermanentesWilddraw(conta)&&falha==="depois")throw Error("resposta perdida");}};
 const pedido={operacaoId:op(1),produtoId:a.id};assert.equal((await executarCompraFamiliarPermanenteWilddraw(conta,pedido,{storage:s,lock:f.lock})).ok,false);
 assert.equal(consultarFamiliaresPermanentesWilddraw(conta,f.storage).saldo.moedas,180);
 falha="depois";const comprado=await executarCompraFamiliarPermanenteWilddraw(conta,pedido,{storage:s,lock:f.lock});assert.ok(comprado.ok);falha=null;
 const re=await executarCompraFamiliarPermanenteWilddraw(conta,pedido,{storage:s,lock:f.lock});assert.ok(re.ok&&re.status==="duplicado");assert.equal(consultarFamiliaresPermanentesWilddraw(conta,f.storage).saldo.moedas,0);
 const bruto=f.storage.getItem(chaveFamiliaresPermanentesWilddraw(conta))!;f.storage.setItem(chaveFamiliaresPermanentesWilddraw(2),bruto);assert.equal(lerInventarioValidadoWilddraw(2,f.storage),null);
 const cheio=fixture();await concluir(cheio,a.bioma);const inv=lerInventarioWilddraw(conta,cheio.storage);
 for(let i=inv.itens.length;i<480;i++){const o:OrigemLootWilddraw={partida:"b".repeat(32),vaga:0,capitulo:1,evento:i,bioma:"jardim",fonte:"chefe"};const item:ItemInventario={id:idLootWilddraw(o),ficha:itemDeLootWilddraw(o)!.id,local:i<120?"bolsa":"deposito",favorito:false,origem:o};inv.itens.push(item);}
 cheio.storage.setItem(chaveInventarioWilddraw(conta),JSON.stringify(inv));const r=await cheio.compra(a.id,3);assert.ok(!r.ok&&r.status==="cheio");assert.equal(consultarFamiliaresPermanentesWilddraw(conta,cheio.storage).saldo.moedas,10000);
});

test("escudo do besouro absorve um ataque sem acumular nem conceder saúde",()=>{
 const e=abrir(),j=e.jogadores[0],m=alvo(e);e.monstros=[m];m.frio=1e9;j.hp=50;j.invulnerável=0;j.familiarPermanenteV1={id:"familiar-besouro-ambar",nivel:0,nivelEquipamento:0,forca:.08,proximo:0};
 passoLimiar(e,[V]);assert.equal(j.escudo,1);
 const p=()=>({id:e.sequência++,x:j.x,y:j.y,sx:j.x,sy:j.y,vx:0,vy:0,dono:-1,dano:15,t:2,inimigo:true,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.15});
 e.pulsos=[p()];passoLimiar(e,[V]);assert.equal(j.hp,50);assert.equal(j.escudo,0);assert.equal(j.familiarPermanenteV1.escudoAte,undefined);
 j.invulnerável=0;e.pulsos=[p()];passoLimiar(e,[V]);assert.equal(j.hp,35);
});
import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,especialEquipadoLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {ESPECIAIS_EQUIPAMENTO_WILDDRAW,especialDoAmuletoWilddraw} from "./especialEquipamentoWilddraw.ts";
import {aplicarSnapshotEquipamentoWilddraw,snapshotDaAparenciaWilddraw} from "../../components/games/jogos/limiar/atributosPermanentesWilddraw.ts";
import {fichaEquipamento} from "../../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const,C={...V,a:true,b:true};
const contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true};
function partida(amuleto?:string,nova=true){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:71,sementeCombate:7,bots:[null,null],fluxoV2:true,combateV3:true,especialEquipamentoV1:nova?true:undefined});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)assert.ok(aplicarCartaLimiar(e,j,o.cartas[0]));}
 passoLimiar(e,[V,V]);e.jogadores.forEach(j=>{j.a={};j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];j.cartas=[];j.infusões=[];j.aumentos=[];});
 if(amuleto)assert.ok(aplicarSnapshotEquipamentoWilddraw(e.jogadores[0],snapshotDaAparenciaWilddraw(0,{amuleto},contexto),contexto));
 e.barreiras=[];e.pulsos=[];const j=e.jogadores[0],m=e.monstros[0];m.x=j.x+.8;m.y=j.y;m.vida=m.max=1e5;m.proximo=1e6;m.frio=0;m.marca=0;m.últimoFrio=-999;m.dot={x:0,y:0};e.monstros=[m];return e;
}
test("amuleto real equipado libera especial; item inexistente, anel ou poder passivo nao liberam",()=>{
 for(const id of ["forjado-jardim","forjado-costa-afundada","forjado-campo-esporos","amuleto-orvalho-cristalino","forjado-eclipse","forjado-desfiladeiro-sal","forjado-vale-ossadas","forjado-salao-espelhos","forjado-picos-vidro","forjado-falesias-cobre","forjado-bastilha-trovao"]){
  const e=partida(id),p=especialEquipadoLimiar(e,e.jogadores[0]);assert.equal(p?.id,especialDoAmuletoWilddraw(id));assert.ok(fichaEquipamento(id)?.descricao.includes("Especial:"));
 }
 for(const id of [undefined,"inventado","forjado-geada"]){const e=partida(id);passoLimiar(e,[C,V],0);assert.equal(especialEquipadoLimiar(e,e.jogadores[0]),undefined);assert.equal(e.jogadores[0].especialRecargaV1,undefined);}
});
test("Brotar cura 20%, nao dispara em vida cheia, nao repete segurando e recarrega pelo relogio de combate",()=>{
 const e=partida("forjado-jardim"),j=e.jogadores[0];passoLimiar(e,[C,V]);assert.equal(j.especialRecargaV1,undefined);passoLimiar(e,[V,V]);
 j.hp=j.teto/2;const antes=j.hp;passoLimiar(e,[C,V]);assert.equal(j.hp,antes+j.teto*.2);const fim=j.especialRecargaV1!;assert.equal(fim,e.passo+1800);
 j.hp=j.teto/2;passoLimiar(e,[V,V]);passoLimiar(e,[C,V]);assert.equal(j.hp,j.teto/2);e.passo=fim;passoLimiar(e,[C,V]);assert.equal(j.hp,j.teto/2);passoLimiar(e,[V,V]);passoLimiar(e,[C,V]);assert.ok(j.hp>j.teto/2);
});
test("Vigilia bloqueia um ataque real e nao acumula escudos",()=>{
 const e=partida("forjado-eclipse"),j=e.jogadores[0];j.escudo=1;e.jogadores[1].escudo=1;passoLimiar(e,[C,V]);assert.equal(j.especialRecargaV1,undefined);j.escudo=0;passoLimiar(e,[V,V]);passoLimiar(e,[C,V]);assert.equal(j.escudo,1);assert.equal(j.especialRecargaV1,e.passo+2100);
 j.invulnerável=0;const hp=j.hp;e.pulsos=[{id:100,x:j.x-.05,y:j.y,sx:j.x-.05,sy:j.y,vx:.05,vy:0,dono:-1,dano:30,t:20,inimigo:true,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.35}];passoLimiar(e,[V,V]);assert.equal(j.hp,hp);assert.equal(j.escudo,0);
});
test("Ruptura provoca dano e gelo pelo impacto real no mob vivo; sem alvo nao gasta recarga",()=>{
 const e=partida("forjado-picos-vidro"),j=e.jogadores[0],m=e.monstros[0];m.x=j.x+6;m.y=j.y;passoLimiar(e,[C,V]);assert.equal(j.especialRecargaV1,undefined);passoLimiar(e,[V,V]);m.x=j.x+.8;m.y=j.y;const hp=m.vida;passoLimiar(e,[V,V],0);assert.ok(m.vida<hp);assert.ok(m.frio>e.passo);assert.equal(j.especialRecargaV1,e.passo+1500);
});
test("escolha de carta pausa a recarga e nao usa especial; comando de outro jogador nao ativa o seu",()=>{
 const e=partida("forjado-jardim"),j=e.jogadores[0];j.hp=j.teto/2;passoLimiar(e,[V,V],1);assert.equal(j.especialRecargaV1,undefined);e.ofertas[0]={id:100,fonte:"nível",cartas:["rocha"]};const ante=e.passo;passoLimiar(e,[V,V],0);assert.equal(e.passo,ante);assert.equal(j.especialRecargaV1,undefined);
});
test("save conserva recarga; quadro proprio apenas e valores invalidos rejeitados",()=>{
 const e=partida("forjado-jardim"),j=e.jogadores[0];j.hp=j.teto/2;passoLimiar(e,[V,V],0);const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;
 assert.deepEqual(especialEquipadoLimiar(salvo,salvo.jogadores[0]),{id:"brotar",prontoEm:j.especialRecargaV1});const raw=desserializar(quadroLimiar(salvo,0)) as EstadoLimiar;
 assert.deepEqual(expandirQuadroLimiar(raw)?.jogadores[0].especialPublicoV1,especialEquipadoLimiar(salvo,salvo.jogadores[0]));assert.equal(expandirQuadroLimiar(desserializar(quadroLimiar(salvo,1)))?.jogadores[0].especialPublicoV1,undefined);
 assert.equal(expandirQuadroLimiar({...raw,jogadores:raw.jogadores.map((p,i)=>i? p:{...p,especialPublicoV1:{id:"brotar",prontoEm:e.passo+99999}})}),null);assert.equal(expandirQuadroLimiar({...raw,tituloEvento:"Oficial"}),null);
});
test("legado, bot e modos oficiais nao recebem habilidade",()=>{
 const e=partida("forjado-jardim",false),j=e.jogadores[0];j.hp=j.teto/2;passoLimiar(e,[C,V],0);assert.equal(j.especialRecargaV1,undefined);
 for(const modo of ["arena","surto","selo"] as const)assert.equal(criarLimiar({modo,bioma:"jardim",semente:1,combateV3:true,especialEquipamentoV1:true,bots:[null]}).especialEquipamentoV1,undefined);
 assert.equal(criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,combateV3:true,especialEquipamentoV1:true,bots:["medio"]}).especialEquipamentoV1,undefined);
 assert.equal(ESPECIAIS_EQUIPAMENTO_WILDDRAW.brotar.recarga,1800);
});

test("restaura cargas legadas de esquiva e o acorde nao consome uma carga",()=>{
 const e=partida("forjado-jardim"),j=e.jogadores[0];delete j.cargasEsquiva;j.hp=j.teto/2;passoLimiar(e,[{...C,eixoX:.7},V]);assert.equal(j.cargasEsquiva,2);assert.equal(j.dashAte,0);assert.ok(j.hp>j.teto/2);
});
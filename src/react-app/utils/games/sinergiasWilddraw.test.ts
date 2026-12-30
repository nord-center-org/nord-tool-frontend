import assert from "node:assert/strict";
import {test} from "node:test";
import {CARTA_LIMIAR,type Elemento} from "./cartasLimiar.ts";
import {SINERGIAS_WILDDRAW,escolherSinergiaWilddraw,descobertasSinergiasValidasWilddraw,COOLDOWN_FUSAO_WILDDRAW} from "./sinergiasWilddraw.ts";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {lerSinergiasWilddraw,criarRegistradorSinergiasWilddraw} from "../../components/games/jogos/limiar/sinergiasDescobertasWilddraw.ts";
const V={direcao:null,a:false,b:false} as const;
function partida(nova=true){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:71,sementeCombate:7,bots:[null,null],fluxoV2:true,combateV3:true,sinergiasPoderV1:nova?true:undefined});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)assert.ok(aplicarCartaLimiar(e,j,o.cartas[0]));}
 passoLimiar(e,[V,V]);e.jogadores.forEach(j=>{j.a={};j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];j.cartas=[];j.infusões=[];j.aumentos=[];});
 e.barreiras=[];e.pulsos=[];const m=e.monstros[0];m.x=e.jogadores[0].x+.8;m.y=e.jogadores[0].y;m.vida=m.max=1e5;m.proximo=1e6;m.frio=0;m.marca=0;m.últimoFrio=-999;m.dot={x:0,y:0};e.monstros=[m];return e;
}
function proj(e:EstadoLimiar,els:Elemento[],dono=0){
 const m=e.monstros[0];e.pulsos=[{id:100,x:m.x-.05,y:m.y,sx:m.x-.05,sy:m.y,vx:.05,vy:0,dono,dano:100,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:els,r:.35}];passoLimiar(e,[V,V]);return m;
}
test("oito receitas válidas exigem cartas e elementos reais, têm prioridade determinística e fonte correta",()=>{
 for(const f of SINERGIAS_WILDDRAW){
  assert.ok(f.cartas.every(c=>CARTA_LIMIAR[c]));
  const els:readonly Elemento[]=f.id==="lamina-selada"?["brasa"]:f.elementos;
  const origem="origem" in f?f.origem:"projetil";
  assert.equal(escolherSinergiaWilddraw(f.cartas,els,origem,[])?.id,f.id);
  assert.equal(escolherSinergiaWilddraw(f.cartas.slice(1),els,origem,[]),undefined);
  if(f.elementos.length||f.id==="lamina-selada")assert.equal(escolherSinergiaWilddraw(f.cartas,[],origem,[]),undefined);
  if("origem" in f)assert.equal(escolherSinergiaWilddraw(f.cartas,els,"outro",[]),undefined);
 }
 const ids=["brasa","gelo","raio"],els=["brasa","gelo","faísca"] as const;
 assert.equal(escolherSinergiaWilddraw(ids,els,"projetil",["choque-termico"])?.id,"ignicao-celeste");
 assert.equal(escolherSinergiaWilddraw(["gelo","raio"],["gelo","faísca"],"projetil",[],false),undefined);
});
test("sete fusões por projétil aplicam dano, duração ou marca no motor real, não apenas catálogo",()=>{
 for(const f of SINERGIAS_WILDDRAW.filter(f=>f.id!=="lamina-selada")){
  const a=partida(),b=partida(false);for(const e of [a,b])e.jogadores[0].cartas=[...f.cartas];
  const ma=proj(a,[...f.elementos]),mb=proj(b,[...f.elementos]);
  assert.deepEqual(a.jogadores[0].fusoesV1,[f.id]);assert.equal(b.jogadores[0].fusoesV1,undefined);
  if("dano" in f)assert.ok(ma.vida<mb.vida,f.id);
  if("dotExtra" in f)assert.equal(ma.dot.y-mb.dot.y,f.dotExtra);
  if("geloExtra" in f)assert.equal(ma.frio-mb.frio,f.geloExtra);
  if("marca" in f)assert.equal(ma.marca,a.passo+f.marca);
  assert.equal(a.jogadores[0].proximaFusaoV1,a.passo+COOLDOWN_FUSAO_WILDDRAW);
 }
});
test("Ponte de Lâminas infundida desperta no pulso real, nunca em projétil comum",()=>{
 const a=partida(),b=partida(false);
 for(const e of [a,b]){const j=e.jogadores[0];j.cartas=["dança","escrita"];j.infusões=["brasa"];j.a={"lâmina":1,"lâminaElemento":1};e.passo=93;}
 proj(a,["brasa"]);proj(b,["brasa"]);assert.equal(a.jogadores[0].fusoesV1,undefined);
 passoLimiar(a,[V,V]);passoLimiar(b,[V,V]);
 assert.deepEqual(a.jogadores[0].fusoesV1,["lamina-selada"]);assert.ok(a.monstros[0].vida<b.monstros[0].vida);
});
test("cooldown, nova combinação, save, quadro privado e validação",()=>{
 const e=partida(),j=e.jogadores[0];j.cartas=["brasa","gelo","raio"];
 proj(e,["brasa","gelo","faísca"]);assert.deepEqual(j.fusoesV1,["choque-termico"]);
 const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;
 proj(salvo,["brasa","faísca"]);assert.deepEqual(salvo.jogadores[0].fusoesV1,["choque-termico"]);
 salvo.passo=salvo.jogadores[0].proximaFusaoV1!;proj(salvo,["brasa","faísca"]);
 assert.deepEqual(salvo.jogadores[0].fusoesV1,["choque-termico","ignicao-celeste"]);
 const raw=desserializar(quadroLimiar(salvo,0)) as EstadoLimiar;
 assert.deepEqual(expandirQuadroLimiar(raw)?.jogadores[0].fusoesV1,salvo.jogadores[0].fusoesV1);
 assert.equal(expandirQuadroLimiar(desserializar(quadroLimiar(salvo,1)))?.jogadores[0].fusoesV1,undefined);
 assert.equal(expandirQuadroLimiar({...raw,tituloEvento:"Oficial"}),null);
 assert.equal(expandirQuadroLimiar({...raw,jogadores:raw.jogadores.map((p,i)=>i===0?{...p,fusoesV1:["fraude"]}:p)}),null);
 assert.equal(descobertasSinergiasValidasWilddraw(["choque-termico","choque-termico"]),false);
});
test("contas isoladas, escolha e prévia não desbloqueiam, observação de contato real registra uma vez",()=>{
 const valores=new Map<string,string>();let escritos=0;
 const loja={getItem:(k:string)=>valores.get(k)??null,setItem:(k:string,v:string)=>{escritos++;valores.set(k,v);}};
 const reg=criarRegistradorSinergiasWilddraw(2,loja),e=partida();e.jogadores[0].cartas=["brasa","gelo"];
 reg.observar(e,0,true);assert.equal(escritos,0);proj(e,["brasa","gelo"]);reg.observar(e,0,false);reg.observar(e,1,true);assert.equal(escritos,0);
 reg.observar(e,0,true);reg.observar(e,0,true);assert.equal(escritos,1);assert.deepEqual(lerSinergiasWilddraw(2,loja),["choque-termico"]);assert.deepEqual(lerSinergiasWilddraw(3,loja),[]);
 const falha=criarRegistradorSinergiasWilddraw(4,{...loja,setItem(){throw Error("sem storage");}});falha.observar(e,0,true);assert.deepEqual(lerSinergiasWilddraw(4,loja),[]);
});
test("modo legado, evento, arena e bot não ativam fusões",()=>{
 for(const modo of ["arena","surto"] as const)assert.equal(criarLimiar({modo,bioma:"jardim",semente:1,combateV3:true,sinergiasPoderV1:true,bots:[null]}).sinergiasPoderV1,undefined);
 assert.equal(criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,combateV3:true,sinergiasPoderV1:true,bots:["medio"]}).sinergiasPoderV1,undefined);
 const e=partida();e.jogadores[0].cartas=["brasa","gelo"];e.jogadores[0].bot="medio";proj(e,["brasa","gelo"]);assert.equal(e.jogadores[0].fusoesV1,undefined);
});

import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar} from "./limiar.ts";
import {TICKS_ONDA,TICKS_SUBCHEFE,TICKS_CHEFE,sortearInimigoWilddraw,sortearSaqueWilddraw,perfilClasseWilddraw,dificuldadeOndaWilddraw,sortearModificadorWilddraw,fatoresModificadorWilddraw,type ClasseCombateWilddraw} from "./combateWilddraw.ts";
import {rng} from "./bombas.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {desserializar} from "./espelho.ts";
import {fichaDaPartida} from "../../components/games/jogos/limiar/identidadeMobWilddraw.ts";
import {BIOMAS_BESTIARIO} from "../../components/games/jogos/limiar/catalogosBestiario.ts";

const V={direcao:null,a:false,b:false} as const;
const preparo=(semente=42,replay=false,bioma:EstadoLimiar["bioma"]="jardim")=>criarLimiar({modo:"expedicao",bioma,semente,bots:[null],fluxoV2:true,combateV3:true,...(replay?{capituloReplay:true as const}:{})});
function ofertas(e:EstadoLimiar){
  while(Object.keys(e.ofertas).length){const j=e.jogadores[0],c=e.ofertas[0]?.cartas[0];if(c)aplicarCartaLimiar(e,j,c);else break;}
  passoLimiar(e,[V]);
}
function abrir(e:EstadoLimiar){
  ofertas(e);assert.equal(e.fase,"batalha");e.barreiras=[];e.jogadores[0].cdPulso=1e10;e.jogadores[0].invulnerável=1e10;
}
function alvo(e:EstadoLimiar,classe:ClasseCombateWilddraw):MonstroLimiar{
  const j=e.jogadores[0];
  return {id:e.sequência++,tipo:perfilClasseWilddraw(classe).tipo,classe,variante:0,x:j.x+2,y:j.y,vida:1,max:100,fase:0,frio:1e10,marca:0,proximo:1e10,dot:{x:0,y:0},últimoFrio:-999};
}
function flecha(e:EstadoLimiar,m:MonstroLimiar,dano=10000){
  e.pulsos.push({id:e.sequência++,x:m.x,y:m.y,sx:m.x,sy:m.y,vx:0,vy:0,dono:0,dano,t:2,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1});
  passoLimiar(e,[V]);
}

test("as 220 fichas possuem seleção por classe e variante estável em todos os biomas",()=>{
  for(const b of BIOMAS_BESTIARIO){
    const ids=new Set<string>();
    for(const classe of ["simples","forte","distancia","suporte","elite","subchefe","chefe"] as const){
      const p=perfilClasseWilddraw(classe);
      for(let variante=0;variante<p.variantes;variante++){
        const f=fichaDaPartida(b.id,p.tipo,1,classe,variante);
        assert.equal(f.classe,classe);assert.equal(f.id,fichaDaPartida(b.id,p.tipo,998,classe,variante).id);
        ids.add(f.id);
      }
    }
    assert.equal(ids.size,11,b.id);
  }
});
test("seleção sem chefe precoce, distribuição variada e determinismo por seed",()=>{
  const gerar=(seed:number)=>{const r=rng(seed);return Array.from({length:200},()=>sortearInimigoWilddraw(5,r));};
  const a=gerar(123);
  assert.deepEqual(a,gerar(123));assert.notDeepEqual(a,gerar(124));
  assert.equal(new Set(a.map(m=>m.classe+":"+m.variante)).size,9);
  assert.ok(a.every(x=>x.classe!=="subchefe"&&x.classe!=="chefe"));
});
test("moedas aleatórias crescem por força e diamantes exclusivamente de elites",()=>{
  let anterior=0;
  for(const c of ["simples","distancia","suporte","forte","elite","subchefe","chefe"] as const){
    const r=rng(901),s=Array.from({length:2500},()=>sortearSaqueWilddraw(c,3,r));
    const media=s.reduce((n,v)=>n+v.moedas,0)/s.length;
    assert.ok(media>anterior,c);anterior=media;
    if(c==="elite"){assert.ok(s.some(v=>v.diamantes>0)&&s.some(v=>v.diamantes===0));}
    else assert.ok(s.every(v=>v.diamantes===0));
  }
  assert.ok(sortearSaqueWilddraw("forte",10,()=>0).moedas>sortearSaqueWilddraw("forte",1,()=>0).moedas);
});
test("morte real por flecha gera pilha física que credita apenas ao recolher",()=>{
  const e=preparo();abrir(e);e.rng=()=>.01;
  const m=alvo(e,"elite"),j=e.jogadores[0];e.monstros=[m];const x=m.x;
  flecha(e,m);assert.equal(j.abates,1);
  assert.equal(j.moedas,0);assert.equal(j.diamantes,0);
  assert.ok(e.itens.some(i=>i.tipo==="moeda"&&i.x===x));
  assert.ok(e.itens.some(i=>i.tipo==="diamante"&&i.quantidade===1));
  const moeda=e.itens.find(i=>i.tipo==="moeda")!.quantidade!;
  j.x=x;passoLimiar(e,[V]);
  assert.equal(j.moedas,moeda);assert.equal(j.diamantes,1);
  assert.ok(!e.itens.some(i=>i.tipo==="diamante"||i.tipo==="moeda"));
  passoLimiar(e,[V]);assert.equal(j.moedas,moeda);assert.equal(j.diamantes,1);
});
test("timer de combate, ondas e cenário persistem até enfrentar subchefe aos 5min e chefe aos 10min",()=>{
  const e=preparo(73);abrir(e);const bioma=e.bioma,terreno=e.andarCenario;
  e.monstros=[];passoLimiar(e,[V]);assert.equal(e.andar,1);assert.equal(e.monstros.length,0);
  for(let tick=0;tick<13*60&&e.monstros.length===0;tick++)passoLimiar(e,[V]);assert.ok(e.monstros.length>0);
  const tFim=TICKS_ONDA-1;e.tempoCapitulo=tFim;e.monstros=[];passoLimiar(e,[V]);
  assert.equal(e.onda,2);assert.equal(e.andar,1);assert.equal(e.bioma,bioma);assert.equal(e.andarCenario,terreno);
  e.tempoCapitulo=TICKS_SUBCHEFE-2;e.monstros=[];passoLimiar(e,[V]);assert.ok(!e.monstros.some(m=>m.classe==="subchefe"));
  passoLimiar(e,[V]);assert.equal(e.monstros.filter(m=>m.classe==="subchefe").length,1);
  const sub=e.monstros.find(m=>m.classe==="subchefe")!;sub.x=e.jogadores[0].x+2;sub.y=e.jogadores[0].y;sub.frio=1e10;e.monstros=[sub];flecha(e,sub);assert.equal(e.andar,1);assert.ok(!e.chefeVencido);
  e.tempoCapitulo=TICKS_CHEFE-1;passoLimiar(e,[V]);assert.equal(e.andar,1);assert.ok(e.chefeInvocado);
  const boss=e.monstros.find(m=>m.classe==="chefe")!;boss.x=e.jogadores[0].x+2;boss.y=e.jogadores[0].y;boss.frio=1e10;e.monstros=[boss];flecha(e,boss);
  ofertas(e);assert.equal(e.andar,2);assert.equal(e.onda,1);assert.equal(e.tempoCapitulo,0);assert.equal(e.andarCenario,2);
});
test("repetir capítulo termina na vitória sem desbloquear outro",()=>{
  const e=preparo(73,true);abrir(e);e.tempoCapitulo=TICKS_CHEFE-1;e.subchefeInvocado=true;e.monstros=[];passoLimiar(e,[V]);
  const boss=e.monstros.find(m=>m.classe==="chefe")!;boss.x=e.jogadores[0].x+2;boss.y=e.jogadores[0].y;boss.frio=1e10;e.monstros=[boss];flecha(e,boss);
  ofertas(e);assert.equal(e.fase,"fim");assert.equal(e.vitória,true);assert.equal(e.andar,1);
});
test("o chefe não encerra capítulo enquanto subchefe ainda vive",()=>{
  const e=preparo();abrir(e);e.tempoCapitulo=TICKS_CHEFE-1;e.monstros=[];passoLimiar(e,[V]);
  const j=e.jogadores[0],sub=e.monstros.find(m=>m.classe==="subchefe")!,boss=e.monstros.find(m=>m.classe==="chefe")!;
  sub.x=2;sub.y=2;sub.frio=1e10;boss.x=j.x+2;boss.y=j.y;boss.frio=1e10;flecha(e,boss);
  assert.equal(e.andar,1);assert.ok(e.chefeVencido);assert.ok(e.monstros.some(m=>m.classe==="subchefe"));
});
test("tempo e buffs não expiram enquanto cartas estão abertas, modificadores expiram em combate",()=>{
  const e=preparo();abrir(e);e.monstros=[alvo(e,"forte")];const j=e.jogadores[0];j.cdPulso=1e10;
  const m=sortearModificadorWilddraw(4,e.passo,0,()=>0)!;
  assert.equal(m.tipo,"buff");assert.equal(sortearModificadorWilddraw(5,e.passo,4,()=>0),undefined);
  const d=sortearModificadorWilddraw(7,e.passo,4,()=>.4)!;assert.ok(d);
  assert.equal(fatoresModificadorWilddraw(m,m.ate).movimento,1);
  e.modificadorOnda={...m,ate:e.passo+2};
  e.ofertas[0]={id:1,fonte:"abertura",cartas:["quartzo"]};const tick=e.passo,tempo=e.tempoCapitulo;
  for(let i=0;i<100;i++)passoLimiar(e,[V]);assert.equal(e.passo,tick);assert.equal(e.tempoCapitulo,tempo);
  aplicarCartaLimiar(e,j,"quartzo");passoLimiar(e,[{...V,eixoX:1}]);assert.ok(e.modificadorOnda);
  passoLimiar(e,[V]);assert.equal(e.modificadorOnda,undefined);
});
test("a dificuldade aumenta e o quadro transmite moeda/diamante, classe e onda sem vazar cartas",()=>{
  assert.ok(dificuldadeOndaWilddraw(8,1).vida>dificuldadeOndaWilddraw(1,1).vida);
  assert.ok(dificuldadeOndaWilddraw(8,1).dano>dificuldadeOndaWilddraw(1,1).dano);
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:73,bots:Array(8).fill(null),fluxoV2:true,combateV3:true});
  e.jogadores[0].moedas=27;e.jogadores[0].diamantes=2;e.jogadores[7].cartas=["quartzo"];
  e.monstros=[alvo(e,"elite")];e.onda=4;e.tempoCapitulo=3*TICKS_ONDA;
  e.itens=[{id:999,x:5,y:6,tipo:"diamante",quantidade:3,até:90000}];
  const v=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;
  assert.ok(v);assert.equal(v.onda,4);assert.equal(v.tempoCapitulo,3*TICKS_ONDA);
  assert.equal(v.jogadores[0].moedas,27);assert.equal(v.jogadores[0].diamantes,2);assert.equal(v.monstros[0].classe,"elite");
  assert.equal(v.itens[0].quantidade,3);assert.deepEqual(v.jogadores[7].cartas,[]);
});



test("modificadores alteram o dano do impacto e movimento durante a onda",()=>{
  const atacar=(fator:number)=>{
    const e=preparo();abrir(e);const m=alvo(e,"forte");m.vida=100;m.max=100;e.monstros=[m];e.rng=()=>.99;
    if(fator!==1)e.modificadorOnda={nome:"teste",tipo:fator>1?"buff":"debuff",ate:e.passo+90,dano:fator,movimento:1};
    flecha(e,m,12);return 100-m.vida;
  };
  assert.ok(Math.abs(atacar(1.25)-atacar(1)*1.25)<1e-8);
  assert.ok(Math.abs(atacar(.8)-atacar(1)*.8)<1e-8);
  const mover=(fator:number)=>{
    const e=preparo();abrir(e);e.monstros=[];const j=e.jogadores[0],x=j.x;
    if(fator!==1)e.modificadorOnda={nome:"teste",tipo:fator>1?"buff":"debuff",ate:e.passo+90,dano:1,movimento:fator};
    passoLimiar(e,[{...V,eixoX:1}]);return j.x-x;
  };
  assert.ok(Math.abs(mover(1.20)-mover(1)*1.20)<1e-8);
  assert.ok(Math.abs(mover(.82)-mover(1)*.82)<1e-8);
});
test("campanha V3 com bot real, sem vida invencível, pode vencer 10 minutos no terreno procedural",()=>{
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:11,bots:["medio"],terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true});
  let sub=false,chefe=false;const terreno=e.andarCenario;
  for(let f=0;f<45000&&e.fase!=="fim"&&e.andar===1;f++){
    passoLimiar(e,[]);
    if(e.monstros.some(m=>m.classe==="subchefe")){assert.ok(e.tempoCapitulo!>=TICKS_SUBCHEFE);sub=true;}
    if(e.monstros.some(m=>m.classe==="chefe")){assert.ok(e.tempoCapitulo!>=TICKS_CHEFE);chefe=true;}
    if(e.andar===1){assert.equal(e.andarCenario,terreno);assert.equal(e.bioma,"jardim");}
  }
  assert.equal(e.andar,2);assert.ok(sub&&chefe);assert.ok(e.jogadores[0].hp>0);
  assert.equal(e.chefes,2);assert.ok(e.passo>=TICKS_CHEFE);assert.ok(e.jogadores[0].moedas!>0);
});


test("repetir capítulo mantém o cenário, mas sorteia uma nova composição de inimigos",()=>{
 const criar=(sementeCombate:number)=>criarLimiar({modo:"expedicao",bioma:"jardim",semente:99,sementeCombate,terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true,bots:[null]});
 const assinatura=(e:ReturnType<typeof criarLimiar>)=>{passoLimiar(e,[{...V,a:true}]);return e.monstros.map(m=>[m.classe,m.variante,m.x,m.y]);};
 const a=criar(11),b=criar(72),c=criar(11);
 assert.equal(mapaDaPartidaWilddraw(a),mapaDaPartidaWilddraw(b));
 const mesma=assinatura(a);
 assert.deepEqual(mesma,assinatura(c));
 assert.notDeepEqual(mesma,assinatura(b));
});

test("campanha V3 começa povoada, repõe em até quatro segundos e mantém distância de entrada",()=>{
  for(const semente of [11,29,87,190]){
    const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente,bots:[null],terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true});
    ofertas(e);assert.equal(e.fase,"batalha");assert.equal(e.monstros.length,5);
    const j=e.jogadores[0],mapa=mapaDaPartidaWilddraw(e)!;
    const conferir=()=>e.monstros.forEach(m=>{
      assert.ok(mapa.anda(m.x,m.y,.26));assert.ok(Math.hypot(m.x-j.x,m.y-j.y)>=3.35);
      assert.ok(m.classe!=="subchefe"&&m.classe!=="chefe");
    });
    conferir();e.monstros=[];j.cdPulso=10000;
    let passos=0;while(e.monstros.length===0&&passos<240){passoLimiar(e,[V]);passos++;}
    assert.ok(e.monstros.length>0&&passos<=240);conferir();
  }
});
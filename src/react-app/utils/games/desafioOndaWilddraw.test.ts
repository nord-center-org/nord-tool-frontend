import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {TICKS_ONDA,fatoresModificadorWilddraw,sortearModificadorWilddraw} from "./combateWilddraw.ts";
import {oferecerDesafioOndaWilddraw,validarAcontecimentoWilddraw,textoAcontecimentoWilddraw,fatorAcontecimentoWilddraw,PERFIS_ACONTECIMENTO_WILDDRAW,RAIO_ACONTECIMENTO_WILDDRAW} from "./acontecimentoWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const;
function passos(e:EstadoLimiar,n:number){for(let i=0;i<n;i++){const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,e.jogadores[0],o.cartas[0]);passoLimiar(e,[V]);}}
function partida(seed:number,nova=true,replay=false,onda=4){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:seed,sementeCombate:seed,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true,objetivosCapituloV1:true,perigosCapituloV1:true,desafioOndaV1:nova?true:undefined,capituloReplay:replay?true:undefined});
 passos(e,2);const j=e.jogadores[0];j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];j.cdPulso=1e7;j.invulnerável=1e7;
 e.monstros=[];e.pulsos=[];e.itens=[];if(e.acontecimentoV1)e.acontecimentoV1.fase="expirado";
 e.onda=onda-1;e.subchefeInvocado=onda>6?true:undefined;e.tempoCapitulo=(onda-1)*TICKS_ONDA-1;e.passo=e.tempoCapitulo;e.stageTimer=e.passo;
 passoLimiar(e,[V]);return e;
}
function caso(tipo:"buff"|"debuff",replay=false,onda=4){for(let s=1;s<=120;s++){const e=partida(s,true,replay,onda);if(e.modificadorOnda?.tipo===tipo&&e.acontecimentoV1?.onda===onda){passoLimiar(e,[V]);return e;}}throw Error("Sem evento de onda " + tipo);}
test("sorteio original espaçado e quatro fatores reais com duração finita",()=>{
 let valores=[0,0];const r=()=>valores.shift()??0;assert.equal(sortearModificadorWilddraw(3,120,0,r),undefined);assert.equal(sortearModificadorWilddraw(5,120,4,r),undefined);
 for(const x of [0,.25,.5,.75]){valores=[0,x];const m=sortearModificadorWilddraw(4,120,0,r)!;assert.ok(m);assert.equal(m.ate,2220);assert.deepEqual(fatoresModificadorWilddraw(m,2220),{dano:1,movimento:1});assert.equal(m.tipo,x<.5?"buff":"debuff");}
});
test("primeiro modificador verdadeiro oferece desafio opcional acessível, sem iniciar ou cobrar",()=>{
 for(const tipo of ["buff","debuff"] as const){const e=caso(tipo),a=e.acontecimentoV1!,j=e.jogadores[0];assert.equal(a.fase,"oferta");assert.equal(a.tipo,tipo==="buff"?"cacada":"fenomeno");assert.equal(a.onda,4);assert.ok(validarAcontecimentoWilddraw(a));assert.ok(mapaDaPartidaWilddraw(e)!.anda(a.x,a.y,RAIO_ACONTECIMENTO_WILDDRAW+.15));assert.ok(Math.hypot(j.x-a.x,j.y-a.y)>=3.3);assert.ok(textoAcontecimentoWilddraw(e,j)?.texto.includes("opcional"));assert.equal(fatorAcontecimentoWilddraw(e,j),1);const antes=j.moedas;passos(e,50);assert.equal(a.fase,"oferta");assert.equal(j.moedas,antes);assert.equal(a.aceite,0);}
});
test("debuff mais fenômeno voluntário: risco local, recompensa real única e recusa sem penalidade",()=>{
 const e=caso("debuff"),a=e.acontecimentoV1!,j=e.jogadores[0];j.x=a.x;j.y=a.y;e.monstros=[];const saldo=j.moedas??0;passos(e,45);assert.equal(a.fase,"ativo");assert.equal(fatorAcontecimentoWilddraw(e,j),PERFIS_ACONTECIMENTO_WILDDRAW.jardim.mov);assert.ok(fatoresModificadorWilddraw(e.modificadorOnda,e.passo).dano<1||fatoresModificadorWilddraw(e.modificadorOnda,e.passo).movimento<1);passos(e,180);assert.equal(a.fase,"concluido");assert.equal(j.moedas,saldo+12);assert.equal(fatorAcontecimentoWilddraw(e,j),1);passos(e,20);assert.equal(j.moedas,saldo+12);
 const r=caso("debuff"),ar=r.acontecimentoV1!,jr=r.jogadores[0],saldoR=jr.moedas;r.tempoCapitulo=ar.expira-1;passos(r,2);assert.equal(ar.fase,"expirado");assert.equal(jr.moedas,saldoR);assert.equal(fatorAcontecimentoWilddraw(r,jr),1);
});
test("buff permite caçada: só um abate real da elite encerra objetivo e entrega prêmio",()=>{
 const e=caso("buff"),a=e.acontecimentoV1!,j=e.jogadores[0];j.x=a.x;j.y=a.y;e.monstros=[];passos(e,46);assert.equal(a.fase,"ativo");const m=e.monstros.find(m=>m.id===a.alvo)!;assert.equal(m.classe,"elite");const saldo=j.moedas??0;passos(e,5);assert.equal(a.fase,"ativo");j.x=m.x-.55;j.y=m.y;j.cdPulso=0;j.a.força=1.8;passos(e,420);assert.equal(a.alvoVencido,true);assert.equal(a.fase,"concluido");assert.ok((j.moedas??0)>=saldo+12);
});
test("ondas tardias, limite do relógio, save e quadro; nenhum segundo desafio no mesmo capítulo",()=>{
 const e=caso("debuff",false,7),a=e.acontecimentoV1!;assert.equal(a.onda,7);assert.ok(validarAcontecimentoWilddraw(a));assert.ok(!validarAcontecimentoWilddraw({...a,expira:a.limiteOnda!+1}));assert.ok(!validarAcontecimentoWilddraw({...a,onda:8}));
 const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.deepEqual(salvo.acontecimentoV1,a);assert.deepEqual(expandirQuadroLimiar(desserializar(quadroLimiar(salvo,0)))?.acontecimentoV1,a);salvo.acontecimentoV1!.fase="expirado";salvo.onda=10;salvo.tempoCapitulo=9*TICKS_ONDA;oferecerDesafioOndaWilddraw(salvo,{...e.modificadorOnda!,ate:salvo.passo+2100});assert.equal(salvo.acontecimentoV1!.onda,7);
 const r=caso("debuff",true);assert.equal(r.acontecimentoV1?.premio,0);const jr=r.jogadores[0],ar=r.acontecimentoV1!;jr.x=ar.x;jr.y=ar.y;r.monstros=[];const saldo=jr.moedas;passos(r,230);assert.equal(ar.fase,"concluido");assert.equal(jr.moedas,saldo);
});
test("pausa de oferta congela tempo, legado e modos oficiais não recebem novo desafio",()=>{
 const e=caso("buff"),a=e.acontecimentoV1!,j=e.jogadores[0];j.x=a.x;j.y=a.y;e.ofertas[0]={id:100,fonte:"nível",cartas:["rocha"]};const t=e.tempoCapitulo,p=e.passo;passoLimiar(e,[V]);assert.equal(e.tempoCapitulo,t);assert.equal(e.passo,p);assert.equal(a.aceite,0);
 for(let seed=1;seed<8;seed++)assert.equal(partida(seed,false).acontecimentoV1?.onda,undefined);
 for(const modo of ["arena","surto","selo"] as const)assert.equal(criarLimiar({modo,bioma:"jardim",semente:1,combateV3:true,desafioOndaV1:true,bots:[null]}).desafioOndaV1,undefined);
});

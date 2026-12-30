import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type BiomaLimiar} from "./limiar.ts";
import {prepararConsequenciaArcoWilddraw,validarConsequenciaArcoWilddraw,resumoConsequenciaArcoWilddraw,type RotaArcoWilddraw} from "./consequenciaArcoWilddraw.ts";
import {BIOMAS_WILDDRAW} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {arcoDoCapituloWilddraw,decidirArcoWilddraw,lerDiarioWilddraw,salvarDiarioWilddraw} from "../../components/games/jogos/limiar/narrativaWilddraw.ts";
import {fixarConsequenciaArcoWilddraw,lerConsequenciaArcoWilddraw,concluirConsequenciaArcoWilddraw} from "../../components/games/jogos/limiar/registroConsequenciaArcoWilddraw.ts";
import {abrirCampanhaWilddraw,salvarCapituloWilddraw,versaoArcoCapituloWilddraw} from "../../components/games/jogos/limiar/campanhaWilddraw.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
const dist=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
function partida(bioma:BiomaLimiar,rota:RotaArcoWilddraw,seed=23){
 const capitulo=arcoDoCapituloWilddraw(seed,1).fim+1,e=criarLimiar({modo:"expedicao",bioma,semente:seed,sementeCombate:41,bots:[null],combateV3:true,fluxoV2:true,objetivosCapituloV1:true,objetivosBiomaV1:true,capituloInicial:capitulo,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,perigosCapituloV1:true});
 e.arcoNarrativoV1=true;for(const j of e.jogadores)if(e.ofertas[j.id])aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]);
 for(let i=0;i<100&&e.fase!=="batalha";i++)passoLimiar(e,[V]);assert.equal(e.tempoCapitulo,0);prepararConsequenciaArcoWilddraw(e,rota);return e;
}
function passos(e:EstadoLimiar,n:number){for(let i=0;i<n;i++)passoLimiar(e,[V]);}
test("40 rotas reais nos vinte biomas, pontos alcançáveis distintos e sem modificar objetivos nem RNG",()=>{
 for(const b of BIOMAS_WILDDRAW)for(const rota of ["investigar","selar"] as const){
  const e=partida(b.id,rota),m=e.consequenciaArcoV1;assert.ok(m,b.id+" "+rota);assert.equal(m.rota,rota);
  const mapa=mapaDaPartidaWilddraw(e)!;assert.ok(m.alvos.every(a=>mapa.anda(a.x,a.y,.55)&&dist(a,e.jogadores[0])>=3.2));
  assert.ok(m.alvos.every(a=>(e.objetivoCapitulo?.alvos??[]).every(b=>dist(a,b)>b.raio)),b.id);
  assert.equal(m.alvos.length,rota==="selar"?1:2);
  assert.equal(e.andar,arcoDoCapituloWilddraw(23,1).fim+1);assert.equal(e.tempoCapitulo,0);
 }
});
test("eco exige dois encontros em ordem, longe não decifra, só o segundo conclui",()=>{
 const e=partida("jardim","investigar"),m=e.consequenciaArcoV1!,j=e.jogadores[0];e.monstros=[];const [a,b]=m.alvos;
 j.x=b.x;j.y=b.y;passos(e,40);assert.equal(a.progresso,0);assert.equal(b.progresso,0);
 j.x=a.x;j.y=a.y;passos(e,35);assert.equal(a.progresso,35);assert.equal(m.concluida,false);passos(e,1);assert.equal(a.progresso,36);
 j.x=b.x;j.y=b.y;passos(e,36);assert.equal(m.concluida,true);assert.match(resumoConsequenciaArcoWilddraw(m).texto,/Mensagem/);assert.equal(j.moedas??0,0);
});
test("vigília exige presença em posto não contestado; não concede prêmio",()=>{
 const e=partida("eclipse","selar"),m=e.consequenciaArcoV1!,j=e.jogadores[0],a=m.alvos[0];const inimigo=e.monstros[0];e.monstros=[];j.x=a.x;j.y=a.y;passos(e,60);assert.equal(a.progresso,60);
 j.x=a.x+3;j.y=a.y;passos(e,20);assert.equal(a.progresso,60);
 j.x=a.x;j.y=a.y;inimigo.x=a.x;inimigo.y=a.y;inimigo.vida=99999;inimigo.max=99999;e.monstros=[inimigo];passos(e,1);assert.equal(a.progresso,60);
 e.monstros=[];passos(e,120);assert.equal(m.concluida,true);assert.equal(j.moedas??0,0);
});
test("histórico da rota fixa escolha e ausência, não duplica conclusão, separa conta e capítulo",()=>{
 const dados=new Map<string,string>(),s={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);}};
 const raiz=23,c1=abrirCampanhaWilddraw(s,"1",()=>raiz),fim=arcoDoCapituloWilddraw(raiz,1).fim,cap={raiz,capitulo:fim+1,bioma:"geada" as const,arcoNarrativoV1:true as const};
 assert.equal(c1.arcoNarrativoV1,true);salvarCapituloWilddraw(s,"1",cap);assert.equal(versaoArcoCapituloWilddraw(s,"1",raiz,cap.capitulo,"geada"),true);
 const d=decidirArcoWilddraw(lerDiarioWilddraw(s,1,raiz),raiz,fim,fim+1,"investigar");salvarDiarioWilddraw(s,1,raiz,d);
 assert.deepEqual(fixarConsequenciaArcoWilddraw(s,1,cap),{rota:"investigar",concluida:false});assert.equal(concluirConsequenciaArcoWilddraw(s,1,cap,"selar"),false);assert.equal(concluirConsequenciaArcoWilddraw(s,1,cap,"investigar"),true);assert.equal(concluirConsequenciaArcoWilddraw(s,1,cap,"investigar"),false);
 assert.deepEqual(fixarConsequenciaArcoWilddraw(s,2,cap),{rota:"nenhum",concluida:false});salvarDiarioWilddraw(s,2,raiz,decidirArcoWilddraw(lerDiarioWilddraw(s,2,raiz),raiz,fim,fim+1,"selar"));
 assert.equal(fixarConsequenciaArcoWilddraw(s,2,cap).rota,"nenhum");assert.equal(fixarConsequenciaArcoWilddraw(s,2,{...cap,capitulo:cap.capitulo+1}).rota,"selar");
 assert.equal(lerConsequenciaArcoWilddraw(s,1,{...cap,bioma:"eclipse"}),undefined);assert.equal(lerConsequenciaArcoWilddraw(s,1,{...cap,arcoNarrativoV1:undefined}),undefined);
});
test("quadro preserva missão, rejeita falsificação e isola replays/eventos",()=>{
 const e=partida("geada","investigar"),m=e.consequenciaArcoV1!,q=desserializar(quadroLimiar(e,0)) as EstadoLimiar;assert.deepEqual(expandirQuadroLimiar(q)?.consequenciaArcoV1,m);
 assert.equal(expandirQuadroLimiar({...q,arcoNarrativoV1:undefined}),null);
 assert.equal(expandirQuadroLimiar({...q,consequenciaArcoV1:{...m,alvos:[m.alvos[0],{...m.alvos[1],progresso:1}]}}),null);
 assert.equal(validarConsequenciaArcoWilddraw({...m,concluida:true},e.andar),false);
 delete e.consequenciaArcoV1;delete e.arcoNarrativoFixadoV1;e.capituloReplay=true;prepararConsequenciaArcoWilddraw(e,"selar");assert.equal(e.consequenciaArcoV1,undefined);
 delete e.capituloReplay;e.tituloEvento="oficial";prepararConsequenciaArcoWilddraw(e,"selar");assert.equal(e.consequenciaArcoV1,undefined);
});

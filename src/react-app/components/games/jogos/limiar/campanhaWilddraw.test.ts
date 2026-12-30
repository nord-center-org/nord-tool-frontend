import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import { BIOMAS_JOGAVEIS, type BiomaLimiar } from "./catalogoBiomasWilddraw.ts";
import {abrirCampanhaWilddraw,inicioCampanhaWilddraw,lerCampanhaWilddraw,listarCapitulosWilddraw,nomeDoCapituloSalvoWilddraw,salvarCapituloWilddraw,proximoBiomaWilddraw,versaoObjetivosCapituloWilddraw} from "./campanhaWilddraw.ts";
import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";

test("Campanha libera exatamente um capítulo por vitória, com troca de bioma",()=>{
  const raiz=491, inicio=inicioCampanhaWilddraw(raiz);
  assert.deepEqual(inicio,{raiz,capitulo:1,bioma:"jardim"});
  const e=criarLimiar({modo:"expedicao",semente:raiz,bioma:inicio.bioma,terrenoProcedural:true,bots:[null]});
  const primeiro=mapaDaPartidaWilddraw(e);
  e.fase="batalha";
  passoLimiar(e,[]);
  assert.equal(e.andar,2);
  assert.notEqual(e.bioma,"jardim");
  assert.notDeepEqual(mapaDaPartidaWilddraw(e)?.contornos,primeiro?.contornos);
  const espelho=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;
  assert.equal(mapaDaPartidaWilddraw(espelho),mapaDaPartidaWilddraw(e));
  passoLimiar(e,[]);
  assert.equal(e.andar,2,"não libera outro capítulo antes de jogar");
  const retorno=criarLimiar({modo:"expedicao",semente:raiz,capituloInicial:2,bioma:e.bioma,terrenoProcedural:true,bots:[null]});
  assert.equal(retorno.andar,2);
  assert.equal(retorno.bioma,e.bioma);
  assert.equal(mapaDaPartidaWilddraw(retorno),mapaDaPartidaWilddraw(e));
  const evento=criarLimiar({modo:"surto",semente:raiz,capituloInicial:2,bioma:"geada",terrenoProcedural:true,bots:[null]});
  assert.equal(evento.andar,1);
  evento.fase="batalha";evento.relógio=1;
  passoLimiar(evento,[]);
  assert.equal(evento.andar,2);
  assert.equal(evento.bioma,"geada","evento não troca o bioma festivo");
});

test("o primeiro sorteio é salvo antes de jogar e reabrir não sorteia novamente",()=>{
  const linhas=new Map<string,string>();
  const storage={getItem:(k:string)=>linhas.get(k)??null,setItem:(k:string,v:string)=>{linhas.set(k,v);}};
  let sorteios=0;
  const sortear=()=>31+(sorteios++);
  const primeiro=abrirCampanhaWilddraw(storage,"Ana",sortear);
  assert.deepEqual(lerCampanhaWilddraw(storage,"Ana"),primeiro);
  assert.deepEqual(abrirCampanhaWilddraw(storage,"Ana",sortear),primeiro);
  assert.equal(sorteios,1);
  assert.notEqual(abrirCampanhaWilddraw(storage,"João",sortear).raiz,primeiro.raiz);
  const segundo={...primeiro,capitulo:2,bioma:"geada"} as const;
  salvarCapituloWilddraw(storage,"Ana",segundo);
  assert.deepEqual(salvarCapituloWilddraw(storage,"Ana",{...segundo,bioma:"eclipse"}),segundo);
  assert.deepEqual(abrirCampanhaWilddraw(storage,"Ana",sortear),segundo);
});

test("desbloqueio fica na conta e não regride nem troca de semente",()=>{
  const textos=new Map<string,string>();
  const storage={getItem:(k:string)=>textos.get(k)??null,setItem:(k:string,v:string)=>{textos.set(k,v);}};
  const cap1=inicioCampanhaWilddraw(7);
  assert.equal(lerCampanhaWilddraw(storage,"Ana"),null);
  salvarCapituloWilddraw(storage,"Ana",cap1);
  const cap2={...cap1,capitulo:2,bioma:"geada"} as const;
  salvarCapituloWilddraw(storage,"Ana",cap2);
  assert.deepEqual(salvarCapituloWilddraw(storage,"Ana",cap1),cap2);
  assert.deepEqual(salvarCapituloWilddraw(storage,"Ana",inicioCampanhaWilddraw(8)),cap2);
  assert.equal(lerCampanhaWilddraw(storage,"João"),null);
});

test("capítulos novos são determinísticos, visitam os 20 biomas sem repetir e mantêm gravações legadas",()=>{
  const raiz=71130;
  function trilha(legado:boolean){
    const biomas:BiomaLimiar[]=["jardim"];
    for(let n=2;n<=150;n++){
      const anterior=biomas[n-2],bioma=proximoBiomaWilddraw(raiz,n,anterior,legado);
      assert.notEqual(bioma,anterior);
      biomas.push(bioma);
    }
    return biomas;
  }
  assert.deepEqual(trilha(false),trilha(false));
  assert.equal(new Set(trilha(false)).size,BIOMAS_JOGAVEIS.length);
  assert.equal(new Set(trilha(true)).size,3);

  const storage={dado:"",getItem(){return this.dado;},setItem(_k:string,v:string){this.dado=v;}};
  salvarCapituloWilddraw(storage,"José",{raiz,capitulo:8,bioma:"mina-ambar"});
  assert.equal(lerCampanhaWilddraw(storage,"José")?.bioma,"mina-ambar");
});

test("o motor novo avança para um bioma expandido; o mapa de partidas antigas mantém o catálogo antigo",()=>{
  const legados:BiomaLimiar[]=["jardim","geada","eclipse"];
  const semente=Array.from({length:30},(_,i)=>i+1).find(s=>!legados.includes(proximoBiomaWilddraw(s,2,"jardim")));
  assert.ok(semente);
  const partida=criarLimiar({modo:"expedicao",semente,bioma:"jardim",terrenoProcedural:true,campoNovo:true,bots:[null]});
  partida.fase="batalha";
  passoLimiar(partida,[]);
  assert.equal(partida.andar,2);
  assert.equal(partida.bioma,proximoBiomaWilddraw(semente,2,"jardim"));
  assert.match(partida.bioma,/-/);

  const antiga=criarLimiar({modo:"expedicao",semente,bioma:"jardim",terrenoProcedural:true,bots:[null]});
  antiga.fase="batalha";
  passoLimiar(antiga,[]);
  assert.equal(antiga.andar,2);
  assert.ok(legados.includes(antiga.bioma));
});

test("histórico guarda a identidade de cada capítulo e repetir antigo não altera o progresso",()=>{
  const db=new Map<string,string>();
  const storage={getItem:(k:string)=>db.get(k)??null,setItem:(k:string,v:string)=>{db.set(k,v);}};
  const primeiro=abrirCampanhaWilddraw(storage,"Nick",()=>99);
  assert.deepEqual(listarCapitulosWilddraw(storage,"Nick",primeiro),[primeiro]);
  const segundo={...primeiro,capitulo:2,bioma:"picos-vidro"} as const;
  const terceiro={...primeiro,capitulo:3,bioma:"geada"} as const;
  salvarCapituloWilddraw(storage,"Nick",segundo);
  salvarCapituloWilddraw(storage,"Nick",terceiro);
  const nome=nomeDoCapituloSalvoWilddraw(segundo);
  assert.deepEqual(listarCapitulosWilddraw(storage,"Nick",terceiro),[primeiro,segundo,terceiro]);
  assert.deepEqual(salvarCapituloWilddraw(storage,"Nick",{...segundo,bioma:"eclipse"}),terceiro);
  const recarregado=abrirCampanhaWilddraw(storage,"Nick",()=>71);
  const antigos=listarCapitulosWilddraw(storage,"Nick",recarregado);
  assert.deepEqual(antigos,[primeiro,segundo,terceiro]);
  assert.equal(nomeDoCapituloSalvoWilddraw(antigos[1]),nome);
  assert.deepEqual(listarCapitulosWilddraw(storage,"Outro",inicioCampanhaWilddraw(70)),[inicioCampanhaWilddraw(70)]);
});
test("migração da campanha v1 reconstrói anteriores e preserva o último bioma",()=>{
  const db=new Map<string,string>([["@NordGames:wilddraw:campanha-v1:Nick",JSON.stringify({raiz:37,capitulo:5,bioma:"geada"})]]);
  const storage={getItem:(k:string)=>db.get(k)??null,setItem:(k:string,v:string)=>{db.set(k,v);}};
  const salvo=lerCampanhaWilddraw(storage,"Nick")!;
  const lista=listarCapitulosWilddraw(storage,"Nick",salvo);
  assert.deepEqual(lista.map(c=>c.capitulo),[1,2,3,4,5]);
  assert.equal(lista[0].bioma,"jardim");
  assert.equal(lista[4].bioma,"geada");
  salvarCapituloWilddraw(storage,"Nick",{...salvo,capitulo:6,bioma:"eclipse"});
  assert.deepEqual(listarCapitulosWilddraw(storage,"Nick",salvo).slice(0,5),lista);
});

test("capítulo antigo mantém v1; capítulo novo guarda v2 e histórico conserva as duas versões",()=>{
 const linhas=new Map<string,string>(),storage={getItem:(k:string)=>linhas.get(k)??null,setItem:(k:string,v:string)=>{linhas.set(k,v);}};
 const legado=salvarCapituloWilddraw(storage,"legado",{raiz:19,capitulo:1,bioma:"jardim"})!;assert.equal(abrirCampanhaWilddraw(storage,"legado",()=>9).qualidadeCampoV2,undefined);
 const novo=abrirCampanhaWilddraw(storage,"novo",()=>19);assert.equal(novo.qualidadeCampoV2,true);
 const e=criarLimiar({modo:"expedicao",bioma:legado.bioma,semente:legado.raiz,terrenoProcedural:true,campoNovo:true,combateV3:true,fluxoV2:true,bots:[null]});
 const mapa=mapaDaPartidaWilddraw(e);assert.equal(e.qualidadeCampoV2,undefined);
 const r=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.equal(mapaDaPartidaWilddraw(r),mapa);
 const modern=criarLimiar({modo:"expedicao",bioma:novo.bioma,semente:novo.raiz,terrenoProcedural:true,campoNovo:true,combateV3:true,fluxoV2:true,qualidadeCampoV2:novo.qualidadeCampoV2,bots:[null]});assert.equal(modern.qualidadeCampoV2,true);assert.notEqual(mapaDaPartidaWilddraw(modern),mapa);
 const segunda=salvarCapituloWilddraw(storage,"legado",{raiz:19,capitulo:2,bioma:"geada",qualidadeCampoV2:true})!;assert.deepEqual(listarCapitulosWilddraw(storage,"legado",segunda).map(c=>c.qualidadeCampoV2),[undefined,true]);assert.equal(salvarCapituloWilddraw(storage,"legado",{...legado,qualidadeCampoV2:true})?.capitulo,2);
});


test("versão de objetivos pertence ao capítulo real, nunca migra histórico anterior",()=>{
 const db=new Map<string,string>(),storage={getItem:(k:string)=>db.get(k)??null,setItem:(k:string,v:string)=>{db.set(k,v);}};
 const nova=abrirCampanhaWilddraw(storage,"novo",()=>17);assert.equal(nova.objetivosBiomaV1,true);
 const antiga=inicioCampanhaWilddraw(44);salvarCapituloWilddraw(storage,"antigo",antiga);
 const seguinte={raiz:44,capitulo:2,bioma:"eclipse",objetivosBiomaV1:true} as const;salvarCapituloWilddraw(storage,"antigo",seguinte);
 assert.equal(versaoObjetivosCapituloWilddraw(storage,"antigo",44,1,"jardim"),undefined);
 assert.equal(versaoObjetivosCapituloWilddraw(storage,"antigo",44,2,"eclipse"),true);
 assert.equal(versaoObjetivosCapituloWilddraw(storage,"antigo",44,2,"geada"),undefined);
 assert.equal(versaoObjetivosCapituloWilddraw(storage,"antigo",45,2,"eclipse"),undefined);
 assert.equal(versaoObjetivosCapituloWilddraw(storage,"novo",44,2,"eclipse"),undefined);
 assert.equal(versaoObjetivosCapituloWilddraw(storage,"antigo",44,3,"eclipse"),undefined);
 assert.equal(lerCampanhaWilddraw(storage,"antigo")?.objetivosBiomaV1,true);
});

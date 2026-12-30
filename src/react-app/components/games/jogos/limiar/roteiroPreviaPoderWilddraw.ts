import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";
import {CENAS_PODER_WILDDRAW,cenaPoderWilddraw,type ModeloAlvoPrevia,type IndicadorPrevia} from "./catalogoRoteirosPreviaWilddraw.ts";
import {alvoSilenciado} from "./poderSilencioWilddraw.ts";
import {VISUAL_FIOS} from "./poderFiosWilddraw.ts";
import {EFEITO_PAREDES_VIVAS} from "./poderParedesVivasWilddraw.ts";
import {CARTA_LIMIAR,CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {aplicarCartaLimiar,criarLimiar,passoLimiar,type EstadoLimiar,type MonstroLimiar} from "../../../../utils/games/limiar.ts";
import type {Entrada} from "../../../../utils/games/bombas.ts";

type Gatilho="disparo"|"movimento"|"dano"|"abate"|"coração"|"elixir"|"entrada"|"cura"|"guia"|"órbita"|"familiar"|"meteoro"|"lâmina"|"parede";
const grupos:Record<Gatilho,readonly string[]>={
 disparo:["erosao","silencio","quartzo","trindade","espelho","meridiano","raizfund","bigorna","titã","olho","leque","eclipse","solalto","tormenta","fungo","inverno","imóvel","colado","asa","veloz","frente","cometa","rompe","ramo","reflete","brasa","raio","veneno","gelo","golpebaixo","rocha","pulso","sentinela","longa","tras"],
 movimento:["vinculo","janela","colibri","mare","brisa","ventania","seda","trilha"],
 dano:["umbral","retorno","dado","refúgio","fechadura","lferido"],
 abate:["sequência","pomos","recolhe","quedaabate","labate"],
 coração:["coleciona","nutre","recipiente"],
 elixir:["limpa","frascos","frascofuria","tbrasa","traio","tveneno","tgelo","lpoção"],
 entrada:["triagem"],
 cura:["fonte","sangue","orvalho","respira"],
 guia:["acordo"],
 órbita:["trama","orbprisma","orbconst","luaalta","obrasa","oraio","oveneno","ogelo","ocura"],
 familiar:["regente","faroleiro","coro","peteco","raçafam","pbrasa","praio","pveneno","pgelo"],
 meteoro:["constelacao","tresceu","chuva"],
 lâmina:["espectro","escrita","têmpera","duplo","dança","lacerto"],
 parede:["fratura","quina"],
};
const extras:Record<string,readonly string[]>={chuva:["tresceu"],escrita:["espectro","brasa","gelo"],"têmpera":["espectro"],duplo:["espectro"],coro:["peteco"],"raçafam":["peteco"],luaalta:["orbprisma"]};
export const DURACAO_PREVIA_WILDDRAW=330;
export function fichaPreviaPoderWilddraw(id:string){
 const gatilho=(Object.keys(grupos) as Gatilho[]).find(g=>grupos[g].includes(id))??"disparo";
 const cena=cenaPoderWilddraw(id)??CENAS_PODER_WILDDRAW.quartzo;return {...cena,gatilho,apoios:extras[id]??[]};
}
const entrada:Entrada={direcao:null,a:false,b:false};
function mob(e:EstadoLimiar,x:number,y:number,vida:number,tipo:MonstroLimiar["tipo"]="muda",p?:ModeloAlvoPrevia):MonstroLimiar{
 const classe=p?.classe??(tipo==="colosso"?"chefe":tipo==="vigia"?"distancia":"simples"),variante=p?.variante??0;
 return {id:e.sequência++,tipo,classe,variante,x,y,vida,max:vida,fase:0,frio:99999,marca:0,proximo:99999,dot:{x:0,y:0},últimoFrio:-999};
}
function tipoAlvo(a:ModeloAlvoPrevia):MonstroLimiar["tipo"]{
 return a.classe==="chefe"||a.classe==="subchefe"?"colosso":a.classe==="distancia"||a.classe==="suporte"?"vigia":a.classe==="forte"||a.classe==="elite"?"vesper":"muda";
}
export const ROTULO_INDICADOR_PREVIA:Record<IndicadorPrevia,string>={dano:"Dano nos alvos",vida:"Vida restante",vidaMax:"Vida máxima",cadencia:"Disparos",distancia:"Distância percorrida",defesa:"Vida protegida",abates:"Abates",tiros:"Projéteis disparados",efeitos:"Ativações do efeito",familiares:"Disparos do familiar",orbitas:"Luas orbitais",guia:"Guia revelado",coletas:"Recompensa adicional",controle:"Tempo de controle",criticos:"Impactos críticos",ricochetes:"Ricochetes reais"};
/** Arena efêmera. Só aplica as regras públicas, prepara contexto e entradas, nunca emite/regrava uma partida. */
export function criarPreviaPoderWilddraw(id:string,comPoder=true){
 const ficha=CARTA_LIMIAR[id]??CARTAS_LIMIAR[0],perfil=fichaPreviaPoderWilddraw(ficha.id),g=perfil.gatilho;
 const e=criarLimiar({modo:"expedicao",bioma:perfil.bioma,bots:[null],semente:31,terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true,sementeCombate:31});
 const j=e.jogadores[0];
 // O elenco e as posições pertencem à carta, inclusive as ameaças da entrada.
 j.x=ficha.id==="quina"?24.1:5.5;j.y=ficha.id==="quina"?11.4:9;
 const mapa=mapaDaPartidaWilddraw(e);
 if(mapa&&ficha.id!=="quina"){
   const bons=(p:{x:number;y:number})=>mapa.anda(p.x,p.y,.4)&&perfil.alvos.every(a=>mapa.anda(p.x+a.dx,p.y+a.dy,a.classe==="chefe"?.62:.32))&&
     (g!=="movimento"||mapa.anda(p.x,p.y-3.15,.3));
   const candidatas=[{x:5.5,y:9},{x:6.5,y:10},{x:7.5,y:8},{x:4.5,y:11},{x:5.5,y:6.5},{x:8.5,y:11},{x:10,y:9},...mapa.pontos];
   const lugar=candidatas.find(bons);if(lugar){j.x=lugar.x;j.y=lugar.y;}
 }

 j.hp=(g==="cura"||g==="coração"||g==="elixir"||g==="abate"||ficha.id==="golpebaixo"||ficha.id==="ocura")?33:j.teto;
 if(ficha.id==="respira")j.hp=20;
 if(ficha.id==="golpebaixo")j.hp=25;
 const alvos=perfil.alvos.map(a=>mob(e,j.x+a.dx,j.y+a.dy,a.vida,tipoAlvo(a),a)),alvo=alvos[0];
 const atacante=(g==="dano"||ficha.id==="frascos"||ficha.id==="colibri")?mob(e,j.x+.7,j.y+.20,5000):undefined;
 if(atacante)alvos.push(atacante);
 const totalVida=alvos.reduce((n,m)=>n+m.vida,0);
 e.monstros=alvos.slice();
 // O laboratório prepara a carta escolhida, não usa nem altera uma oferta de campanha.
 e.ofertas={};
 for(const apoio of perfil.apoios)aplicarCartaLimiar(e,j,apoio);
 if(comPoder)aplicarCartaLimiar(e,j,ficha.id);else e.ofertas={};
 const eventosAquisicao=e.eventos.slice();
 passoLimiar(e,[entrada]);const eventosIniciais=[...eventosAquisicao,...e.eventos];
 e.barreiras=[];e.pulsos=[];e.itens=[];e.ofertas={};e.monstros=alvos.filter(m=>m.vida>0);j.cdPulso=e.passo+16;
 j.invulnerável=ficha.id==="frascos"?0:99999;
 // Nesses poderes o movimento real do alvo é parte essencial da demonstração.
 if(["erosao","silencio","olho","gelo","inverno"].includes(ficha.id))for(const m of alvos){m.frio=0;m.proximo=99999;}
 if(ficha.id==="fratura")e.barreiras=[{tipo:"pedra",x:j.x+2.2,y:j.y,r:.8}];
 if(g==="guia"){e.andar=5;e.chefeInvocado=true;delete e.chefeVencido;e.golpesNoAndar=1;}
 e.rng=()=>ficha.id==="pomos"?.2:ficha.id==="dado"||ficha.id==="colibri"?.01:g==="dano"?.99:.12;
 const hpBase=j.hp,tetoBase=j.teto;
 let tick=0,distancia=0,tiros=0,efeitos=0,disparosFamiliares=0,criticos=0,ricochetes=0,controle=0,coletas=0;
 const IDs=new Set<number>();
 function resumir(eventos:EstadoLimiar["eventos"]){
   for(const ev of eventos){
     if(ev.familiarVisual)disparosFamiliares++;
     if(ev.efeitoVisual||ev.laminaVisual||ev.orbitaVisual||ev.familiarVisual||ev.tipo==="impacto"&&ev.visual)efeitos++;
     if(ev.criticoVisual)criticos++;
     if(ev.visual===VISUAL_FIOS||ev.efeitoVisual===EFEITO_PAREDES_VIVAS)ricochetes++;
   }
 }
 resumir(eventosIniciais);
 function avancar(){
   tick++;
   if(tick===30&&(g==="dano"||ficha.id==="colibri")&&atacante){
     atacante.x=j.x+.12;atacante.y=j.y;atacante.frio=0;atacante.proximo=e.passo;j.invulnerável=0;if(ficha.id==="retorno")j.hp=1;
   }
   if(tick===40&&(g==="coração"||g==="elixir")){
     j.hp=Math.min(j.hp,j.teto*.35);e.itens.push({id:e.sequência++,x:j.x,y:j.y,tipo:g,até:e.passo+300});
   }
   if(tick===55&&ficha.id==="frascos"&&atacante){atacante.x=j.x+.12;atacante.y=j.y;atacante.frio=0;atacante.proximo=e.passo;}
   if(tick===25&&ficha.id==="limpa"){alvo.frio=0;alvo.proximo=e.passo;}
   if(ficha.id==="quina"&&tick===20){alvo.y=12;for(const m of alvos.slice(1))m.y=m===alvos[1]?12:5;}
   if(ficha.id==="mare"&&tick===1)e.barreiras=[{tipo:"lago",x:j.x,y:j.y-1.4,r:1.4}];
   const mover=(g==="movimento"||ficha.id==="titã")&&tick<134;
   const dx=ficha.id==="trilha"?.36:0,dy=tick<67?-.55:.55;
   const n=mover?{...entrada,eixoX:tick<67?dx:-dx,eixoY:dy}:entrada;
   const x=j.x,y=j.y;passoLimiar(e,[n]);distancia+=Math.hypot(x-j.x,y-j.y);
   for(const p of e.pulsos)if(!p.inimigo&&!IDs.has(p.id)){IDs.add(p.id);tiros++;}
   controle+=e.monstros.filter(m=>(m.invernoAte??0)>e.passo||(m.seloGeloAte??0)>e.passo||ficha.id==="silencio"&&alvoSilenciado(m,e.jogadores,e.passo)).length/60;
   coletas=Math.max(coletas,e.itens.filter(i=>i.colheita).length);
   resumir(e.eventos);
   if(g!=="guia"&&e.ofertas[j.id])delete e.ofertas[j.id];return e.eventos;
 }
 function indicador(){
   switch(perfil.indicador){
     case "dano":return Math.round(Math.max(0,totalVida-alvos.reduce((n,m)=>n+Math.max(0,m.vida),0)));
     case "vida":case "defesa":return Math.round(j.hp);
     case "vidaMax":return Math.round(j.teto);
     case "cadencia":case "tiros":return tiros;
     case "distancia":return Math.round(distancia*10)/10;
     case "abates":return j.abates;
     case "efeitos":return efeitos;
     case "familiares":return disparosFamiliares;
     case "orbitas":return j.órbitas.length;
     case "guia":return e.ofertas[j.id]?.fonte==="ônus"?1:0;
     case "coletas":return coletas;
     case "controle":return Math.round(controle*10)/10;
     case "criticos":return criticos;
     case "ricochetes":return ricochetes;
   }
 }
 const metricas=()=>({vida:Math.max(0,Math.round(j.hp)),teto:Math.round(j.teto),hpBase:Math.round(hpBase),tetoBase:Math.round(tetoBase),
   dano:Math.round(Math.max(0,totalVida-alvos.reduce((n,m)=>n+Math.max(0,m.vida),0))),abates:j.abates,
   guia:e.ofertas[j.id]?.fonte==="ônus",tempo:tick/60,pulsos:e.pulsos.length,distancia:Math.round(distancia*10)/10,indicador:indicador(),tiros,efeitos});
 return {estado:e,eventosIniciais,avancar,metricas,perfil,ficha};
}

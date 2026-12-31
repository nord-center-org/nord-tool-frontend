import test from "node:test";
import assert from "node:assert/strict";
import {adicionarFeedbackWilddraw,feedbackDoEventoWilddraw,linhaFeedbackWilddraw,linhasFeedbackWilddraw,perfilFeedbackWilddraw,selecionarFeedbackWilddraw,nivelMinimoFeedbackWilddraw,type TextoFeedbackWilddraw} from "./feedbackWilddraw.ts";
import {lerFeedbackWilddraw,salvarFeedbackWilddraw} from "./preferenciasFeedbackWilddraw.ts";
import {orcamentoVfxWilddraw} from "./orcamentoVfxWilddraw.ts";
import {criarLimiar,passoLimiar} from "../../../../utils/games/limiar.ts";
test("preferências por conta, intensidade não extrapola orçamento e texto móvel legível",()=>{
 const cache=new Map<string,string>(),s={getItem:(k:string)=>cache.get(k)??null,setItem:(k:string,v:string)=>{cache.set(k,v);}};
 const normal=lerFeedbackWilddraw(1,s),suave=salvarFeedbackWilddraw({intensidade:"suave"},1,s),intenso=salvarFeedbackWilddraw({intensidade:"intenso",textoGrande:true},2,s);
 assert.deepEqual(lerFeedbackWilddraw(1,s),suave);assert.deepEqual(lerFeedbackWilddraw(3,s),normal);
 const a=perfilFeedbackWilddraw(suave,390),b=perfilFeedbackWilddraw(intenso,390);assert.ok(a.limite<b.limite&&a.tamanho>=12&&b.tamanho>a.tamanho&&b.duracao>a.duracao);
 const x=orcamentoVfxWilddraw(7,8,3,1,nivelMinimoFeedbackWilddraw(normal)),y=orcamentoVfxWilddraw(7,8,3,1,nivelMinimoFeedbackWilddraw(suave));assert.ok(y.faiscas<x.faiscas&&y.criticos<x.criticos);assert.equal(orcamentoVfxWilddraw(315,70,100,8,nivelMinimoFeedbackWilddraw(intenso)).nivel,2);
});
test("categorias e fila dão prioridade a perigo, objetivo e conquista; não anunciam cura alheia",()=>{
 const fila:TextoFeedbackWilddraw[]=[];for(let i=0;i<32;i++)adicionarFeedbackWilddraw(fila,{x:i,y:1,t:0,texto:"12",categoria:"dano"});
 for(const cat of ["perigo","objetivo","conquista","critico","cura","recebido"] as const)assert.ok(adicionarFeedbackWilddraw(fila,{x:1,y:1,t:0,texto:cat,categoria:cat}));
 const vistos=selecionarFeedbackWilddraw(fila,{intensidade:"suave",textoGrande:true},390);assert.equal(vistos.length,6);assert.ok(vistos.every(v=>v.categoria!=="dano"));
 assert.equal(feedbackDoEventoWilddraw({tipo:"cura",x:2,y:3,dono:1,texto:"8",feedbackV1:"cura"},0),undefined);
 assert.equal(feedbackDoEventoWilddraw({tipo:"nota",x:2,y:3,dono:0,texto:"23",feedbackV1:"critico"},0)?.texto,"CRÍTICO 23");
 assert.equal(feedbackDoEventoWilddraw({tipo:"nota",x:2,y:3,dono:0,texto:"7",feedbackV1:"recebido"},0)?.texto,"−7");
 assert.equal(feedbackDoEventoWilddraw({tipo:"cura",x:2,y:3,dono:0,texto:"8",feedbackV1:"cura"},0)?.texto,"+8 Vida");
 assert.equal(feedbackDoEventoWilddraw({tipo:"abate",x:2,y:3,dono:1,texto:"Chefe vencido",feedbackV1:"conquista"},0)?.texto,"Chefe vencido");
 assert.equal(linhaFeedbackWilddraw("Caminho das fendas",v=>v.length*8,64),"Caminho…");
 assert.deepEqual(linhasFeedbackWilddraw("Evento concluído · +10 ouro",v=>v.length*10,190),["Evento concluído ·","+10 ouro"]);
});
test("motor em combate produz crítico, dano recebido e cura com valores reais",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:36,fluxoV2:true,combateV3:true}),j=e.jogadores[0],v={direcao:null,a:false,b:false} as const;
 passoLimiar(e,[v]);for(let i=0;i<80&&e.fase!=="batalha";i++)passoLimiar(e,[{...v,a:i%2===0}]);
 assert.equal(e.fase,"batalha");const m=e.monstros[0];m.x=j.x+1.4;m.y=j.y;m.vida=5000;m.max=5000;e.monstros=[m];e.barreiras=[];j.a["crítico"]=1;j.cdPulso=0;
 let crit=false;
 for(let i=0;i<90;i++){passoLimiar(e,[v]);if(e.eventos.some(o=>o.feedbackV1==="critico"&&Number(o.texto)>0))crit=true;if(crit)break;}
 assert.ok(crit);
 j.hp=50;j.cdPulso=99999;e.itens=[{id:999,x:j.x,y:j.y,tipo:"elixir",até:e.passo+200}];passoLimiar(e,[v]);const cura=e.eventos.find(o=>o.feedbackV1==="cura");assert.ok(cura&&Number(cura.texto)>0);assert.ok(j.hp>50);
 j.invulnerável=0;j.escudo=0;m.x=j.x;m.y=j.y;m.proximo=0;
 let dano=false;for(let i=0;i<180&&j.hp>0;i++){passoLimiar(e,[v]);if(e.eventos.some(o=>o.feedbackV1==="recebido"&&Number(o.texto)>0)){dano=true;break;}}
 assert.ok(dano);
});

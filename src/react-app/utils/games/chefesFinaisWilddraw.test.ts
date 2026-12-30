import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar,type BiomaLimiar} from "./limiar.ts";
import {TICKS_CHEFE} from "./combateWilddraw.ts";
import {CHEFES_FINAIS_WILDDRAW,perfilChefeFinalWilddraw,golpeChefeFinalWilddraw,limiarProximaFaseChefeWilddraw,fatorDefesaChefeFinalWilddraw,prepararChefeFinalWilddraw,validarEstadoChefeFinalWilddraw} from "./chefesFinaisWilddraw.ts";
import {areasEspecialSubchefeWilddraw,acertouEspecialSubchefeWilddraw} from "./subchefesWilddraw.ts";
import {avisosAtaqueMobWilddraw,linhasAvisoAtaqueWilddraw} from "../../components/games/jogos/limiar/visualAntecipacaoMobWilddraw.ts";
import {BIOMAS_JOGAVEIS} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const;
const tick=(e:EstadoLimiar)=>passoLimiar(e,e.jogadores.map(()=>V));
function ate(e:EstadoLimiar,p:number){while(e.passo<p&&e.fase!=="fim")tick(e);assert.equal(e.passo,p);}
function fixture(bioma:BiomaLimiar,n=1,novo=true){
 const e=criarLimiar({modo:"expedicao",bioma,semente:51,sementeCombate:72,bots:Array.from({length:n},()=>null),fluxoV2:true,combateV3:true,capituloReplay:true,chefesFinaisV1:novo?true:undefined});
 for(const j of e.jogadores)if(e.ofertas[j.id])aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]);tick(e);
 e.tempoCapitulo=TICKS_CHEFE-1;e.subchefeInvocado=true;e.monstros=[];e.barreiras=[];
 for(const j of e.jogadores){j.cdPulso=1e6;j.hp=j.teto=100;j.x=16;j.y=9;j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];j.invulnerável=0;j.escudo=0;}
 tick(e);const m=e.monstros.find(m=>m.classe==="chefe")!;assert.ok(m&&e.chefeInvocado);m.x=13;m.y=9;m.proximo=0;
 return {e,m};
}
function disparar(e:EstadoLimiar,m:MonstroLimiar,dano:number,j=e.jogadores[0]){
 e.pulsos=[{id:90000,sx:m.x-.1,sy:m.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:j.id,dano,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}];tick(e);
}
test("20 guardiões, 60 golpes autorais; alguns têm fases, demais estratégia contínua",()=>{
 const ps=Object.values(CHEFES_FINAIS_WILDDRAW);assert.equal(ps.length,20);
 assert.equal(new Set(ps.flatMap(p=>p.golpes.map(g=>g.nome))).size,60);
 assert.equal(new Set(ps.map(p=>p.estrategia)).size,5);
 assert.ok(ps.some(p=>p.fases.length===1)&&ps.some(p=>p.fases.length===2)&&ps.some(p=>p.fases.length===3));
 for(const b of BIOMAS_JOGAVEIS)for(const g of perfilChefeFinalWilddraw(b).golpes)assert.ok(g.preparo>=42&&g.preparo+g.recuperacao<=90&&g.intervalo>g.preparo+g.recuperacao);
});
test("todos os 60 golpes do motor real: área visível, dano no impacto ou projéteis em viagem",()=>{
 for(const bioma of BIOMAS_JOGAVEIS){const {e,m}=fixture(bioma),estado=m.chefeFinalV1!,p=perfilChefeFinalWilddraw(bioma);assert.ok(estado);e.monstros=[m];
  for(const i of [0,1,2] as const){
   // Fixture escolhe a fase/ciclo que oferece o golpe, sem substituir o disparo do motor.
   estado.fase=p.fases.length===1?0:i===2?1:0;estado.ciclo=p.fases.length===1?i:i===2?1:i;estado.transicaoAte=0;
   m.x=13;m.y=9;m.proximo=e.passo;m.frio=0;delete m.ataqueV1;
   const j=e.jogadores[0];j.x=16;j.y=9;j.hp=100;j.invulnerável=0;j.escudo=0;tick(e);
   const a=m.ataqueV1!,esp=a.especialChefeV1!,g=golpeChefeFinalWilddraw(bioma,i);assert.equal(esp.indice,i,bioma);
   const areas=areasEspecialSubchefeWilddraw(g,esp,a.dx,a.dy),avisos=avisosAtaqueMobWilddraw(e,e.passo);assert.ok(avisos[0].linhas?.length);
   if(g.forma==="rajada"){j.x=esp.origem.x+a.dx*2;j.y=esp.origem.y+a.dy*2;}else{
    let achou=false;for(let y=3;y<15&&!achou;y+=.25)for(let x=3;x<25;x+=.25)if(acertouEspecialSubchefeWilddraw(areas,{x,y})){j.x=x;j.y=y;achou=true;break;}assert.ok(achou);
   }
   ate(e,a.impacto-1);assert.equal(j.hp,100,bioma+g.nome);tick(e);assert.equal(a.executado,true);
   if(g.forma==="rajada"){assert.equal(e.pulsos.filter(q=>q.inimigo).length,5,bioma);for(let k=0;k<30&&j.hp===100;k++)tick(e);}
   assert.ok(j.hp<100,bioma+g.nome);e.pulsos=[];e.monstros=[m];ate(e,Math.max(e.passo,a.fim));delete m.ataqueV1;
  }
 }
});
test("dano extremo não pula fases: limiar real, transição protegida, derrota só depois da última",()=>{
 const {e,m}=fixture("jardim");e.monstros=[m];const estado=m.chefeFinalV1!,max=m.max;
 m.proximo=1e6;const primeiro=limiarProximaFaseChefeWilddraw(e.bioma,estado,max);
 disparar(e,m,100000);assert.equal(m.vida,primeiro);assert.equal(estado.fase,1);assert.equal(e.chefeVencido,undefined);
 const trans=estado.transicaoAte;disparar(e,m,100000);assert.equal(m.vida,primeiro);assert.equal(e.chefes,0);
 assert.ok(avisosAtaqueMobWilddraw(e,e.passo)[0]?.linhas?.length===24);ate(e,trans);
 const segundo=limiarProximaFaseChefeWilddraw(e.bioma,estado,max);disparar(e,m,100000);assert.equal(m.vida,segundo);assert.equal(estado.fase,2);
 ate(e,estado.transicaoAte);disparar(e,m,100000);assert.equal(e.chefeVencido,true);assert.equal(e.chefes,1);
});
test("guardiões sem fases não ganham barreira artificial, escolta reforça só enquanto viver",()=>{
 const {e,m}=fixture("mina-ambar",2);assert.equal(m.chefeFinalV1?.escolta.length,3);
 const estado=m.chefeFinalV1!,j=e.jogadores[0];m.proximo=1e6;
 const anterior=m.vida;disparar(e,m,20,j);const protegido=anterior-m.vida;assert.ok(protegido>0);
 for(const o of e.monstros)if(estado.escolta.includes(o.id))o.vida=0;
 const depois=m.vida;disparar(e,m,20,j);const aberto=depois-m.vida;assert.ok(aberto>protegido);
 assert.equal(estado.fase,0);disparar(e,m,100000,j);assert.equal(e.chefeVencido,true);
});
test("cinco estratégias alteram a resposta de dano sem exigir arma específica",()=>{
 const estado=prepararChefeFinalWilddraw(),m={x:10,y:9},perto={x:12,y:9},longe={x:17,y:9},tras={x:8,y:9},a={dx:1,dy:0,executado:false,fim:200};
 assert.ok(fatorDefesaChefeFinalWilddraw("jardim",estado,m,perto,{...a,executado:true},50,false)>fatorDefesaChefeFinalWilddraw("jardim",estado,m,perto,a,50,false));
 assert.ok(fatorDefesaChefeFinalWilddraw("eclipse",estado,m,tras,a,50,false)>fatorDefesaChefeFinalWilddraw("eclipse",estado,m,perto,a,50,false));
 assert.ok(fatorDefesaChefeFinalWilddraw("costa-afundada",estado,m,perto,a,50,false)>fatorDefesaChefeFinalWilddraw("costa-afundada",estado,m,longe,a,50,false));
 assert.ok(fatorDefesaChefeFinalWilddraw("geada",estado,m,longe,a,50,false)>fatorDefesaChefeFinalWilddraw("geada",estado,m,perto,a,50,false));
 assert.ok(fatorDefesaChefeFinalWilddraw("mina-ambar",estado,m,perto,a,50,false)>fatorDefesaChefeFinalWilddraw("mina-ambar",estado,m,perto,a,50,true));
});
test("save/quadro da fase e ataque permanecem; rejeita estados fora do catálogo, não toca legado e eventos",()=>{
 const {e,m}=fixture("geada");e.monstros=[m];tick(e);assert.ok(m.ataqueV1?.especialChefeV1);
 const q=desserializar(quadroLimiar(e,0)) as Record<string,unknown>;const expandido=expandirQuadroLimiar(q);
 assert.deepEqual(expandido?.monstros[0].chefeFinalV1,m.chefeFinalV1);assert.equal(expandirQuadroLimiar({...q,chefesFinaisV1:undefined}),null);
 assert.equal(validarEstadoChefeFinalWilddraw({...m.chefeFinalV1,fase:2},"geada"),false);
 const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.deepEqual(salvo.monstros[0].ataqueV1?.especialChefeV1,m.ataqueV1?.especialChefeV1);
 const velho=fixture("geada",1,false);tick(velho.e);assert.equal(velho.m.chefeFinalV1,undefined);
 const evento=criarLimiar({modo:"surto",bioma:"jardim",semente:1,bots:[null],combateV3:true,fluxoV2:true,chefesFinaisV1:true,evento:{id:"qa",nome:"QA",edicao:"teste"}});
 assert.equal(evento.chefesFinaisV1,undefined);
});
test("dois guardiões ativos mantêm contornos completos dentro do orçamento do renderizador",()=>{
 const {e,m}=fixture("jardim");e.monstros=[m];m.chefeFinalV1!.fase=1;m.chefeFinalV1!.transicaoAte=e.passo+42;const monstro={...m,id:100,chefeFinalV1:undefined,classe:"subchefe" as const,ataqueV1:{inicio:e.passo,impacto:e.passo+36,fim:e.passo+60,alvo:0,dx:1,dy:0,corpo:true,projetil:false,executado:false,especialSubchefeV1:{indice:1 as const,origem:{x:13,y:9},alvo:{x:17,y:9},reforco:false}}};
 e.subchefesV1=true;e.monstros.push(monstro,...Array.from({length:30},(_,i)=>({...monstro,id:200+i,classe:"simples" as const,ataqueV1:{...monstro.ataqueV1,especialSubchefeV1:undefined}})));
 const avisos=avisosAtaqueMobWilddraw(e,e.passo);assert.ok(avisos[0].linhas&&avisos[1].linhas);assert.ok(avisos.flatMap(linhasAvisoAtaqueWilddraw).length<=168);
});

import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar,type Ponto,type BiomaLimiar} from "./limiar.ts";
import {TICKS_SUBCHEFE} from "./combateWilddraw.ts";
import {SUBCHEFES_WILDDRAW,golpeSubchefeWilddraw,areasEspecialSubchefeWilddraw,acertouEspecialSubchefeWilddraw,linhasEspecialSubchefeWilddraw,validarEspecialSubchefeWilddraw} from "./subchefesWilddraw.ts";
import {avisosAtaqueMobWilddraw,linhasAvisoAtaqueWilddraw} from "../../components/games/jogos/limiar/visualAntecipacaoMobWilddraw.ts";
import {BIOMAS_JOGAVEIS} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const;
function tick(e:EstadoLimiar){passoLimiar(e,e.jogadores.map(()=>V));}
function abrir(e:EstadoLimiar){
 for(let i=0;i<10&&Object.keys(e.ofertas).length;i++)for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 tick(e);
}
function fixture(bioma:BiomaLimiar,n=1,novo=true){
 const e=criarLimiar({modo:"expedicao",bioma,semente:21,sementeCombate:55,bots:Array.from({length:n},()=>null),fluxoV2:true,combateV3:true,subchefesV1:novo?true:undefined});
 abrir(e);e.tempoCapitulo=TICKS_SUBCHEFE-1;e.monstros=[];e.barreiras=[];
 for(const j of e.jogadores){j.cdPulso=1e6;j.hp=j.teto=100;j.x=16;j.y=9;j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];j.invulnerável=0;j.escudo=0;}
 tick(e);assert.ok(e.subchefeInvocado);
 const m=e.monstros.find(m=>m.classe==="subchefe")!;assert.ok(m);e.monstros=[m];m.x=13;m.y=9;m.proximo=0;return {e,m};
}
function tickAte(e:EstadoLimiar,passo:number){for(let i=0;i<600&&e.passo<passo;i++)tick(e);assert.equal(e.passo,passo);}
function preparar(e:EstadoLimiar,m:MonstroLimiar,indice:0|1){
 m.x=13;m.y=9;m.proximo=e.passo;m.frio=0;delete m.ataqueV1;
 for(const j of e.jogadores){j.x=16;j.y=9;j.hp=100;j.invulnerável=0;j.escudo=0;}
 tick(e);const a=m.ataqueV1!;assert.equal(a.especialSubchefeV1?.indice,indice);return a;
}
function dentro(areas:ReturnType<typeof areasEspecialSubchefeWilddraw>):Ponto{
 for(let y=3;y<=15;y+=.25)for(let x=3;x<=25;x+=.25)if(acertouEspecialSubchefeWilddraw(areas,{x,y}))return {x,y};
 throw Error("área vazia");
}
test("20 subchefes têm 40 golpes autorais distintos, 7 formas e tempos legíveis",()=>{
 const todas=Object.values(SUBCHEFES_WILDDRAW).flat(),nomes=new Set(todas.map(x=>x.nome));
 assert.equal(Object.keys(SUBCHEFES_WILDDRAW).length,20);assert.equal(nomes.size,40);assert.equal(new Set(todas.map(x=>x.forma)).size,7);
 for(const b of BIOMAS_JOGAVEIS)for(const g of SUBCHEFES_WILDDRAW[b]){assert.ok(g.preparo>=35&&g.preparo+g.recuperacao<=90&&g.intervalo>g.preparo+g.recuperacao&&g.dano>=12);}
});
test("todos os 40 golpes executam no motor, avisam a área e só causam dano depois do preparo",()=>{
 for(const b of BIOMAS_JOGAVEIS){
  const {e,m}=fixture(b);
  for(const indice of [0,1] as const){
   const a=preparar(e,m,indice),g=golpeSubchefeWilddraw(b,indice),esp=a.especialSubchefeV1!,areas=areasEspecialSubchefeWilddraw(g,esp,a.dx,a.dy),p=dentro(areas),j=e.jogadores[0];
   const aviso=avisosAtaqueMobWilddraw(e,e.passo).find(v=>v.linhas)!;assert.ok(aviso,b+g.nome);assert.deepEqual(linhasAvisoAtaqueWilddraw(aviso),linhasEspecialSubchefeWilddraw(areas));
   assert.ok(aviso.linhas!.every(l=>Object.values(l).every(Number.isFinite)));
   j.x=p.x;j.y=p.y;
   if(g.forma==="rajada"){j.x=esp.origem.x+a.dx*2;j.y=esp.origem.y+a.dy*2;}
   const hp=j.hp;tickAte(e,a.impacto-1);assert.equal(j.hp,hp,b+g.nome);
   tick(e);assert.equal(a.executado,true);
   if(g.forma==="rajada"){assert.equal(e.pulsos.filter(q=>q.inimigo).length,5,b);for(let k=0;k<30&&j.hp===hp;k++)tick(e);}
   assert.ok(j.hp<hp,b+" "+g.nome+" sem dano real");
   // Remove somente artefatos da fixture entre os dois golpes; o ciclo é do motor.
   e.pulsos=[];e.monstros=[m];tickAte(e,Math.max(e.passo,a.fim));delete m.ataqueV1;
  }
  assert.equal(m.cicloSubchefeV1,2,b);
 }
});
test("zona marcada não persegue jogador: sair antes do impacto evita dano; anel tem centro seguro",()=>{
 const {e,m}=fixture("forja-submersa"),a=preparar(e,m,0),j=e.jogadores[0];j.x=3;j.y=3;
 tickAte(e,a.impacto);assert.equal(j.hp,100);
 tickAte(e,a.fim);const ring=preparar(e,m,1);j.x=ring.especialSubchefeV1!.origem.x;j.y=ring.especialSubchefeV1!.origem.y;
 tickAte(e,ring.impacto);assert.equal(j.hp,100);
});
test("reforços são limitados à primeira ocorrência; congelar cancela ataque marcado",()=>{
 const {e,m}=fixture("jardim",2);m.cicloSubchefeV1=1;const a=preparar(e,m,1);
 const n=e.monstros.length;tickAte(e,a.impacto);assert.equal(e.monstros.length,n+2);
 e.monstros=[m];tickAte(e,a.fim);m.cicloSubchefeV1=3;const b=preparar(e,m,1);
 tickAte(e,b.impacto);assert.equal(e.monstros.length,1);tickAte(e,b.fim);
 const c=preparar(e,m,0);m.frio=c.fim+20;tick(e);assert.equal(m.ataqueV1,undefined);tickAte(e,c.impacto);assert.ok(!e.monstros.some(v=>v.ataqueV1));
});
test("estado nativo e quadro conservam preparo, rejeitam ataque adulterado e preservam legado/evento",()=>{
 const {e,m}=fixture("eclipse");const a=preparar(e,m,0);
 const q=desserializar(quadroLimiar(e,0)) as Record<string,unknown>;
 assert.deepEqual(expandirQuadroLimiar(q)?.monstros[0].ataqueV1?.especialSubchefeV1,a.especialSubchefeV1);
 assert.equal(expandirQuadroLimiar({...q,subchefesV1:undefined}),null);
 assert.equal(validarEspecialSubchefeWilddraw({...a.especialSubchefeV1,indice:5}),false);
 const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;
 assert.deepEqual(salvo.monstros[0].ataqueV1?.especialSubchefeV1,a.especialSubchefeV1);
 assert.equal(salvo.monstros[0].cicloSubchefeV1,1);
 const velho=fixture("eclipse",1,false);tick(velho.e);assert.equal(velho.m.ataqueV1?.especialSubchefeV1,undefined);
 const evento=criarLimiar({modo:"surto",bioma:"jardim",semente:1,bots:[null],combateV3:true,fluxoV2:true,subchefesV1:true,evento:{id:"qa",nome:"QA",edicao:"teste"}});
 assert.equal(evento.subchefesV1,undefined);
});
test("aviso completo do subchefe tem prioridade e respeita o orçamento 3D mesmo em horda",()=>{
 const {e,m}=fixture("campo-esporos");const a=preparar(e,m,0);
 const normal={...a,especialSubchefeV1:undefined,corpo:true,projetil:false};
 e.monstros=[...Array.from({length:32},(_,i)=>({...m,id:100+i,tipo:"muda" as const,classe:"simples" as const,ataqueV1:normal})),m];
 const avisos=avisosAtaqueMobWilddraw(e,e.passo);assert.ok(avisos[0].linhas);assert.equal(avisos[0].linhas!.length,48);
 assert.ok(avisos.flatMap(linhasAvisoAtaqueWilddraw).length<=168);
});

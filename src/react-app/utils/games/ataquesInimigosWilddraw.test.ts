import {test} from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type MonstroLimiar,type EstadoLimiar} from "./limiar.ts";
import {desserializar} from "./espelho.ts";
import {perfilClasseWilddraw,type ClasseCombateWilddraw} from "./combateWilddraw.ts";
import {BIOMAS_WILDDRAW} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {avisosAtaqueMobWilddraw,linhasAvisoAtaqueWilddraw,corpoMob2dWilddraw} from "../../components/games/jogos/limiar/visualAntecipacaoMobWilddraw.ts";
import {momentoMobPartida} from "../../components/games/jogos/limiar/mobsPartidaWilddraw.ts";
import {antecipacaoAtivaWilddraw,amostrarAtaqueInimigoWilddraw,temposAtaqueInimigoWilddraw,validarAtaqueInimigoWilddraw} from "./ataquesInimigosWilddraw.ts";
const entrada={direcao:null,a:false,b:false};
function setup(classe:ClasseCombateWilddraw="simples"){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:19,sementeCombate:19,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true});
 const j=e.jogadores[0],o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);
 const mapa=mapaDaPartidaWilddraw(e)!,p=mapa.pontos.find(q=>q.x>3&&q.x<23&&q.y>2&&q.y<15&&[-2,-1,0,1,2,3,4].every(x=>mapa.anda(q.x+x,q.y,.45)))!;assert.ok(p);
 j.x=p.x;j.y=p.y;j.hp=j.teto=100;j.a={};j.cartas=[];j.cdPulso=99999;j.invulnerável=0;
 e.barreiras=[];delete e.destruicaoV1;const m={...e.monstros[0],tipo:perfilClasseWilddraw(classe).tipo,classe,variante:0,x:j.x+(classe==="distancia"?3.8:.67),y:j.y,vida:100,max:100,proximo:0,sinalAtaque:undefined,ataqueV1:undefined,frio:0} as MonstroLimiar;e.monstros=[m];e.pulsos=[];
 return {e,j,m};
}
const tick=(e:EstadoLimiar,n=1)=>{for(let i=0;i<n;i++)passoLimiar(e,[entrada]);};
test("220 espécies com preparação e recuperação positivas e chefes mais lentos",()=>{
 const ids=new Set<string>(),tempos=new Set<string>();for(const {id:bioma} of BIOMAS_WILDDRAW)for(const classe of ["simples","forte","distancia","elite","suporte","subchefe","chefe"] as ClasseCombateWilddraw[]){const p=perfilClasseWilddraw(classe);for(let variante=0;variante<p.variantes;variante++){const t=temposAtaqueInimigoWilddraw(bioma,{id:1,tipo:p.tipo,classe,variante});ids.add(bioma+":"+t.id);tempos.add(t.preparo+":"+t.recuperacao);assert.ok(t.preparo>=9&&t.recuperacao>=9&&t.preparo+t.recuperacao<90);if(classe==="chefe")assert.ok(t.preparo>=30);}}assert.equal(ids.size,220);assert.ok(tempos.size>20);
});
test("golpe só machuca no impacto, animação corporal e aviso precedem o dano",()=>{
 const {e,j,m}=setup();tick(e);const a=m.ataqueV1!;assert.ok(a);assert.equal(j.hp,100);assert.ok(validarAtaqueInimigoWilddraw(a));
 const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.monstros[0].ataqueV1,a);
 const p=amostrarAtaqueInimigoWilddraw(a,a.impacto-1)!;assert.ok(p.preparo&&p.fase<.45);const rig=momentoMobPartida(m,{...e,passo:a.impacto-1},.67,{Caminhada:1,Voo:1,Ataque:2,Morte:1});assert.ok(rig!==undefined&&rig<.9);
 const avisos=avisosAtaqueMobWilddraw({...e,passo:a.impacto-1},a.impacto-1);assert.equal(avisos.length,1);assert.ok(linhasAvisoAtaqueWilddraw(avisos[0]).length>0);assert.ok(corpoMob2dWilddraw(m,a.impacto-1).compr<1);
 while(e.passo<a.impacto-1){tick(e);assert.equal(j.hp,100);}tick(e);assert.ok(j.hp<100);assert.equal(a.executado,true);assert.equal(m.sinalAtaque,a.impacto);assert.equal(avisosAtaqueMobWilddraw(e,e.passo).length,0);assert.equal(amostrarAtaqueInimigoWilddraw(a,a.impacto)?.fase,.45);
});
test("rolamento durante a preparação permite escapar, sem seguir o alvo avisado",()=>{
 const {e,j,m}=setup();tick(e);const a=m.ataqueV1!;assert.ok(a);j.cargasEsquiva=2;
 passoLimiar(e,[{...entrada,b:true,eixoX:-1,eixoY:0}]);while(e.passo<a.impacto)passoLimiar(e,[{...entrada,eixoX:-1,eixoY:0}]);assert.equal(j.hp,100);assert.ok(Math.hypot(j.x-m.x,j.y-m.y)>1);assert.equal(a.executado,true);
});
test("disparo perigoso sai no impacto na direção travada, sem perseguir movimento posterior",()=>{
 const {e,m}=setup("distancia");tick(e);const a=m.ataqueV1!;assert.ok(a?.projetil);assert.equal(e.pulsos.length,0);const dx=a.dx,dy=a.dy;while(e.passo<a.impacto-1){passoLimiar(e,[{...entrada,eixoX:0,eixoY:1}]);assert.equal(e.pulsos.length,0);}tick(e);const p=e.pulsos.find(p=>p.inimigo)!;assert.ok(p);const r=Math.hypot(p.vx,p.vy);assert.ok(Math.abs(p.vx/r-dx)<.001&&Math.abs(p.vy/r-dy)<.001);
});
test("congelamento cancela aviso sem dano; pausa de oferta não adianta o relógio; evento/legado preservados",()=>{
 const {e,j,m}=setup();tick(e);const a=m.ataqueV1!;const antes=e.passo;
 e.ofertas[0]={id:999,cartas:["brasa"],fonte:"nível"};tick(e);assert.equal(e.passo,antes);delete e.ofertas[0];
 m.frio=e.passo+60;tick(e);assert.equal(m.ataqueV1,undefined);assert.equal(j.hp,100);assert.equal(avisosAtaqueMobWilddraw(e,e.passo).length,0);assert.equal(validarAtaqueInimigoWilddraw({...a,dx:3}),false);
 e.tituloEvento="Competição";assert.equal(antecipacaoAtivaWilddraw(e),false);delete e.tituloEvento;j.bot="medio";assert.equal(antecipacaoAtivaWilddraw(e),false);
});

test("criatura derrotada durante preparo não dispara depois de morrer",()=>{const {e,j,m}=setup("distancia");tick(e);assert.ok(m.ataqueV1);m.vida=0;tick(e,45);assert.ok(!e.monstros.some(x=>x.id===m.id&&x.vida>0));assert.equal(e.pulsos.filter(p=>p.inimigo).length,0);assert.equal(j.hp,100);});

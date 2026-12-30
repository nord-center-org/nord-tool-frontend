import {test} from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type MonstroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import {criarImpactoFlechaWilddraw,recuoFlechaWilddraw,poseReacaoFlechaWilddraw,faiscasFlechaWilddraw,validarImpactoFlechaWilddraw} from "../../../../utils/games/impactoFlechaWilddraw.ts";
const entrada={direcao:null,a:false,b:false};
function jogo(novo:boolean,critico:boolean,classe:MonstroLimiar["classe"]="simples",oficial=false,arma:"arco"|"besta"|"cajado"="arco"){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:19,sementeCombate:19,bots:[null],fluxoV2:true,combateV3:true,impactoFlechaV1:novo?true:undefined});
 const j=e.jogadores[0],o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);const m=e.monstros[0];e.monstros=[m];e.barreiras=[];
 j.a=critico?{crítico:1}:{};j.cartas=[];j.infusões=[];j.familiares=[];j.órbitas=[];j.cdPulso=0;j.armaV1=arma;
 m.x=j.x+2;m.y=j.y;m.vida=m.max=1000;m.frio=e.passo+500;m.proximo=e.passo+99999;m.classe=classe;
 if(classe==="chefe")m.tipo="colosso";if(oficial){e.tituloEvento="oficial";delete e.impactoFlechaV1;}
 e.pulsos=[];let sorteios=0;e.rng=()=>{sorteios++;return critico?0:.99;};
 const x=m.x,y=m.y;let impacto:typeof e.eventos[number]|undefined,marcou=false;
 for(let i=0;i<160&&!impacto;i++){passoLimiar(e,[entrada]);marcou||=e.pulsos.some(b=>b.flechaContatoV1);impacto=e.eventos.find(v=>v.tipo==="impacto"&&v.danoContatoArma!==undefined||v.tipo==="impacto"&&m.vida<1000);}
 assert.ok(impacto);
 return {e,m,j,impacto,marcou,x,y,sorteios};
}
test("flecha real reage sem mudar dano ou sorteios; critico e massa mudam intensidade",()=>{
 for(const critico of [false,true])for(const classe of ["simples","forte","elite","chefe"] as const){
  const a=jogo(false,critico,classe),b=jogo(true,critico,classe);
  assert.equal(a.m.vida,b.m.vida);assert.equal(a.sorteios,b.sorteios);assert.ok(b.marcou);assert.ok(!a.marcou);
  const hit=b.impacto.impactoFlechaV1!;assert.ok(hit);assert.equal(hit.critico,critico);assert.equal(b.impacto.x,b.x);assert.equal(b.impacto.y,b.y);
  assert.deepEqual(b.m.impactoFlechaV1,hit);assert.equal(a.m.impactoFlechaV1,undefined);
  const r=recuoFlechaWilddraw(hit,classe,b.m.tipo);assert.ok(Math.abs(b.m.x-a.m.x-r)<1e-6);assert.equal(b.m.y,a.m.y);
  const q=expandirQuadroLimiar(desserializar(quadroLimiar(b.e,0)));assert.deepEqual(q?.monstros[0].impactoFlechaV1,hit);
 }
 assert.ok(jogo(true,true).m.x>jogo(true,false).m.x);
 assert.ok(jogo(true,false,"simples").m.x>jogo(true,false,"forte").m.x);
});
test("besta tem contato proprio, cajado e disputa oficial nao recebem recuo de flecha",()=>{
 for(const [arma,esperado] of [["besta",true],["cajado",false]] as const){
  const a=jogo(true,false,"simples",false,arma);assert.equal(!!a.impacto.impactoFlechaV1,esperado);assert.equal(a.marcou,esperado);
 }
 const a=jogo(true,false,"simples",true);assert.equal(a.impacto.impactoFlechaV1,undefined);assert.equal(a.m.x,a.x);
});
test("forca, direcao, particulas e retorno ao repouso sao deterministas e limitados",()=>{
 assert.equal(criarImpactoFlechaWilddraw(100,1,0,0,20,false),undefined);
 assert.equal(criarImpactoFlechaWilddraw(100,0,0,10,20,false),undefined);
 const a=criarImpactoFlechaWilddraw(100,3,4,15,100,false)!,b=criarImpactoFlechaWilddraw(100,3,4,35,100,true)!;
 assert.ok(validarImpactoFlechaWilddraw(a,100));assert.ok(b.forca>a.forca);
 assert.equal(recuoFlechaWilddraw(b,"subchefe","colosso"),0);
 assert.ok(poseReacaoFlechaWilddraw(b,101).pulso>poseReacaoFlechaWilddraw(a,101).pulso);
 assert.deepEqual(poseReacaoFlechaWilddraw(b,122),{pulso:0,x:0,y:0,escala:1});
 assert.equal(faiscasFlechaWilddraw(a,.05).length,4);assert.equal(faiscasFlechaWilddraw(b,.05).length,7);
 assert.ok(faiscasFlechaWilddraw(b,.28).every(f=>f.tam===0));
 assert.equal(validarImpactoFlechaWilddraw({...b,dx:4},100),false);
 assert.equal(validarImpactoFlechaWilddraw({...b,inicio:101},100),false);
 const j=jogo(true,false);const q=desserializar(quadroLimiar(j.e,0)) as typeof j.e;q.monstros[0].impactoFlechaV1={...b,inicio:j.e.passo+1};assert.equal(expandirQuadroLimiar(q),null);
});
test("dois contatos no mesmo tick nao empilham recuo; pedra bloqueia deslocamento",()=>{
 const {e,m,j}=jogo(true,false);e.pulsos=[];j.cdPulso=99999;m.x=j.x+2;m.y=j.y;m.vida=m.max=1000;delete m.impactoFlechaV1;const x=m.x,y=m.y;
 const disparo=(id:number)=>({id,x:x-.3,y,sx:x-.3,sy:y,vx:.2,vy:0,dono:0,dano:50,t:30,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.11,flechaContatoV1:true as const});
 e.pulsos=[disparo(999),disparo(1000)];passoLimiar(e,[entrada]);const hits=e.eventos.filter(v=>v.impactoFlechaV1);assert.equal(hits.length,2);const r=recuoFlechaWilddraw(hits[0].impactoFlechaV1!,m.classe,m.tipo);assert.ok(Math.abs(m.x-x-r)<1e-6);
 m.x=x;m.y=y;delete m.impactoFlechaV1;e.barreiras=[{x:x+.31+.2+.025,y,r:.2,tipo:"pedra"}];e.pulsos=[disparo(1001)];passoLimiar(e,[entrada]);assert.ok(e.eventos.some(v=>!!v.impactoFlechaV1));assert.equal(m.x,x);assert.equal(m.y,y);
});

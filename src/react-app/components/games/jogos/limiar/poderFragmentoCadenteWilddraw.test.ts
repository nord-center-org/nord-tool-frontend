import test from "node:test";
import assert from "node:assert/strict";
import { EFEITO_FRAGMENTO_CADENTE,poseCadente } from "./poderFragmentoCadenteWilddraw.ts";
import { criarLimiar,aplicarCartaLimiar,passoLimiar,type EstadoLimiar,type MonstroLimiar } from "../../../../utils/games/limiar.ts";

const V={direcao:null,a:false,b:false} as const;
function preparar(v3=true){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:2,fluxoV2:true,combateV3:v3?true:undefined}),j=e.jogadores[0];
  assert.ok(aplicarCartaLimiar(e,j,"quedaabate"));assert.equal(j.a.meteoroAbate,.37);
  passoLimiar(e,[V]);assert.equal(e.fase,"batalha");
  e.barreiras=[];e.monstros=[];e.pulsos=[];j.cdPulso=1e9;j.invulnerável=1e9;
  return {e,j};
}
function mob(e:EstadoLimiar,id:number,x:number,y:number,vida=1000):MonstroLimiar{
  const j=e.jogadores[0];
  return {id,tipo:"muda",classe:"simples",variante:0,x:j.x+x,y:j.y+y,vida,max:1000,fase:0,frio:1e9,marca:0,proximo:1e9,dot:{x:0,y:0},últimoFrio:-999};
}
function flecha(e:EstadoLimiar,m:MonstroLimiar,rolagem=.2){
  e.rng=()=>rolagem;
  e.pulsos=[{id:e.sequência++,x:m.x,y:m.y,sx:m.x,sy:m.y,vx:0,vy:0,dono:0,dano:100,t:2,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}];
  passoLimiar(e,[V]);
  return e.eventos.filter(ev=>ev.efeitoVisual===EFEITO_FRAGMENTO_CADENTE);
}

test("Fragmento Cadente V3: só após abate e sorteio correto, centro no próximo inimigo vivo mesmo fora da área do cadáver",()=>{
  const {e}=preparar();
  const m=mob(e,101,2,0,1),alvo=mob(e,102,5,0),longe=mob(e,103,-4,3);
  // Um cadáver ainda no array não pode ser sorteado, mesmo sendo o mais próximo.
  const morto=mob(e,104,2.2,0,0);e.monstros=[m,longe,morto,alvo];
  const ev=flecha(e,m);
  assert.equal(ev.length,1);assert.equal(ev[0].r,1.85);assert.equal(ev[0].x,alvo.x);assert.equal(ev[0].y,alvo.y);
  assert.ok(m.vida<=0);assert.ok(alvo.vida<1000);assert.equal(longe.vida,1000);
});
test("empate entre vivos tem desempate determinístico pelo ID, não pela ordem de processamento",()=>{
  const {e}=preparar();
  const m=mob(e,101,2,0,1),b=mob(e,909,2,3),a=mob(e,808,2,-3);
  e.monstros=[m,b,a];
  const ev=flecha(e,m);assert.equal(ev.length,1);assert.equal(ev[0].x,a.x);assert.equal(ev[0].y,a.y);
  assert.ok(a.vida<1000);assert.equal(b.vida,1000);
});
test("último inimigo não produz meteoro vazio sobre o cadáver",()=>{
  const {e,j}=preparar();const m=mob(e,101,2,0,1);
  e.monstros=[m];const ev=flecha(e,m);
  assert.equal(ev.length,0);assert.equal(j.abates,1);assert.ok(m.vida<=0);
});
test("o meteoro pode derrotar o segundo alvo e acertar alvos próximos, sem encadear meteoros infinitos",()=>{
  const {e,j}=preparar();
  const m=mob(e,101,2,0,1),alvo=mob(e,102,4.75,0,1),vizinho=mob(e,103,5.25,0,1);
  e.monstros=[m,alvo,vizinho];
  const ev=flecha(e,m);
  assert.equal(ev.length,1);assert.equal(ev[0].x,alvo.x);assert.equal(j.abates,3);
  assert.ok(m.vida<=0&&alvo.vida<=0&&vizinho.vida<=0);
});
test("sorteio falho não cria meteoro nem seleciona novo alvo",()=>{
  const {e}=preparar();const m=mob(e,101,2,0,1),alvo=mob(e,102,4,0);
  e.monstros=[m,alvo];const ev=flecha(e,m,.99);
  assert.equal(ev.length,0);assert.equal(alvo.vida,1000);
});
test("replay competitivo legado conserva centro original do abate e raio sem mudança de sorteio",()=>{
  const {e}=preparar(false),m=mob(e,101,2,0,1),o=mob(e,102,2.5,.9);
  e.monstros=[m,o];const ev=flecha(e,m);
  assert.equal(ev.length,1);assert.equal(ev[0].x,m.x);assert.equal(ev[0].y,m.y);assert.equal(ev[0].r,1.85);
  assert.ok(m.vida<=0&&o.vida<1000);
});
test("meteoro desce, seis lascas e onda crescem",()=>{
  const a=poseCadente(0,1.85),b=poseCadente(.3,1.85);
  assert.equal(a.fragmentos.length,6);assert.ok(b.z<a.z&&b.r>a.r);
});


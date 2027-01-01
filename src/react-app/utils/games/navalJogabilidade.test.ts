import test from "node:test";
import assert from "node:assert/strict";
import { novaPartidaNaval, disparar, passoNaval, selecionarCasaNaval, podeMirarNaval, TEMPO_VEZ, N } from "./naval.ts";
import { quadroNavalPrivado, sorteioNavalSeguro } from "./navalPrivacidade.ts";
const P = { direcao: null, a: false, b: false } as const;
const partida = (modo: "classico"|"salva"|"especiais" = "classico", n=2) => novaPartidaNaval({modo,semente:93,jogadores:Array.from({length:n},()=>({bot:null}))});

test("ação direta não pula pausa, vez, limite, alvo ou coordenada; rejeição sem mudar estado",()=>{
  const e=partida(); const j=e.vez,f=1-j;
  for (const c of [-1,N*N,1.5,NaN]) { const s=JSON.stringify(e);assert.equal(disparar(e,j,f,c,"tiro"),false);assert.equal(JSON.stringify(e),s); }
  assert.equal(disparar(e,j,j,0,"tiro"),false);
  assert.equal(disparar(e,1-j,f,0,"tiro"),false);
  assert.equal(disparar(e,j,f,0,"tiro"),true);
  const s=JSON.stringify(e);assert.equal(disparar(e,j,f,1,"tiro"),false);assert.equal(JSON.stringify(e),s);
  assert.equal(e.tirosNaVez,0);
  e.passo=e.esperaAte;assert.equal(disparar(e,j,f,1,"tiro"),false);
});

test("Salva respeita intervalo e mantém tiros restantes ao mudar frota afundada",()=>{
  const e=partida("salva",4),j=e.vez,fi=(j+1)%4,f=e.frotas[fi];
  const n=f.navios.at(-1)!;
  for(const nav of f.navios) {nav.acertos=nav.tam;nav.afundado=true;for(const c of nav.casas)f.tiros[c]=3;}
  n.acertos--;n.afundado=false;const c=n.casas.at(-1)!;f.tiros[c]=0;
  assert.equal(selecionarCasaNaval(e,j,fi,c),true);const antes=e.tirosNaVez;
  assert.equal(disparar(e,j,fi,c,"tiro"),true);assert.equal(f.viva,false);assert.equal(e.tirosNaVez,antes-1);
  assert.notEqual(e.cursor.frota,fi);assert.equal(disparar(e,j,e.cursor.frota,0,"tiro"),false);
  e.passo=e.esperaAte;assert.equal(disparar(e,j,e.cursor.frota,0,"tiro"),true);
});

test("toque seleciona, mas não confirma; não mira por outro jogador, bot ou durante pausa",()=>{
  const e=partida(),j=e.vez,fi=1-j;
  const total=e.jogadores[j].tiros;
  assert.equal(selecionarCasaNaval(e,j,fi,37),true);assert.deepEqual(e.cursor,{frota:fi,x:7,y:3});
  assert.equal(e.jogadores[j].tiros,total);assert.equal(selecionarCasaNaval(e,fi,j,1),false);
  assert.equal(selecionarCasaNaval(e,j,j,2),false);assert.equal(selecionarCasaNaval(e,j,fi,100),false);
  e.jogadores[j].bot="facil";assert.equal(selecionarCasaNaval(e,j,fi,1),false);e.jogadores[j].bot=null;
  assert.equal(disparar(e,j,fi,37,"tiro"),true);assert.equal(podeMirarNaval(e,j,fi,38),false);
});

test("no prazo do turno apenas uma ação por passo, inclusive em Salva",()=>{
  const e=partida("salva"),j=e.vez;
  e.passo=TEMPO_VEZ*2-1;passoNaval(e,e.jogadores.map((_,i)=>i===j?{...P,a:true}:P));
  assert.equal(e.jogadores[j].tiros,1);assert.equal(e.tirosNaVez,4);
});

test("projeção pública não leva casas intactas, plano, semente ou campos extras",()=>{
  const e=partida("especiais",8);
  e.planoBot={frota:0,casa:14,arma:"tiro",em:150};
  Object.assign(e,{segredo:"MARCADOR"});Object.assign(e.frotas[0],{segredo:"MARCADOR"});
  Object.assign(e.frotas[0].navios[0],{segredo:"MARCADOR"});Object.assign(e.jogadores[0],{segredo:"MARCADOR"});Object.assign(e.cursor,{segredo:"MARCADOR"});
  for(const vaga of [-1,NaN,1.5,8,...Array.from({length:8},(_,i)=>i)]){
    const q=quadroNavalPrivado(e,vaga);assert.ok(!JSON.stringify(q).includes("MARCADOR"));assert.equal(q.planoBot,null);assert.equal("sorteio" in q,false);
    for(const [i,f] of q.frotas.entries())assert.equal(f.navios.reduce((s,n)=>s+n.casas.length,0),vaga===i?12:0);
  }
  const nav=e.frotas[1].navios[0];nav.afundado=true;assert.deepEqual(quadroNavalPrivado(e,-1).frotas[1].navios[0].casas,nav.casas);
  const q=quadroNavalPrivado(e,0);q.frotas[0].navios[0].casas.length=0;assert.equal(e.frotas[0].navios[0].casas.length,4);
});

test("injeção de entropia substitui a semente sem registrar fonte na projeção",()=>{
  const rand=sorteioNavalSeguro();for(let i=0;i<100;i++){const r=rand();assert.ok(r>=0&&r<1);}
  let chamadas=0; const r=()=>{chamadas++;return rand();};
  const e=novaPartidaNaval({modo:"classico",semente:1,sorteioPrivado:r,jogadores:[{bot:null},{bot:null}]});
  assert.ok(chamadas>0);assert.equal(e.sorteio,r);assert.equal("sorteio" in quadroNavalPrivado(e,-1),false);
});

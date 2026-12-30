import assert from "node:assert/strict";
import { test } from "node:test";
import { CARTAS_LIMIAR, ELEMENTOS } from "./cartasLimiar.ts";
import { aplicarCartaLimiar,cadênciaLimiar,criarLimiar,passoLimiar,potênciaLimiar,quadroLimiar,expandirQuadroLimiar,type ModoLimiar } from "./limiar.ts";
import { serializar } from "./espelho.ts";
import { codificarEstadoNativo,decodificarEstadoNativo } from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const;
const preparar=(modo:ModoLimiar="expedicao",n=1)=>criarLimiar({modo,bioma:"jardim",semente:271,bots:Array.from({length:n},()=>null)});
const abrir=(e:ReturnType<typeof preparar>)=>passoLimiar(e,e.jogadores.map(()=>({...V,a:true})));

test("Recomp registra as 100 cartas distintas nas quatro raridades", ()=>{
  assert.equal(new Set(CARTAS_LIMIAR.map(c=>c.id)).size,100);
  assert.deepEqual([0,1,2,3].map(i=>CARTAS_LIMIAR.filter(c=>c.raro===i).length),[32,32,25,11]);
  for(const e0 of ELEMENTOS){
    assert.equal(CARTAS_LIMIAR.filter(c=>c.efeito.infunde===e0).length,1);
    assert.equal(CARTAS_LIMIAR.filter(c=>c.efeito.aprimora===e0).length,1);
    assert.equal(CARTAS_LIMIAR.filter(c=>c.efeito.órbita===e0).length,1);
    assert.equal(CARTAS_LIMIAR.filter(c=>c.efeito.poção===e0).length,1);
  }
});

test("oito vagas com ofertas próprias e escolha individual antes de iniciar",()=>{
  const e=preparar("expedicao",8);assert.equal(e.jogadores.length,8);assert.equal(Object.keys(e.ofertas).length,8);
  const o=e.ofertas[7];passoLimiar(e,[V,V,V,V,V,V,V,{...V,b:true}]);
  assert.equal(e.jogadores[7].índice,1);assert.equal(e.jogadores[0].índice,0);
  passoLimiar(e,[V,V,V,V,V,V,V,{...V,a:true}]);assert.equal(e.jogadores[7].cartas[0],o.cartas[1]);assert.equal(Object.keys(e.ofertas).length,7);
  abrir(e);assert.equal(e.fase,"batalha");
  assert.ok(e.monstros.length>8);
});

test("anda e dispara no alvo mais próximo; esquiva consome cargas e recarrega",()=>{
  const e=preparar();abrir(e);const j=e.jogadores[0];
  e.monstros[0].x=j.x;e.monstros[0].y=j.y-3;
  const y=j.y;
  const mover={...V,eixoX:0,eixoY:1,direcao:"baixo"} as const;
  passoLimiar(e,[mover]);assert.ok(e.eventos.some(ev=>ev.tipo==="pulso"&&ev.dono===0));
  for(let i=0;i<9;i++)passoLimiar(e,[mover]);
  assert.ok(j.y>y+.7);assert.ok(j.sinal>0);assert.ok((j.miraY??0)<0);
  const anterior=j.y;passoLimiar(e,[{...V,eixoY:1,direcao:"baixo",b:true}]);
  assert.ok(j.y>anterior+.13);assert.ok(j.dashCd>e.passo);assert.equal(j.cargasEsquiva,1);
  passoLimiar(e,[V]);
  for(let i=0;i<8;i++)passoLimiar(e,[V]);
  passoLimiar(e,[{...V,eixoY:-1,b:true}]);
  assert.equal(j.cargasEsquiva,0);
  const quando=j.dashCd;
  e.passo=quando-1;passoLimiar(e,[V]);
  assert.equal(j.cargasEsquiva,1);
});

test("categorias de dano se multiplicam e cadência avança em degraus",()=>{
  const e=preparar(),j=e.jogadores[0];
  for(const id of ["quartzo","frente","sentinela","pulso"])assert.equal(aplicarCartaLimiar(e,j,id),true);
  assert.ok(Math.abs(potênciaLimiar(j,e.passo,true,"colosso")-(12*1.28*.87*1.24))<.0001);
  assert.ok(Math.abs(potênciaLimiar(j,e.passo,false,"colosso")-(12*1.28*1.24))<.0001);
  const v=cadênciaLimiar(j,e.passo);j.a.cadência=.22;assert.equal(cadênciaLimiar(j,e.passo),v);
  j.a.cadência=.24;assert.ok(cadênciaLimiar(j,e.passo)<v);
});

test("as 100 cartas são aplicáveis e cada uma é reconhecida sem NaN",()=>{
  for(const c of CARTAS_LIMIAR){
    const e=preparar();const j=e.jogadores[0];assert.equal(aplicarCartaLimiar(e,j,c.id),true,c.id);
    assert.equal(j.cartas[0],c.id);
    assert.ok(Number.isFinite(potênciaLimiar(j,e.passo,true)));
    assert.ok(Number.isFinite(cadênciaLimiar(j,e.passo)));
  }
});

test("oferta de Ônus cobra vida, oferta normal não; Arena dá trio automático",()=>{
  let e=preparar(); const j=e.jogadores[0];
  e.ofertas[0]={id:99,fonte:"ônus",cartas:["quartzo","umbral","trindade"]};
  aplicarCartaLimiar(e,j,"quartzo");assert.equal(j.teto,77);
  e=preparar("arena",8);
  assert.ok(e.jogadores.every(h=>h.cartas.length===3));
  assert.equal(e.modo,"arena");
});

test("levantamento cooperativo e restauração mantém RNG e decisões",()=>{
  const e=preparar("expedicao",2);abrir(e);
  const j=e.jogadores[0], k=e.jogadores[1];
  j.hp=0;j.quedouEm=e.passo;k.x=j.x;k.y=j.y;
  e.monstros.splice(1);e.monstros[0].x=2;e.monstros[0].y=2;e.monstros[0].vida=5000;
  for(let i=0;i<114;i++)passoLimiar(e,[V,V]);
  assert.ok(j.hp>0);
  const salvo=codificarEstadoNativo(e), outro=decodificarEstadoNativo(salvo) as typeof e;
  for(let i=0;i<90;i++){passoLimiar(e,[V,V]);passoLimiar(outro,[V,V]);}
  assert.deepEqual(serializar(e),serializar(outro));
});

test("Surto, Selo e Expedição têm condições diferentes de passagem",()=>{
  const a=preparar("surto");abrir(a);a.relógio=1;passoLimiar(a,[V]);assert.equal(a.andar,2);
  const b=preparar("selo");abrir(b);b.favor=2+b.jogadores.length*2;passoLimiar(b,[V]);assert.equal(b.andar,2);
  const c=preparar();abrir(c);c.monstros=[];passoLimiar(c,[V]);assert.equal(c.andar,2);
});


test("esconde as ofertas das outras vagas e envelope de oito cabe no WebSocket",()=>{
  const e=preparar("expedicao",8);
  e.pulsos=Array.from({length:315},(_,id)=>({
    id,x:25.147,y:16.173,sx:2,sy:3,vx:-.34,vy:.55,dono:id%8,dano:13,t:28,inimigo:false,fura:2,paredes:0,saltos:0,dividir:true,quer:false,acertou:[],r:.14,elementos:["brasa","gelo"],
  }));
  const q=quadroLimiar(e,7);
  const s=expandirQuadroLimiar(q);
  assert.ok(s);assert.deepEqual(Object.keys(s.ofertas),["7"]);assert.equal(s.pulsos.length,315);
  assert.ok(Buffer.byteLength(JSON.stringify({n:890,s:q,ev:e.eventos,m:{fase:"jogando",contagem:0,pausado:false,rodada:3,vitorias:[0,0,0,0,0,0,0,0]}}))<14000);
});

test("campanha continua além do limite anterior e tem chefes a cada cinco capítulos",()=>{
  const e=preparar();
  assert.equal(e.limite,0);
  for(let capítulo=1;capítulo<=16;capítulo++){
    abrir(e);
    assert.equal(e.andar,capítulo);
    assert.equal(e.monstros.some(m=>m.tipo==="colosso"),capítulo%5===0);
    e.monstros=[];passoLimiar(e,[V]);
    assert.equal(e.fase,"ofertas");
  }
});
test("Arena é PvE por pontuação e projéteis de aliados não causam dano",()=>{
  const e=preparar("arena",2);
  e.fimEm=1;passoLimiar(e,[V,V]);assert.ok(e.monstros.length);
  const [a,b]=e.jogadores;
  b.x=a.x;b.y=a.y;b.invulnerável=0;e.pulsos=[{
    id:414,x:b.x,y:b.y,sx:b.x,sy:b.y,vx:0,vy:0,dono:a.id,dano:99,t:2,inimigo:false,
    fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.5,
  }];
  passoLimiar(e,[V,V]);assert.equal(b.hp,b.teto);
  a.pontos=15;b.pontos=37;e.andar=e.limite;e.relógio=1;
  passoLimiar(e,[V,V]);assert.equal(e.resultado,b.id);
});

for(const modo of ["surto","selo"] as const){
  test(`${modo}: guardiões no 4º, 8º e último andar impedem avanço e preservam o Guia do Ônus`,()=>{
    const e=preparar(modo);
    for(let andar=1;andar<=e.limite;andar++){
      abrir(e);
      assert.equal(e.andar,andar);
      assert.equal(e.fase,"batalha");
      const chefe=andar%4===0||andar===e.limite;
      const guardiões=e.monstros.filter(m=>m.tipo==="colosso");
      assert.equal(guardiões.length,chefe?1:0);
      e.relógio=1;
      e.favor=2+e.jogadores.length*2;
      if(chefe){
        e.monstros=guardiões;
        passoLimiar(e,[V]);
        assert.equal(e.andar,andar,"guardião vivo bloqueia o avanço");
        assert.equal(e.fase,"batalha");
      }
      e.monstros=[];e.golpesNoAndar=0;
      passoLimiar(e,[V]);
      if(andar===e.limite){assert.equal(e.fase,"fim");assert.ok(e.vitória);}
      else{
        assert.equal(e.andar,andar+1);
        assert.equal(e.fase,"ofertas");
        if(chefe)assert.equal(e.ofertas[0].fonte,"ônus");
      }
    }
  });
}

test("oito jogadores com dez luas, quatro familiares e lâminas preservam privacidade e envelope",()=>{
  const e=preparar("expedicao",8);
  for(const j of e.jogadores)for(const id of ["obrasa","oraio","oveneno","ogelo","ocura","pbrasa","praio","pveneno","pgelo","lacerto","lpoção","labate","lferido"])assert.ok(aplicarCartaLimiar(e,j,id));
  e.pulsos=Array.from({length:315},(_,id)=>({id,x:25.147,y:16.173,sx:2,sy:3,vx:-.34,vy:.55,dono:id%8,dano:13,t:28,inimigo:false,fura:2,paredes:0,saltos:0,dividir:true,quer:false,acertou:[],r:.14,elementos:["brasa","gelo"]}));
  const q=quadroLimiar(e,7),s=expandirQuadroLimiar(q);
  assert.ok(s);assert.equal(s.pulsos.length,315);
  for(const j of s.jogadores){
    assert.deepEqual(j.visualOrbitas,[3,3,4,4,5,5,6,6,7,7]);assert.deepEqual(j.visualMariposas,[1,2,3,4]);assert.equal(j.cartas.length,j.id===7?13:0);
  }
  assert.ok(Buffer.byteLength(JSON.stringify({n:890,s:q,ev:e.eventos,m:{fase:"jogando",contagem:0,pausado:false,rodada:3,vitorias:Array(8).fill(0)}}))<14000);
});

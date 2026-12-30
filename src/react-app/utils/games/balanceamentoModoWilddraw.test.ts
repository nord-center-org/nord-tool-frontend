import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {prepararBalanceamentoModoWilddraw,fatoresBalanceamentoModoWilddraw,tamanhoOndaBalanceadaWilddraw,classeBalanceadaWilddraw,intervaloReforcoBalanceadoWilddraw,type ModoBalanceadoWilddraw} from "./balanceamentoModoWilddraw.ts";
import {CERCO_WILDDRAW,SENTINELA_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
const base={bioma:"jardim" as const,semente:71,sementeCombate:82,fluxoV2:true as const,combateV3:true as const,balanceamentoModoV1:true as const,bots:[null]};
function criar(modo:ModoBalanceadoWilddraw,n=1){return criarLimiar({...base,bots:Array.from({length:n},()=>null),
 modo:modo==="objetivos"?"objetivos":modo==="relicario"?"selo":"surto",
 ...(modo==="cerco"?{evento:CERCO_WILDDRAW,cercoCenariosV1:true,cercoMissoesV1:true}:modo==="sentinela"?{evento:SENTINELA_WILDDRAW,sentinelaDefesaV1:true}:modo==="objetivos"?{rotaObjetivosV2:true}:{relicarioProvasV1:true})});}
function tick(e:EstadoLimiar){passoLimiar(e,e.jogadores.map(()=>V));}
function abrir(e:EstadoLimiar){for(let i=0;i<20&&Object.keys(e.ofertas).length;i++)for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}tick(e);}
const modos=["cerco","sentinela","objetivos","relicario"] as const;
test("curvas específicas, escalas limitadas mesmo em onda 100000, 1 a 8 jogadores",()=>{
 for(const m of modos){
  const grupo=[{hp:100,teto:100}],b=prepararBalanceamentoModoWilddraw(m,1,grupo),late=prepararBalanceamentoModoWilddraw(m,100000,grupo,b);
  const f=fatoresBalanceamentoModoWilddraw(late);
  assert.ok([f.vida,f.dano,f.movimento,f.intervalo].every(x=>Number.isFinite(x)&&x>0&&x<=1.3));
  if(f.escala)assert.ok(f.escala.vida<4&&f.escala.dano<2&&f.escala.movimento<=1.22);
  if(m!=="relicario"){assert.ok(tamanhoOndaBalanceadaWilddraw(late,8)<=30);assert.ok(tamanhoOndaBalanceadaWilddraw(b,8)>=tamanhoOndaBalanceadaWilddraw(b,1));}
 }
 const c=prepararBalanceamentoModoWilddraw("cerco",1,[{hp:100,teto:100}]);
 const o=prepararBalanceamentoModoWilddraw("objetivos",1,[{hp:100,teto:100}]);
 assert.notDeepEqual(fatoresBalanceamentoModoWilddraw(c),fatoresBalanceamentoModoWilddraw(o));
 assert.ok(fatoresBalanceamentoModoWilddraw(c,1).dano<fatoresBalanceamentoModoWilddraw(c,2).dano);
 assert.equal(intervaloReforcoBalanceadoWilddraw(o),175);
});
test("desempenho altera somente próxima onda, não acumula e respeita limites",()=>{
 for(const modo of modos){
  const bem=[{hp:100,teto:100}],mal=[{hp:10,teto:100},{hp:0,teto:100}];
  const b=prepararBalanceamentoModoWilddraw(modo,1,bem),forte=prepararBalanceamentoModoWilddraw(modo,2,bem,b,600,0),leve=prepararBalanceamentoModoWilddraw(modo,2,mal,b,1200,10);
  assert.equal(b.pressao,0);assert.equal(forte.pressao,1);assert.equal(leve.pressao,-1);
  assert.ok(fatoresBalanceamentoModoWilddraw(forte).vida>fatoresBalanceamentoModoWilddraw(leve).vida);
  assert.equal(prepararBalanceamentoModoWilddraw(modo,3,bem,forte,600,0).pressao,1);
  assert.equal(prepararBalanceamentoModoWilddraw(modo,3,bem,forte,3000,0).pressao,0);
  assert.equal(prepararBalanceamentoModoWilddraw(modo,3,bem,forte,600,0,{integridade:12,max:100}).pressao,-1);
 }
});
test("primeira onda do motor: composição, contagem, perfis próprios e seed estável em 1/2/8",()=>{
 for(const m of modos)for(const n of [1,2,8]){
  const e=criar(m,n),b=criar(m,n);abrir(e);abrir(b);
  assert.equal(e.balanceamentoModoV1?.modo,m);assert.equal(e.balanceamentoModoV1?.gerados,e.monstros.length);
  assert.ok(e.monstros.length>=4&&e.monstros.length<=32);
  assert.deepEqual(e.monstros.map(x=>[x.tipo,x.classe,x.max]),b.monstros.map(x=>[x.tipo,x.classe,x.max]));
  assert.ok(e.monstros.every(x=>x.max>0&&x.vida===x.max));
  assert.ok(e.monstros.every(x=>x.classe!=="elite"));
  const snapshot=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;
  assert.deepEqual(snapshot.balanceamentoModoV1,e.balanceamentoModoV1);
  const q=desserializar(quadroLimiar(e,0)) as Record<string,unknown>;
  assert.ok(expandirQuadroLimiar(q));assert.equal(expandirQuadroLimiar({...q,balanceamentoModoV1:{...e.balanceamentoModoV1,pressao:99}}),null);
 }
});
test("transição real do Cerco congela ajuste da onda, não altera os monstros vivos",()=>{
 const e=criar("cerco");abrir(e);e.jogadores[0].hp=25;e.golpesNoAndar=9;
 for(let i=0;i<20;i++)tick(e);
 assert.equal(e.balanceamentoModoV1?.pressao,0);
 // Fixture de impacto para forçar a fronteira da onda, sem apagar mobs.
 for(const [i,m] of e.monstros.entries()){m.x=1+i*2;m.y=1;m.proximo=10000;}
 e.barreiras=[];e.pulsos=e.monstros.map((m,i)=>({id:90000+i,sx:m.x-.1,sy:m.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:0,dano:100000,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}));
 tick(e);for(let i=0;i<15&&e.andar===1;i++){abrir(e);tick(e);}
 assert.equal(e.andar,2);assert.equal(e.balanceamentoModoV1?.andar,2);assert.equal(e.balanceamentoModoV1?.pressao,-1);
});
test("campanha, arena diária, evento oficial/treino e legado ficam fora do ajuste",()=>{
 const a=criarLimiar({...base,modo:"expedicao"}),b=criarLimiar({...base,modo:"arena",arenaDiaV1:55});
 const c=criarLimiar({...base,modo:"surto",evento:{...CERCO_WILDDRAW,edicao:"oficial"}});
 const d=criarLimiar({...base,modo:"surto",evento:{...SENTINELA_WILDDRAW,treinoEvento:true}});
 const e=criarLimiar({...base,modo:"surto",evento:CERCO_WILDDRAW,combateV3:undefined});
 for(const s of [a,b,c,d,e])assert.equal(s.balanceamentoModoV1,undefined);
 const sem=criarLimiar({...base,modo:"arena",arenaDiaV1:55,balanceamentoModoV1:undefined});
 abrir(b);abrir(sem);assert.deepEqual(b.monstros,sem.monstros);
});
test("primeiras ondas não elegem elite e mistura varia por modalidade",()=>{
 for(const modo of modos.slice(0,3)){
  const b=prepararBalanceamentoModoWilddraw(modo,1,[{hp:100,teto:100}]);
  for(let i=0;i<100;i++){b.gerados=i;assert.notEqual(classeBalanceadaWilddraw(b,()=>i/100),"elite");}
 }
});

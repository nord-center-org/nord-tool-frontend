import test from "node:test";
import { quadroRun, aplicarQuadroRun } from "./espelhoRun.ts";
import assert from "node:assert/strict";
import { RUN_COPA, RUN_CAMPANHA, SETORES_RUN, criarEstadoRun, entradaRun, passoRun, pensarBotRun } from "./runGun.ts";

const neutro = { x:0, y:0, tiro:false, pulso:false };
const criar = (jogadores = 1) => criarEstadoRun({jogadores, modo:"copa", fase:"costa", seed:1945});

test("1945: oito naves decolam em posições distintas e pilotam em ambos os eixos", () => {
  const e = criar(8);
  assert.equal(e.jogadores.length,8);
  assert.equal(new Set(e.jogadores.map(p=>p.x+":"+p.y)).size,8);
  const n = passoRun(e,[entradaRun(null,1,-1,false,false)]);
  assert.ok(n.jogadores[0].x > e.jogadores[0].x);
  assert.ok(n.jogadores[0].y < e.jogadores[0].y);
  assert.ok(n.jogadores[0].inclinacao > 0);
  assert.equal(n.jogadores[7].x,e.jogadores[7].x);
  assert.equal(n.jogadores[0].vidas,3);
  assert.equal(criar(10).jogadores.length,8);
});

test("1945: tiros sobem, acertam naves e geram pontuação",()=>{
  const e = criar();
  const p = e.jogadores[0];
  e.inimigos=[{id:17,x:p.x,centro:p.x,y:p.y-.05,hp:10,maxHp:10,tipo:"asa",recarga:50,idade:0}];
  const n=passoRun(e,[{...neutro,tiro:true}]);
  assert.equal(n.jogadores[0].pontos,35);assert.equal(n.inimigos.length,0);
  const disparo=passoRun(criar(),[{...neutro,tiro:true}]).balas[0];
  assert.ok(disparo.vy<0 && disparo.y < criar().jogadores[0].y);
});

test("1945: pulso limpa projéteis próximos e não repete ao segurar",()=>{
  const e=criar(),p=e.jogadores[0];
  e.balas=[{x:p.x,y:p.y-.02,vx:0,vy:.008,dano:24,dono:8,hostil:true}];
  let n=passoRun(e,[{...neutro,pulso:true}]);
  assert.equal(n.balas.length,0);
  assert.equal(n.jogadores[0].pulsos,2);
  n=passoRun(n,[{...neutro,pulso:true}]);
  assert.equal(n.jogadores[0].pulsos,2);
  n=passoRun(n,[neutro]);
  assert.equal(passoRun(n,[{...neutro,pulso:true}]).jogadores[0].pulsos,1);
});

test("1945: esquadrilhas surgem no alto, há chefes e a campanha troca de setor",()=>{
  let e=criarEstadoRun({jogadores:4,modo:"campanha",fase:"fortaleza",seed:10});
  for(let i=0;i<30;i++)e=passoRun(e,[]);
  assert.ok(e.inimigos.length===2 && e.inimigos.every(n=>n.y<0));
  e={...e,passo:3479,restante:14400-3479};
  assert.ok(passoRun(e,[]).inimigos.some(a=>a.tipo==="nau"));
  e={...e,passo:4799,restante:14400-4799};
  assert.equal(passoRun(e,[]).fase,SETORES_RUN[0]);
  e={...e,passo:9599,restante:14400-9599};
  assert.equal(passoRun(e,[]).fase,SETORES_RUN[1]);
});

test("1945: bot desvia de projéteis vindos de cima; input humano permanece independente",()=>{
  const e=criarEstadoRun({jogadores:2,modo:"copa",fase:"costa",seed:1,bots:["dificil",null]});
  const b=e.jogadores[0];
  e.balas=[{x:b.x,y:b.y-.03,vx:0,vy:.008,dano:24,dono:8,hostil:true}];
  assert.ok(pensarBotRun(e,b).x>.5);
  assert.deepEqual(pensarBotRun(e,b),pensarBotRun(e,b));
  assert.ok(passoRun(e,[neutro,{...neutro,x:-1}]).jogadores[1].x<e.jogadores[1].x);
});

test("1945: coleta evolui disparo, perder vida não mistura as vagas",()=>{
  const e=criar(2),p=e.jogadores[0];
  e.bonus=[{x:p.x,y:p.y,tipo:"nivel"}];
  assert.equal(passoRun(e,[]).jogadores[0].nivel,2);
  p.hp=10;p.protecao=0;
  e.balas=[{x:p.x,y:p.y-.013,vx:0,vy:.008,dano:24,dono:8,hostil:true}];
  const n=passoRun(e,[]);
  assert.equal(n.jogadores[0].vivo,false);
  assert.equal(n.jogadores[0].vidas,2);
  assert.equal(n.jogadores[1].vidas,3);
  let resp=n;
  for (let i=0;i<85;i++)resp=passoRun(resp,[]);
  assert.equal(resp.jogadores[0].vivo,true);
  assert.ok(resp.jogadores[0].protecao>0);
});

test("1945: Copa dura 120 segundos e a vitória usa pontuação",()=>{
  const e=criar(2);e.restante=1;e.jogadores[1].pontos=20;
  const n=passoRun(e,[]);
  assert.equal(n.terminou,true);
  assert.equal(n.vencedor,1);
  assert.equal(RUN_COPA,7200);
});

test("1945: espelho de oito vagas é compacto e rejeita pacotes inválidos", () => {
  const e=criar(8);
  e.balas=Array.from({length:550},()=>({x:.9423,y:.8391,vx:-.009,vy:.02,dano:24,hostil:false,dono:0}));
  const quadro=quadroRun(e);
  assert.ok(JSON.stringify(quadro).length<16_000);
  assert.deepEqual(quadroRun(aplicarQuadroRun(e,quadro)!),quadro);
  assert.equal(aplicarQuadroRun(e,{...quadro,b:[...quadro.b,[1,2,3,4,0]]}),null);
});

test("1945: cada nave tem tiros e especiais próprios",()=>{
  const raia=criarEstadoRun({jogadores:1,modo:"copa",fase:"costa",seed:9,nave:"raia"});
  const vespa=criarEstadoRun({jogadores:1,modo:"copa",fase:"costa",seed:9,nave:"vespa"});
  const tiro={...neutro,x:1,tiro:true};
  const r=passoRun(raia,[tiro]), v=passoRun(vespa,[tiro]);
  assert.equal(r.balas.length,3); assert.equal(v.balas.length,1);
  assert.ok(v.jogadores[0].x>r.jogadores[0].x);
  assert.ok(v.jogadores[0].recarga<r.jogadores[0].recarga);
  assert.equal(passoRun(raia,[{...neutro,pulso:true}]).balas.length,7);
  vespa.jogadores[0].hp=41;
  const escudo=passoRun(vespa,[{...neutro,pulso:true}]).jogadores[0];
  assert.equal(escudo.hp,71); assert.equal(escudo.protecao,210);
  assert.equal(aplicarQuadroRun(criar(),quadroRun(v))?.jogadores[0].nave,"vespa");
});

test("1945: combo recompensa sequência, expira e a ameaça sobe pelos pontos",()=>{
  const e=criar(), p=e.jogadores[0];
  p.pontos=790; p.combo=3; p.comboAte=50; p.pulsos=1;
  e.inimigos=[{id:42,x:p.x,centro:p.x,y:p.y-.05,hp:10,maxHp:10,tipo:"asa",recarga:50,idade:0}];
  const n=passoRun(e,[{...neutro,tiro:true}]);
  assert.equal(n.jogadores[0].pontos,860);
  assert.equal(n.jogadores[0].pulsos,2);
  assert.equal(n.jogadores[0].combo,4);
  p.comboAte=0;
  assert.equal(passoRun(e,[{...neutro,tiro:true}]).jogadores[0].pontos,825);
  const a=criar(), b=criar(); b.jogadores[0].pontos=4000;
  a.inimigos=[{id:52,x:.5,centro:.5,y:.3,hp:20,maxHp:20,tipo:"asa",recarga:0,idade:0}];
  b.inimigos=a.inimigos;
  const fraco=passoRun(a,[]),forte=passoRun(b,[]);
  assert.ok(forte.balas[0].vy>fraco.balas[0].vy);
  assert.ok(forte.inimigos[0].recarga<fraco.inimigos[0].recarga);
});


test("1945: missões completas com oito bots mantêm duração, setores e replay determinístico", () => {
  for (const modo of ["copa", "campanha"] as const) {
    const executar = () => {
      let e = criarEstadoRun({ jogadores: 8, modo, fase: "fortaleza", seed: 1945, nave: "raia", bots: Array(8).fill("medio") });
      const setores = new Set<string>(), chefes = new Set<number>();
      while (!e.terminou) {
        e = passoRun(e, []);
        setores.add(e.fase);
        for (const n of e.inimigos) if (n.tipo === "nau") chefes.add(n.id);
      }
      assert.equal(e.passo, modo === "copa" ? RUN_COPA : RUN_CAMPANHA);
      assert.equal(e.restante, 0);
      assert.deepEqual([...setores], modo === "copa" ? ["fortaleza"] : ["fortaleza", "costa", "ferrovia"]);
      assert.equal(chefes.size, modo === "copa" ? 1 : 3);
      assert.ok(e.jogadores.every(p => p.vidas >= 0 && Number.isFinite(p.pontos)));
      return e;
    };
    assert.deepEqual(executar(), executar());
  }
});

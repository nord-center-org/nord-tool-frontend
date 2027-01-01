import { test } from "node:test";
import assert from "node:assert/strict";
import { serializar } from "./espelho.ts";
import { codificarEstadoNativo, decodificarEstadoNativo } from "../../components/games/comum/estadoSlotNativo.ts";
import { sementeDoRng } from "./rngEstado.ts";
import { POSTOS, RUA, RAIO_DERBY, TAMANHO, PASSO_QUADRA, centro, cruzamento, entradaCaos, novaPartidaCaos, hudCaos, rotaHudCaos, passoCaos, pontosCaos, type EstadoCaos } from "./caos.ts";

const P = { direcao: null, a: false, b: false } as const;
const parado = (e: EstadoCaos) => e.carros.map(() => P);
const dentroDePredio = (e: EstadoCaos, x: number, z: number) => e.predios.some(p => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1);

test("cidade em grade: prédios fora das ruas e carros nascendo na rua", () => {
  const e = novaPartidaCaos({ modo: "corrida", cidade: "centro", semente: 1, jogadores: Array.from({ length: 8 }, () => ({ bot: null })) });
  assert.ok(e.predios.length > 20);
  for (const p of e.predios) assert.ok(p.x0 >= RUA / 2 - 0.01 && p.z0 >= RUA / 2 - 0.01);
  for (const c of e.carros) assert.equal(dentroDePredio(e, c.x, c.z), false);
  assert.equal(e.postos.length, POSTOS);
});

test("acelera sozinho, ↓ freia e o prédio segura o carro", () => {
  const e = novaPartidaCaos({ modo: "corrida", cidade: "centro", semente: 2, jogadores: [{ bot: null }] });
  const c = e.carros[0];
  const p0 = cruzamento(1, 1);
  c.x = p0.x; c.z = p0.z; c.ang = Math.PI / 4; // na diagonal, direto num prédio
  for (let i = 0; i < 300; i++) { passoCaos(e, parado(e)); assert.equal(dentroDePredio(e, c.x, c.z), false); }
  c.ang = Math.PI / 2; c.x = p0.x; c.z = p0.z; c.vel = 0.3;
  for (let i = 0; i < 60; i++) passoCaos(e, [{ direcao: "baixo", a: false, b: false }]);
  assert.ok(c.vel < 0);
});

test("Fuga: a estrela sobe a cada 30 s com mais viaturas; parado com viatura colada é preso", () => {
  const e = novaPartidaCaos({ modo: "fuga", cidade: "noite", semente: 3, jogadores: [{ bot: null }, { bot: null }] });
  const antes = e.cidadaos.length;
  for (let i = 0; i < 30 * 60 + 1; i++) { passoCaos(e, parado(e)); for (const c of e.carros) { c.fora = false; c.presoPor = 0; } }
  assert.equal(e.estrelas, 2);
  assert.ok(e.cidadaos.length > antes);
  const c = e.carros[0], pol = e.cidadaos[0];
  for (let i = 0; i < 200 && !c.fora; i++) { pol.x = c.x + 1.5; pol.z = c.z; pol.vel = 0; c.vel = 0; passoCaos(e, [{ direcao: "baixo", a: false, b: false }, P]); c.vel = 0; }
  assert.ok(c.fora, "preso");
});

test("Entrega: pega a encomenda passando por cima e entrega no destino", () => {
  const e = novaPartidaCaos({ modo: "entregas", cidade: "porto", semente: 4, jogadores: [{ bot: null }] });
  const c = e.carros[0], k = e.encomendas[0];
  c.x = k.x; c.z = k.z; c.vel = 0;
  passoCaos(e, [{ direcao: "baixo", a: false, b: false }]);
  assert.equal(c.carga, k.id);
  c.x = k.dx; c.z = k.dz; c.vel = 0;
  passoCaos(e, [{ direcao: "baixo", a: false, b: false }]);
  assert.equal(c.entregas, 1);
  assert.ok(c.pontos >= 50);
});

test("Derby: batida tira lataria e quem fica sem lataria sai", () => {
  const e = novaPartidaCaos({ modo: "derby", cidade: "centro", semente: 5, jogadores: [{ bot: null }, { bot: null }] });
  const [a, b] = e.carros;
  a.x = centro.x - 3; a.z = centro.z; a.ang = 0; b.x = centro.x + 3; b.z = centro.z; b.ang = Math.PI;
  for (let i = 0; i < 120; i++) passoCaos(e, parado(e));
  assert.ok(a.lataria < 100 && b.lataria < 100);
  // Lataria no fim: a próxima batida tira o carro.
  b.lataria = 1; a.x = b.x - 2.5; a.z = b.z; a.ang = 0; a.vel = 0.4;
  for (let i = 0; i < 30 && !e.terminado; i++) passoCaos(e, parado(e));
  assert.ok(b.fora);
  assert.equal(e.vencedor, 0);
});

test("bots nos quatro modos, de 1 a 8: a partida acaba e pontua", () => {
  for (const modo of ["fuga", "entregas", "derby", "corrida"] as const) for (const n of [1, 4, 8]) {
    const e = novaPartidaCaos({ modo, cidade: "centro", semente: 40 + n, jogadores: Array.from({ length: n }, () => ({ bot: "dificil" as const })) });
    for (let i = 0; i < 60 * 300 && !e.terminado; i++) passoCaos(e, parado(e));
    assert.ok(e.terminado, `${modo} ${n}`);
    assert.equal(pontosCaos(e).length, n);
    if (modo === "corrida" && n > 1) assert.ok(e.carros.some(c => c.posto === POSTOS), `corrida ${n}: alguém chegou`);
    if (modo === "entregas") assert.ok(e.carros.some(c => c.entregas > 0), `entregas ${n}`);
  }
});

test("contato de oito carros não empurra ninguém através do prédio, cidade ou arena", () => {
  for (const cidade of ["centro", "porto", "noite"] as const) {
    for (const lado of ["esq", "dir", "top", "base", "borda", "arena"] as const) {
      const e = novaPartidaCaos({ modo: lado === "arena" ? "derby" : "corrida", cidade, semente: 93, jogadores: Array.from({ length: 8 }, () => ({ bot: null })) });
      const p = e.predios[0];
      for (const c of e.carros) {
        const d = 1 + c.id * 0.1, x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2;
        [c.x, c.z] = lado === "esq" ? [p.x0 - d, z] : lado === "dir" ? [p.x1 + d, z] :
          lado === "top" ? [x, p.z0 - d] : lado === "base" ? [x, p.z1 + d] :
          lado === "borda" ? [-RUA / 2 + c.id * 0.1, 0] : [centro.x + RAIO_DERBY - c.id * 0.1, centro.z];
        c.ang = lado === "top" || lado === "base" ? 0 : Math.PI / 2;
        c.vel = 0;
      }
      for (let i = 0; i < 20; i++) {
        passoCaos(e, parado(e));
        for (const c of e.carros) {
          assert.equal(dentroDePredio(e, c.x, c.z), false, cidade + " " + lado + " " + c.id);
          assert.ok(c.x >= -RUA / 2 && c.x <= TAMANHO + RUA / 2 && c.z >= -RUA / 2 && c.z <= TAMANHO + RUA / 2);
          if (lado === "arena") assert.ok(Math.hypot(c.x - centro.x, c.z - centro.z) <= RAIO_DERBY + 1e-6);
          for (const p of e.predios) {
            const dx = c.x - Math.max(p.x0, Math.min(c.x, p.x1)), dz = c.z - Math.max(p.z0, Math.min(c.z, p.z1));
            assert.ok(Math.hypot(dx, dz) >= 1 - 1e-6, "raio do carro fora do prédio");
          }
        }
      }
    }
  }
});
test("bots completam objetivos solos sem mudar a meta ou o número de postos e entregas", () => {
  for (const modo of ["corrida", "entregas"] as const) {
    const resultados = (["facil", "medio", "dificil"] as const).map(bot => {
      let vitorias = 0, passos = 0;
      for (const semente of [100, 107, 115, 122, 129]) {
        const e = novaPartidaCaos({ modo, cidade: "centro", semente, jogadores: [{ bot }] });
        const meta = e.meta;
        for (let i = 0; i < 18000 && !e.terminado; i++) passoCaos(e, parado(e));
        assert.ok(e.terminado);
        assert.equal(e.meta, meta);
        if (e.vencedor === 0) {
          assert.ok(modo === "corrida" ? e.carros[0].posto === POSTOS && e.carros[0].tempo! <= meta : e.carros[0].entregas === 6);
          vitorias++;
        }
        passos += e.passo;
      }
      return { vitorias, passos };
    });
    assert.ok(resultados.reduce((n, r) => n + r.vitorias, 0) >= 10, modo);
    assert.ok(resultados[2].passos < resultados[0].passos, "difícil é mais eficiente que fácil");
  }
});
test("HUD lê o alvo da vaga, velocidade, nitro e lataria sem alterar partida", () => {
  const e = novaPartidaCaos({ modo: "entregas", cidade: "porto", semente: 8, jogadores: [{ bot: null }, { bot: null }] });
  const c = e.carros[0], k = e.encomendas[0];
  c.x = k.x; c.z = k.z; c.vel = -0.25; c.nitro = 0.37; c.lataria = 68;
  const antes = JSON.stringify(e);
  assert.deepEqual(hudCaos(e, 0), { velocidade: 54, reverso: true, nitro: 37, lataria: 68, estrelas: null,
    alvo: { x: k.x, z: k.z, rotulo: "Coleta", distancia: 0, angulo: -Math.PI / 2 } });
  assert.equal(JSON.stringify(e), antes);
  c.carga = k.id; k.com = c.id;
  assert.equal(hudCaos(e, 0)?.alvo?.rotulo, "Destino");
  assert.notEqual(hudCaos(e, 1)?.alvo?.rotulo, "Destino");
  assert.equal(hudCaos(e, 0)?.alvo?.x, k.dx);
  c.fora = true;
  assert.equal(hudCaos(e, 0), null);
  assert.equal(hudCaos(e, 99), null);
});

test("HUD de corrida e fuga distingue posto concluído de perseguidores", () => {
  const e = novaPartidaCaos({ modo: "corrida", cidade: "noite", semente: 9, jogadores: [{ bot: null }] });
  assert.equal(hudCaos(e, 0)?.alvo?.rotulo, "Posto 1");
  e.carros[0].posto = POSTOS;
  assert.equal(hudCaos(e, 0)?.alvo, null);
  const f = novaPartidaCaos({ modo: "fuga", cidade: "centro", semente: 9, jogadores: [{ bot: null }] });
  assert.equal(hudCaos(f, 0)?.estrelas, 1);
  assert.equal(hudCaos(f, 0)?.alvo, null);
});

test("carros exatamente coincidentes se separam sem fabricar impacto ou dano",()=>{
  const e=novaPartidaCaos({modo:"corrida",cidade:"centro",semente:23,jogadores:[{bot:null},{bot:null}]});
  const [a,b]=e.carros,p=cruzamento(3,3);
  Object.assign(a,{...p,vel:0,ang:0});Object.assign(b,{...p,vel:0,ang:0});
  passoCaos(e,parado(e));
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=2-1e-6);
  assert.ok(e.eventos.every(ev=>ev.tipo!=="batida"&&ev.tipo!=="dano"));
  assert.equal(a.lataria,100);assert.equal(b.lataria,100);
});

test("rota visual contorna prédios pelo centro da rua e nunca altera simulação",()=>{
  for(const cidade of ["centro","porto","noite"] as const){
    for(const semente of [7,93,2026]){
      const e=novaPartidaCaos({modo:"corrida",cidade,semente,jogadores:[{bot:null}]});
      const p=e.predios[0],i=Math.floor(p.x0/PASSO_QUADRA),j=Math.floor(p.z0/PASSO_QUADRA);
      const inicio=cruzamento(i,j),alvo=cruzamento(i+1,j+1);
      Object.assign(e.carros[0],inicio);
      const antes=JSON.stringify(e),rota=rotaHudCaos(e,0,alvo);
      assert.ok(rota&&rota.pontos.length>=3);
      assert.deepEqual(rota.pontos[0],inicio);assert.deepEqual(rota.pontos.at(-1),alvo);
      assert.ok(rota.distancia>=2*PASSO_QUADRA-1,JSON.stringify(rota));
      assert.equal(JSON.stringify(e),antes);
      for(let k=1;k<rota.pontos.length;k++){
        const a=rota.pontos[k-1],b=rota.pontos[k],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*2));
        for(let f=0;f<=n;f++){
          const x=a.x+(b.x-a.x)*f/n,z=a.z+(b.z-a.z)*f/n;
          for(const predio of e.predios){
            const dx=x-Math.max(predio.x0,Math.min(x,predio.x1)),dz=z-Math.max(predio.z0,Math.min(z,predio.z1));
            assert.ok(Math.hypot(dx,dz)>=1-1e-5,"rota invade prédio");
          }
        }
      }
    }
  }
});
test("rota direta na rua é curta; objetivo ausente ou carro fora não cria guia",()=>{
  const e=novaPartidaCaos({modo:"entregas",cidade:"noite",semente:33,jogadores:[{bot:null}]});
  Object.assign(e.carros[0],{...cruzamento(2,2),ang:0});
  const alvo=cruzamento(3,2),r=rotaHudCaos(e,0,alvo);
  assert.ok(r);assert.equal(r.distancia,PASSO_QUADRA);assert.equal(r.angulo,0);
  assert.equal(rotaHudCaos(e,99,alvo),null);
  e.carros[0].fora=true;assert.equal(rotaHudCaos(e,0,alvo),null);
});
test("entrada Caos preserva pulso discreto, limita eixos e permite freio + esterço",()=>{
  assert.deepEqual(entradaCaos({...P,direcao:"baixo"}),{vira:0,freio:true});
  assert.deepEqual(entradaCaos({...P,direcao:"direita",eixoX:0,eixoY:0}),{vira:0,freio:false});
  assert.deepEqual(entradaCaos({...P,direcao:"direita"}),{vira:1,freio:false});
  assert.deepEqual(entradaCaos({...P,direcao:"baixo",eixoX:NaN,eixoY:1}),{vira:0,freio:true});
  assert.deepEqual(entradaCaos({...P,eixoX:-6,eixoY:2}),{vira:-1,freio:true});
  assert.deepEqual(entradaCaos({...P,direcao:"baixo",eixoX:.7,eixoY:.7}),{vira:.7,freio:true});
  const a=novaPartidaCaos({modo:"corrida",cidade:"centro",semente:93,jogadores:[{bot:null}]});
  const b=novaPartidaCaos({modo:"corrida",cidade:"centro",semente:93,jogadores:[{bot:null}]});
  for(let i=0;i<70;i++){passoCaos(a,[P]);passoCaos(b,[P]);}
  const antes=a.carros[0].ang;
  passoCaos(a,[{...P,direcao:"baixo",eixoX:1,eixoY:1,a:true}]);
  passoCaos(b,[{...P,direcao:"baixo",a:true}]);
  assert.notEqual(a.carros[0].ang,antes);assert.equal(b.carros[0].ang,antes);
  assert.equal(a.carros[0].vel,b.carros[0].vel);assert.equal(a.carros[0].nitro,b.carros[0].nitro);
});

test("oito vagas nos quatro modos: eixos cardinais são equivalentes ao legado",()=>{
  const direcoes=[null,"cima","baixo","esquerda","direita"] as const;
  const vetores=[[0,0],[0,-1],[0,1],[-1,0],[1,0]] as const;
  for(const modo of ["fuga","entregas","derby","corrida"] as const){
    const o={modo,cidade:"centro" as const,semente:319,jogadores:Array.from({length:8},()=>({bot:null}))};
    const a=novaPartidaCaos(o),b=novaPartidaCaos(o);
    for(let t=0;t<900&&!a.terminado;t++){
      const entradas=a.carros.map((_,i)=>({direcao:direcoes[(Math.floor(t/13)+i)%5],a:t%37<9,b:t%57<8}));
      const eixos=entradas.map((e,i)=>({...e,eixoX:vetores[(Math.floor(t/13)+i)%5][0],eixoY:vetores[(Math.floor(t/13)+i)%5][1]}));
      passoCaos(a,entradas);passoCaos(b,eixos);
    }
    assert.equal(JSON.stringify(a),JSON.stringify(b),modo);
    assert.equal(sementeDoRng(a.sorteio),sementeDoRng(b.sorteio),modo);
  }
});

test("oito vagas com diagonais simultâneas não atravessam prédio nem limite",()=>{
 for(const modo of ["fuga","entregas","derby","corrida"] as const)for(const cidade of ["centro","porto","noite"] as const){
  const e=novaPartidaCaos({modo,cidade,semente:81,jogadores:Array.from({length:8},()=>({bot:null}))});
  for(let t=0;t<1800&&!e.terminado;t++){
    passoCaos(e,e.carros.map((_,i)=>({...P,direcao:(t+i)%2?"baixo":"direita",eixoX:(Math.floor(t/23)+i)%2?1:-1,eixoY:(Math.floor(t/37)+i)%2?1:-1,a:t%43<10,b:t%61<6})));
    for(const c of e.carros){
      assert.ok(Number.isFinite(c.ang)&&Number.isFinite(c.vel));
      for(const p of e.predios){const dx=c.x-Math.max(p.x0,Math.min(c.x,p.x1)),dz=c.z-Math.max(p.z0,Math.min(c.z,p.z1));assert.ok(Math.hypot(dx,dz)>=1-1e-6,modo+" "+cidade);}
      assert.ok(c.x>=-RUA/2&&c.x<=TAMANHO+RUA/2&&c.z>=-RUA/2&&c.z<=TAMANHO+RUA/2);
    }
  }
 }
});
test("quadro público de oito vagas em Fuga cabe no relay sem cortar eventos",()=>{
 const e=novaPartidaCaos({modo:"fuga",cidade:"centro",semente:93,jogadores:Array.from({length:8},(_,i)=>({bot:i?"dificil" as const:null}))});
 let ev:unknown[]=[],max=0;
 for(let i=0;i<4800&&!e.terminado;i++){
  passoCaos(e,e.carros.map((_,j)=>({...P,direcao:j===0?(i%120<60?"direita":"baixo"):null,a:i%80<50,b:i%100<25})));
  ev.push(...e.eventos);
  if(i%6!==0)continue;
  const quadro={k:"quadro",n:i,s:serializar({...e,eventos:[]}),ev:serializar(ev),m:{fase:"jogando",contagem:0,pausado:false,rodada:1,vitorias:Array(8).fill(0),placar:{tempo:300,jogadores:e.carros.map(c=>({vivo:!c.fora,texto:"pontos 12345"}))},ultimo:null}};
  max=Math.max(max,Buffer.byteLength(JSON.stringify(quadro)));ev=[];
 }
 assert.ok(max>0&&max<46*1024,"maior quadro bytes "+max);
});
test("slot Caos retoma RNG, carros, objetivos e continuidade em quatro modos",()=>{
  for(const modo of ["fuga","entregas","derby","corrida"] as const){
    const e=novaPartidaCaos({modo,cidade:"porto",semente:48,jogadores:Array.from({length:8},(_,i)=>({bot:i===0?null:"dificil" as const}))});
    const entradas=(t:number)=>e.carros.map((_,i)=>({...P,direcao:i===0?(t%120<60?"direita" as const:"baixo" as const):null,eixoX:i===0?1:0,eixoY:i===0&&t%120>=60?1:0,a:i===0&&t%91<40,b:i===0&&t%113<15}));
    for(let i=0;i<240&&!e.terminado;i++)passoCaos(e,entradas(i));
    const slot=codificarEstadoNativo(e),restaurado=decodificarEstadoNativo(slot) as EstadoCaos;
    assert.equal(JSON.stringify(restaurado),JSON.stringify(e),modo);
    assert.equal(sementeDoRng(restaurado.sorteio),sementeDoRng(e.sorteio));
    for(let i=240;i<1020&&!e.terminado;i++){
      const v=entradas(i);passoCaos(e,v);passoCaos(restaurado,v);
      if(i%120===0)assert.equal(JSON.stringify(restaurado),JSON.stringify(e),modo+" tick "+i);
    }
    assert.equal(JSON.stringify(restaurado),JSON.stringify(e),modo);
    assert.equal(sementeDoRng(restaurado.sorteio),sementeDoRng(e.sorteio));
  }
});
test("prova Caos: partidas completas de oito bots, retomadas e sem atravessar prédios",()=>{
  for(const modo of ["fuga","entregas","derby","corrida"] as const)for(const cidade of ["centro","porto","noite"] as const){
    const e=novaPartidaCaos({modo,cidade,semente:81,jogadores:Array.from({length:8},(_,i)=>({bot:(i%3===0?"facil":i%3===1?"medio":"dificil") as "facil"|"medio"|"dificil"}))});
    const entradas=Array.from({length:8},()=>P);
    let r:EstadoCaos|null=null,retomou=false;
    while(!e.terminado&&e.passo<=e.meta+1){
      passoCaos(e,entradas);
      if(e.passo===60&&!e.terminado){r=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoCaos;retomou=true;}
      else if(r)passoCaos(r,entradas);
      for(const c of e.carros){
        assert.ok(Number.isFinite(c.x)&&Number.isFinite(c.z)&&Number.isFinite(c.vel)&&Number.isFinite(c.ang));
        if(c.fora)continue;
        for(const p of e.predios){const dx=c.x-Math.max(p.x0,Math.min(c.x,p.x1)),dz=c.z-Math.max(p.z0,Math.min(c.z,p.z1));assert.ok(Math.hypot(dx,dz)>=1-1e-6,modo+" "+cidade+" "+e.passo);}
        assert.ok(c.x>=-RUA/2&&c.x<=TAMANHO+RUA/2&&c.z>=-RUA/2&&c.z<=TAMANHO+RUA/2);
      }
      if(r&&e.passo%600===0){assert.deepEqual(pontosCaos(r),pontosCaos(e));assert.equal(sementeDoRng(r.sorteio),sementeDoRng(e.sorteio));}
    }
    assert.ok(e.terminado,modo+" "+cidade+" não concluiu");
    assert.ok(retomou&&r,"a partida precisa permitir o ponto de retomada");
    assert.equal(JSON.stringify(r),JSON.stringify(e),modo+" "+cidade);
    assert.equal(sementeDoRng(r.sorteio),sementeDoRng(e.sorteio));
  }
});


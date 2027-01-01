import { test } from "node:test";
import assert from "node:assert/strict";
import { POSTOS, RUA, RAIO_DERBY, TAMANHO, PASSO_QUADRA, centro, cruzamento, novaPartidaCaos, hudCaos, rotaHudCaos, passoCaos, pontosCaos, type EstadoCaos } from "./caos.ts";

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

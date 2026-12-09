import assert from "node:assert/strict";
import test from "node:test";
import { ALTO, avancarCanteiro, criarCanteiro, NOS, OBSTACULOS, POSTOS, rotaLivre, rotaSegura, type NomeAcao } from "./iaOperarios.ts";

test("o caminho seguro liga todos os postos de trabalho", () => {
  for (const [no] of Object.values(POSTOS)) for (const outro of Object.keys(NOS)) {
    const rota = rotaSegura(outro, no);
    assert.equal(rota[0], outro); assert.equal(rota.at(-1), no);
  }
});

test("cada operário decide sozinho: trabalha, bebe água, descansa e a obra avança", () => {
  const c = criarCanteiro(11);
  const feitas = c.operarios.map(() => new Set<NomeAcao>());
  let maiorSede = 0;
  for (let t = 0; t < 900; t += .1) {
    avancarCanteiro(c, .1);
    c.operarios.forEach((op, i) => {
      feitas[i].add(op.acao);
      maiorSede = Math.max(maiorSede, op.sede);
      // Nunca dentro da sala (x ±5,7, z −6,4 a 4,7).
      assert.ok(!(Math.abs(op.x) < 5.75 && op.z > -6.45 && op.z < 4.75), `${op.nome} entrou na sala`);
    });
  }
  for (const [i, f] of feitas.entries()) assert.ok(f.size >= 3, `${c.operarios[i].nome} só fez ${[...f]}`);
  assert.ok(feitas.some(f => f.has("beberAgua")));
  assert.ok(c.ferragem > 0 && c.formas > 0);
  assert.ok(c.operarios.some(op => op.funcao === "pedreiro") && maiorSede < 1);
});

test("serventes abastecem a frente e pedreiros assentam", () => {
  const c = criarCanteiro(3);
  let entregues = 0, assentados = 0, antes = c.blocosNaFrente;
  for (let t = 0; t < 1200; t += .1) {
    avancarCanteiro(c, .1);
    if (c.blocosNaFrente > antes) entregues++;
    if (c.blocosNaFrente < antes) assentados++;
    antes = c.blocosNaFrente;
  }
  assert.ok(entregues > 2 && assentados > 2, `entregas ${entregues}, assentamentos ${assentados}`);
});

test("pedreiros sobem a torre pela escada e a carga sobe pela cremalheira", () => {
  const c = criarCanteiro(5);
  let subiuEscada = false, elevadorComCarga = false, maiorAltura = 0;
  for (let t = 0; t < 1500; t += .1) {
    avancarCanteiro(c, .1);
    for (const op of c.operarios) {
      maiorAltura = Math.max(maiorAltura, op.y);
      if (op.andando && op.y > .5 && op.y < ALTO - .1) subiuEscada = true;
      if (op.noElevador && op.carga === "blocos") elevadorComCarga = true;
      assert.ok(op.y >= -1e-6 && op.y <= ALTO + 1e-6);
    }
  }
  assert.ok(maiorAltura > ALTO - .01, `altura máxima ${maiorAltura}`);
  assert.ok(subiuEscada, "ninguém subiu pela escada");
  assert.ok(elevadorComCarga, "a carga não subiu pela cremalheira");
});

test("a turma usa os fundos: aço, formas, estoque e a amarração da grua", () => {
  const c = criarCanteiro(9);
  const visitados = new Set<NomeAcao>();
  let foiAosFundos = false;
  for (let t = 0; t < 1500; t += .1) {
    c.concretando = t % 300 < 120; // a bomba lança de tempos em tempos
    avancarCanteiro(c, .1);
    for (const op of c.operarios) {
      if (op.fase === "fazendo") visitados.add(op.acao);
      if (op.z < -22) foiAosFundos = true;
    }
  }
  for (const a of ["buscarAco", "entregarAco", "buscarForma", "entregarForma", "inspecionar", "vibrarConcreto"] as NomeAcao[]) {
    assert.ok(visitados.has(a), `ninguém fez ${a}`);
  }
  assert.ok(foiAosFundos, "ninguém andou nos fundos");
});

test("andam também fora do caminho seguro, sem atravessar obstáculos nem entrar na área das máquinas", () => {
  const pontos = Object.values(POSTOS).map(p => p[1]).filter(p => !p.y);
  const dentro = (x: number, z: number) => OBSTACULOS.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  for (const a of pontos) for (const b of pontos) for (const peso of [1.1, 2.5]) {
    const rota = rotaLivre(a, b, peso);
    assert.deepEqual([rota.at(-1)!.x, rota.at(-1)!.z], [b.x, b.z]);
    let p = a;
    for (const q of rota.slice(0, -1)) {
      for (let t = 0; t <= 1; t += .05) assert.ok(!dentro(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t), `rota cruza obstáculo perto de ${q.x},${q.z}`);
      p = q;
    }
  }
  // O apressado corta caminho: rota mais curta que a do caprichoso entre dois pontos longe do caminho seguro.
  const comp = (r: { x: number; z: number }[], de: { x: number; z: number }) => r.reduce((s, q, i) => s + Math.hypot(q.x - (i ? r[i - 1].x : de.x), q.z - (i ? r[i - 1].z : de.z)), 0);
  const a = POSTOS.betoneira[1], b = POSTOS.almoxarifado[1];
  assert.ok(comp(rotaLivre(a, b, 1.1), a) < comp(rotaLivre(a, b, 3), a));
});

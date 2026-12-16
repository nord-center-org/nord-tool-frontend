import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "./baseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR } from "./configBaseAvatar.ts";
import { esqueletoCorpoHumano } from "./corpoHumano.ts";
import { ANIMACOES_AVATAR, ligarAnimacaoAvatar, poseAnimacaoAvatar } from "./animacaoAvatar.ts";

await carregarCorpoHumano();

function montar(aparencia: Record<string, unknown> = {}) {
  return montarBaseAvatarBlender({ ...CONFIG_BASE_AVATAR, aparencia: { ...CONFIG_BASE_AVATAR.aparencia, ...aparencia } } as typeof CONFIG_BASE_AVATAR);
}
const malha = (raiz: T.Object3D, nome: string) => { let m: T.Mesh | undefined; raiz.traverse(o => { if (!m && o instanceof T.Mesh && o.name === nome) m = o; }); return m!; };
const posicoes = (m: T.Mesh) => (m.geometry.getAttribute("position").array as Float32Array);
const menorY = (a: Float32Array) => { let y = Infinity; for (let i = 1; i < a.length; i += 3) y = Math.min(y, a[i]); return y; };

test("pose parada: braços soltos ao lado do corpo, mãos longe do quadril", () => {
  for (const tracos of ["masculino", "feminino"]) {
    const m = montar({ tracos });
    const corpo = m.raiz.children[0] as T.Mesh, j = corpo.geometry.userData.esqueleto as Float32Array, { ossos } = esqueletoCorpoHumano()!;
    const junta = (n: string) => { const b = ossos.indexOf(n); return [j[3 * b], j[3 * b + 1], j[3 * b + 2]]; };
    for (const lado of ["L", "R"]) {
      const ombro = junta(`upperarm01.${lado}`), cotovelo = junta(`lowerarm01.${lado}`), punho = junta(`wrist.${lado}`), quadril = junta(`upperleg01.${lado}`);
      // braço cai quase vertical (não em T nem colado), cotovelo levemente dobrado para a frente
      const abertura = Math.atan2(Math.abs(punho[0] - ombro[0]), ombro[1] - punho[1]);
      assert.ok(abertura > .04 && abertura < .3, `${tracos} ${lado}: abertura do braço ${abertura.toFixed(2)}`);
      assert.ok(punho[2] > cotovelo[2] - .01, `${tracos} ${lado}: antebraço levemente à frente`);
      assert.ok(Math.abs(punho[0]) - Math.abs(quadril[0]) > .08, `${tracos} ${lado}: mão afastada do quadril (${(Math.abs(punho[0]) - Math.abs(quadril[0])).toFixed(3)})`);
    }
    m.dispose();
  }
});

test("animações: pés no chão ao andar e acenar, corpo sobe no salto, nada se solta", () => {
  const m = montar({ tracos: "masculino", pecaCima: "camiseta", pecaBaixo: "jeans", calcado: "tenis" });
  const corpo = m.raiz.children[0] as T.Mesh, camisa = malha(m.raiz, "camisa");
  const repouso = posicoes(corpo).slice(), chao = menorY(repouso);
  const a = ligarAnimacaoAvatar(m.raiz)!;
  assert.ok(a, "o avatar tem esqueleto para animar");
  for (const { chave: valor } of ANIMACOES_AVATAR) for (let t = 0; t < 2.1; t += .15) {
    a.atualizar(valor, t);
    const pos = posicoes(corpo), cam = posicoes(camisa);
    assert.ok(pos.every(Number.isFinite) && cam.every(Number.isFinite), `${valor} t=${t.toFixed(2)} sem valores inválidos`);
    const y = menorY(pos), altura = poseAnimacaoAvatar(valor, t).altura ?? 0;
    assert.ok(Math.abs(y - altura - chao) < .03, `${valor} t=${t.toFixed(2)}: pé mais baixo em ${(y - chao).toFixed(3)} (esperado ${altura.toFixed(3)})`);
    let maior = 0;
    for (let i = 0; i < pos.length; i += 3) maior = Math.max(maior, Math.hypot(pos[i] - repouso[i], pos[i + 1] - repouso[i + 1], pos[i + 2] - repouso[i + 2]));
    assert.ok(maior < 1.7, `${valor} t=${t.toFixed(2)}: maior deslocamento ${maior.toFixed(2)} m`);
  }
  // No alto do salto o avatar inteiro sai do chão.
  const pico = [0, .3, .6, .9, 1.2, 1.5, 1.8].map(t => poseAnimacaoAvatar("salto", t).altura ?? 0);
  assert.ok(Math.max(...pico) > .2, "o salto tira os pés do chão");
  a.repousar();
  const volta = posicoes(corpo);
  for (let i = 0; i < volta.length; i++) assert.ok(Math.abs(volta[i] - repouso[i]) < 1e-4, "volta exatamente à pose parada");
  m.dispose();
});

test("roupa acompanha o corpo: barra da camisa presa ao quadril, manga ao braço", () => {
  const m = montar({ tracos: "masculino", pecaCima: "camiseta", pecaBaixo: "jeans", calcado: "tenis" });
  const camisa = malha(m.raiz, "camisa"), { ossos } = esqueletoCorpoHumano()!;
  const pele = camisa.geometry.userData.pele as { indices: Uint8Array; pesos: Float32Array };
  const p = posicoes(camisa);
  assert.equal(pele.pesos.length, p.length / 3 * 4, "um conjunto de pesos por vértice do pano");
  const mao = new Set(ossos.flatMap((n, i) => /wrist|finger|lowerarm/.test(n) ? [i] : []));
  let barra = 0;
  for (let j = 0; j < p.length / 3; j++) {
    if (p[3 * j + 1] > 1.0) continue;
    barra++;
    for (let k = 0; k < 4; k++) if (pele.pesos[4 * j + k] > .05) assert.ok(!mao.has(pele.indices[4 * j + k]), `vértice da barra (y=${p[3 * j + 1].toFixed(2)}) não segue a mão`);
  }
  assert.ok(barra > 50, "a barra da camisa foi conferida");
  // Durante o aceno o pano não se afasta do corpo (sem pontas nem manga rasgada).
  const corpo = m.raiz.children[0] as T.Mesh, a = ligarAnimacaoAvatar(m.raiz)!;
  for (const t of [.55, .75, 1.1]) {
    a.atualizar("aceno", t);
    const c = posicoes(corpo), q = posicoes(camisa), C = .05, grade = new Map<string, number[]>();
    const chave = (x: number, y: number, z: number) => `${Math.floor(x / C)},${Math.floor(y / C)},${Math.floor(z / C)}`;
    for (let i = 0; i < c.length / 3; i++) { const k = chave(c[3 * i], c[3 * i + 1], c[3 * i + 2]); (grade.get(k) ?? grade.set(k, []).get(k)!).push(i); }
    let pior = 0;
    for (let j = 0; j < q.length / 3; j++) {
      const x = q[3 * j], y = q[3 * j + 1], z = q[3 * j + 2];
      let d = Infinity;
      for (let a1 = -1; a1 <= 1; a1++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++)
        for (const i of grade.get(`${Math.floor(x / C) + a1},${Math.floor(y / C) + b},${Math.floor(z / C) + e}`) ?? []) d = Math.min(d, Math.hypot(x - c[3 * i], y - c[3 * i + 1], z - c[3 * i + 2]));
      pior = Math.max(pior, d);
    }
    assert.ok(pior < .06, `aceno t=${t}: pano a no máximo 6 cm da pele (${pior.toFixed(3)})`);
  }
  m.dispose();
});

test("mãos naturais: dedos curvam para a palma e o antebraço não abre para fora", () => {
  for (const tracos of ["masculino", "feminino"]) {
    const m = montar({ tracos });
    const j = (m.raiz.children[0] as T.Mesh).geometry.userData.esqueleto as Float32Array, { ossos } = esqueletoCorpoHumano()!;
    const junta = (n: string) => { const b = ossos.indexOf(n); return [j[3 * b], j[3 * b + 1], j[3 * b + 2]]; };
    for (const [lado, sx] of [["L", 1], ["R", -1]] as const) {
      const punho = junta(`wrist.${lado}`), cotovelo = junta(`lowerarm01.${lado}`), ombro = junta(`upperarm01.${lado}`);
      for (const d of [2, 3, 4, 5]) {
        // A segunda falange fica para dentro (lado da palma) da linha reta punho → nó do dedo.
        const p1 = junta(`finger${d}-1.${lado}`), p2 = junta(`finger${d}-2.${lado}`);
        const k = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]) / Math.hypot(p1[0] - punho[0], p1[1] - punho[1], p1[2] - punho[2]);
        const dobra = sx * (p2[0] - (p1[0] + (p1[0] - punho[0]) * k));
        assert.ok(dobra < -.005, `${tracos} ${lado}: dedo ${d} dobra para dentro (${dobra.toFixed(4)})`);
      }
      assert.ok(sx * (punho[0] - cotovelo[0]) < .03, `${tracos} ${lado}: antebraço não abre para fora`);
      assert.ok(sx * (punho[0] - ombro[0]) < .09, `${tracos} ${lado}: mão perto da linha do ombro`);
    }
    m.dispose();
  }
});

test("rosto: troca de expressão sozinha, pisca e só mexe no rosto", async () => {
  const { pesosRostoNoTempo } = await import("./expressoesAvatar.ts");
  const amostras = Array.from({ length: 400 }, (_, i) => pesosRostoNoTempo(i * .05, 3));
  const finas = Array.from({ length: 2000 }, (_, i) => pesosRostoNoTempo(i * .01, 3).piscar);
  const piscadas = finas.filter((p, i) => p > .9 && !(finas[i - 1] > .9)).length;
  assert.ok(piscadas >= 3 && piscadas <= 10, `pisca de vez em quando em 20 s (${piscadas} vezes)`);
  assert.ok(finas.filter(p => p > .5).length < 150, "pisca rápido, não fica de olho fechado");
  assert.ok(amostras.some(p => p.sorriso > .5) && amostras.some(p => p.sobe > .5 || p.franze > .4), "passa por mais de uma expressão");
  assert.deepEqual(pesosRostoNoTempo(7.3, 3), pesosRostoNoTempo(7.3, 3), "a mesma semente repete a sequência");
  // Troca suave: entre dois quadros seguidos nenhum canal (fora o piscar) pula.
  for (let i = 1; i < amostras.length; i++) for (const c of ["sorriso", "abre", "sobe", "franze"] as const)
    assert.ok(Math.abs(amostras[i][c] - amostras[i - 1][c]) < .25, `troca suave em ${c}`);

  const m = montar({ tracos: "feminino" });
  const corpo = m.raiz.children[0] as T.Mesh, repouso = posicoes(corpo).slice(), a = ligarAnimacaoAvatar(m.raiz)!;
  const olhoFechado = { sorriso: 1, abre: .5, sobe: .5, franze: 0, piscar: 1 };
  a.atualizar("parado", 0, 0, olhoFechado);
  const comRosto = posicoes(corpo).slice();
  a.atualizar("parado", 0, 0, { sorriso: 0, abre: 0, sobe: 0, franze: 0, piscar: 0 });
  const semRosto = posicoes(corpo);
  let mexidos = 0, maior = 0, cabecaY = Infinity;
  for (let i = 0; i < repouso.length / 3; i++) {
    const d = Math.hypot(comRosto[3 * i] - semRosto[3 * i], comRosto[3 * i + 1] - semRosto[3 * i + 1], comRosto[3 * i + 2] - semRosto[3 * i + 2]);
    if (d > 1e-5) { mexidos++; maior = Math.max(maior, d); cabecaY = Math.min(cabecaY, repouso[3 * i + 1]); }
  }
  assert.ok(mexidos > 100, `a expressão mexe o rosto (${mexidos} vértices)`);
  assert.ok(maior < .012, `mexe pouco, como pele (${maior.toFixed(4)} m)`);
  assert.ok(cabecaY > 1.35, `só vértices do rosto (o mais baixo em y=${cabecaY.toFixed(2)})`);
  m.dispose();
});

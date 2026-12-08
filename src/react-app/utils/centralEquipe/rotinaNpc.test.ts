import assert from "node:assert/strict";
import test from "node:test";
import { piso3d } from "./passoEscritorio3d.ts";
import { atosCompativeis, avancarPalcoNpc, criarPalcoNpc, escolherAtorNpc, duracaoAtoNpc, montarAtoNpc,
  nomeArteNpc, NOMES_NPC, poseDoNpc, QUADROS_PASSADA, type SlugNpc } from "./rotinaNpc.ts";

test("a fila dá a vez aos seis NPCs sem repetição na rodada", () => {
  const vistos: SlugNpc[] = [];
  for (let vez = 0; vez < NOMES_NPC.length; vez++) {
    const escolha = escolherAtorNpc(NOMES_NPC, vistos, .35)!;
    assert.equal(escolha.reiniciar, false);
    vistos.push(escolha.slug);
  }
  assert.equal(new Set(vistos).size, 6);
  const nova = escolherAtorNpc(NOMES_NPC, vistos, .99)!;
  assert.equal(nova.reiniciar, true);
  assert.notEqual(nova.slug, vistos.at(-1));
});

test("os seis NPCs saem, caminham, falam, esperam a resposta e voltam", () => {
  for (const slug of NOMES_NPC) {
    const ato = montarAtoNpc(slug, .1, NOMES_NPC);
    const fim = duracaoAtoNpc(ato);
    const poses = Array.from({ length: Math.ceil(fim / 16) }, (_, n) => poseDoNpc(ato, n * 16));
    assert.ok(ato.colega && ato.colega !== slug);
    assert.ok(poses.some(x => x.momento === "levantando"));
    assert.ok(poses.some(x => x.momento === "falando" && x.fala));
    assert.ok(poses.some(x => x.momento === "ouvindo" && x.resposta));
    assert.ok(poses.some(x => x.momento === "sentando"));
    assert.deepEqual(poseDoNpc(ato, fim), poseDoNpc(ato, 0));
    const passos = poses.filter(x => x.momento === "andando");
    assert.equal(new Set(passos.map(x => x.quadro)).size, QUADROS_PASSADA);
    const trajetoria = passos.map(x => piso3d(x.ponto.x, x.ponto.y));
    assert.ok(trajetoria.some(p => Math.hypot(p.x - trajetoria[0].x, p.z - trajetoria[0].z) > 1));
    assert.ok(passos.some(x => x.verso) && passos.some(x => !x.verso));
    for (const x of passos) assert.ok(x.ponto.x > 350 && x.ponto.x < 1760 && x.ponto.y > 480 && x.ponto.y < 1040);
  }
});

test("as rotas no chão 3D passam ao redor das bancadas e pelo interior do piso", () => {
  const postos = NOMES_NPC.map(slug => {
    const [a,b] = montarAtoNpc(slug,.95,[]).pontos.map(p => piso3d(p.x,p.y));
    return { ...a, angulo: Math.atan2(a.x - b.x, a.z - b.z), meiaLargura: slug === "rodolfo" ? .90 : .69 };
  });
  for (const slug of NOMES_NPC) for (const sorte of [.1,.95]) {
    const rota = montarAtoNpc(slug,sorte,NOMES_NPC).pontos.map(p=>piso3d(p.x,p.y));
    for (let i=1;i<rota.length;i++) for (let j=0;j<=24;j++) {
      const t = j/24;
      const x = rota[i-1].x*(1-t)+rota[i].x*t, z = rota[i-1].z*(1-t)+rota[i].z*t;
      assert.ok(x > -5.55 && x < 5.55 && z > -6.26 && z < 4.60);
      for(const mesa of postos) {
        const dx=x-mesa.x,dz=z-mesa.z;
        const lado=dx*Math.cos(mesa.angulo)-dz*Math.sin(mesa.angulo);
        const frente=dx*Math.sin(mesa.angulo)+dz*Math.cos(mesa.angulo);
        assert.ok(Math.abs(lado) >= mesa.meiaLargura + .08 || frente <= .22 || frente >= 1.27, slug);
      }
    }
  }
});

test("palco admite vários atores simultâneos, não cruza reservas e dá vez aos seis", () => {
  let palco = criarPalcoNpc();
  const vistos = new Set<SlugNpc>();
  let simultaneos = 0;
  for (let t = 0; t < 160_000; t += 40) {
    palco = avancarPalcoNpc(palco, NOMES_NPC, 40, () => .15);
    for (const [i, { ato }] of palco.ativos.entries()) {
      vistos.add(ato.slug);
      for (const outro of palco.ativos.slice(i + 1)) assert.ok(atosCompativeis(ato, outro.ato));
    }
    simultaneos = Math.max(simultaneos, palco.ativos.filter(x => poseDoNpc(x.ato, x.tempo).momento === "andando").length);
  }
  assert.ok(simultaneos >= 2);
  assert.equal(vistos.size, NOMES_NPC.length);
});

test("se o colega não está disponível o NPC usa a rota individual", () => {
  const ato = montarAtoNpc("clara-sampaio", .2, ["clara-sampaio"]);
  assert.equal(ato.colega, undefined);
  const poses = Array.from({ length: Math.ceil(duracaoAtoNpc(ato) / 150) }, (_, n) => poseDoNpc(ato, n * 150));
  assert.ok(poses.some(x => x.momento === "olhando"));
  assert.ok(poses.every(x => !x.resposta && !x.fala));
});

test("Bento vira para a esquerda ao falar com Clara, em vez de para o caminho de volta", () => {
  const ato = montarAtoNpc("bento-vilar", .1, NOMES_NPC);
  const poses = Array.from({ length: Math.ceil(duracaoAtoNpc(ato) / 150) }, (_, n) => poseDoNpc(ato, n * 150));
  const falando = poses.find(x => x.momento === "falando");
  assert.ok(falando?.espelhar);
});

test("seis folhas WebP com alfa, 12 poses e orçamento de 450 kB", async () => {
  const { readFile } = await import("node:fs/promises");
  let bytes = 0;
  for (const slug of NOMES_NPC) {
    const b = await readFile(new URL(`../../../../public/assets/team/${nomeArteNpc(slug)}`, import.meta.url));
    bytes += b.length;
    assert.equal(b.toString("ascii", 0, 4), "RIFF");
    assert.equal(b.toString("ascii", 8, 16), "WEBPVP8X");
    assert.equal(b[20] & 16, 16);
    assert.equal(b.readUIntLE(24, 3) + 1, 160 * 6);
    assert.equal(b.readUIntLE(27, 3) + 1, 176 * 2);
  }
  assert.ok(bytes < 450_000, `folhas combinadas: ${bytes} bytes`);
});

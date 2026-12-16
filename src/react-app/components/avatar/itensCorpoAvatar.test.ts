import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "./baseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR } from "./configBaseAvatar.ts";
import { ligarAnimacaoAvatar } from "./animacaoAvatar.ts";
import { TATUAGEM_GLSL, glslTatuagens } from "./tatuagensAvatar3d.ts";
import { superficieEstudio } from "./superficieEstudio3d.ts";
import { PARTES_EDITOR } from "./opcoesEditorAvatar.ts";
import { OBJETOS, TATUAGENS, listaTatuagens } from "../../utils/avatarEstudio.ts";

await carregarCorpoHumano();
const montar = (aparencia: Record<string, unknown> = {}, medidas: Record<string, number> = {}) => montarBaseAvatarBlender({
  ...CONFIG_BASE_AVATAR, medidas: { ...CONFIG_BASE_AVATAR.medidas, ...medidas }, aparencia: { ...CONFIG_BASE_AVATAR.aparencia, ...aparencia },
} as typeof CONFIG_BASE_AVATAR);
const nomes = (raiz: T.Object3D) => { const n: string[] = []; raiz.traverse(o => { if (o.name) n.push(o.name); }); return n; };

test("menu: categorias pedidas, com Tronco e Pernas no lugar de cima e baixo", () => {
  const rotulos = PARTES_EDITOR.map(p => p.rotulo);
  for (const r of ["Sexo", "Corpo", "Tatuagens", "Cabelo", "Barba", "Íntimas", "Tronco", "Pernas", "Sapatos", "Acessórios", "Objetos", "Animações"])
    assert.ok(rotulos.includes(r as never), r);
});

test("íntimas: aparecem sem roupa por cima e somem quando a peça cobre", () => {
  const nua = montar({ pecaCima: "nenhuma", pecaBaixo: "nenhuma", intimaBaixo: "calcinha", intimaCima: "sutia", corIntima: "preta" }, { genero: 12 });
  assert.ok(nomes(nua.raiz).includes("intimaBaixo"));
  assert.ok(nomes(nua.raiz).includes("intimaCima"));
  const vestida = montar({ pecaCima: "camiseta", pecaBaixo: "jeans", intimaBaixo: "cueca", intimaCima: "top" });
  assert.ok(!nomes(vestida.raiz).includes("intimaBaixo"));
  assert.ok(!nomes(vestida.raiz).includes("intimaCima"));
  for (const tipo of ["cueca", "boxer", "hotpants"]) {
    const m = montar({ pecaCima: "nenhuma", pecaBaixo: "nenhuma", intimaBaixo: tipo });
    assert.ok(nomes(m.raiz).includes("intimaBaixo"), tipo);
  }
});

test("tatuagens: lista lida sem repetir e cada desenho vira código do shader", () => {
  assert.deepEqual(listaTatuagens("rosaPeito+rosaPeito+inexistente+nuca"), ["rosaPeito", "nuca"]);
  for (const t of TATUAGENS) assert.ok(TATUAGEM_GLSL[t].includes(`tat_${t}(`), t);
  const { funcoes, chamada } = glslTatuagens(["bracadeira", "nuca"]);
  assert.ok(funcoes.includes("tat_bracadeira") && chamada.includes("tat_nuca"));
  const pele = superficieEstudio(new T.MeshStandardMaterial(), "pele", "lisa", undefined, { tatuagens: ["bracadeira"], tinta: "vermelha" });
  const sem = superficieEstudio(new T.MeshStandardMaterial(), "pele");
  assert.notEqual(pele.customProgramCacheKey(), sem.customProgramCacheKey(), "programa próprio para cada conjunto de tatuagens");
});

test("objetos: ficam na mão esquerda e acompanham o braço na animação", () => {
  for (const objeto of OBJETOS) {
    const { raiz } = montar({ objeto });
    raiz.updateMatrixWorld(true);
    const o = raiz.getObjectByName("objeto:" + objeto);
    assert.ok(o, objeto);
    const c = new T.Box3().setFromObject(o!).getCenter(new T.Vector3());
    assert.ok(c.x > .12 && c.y > .3 && c.y < 1.0, `${objeto} perto da mão esquerda: ${c.toArray().map(v => v.toFixed(2))}`);
  }
  const { raiz } = montar({ objeto: "celular" });
  raiz.updateMatrixWorld(true);
  const o = raiz.getObjectByName("objeto:celular")!;
  const antes = new T.Vector3().setFromMatrixPosition(o.matrixWorld);
  const a = ligarAnimacaoAvatar(raiz)!;
  a.atualizar("caminhada", .45);
  const depois = new T.Vector3().setFromMatrixPosition(o.matrixWorld);
  assert.ok(antes.distanceTo(depois) > .02, "o objeto balança com o braço ao andar");
});

test("cabelo comprido: desce pelas costas e fica por fora do corpo, também com os braços erguidos", async () => {
  const { normaisCorpo } = await import("./roupasSimuladas.ts");
  for (const erguer of [false, true]) {
    const { raiz } = montarBaseAvatarBlender({ ...CONFIG_BASE_AVATAR, cabelo: "longo", medidas: { ...CONFIG_BASE_AVATAR.medidas, genero: 12 },
      aparencia: { ...CONFIG_BASE_AVATAR.aparencia, tracos: "feminino", pecaCima: "camiseta" } } as typeof CONFIG_BASE_AVATAR, erguer);
    raiz.updateMatrixWorld(true);
    let corpo: T.Mesh | undefined, fios: T.Mesh | undefined;
    raiz.traverse(o => { if (!(o instanceof T.Mesh)) return; if (/anatomia/i.test(o.name)) corpo = o; if (o.geometry.getAttribute("lado")) fios = o; });
    assert.ok(corpo && fios);
    const pc = corpo!.geometry.getAttribute("position").array as Float32Array, nor = normaisCorpo(pc, corpo!.geometry.getIndex()!.array);
    const pf = fios!.geometry.getAttribute("position").array as Float32Array;
    let ombro = -Infinity; for (let i = 1; i < pc.length; i += 3) if (Math.abs(pc[i - 1]) > .16 && pc[i - 1 + 2] < .05) ombro = Math.max(ombro, Math.min(pc[i], 1.5));
    let minY = Infinity, abaixo = 0, dentro = 0;
    for (let j = 0; j < pf.length; j += 3 * 7) {
      const x = pf[j], y = pf[j + 1], z = pf[j + 2]; minY = Math.min(minY, y);
      if (y > ombro) continue; abaixo++;
      let melhor = Infinity, d = 0;
      for (let i = 0; i < pc.length; i += 3) { const dx = x - pc[i], dy = y - pc[i + 1], dz = z - pc[i + 2], q = dx * dx + dy * dy + dz * dz; if (q < melhor) { melhor = q; d = dx * nor[i] + dy * nor[i + 1] + dz * nor[i + 2]; } }
      if (d < -.004) dentro++;
    }
    assert.ok(minY < ombro - .12, `cabelo para no ombro (${minY.toFixed(3)} x ${ombro.toFixed(3)})`);
    assert.ok(dentro / abaixo < .03, `fios dentro do corpo: ${dentro}/${abaixo} (erguer=${erguer})`);
  }
});

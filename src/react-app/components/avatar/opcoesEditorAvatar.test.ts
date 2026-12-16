import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "./baseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR, CORES_CABELO, CORES_PELE_BASE, CORES_ROUPA_BASE, CORTES_BASE, FUNDOS_BASE } from "./configBaseAvatar.ts";
import { CORES_CABELO_FANTASIA, CORPOS_PRONTOS, GRUPOS_BAIXO, GRUPOS_CIMA, GRUPOS_CORTE, NOMES_EDITOR, PARTES_EDITOR, SLIDERS_SECAO } from "./opcoesEditorAvatar.ts";
import { BATONS_ESTUDIO, CAMPOS_CORPO, CAMPOS_ROSTO, CORES_CALCADO, CORES_OLHOS, PECAS_BAIXO, PECAS_CIMA } from "../../utils/avatarEstudio.ts";

test("editor: toda peça e todo corte aparece em algum grupo", () => {
  const cortes = new Set(GRUPOS_CORTE.flatMap(g => g.itens));
  for (const c of CORTES_BASE) assert.ok(cortes.has(c) || NOMES_EDITOR[c], `corte ${c} sem grupo nem nome`);
  assert.deepEqual(new Set(GRUPOS_CIMA.flatMap(g => g.itens)), new Set(PECAS_CIMA));
  assert.deepEqual(new Set(GRUPOS_BAIXO.flatMap(g => g.itens)), new Set(PECAS_BAIXO));
});

test("editor: toda cor tem nome e as cores de fantasia existem", () => {
  for (const mapa of [CORES_PELE_BASE, CORES_CABELO, CORES_ROUPA_BASE, FUNDOS_BASE, CORES_OLHOS, BATONS_ESTUDIO, CORES_CALCADO])
    for (const k of Object.keys(mapa)) assert.ok(NOMES_EDITOR[k], `cor ${k} sem nome`);
  for (const k of CORES_CABELO_FANTASIA) assert.ok(k in CORES_CABELO, `fantasia ${k}`);
});

test("editor: sliders e corpos prontos usam medidas que existem", () => {
  const campos = new Set<string>([...CAMPOS_CORPO, ...CAMPOS_ROSTO].map(c => typeof c === "string" ? c : (c as { chave: string }).chave));
  const secoes = new Set(PARTES_EDITOR.flatMap(p => p.secoes.map(s => p.id + ":" + s.id)));
  for (const [secao, lista] of Object.entries(SLIDERS_SECAO)) {
    assert.ok(secoes.has(secao), `seção ${secao}`);
    for (const k of lista) assert.ok(campos.has(k), `slider ${k}`);
  }
  for (const c of CORPOS_PRONTOS) for (const [k, v] of Object.entries(c.medidas)) { assert.ok(campos.has(k), k); assert.ok(v! >= 0 && v! <= 100); }
});

await carregarCorpoHumano();

test("tecidos: a peça leva o tecido escolhido e a estampa fica presa ao pano", () => {
  const { raiz } = montarBaseAvatarBlender({ ...CONFIG_BASE_AVATAR, aparencia: { ...CONFIG_BASE_AVATAR.aparencia, pecaCima: "moletom", pecaBaixo: "jeans", tecidoCima: "trico", estampa: "vichy" } } as typeof CONFIG_BASE_AVATAR);
  const tecidos = new Set<string>(); let presas = 0;
  raiz.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    for (const m of [o.material].flat() as T.Material[]) if (m.userData?.tecido) tecidos.add(m.userData.tecido);
    if (o.geometry.getAttribute("repousoTrama")) presas++;
  });
  assert.ok(tecidos.has("trico"), [...tecidos].join(","));
  assert.ok(tecidos.has("brim"), "jeans usa brim por padrão: " + [...tecidos].join(","));
  assert.ok(presas >= 2);
});

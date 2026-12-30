import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { PISTAS_KART_IDS, montarPista, type PistaKart } from "./kartNatalPistas.ts";
import { novaPartidaKart } from "./kartNatalEstado.ts";
import { passoKart } from "./kartNatalSimulacao.ts";

// Assinaturas obtidas do lote de Natal original d2d4f0e antes de separar os módulos.
const ESPERADO = {
  verde: ["4111e44569cfe81b6a577bc1540ada16a3c617ca17be614f22dd3129967808e0", "e63cb9133df388143a336fc936b86e5fff32fc8fee174f5b5938903844acb0fc"],
  deserto: ["9f54a8a30a74cc92347d2d41aebf66775398e240cfcdcec697fef1279603d029", "e59b715e63f7cb56def54c6e0f71e0c67b5a3aea3cd3b984a194286ff8a83685"],
  neon: ["6e1b95d736869b17bd590f6c28f86c173f719427ca947dc04d0e0451b0962c16", "868d8db70c1e705f44aaf5ff344e4a19f4f79356a437ccca366d10121dfdccfd"],
  praia: ["380afe2586c2d7a9d3dc05515798aa08d757359ef036c385a9c2fdfa31cc5e50", "5e16b8b9e4ee16d32011215707b62808676456b13b8acd23a3669be91234b8f3"],
  neve: ["aa864d32512e2b1bb34f0f5db1056664e1ef4d7b4244c9d193d4eb8eb08dbc47", "2e0fcfdf3e1ae041f73a2b9330b9b880775a439e46ed5d34941159960d33a120"],
  vulcao: ["02e370c657968e86dd1f560b9baecef08b402e76e19425e7c997f61f976b128d", "a3f4d039a83998e43a273b96d70dc47fbd6c9f3d30e57d1854775f37a9af6b61"],
  doces: ["da1d2e5df458866f8c18dfd7b66efbea6a8212b8d85ef08073ca553616c3565d", "a99145ad46b350e041963c6265593fc276e5dae272a761bb02d0ca0632e1c5cb"],
  espaco: ["6d44aacb12237459a3ed8f93599c634f1d5c7ca3966f0fc73c22ac7ea392df6c", "bf487cc666659734dca1701171590f49116f984218ac8f304b0279fd8868e68a"],
} as const;

// Nas cinco pistas revisadas, a correção deliberada evita dobras das bordas;
// os hashes originais permanecem documentados acima e seguem exigidos nas três intactas.
const CURVAS_CORRIGIDAS: Partial<Record<PistaKart, readonly [string,string]>> = {
  deserto: ["b5e710fb5d3c296a1c3e003ea734116fc5cc9bfe326b761f16ffde51a68fcc2f", "952704744d755e6ed52a75a66461cb5eb64874934feb0e83351cf6dbae876fc7"],
  neon: ["65711408e5c63cac53518f8908dcdf591ea7d49f97e3b123a59f932732493ec1", "89ba5720fc5f02b3dc9e95d80b2e6ec38044c0cc2cf23c7f3c13a91f3eaa7d07"],
  neve: ["f6c82fad656a858c97670ab5fed9981bfc94a81e1db1d5cbafef690415a66513", "3a8ad168f13e8b0abbf55303fef555cdb8f42d638fe37cfd4a26f0c1b0ab1ffb"],
  vulcao: ["80fe9c2b7408074dc3310d338b9bcafdffc0fb7006c11140de03d9053e0f2bf2", "0bec76535ad5122b18c5526beb2e9dfa428e9dd2cd86f95cd7bb2420e63b6929"],
  doces: ["0ef943818e691523c87a9e97c00dbb831a858aeaf80e2ee06d35b72fe0924222", "0d87553f4f3e152f16687b042b6d6e824ef10cdb5751c6082a7afd21079e7e90"],
};

// A colisão vertical passou a respeitar a altura do item. Só três replays mudaram;
// os hashes de todas as geometrias e dos outros cinco replays continuam obrigatórios.
const COLISOES_VERTICAIS: Partial<Record<PistaKart, string>> = {
  neve: "f7b35d778e509aaaade46faf9e523587a63ab02bc27c733fbfeeb43aaf306bf7",
  vulcao: "df3852124278e6abbfe88e9fb9878ba096977546ca7032cdd0b39a85bd133f67",
  espaco: "1c0dd32f3e7c5fcfbd626a52ef699b3792104eb6fab31a896a4fc561ae9368e5",
};

test("oito pistas e corridas determinísticas: curvas e colisões verticais corrigidas", () => {
  assert.equal(PISTAS_KART_IDS.length, 8);
  for (const pista of PISTAS_KART_IDS) {
    const [geometria, corridaAnterior] = CURVAS_CORRIGIDAS[pista] ?? ESPERADO[pista];
    const corrida = COLISOES_VERTICAIS[pista] ?? corridaAnterior;
    assert.equal(createHash("sha256").update(JSON.stringify(montarPista(pista))).digest("hex"), geometria);
    const b = novaPartidaKart({ modo: "gp", pista, semente: 93, jogadores: Array.from({ length: 3 }, () => ({ bot: "dificil" as const })) });
    const entradas = b.karts.map(() => ({ direcao: null, a: false, b: false }));
    const h = createHash("sha256");
    for (let i = 0; i < 18000 && !b.terminado; i++) {
      passoKart(b, entradas);
      if (i % 60 === 0) h.update(JSON.stringify(b));
    }
    assert.ok(b.terminado, pista);
    h.update(JSON.stringify(b));
    assert.equal(h.digest("hex"), corrida, pista);
  }
});

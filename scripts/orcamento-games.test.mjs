import test from "node:test";
import assert from "node:assert/strict";
import { calcular, fecho, tabela } from "./orcamento-games.mjs";

const manifest = {
  "index.html": { file: "assets/app.js", isEntry: true, imports: ["_lib.js"], css: ["assets/app.css"] },
  "_lib.js": { file: "assets/lib.js" },
  "_three.js": { file: "assets/three.js" },
  "src/react-app/pages/Games.tsx": { file: "assets/Games.js", isDynamicEntry: true, imports: ["_lib.js"] },
  "src/react-app/components/games/jogos/bombas/BombasTaticas.tsx": { file: "assets/Bombas.js", isDynamicEntry: true, imports: ["_three.js", "_lib.js"] },
  "src/react-app/components/games/jogos/cartas/AberturaUno.tsx": { file: "assets/Uno.js", isDynamicEntry: true, imports: [] },
  "src/react-app/outra/Tela.tsx": { file: "assets/Outra.js", isDynamicEntry: true },
};
const kb = { "assets/app.js": 100, "assets/app.css": 20, "assets/lib.js": 50, "assets/three.js": 190, "assets/Games.js": 56, "assets/Bombas.js": 21, "assets/Uno.js": 12 };
const gzip = a => (kb[a] ?? 0) * 1024;

test("fecho segue importações estáticas sem repetir", () => {
  assert.deepEqual([...fecho(manifest, "src/react-app/components/games/jogos/bombas/BombasTaticas.tsx")].sort(),
    ["assets/Bombas.js", "assets/lib.js", "assets/three.js"]);
});

test("fria soma app, página e jogo; quente só o que o jogo acrescenta", () => {
  const l = calcular(manifest, gzip, { padrao: { friaKb: 400, quenteKb: 100 }, jogos: { cartas: { quenteKb: 10 } } });
  assert.deepEqual(l.map(x => [x.jogo, Math.round(x.friaKb), Math.round(x.quenteKb), x.passou]), [
    ["bombas", 437, 211, true],
    ["cartas", 238, 12, true],
  ]);
  assert.ok(!l.some(x => x.componente === "Tela.tsx"), "só os jogos entram");
  assert.match(tabela(l), /\| bombas \| BombasTaticas.tsx \| 437 \| 211 \| 400\/100 \| acima \|/);
});

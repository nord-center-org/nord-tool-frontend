/**
 * Correções no editor de planilhas (@fortune-sheet 1.0.4) que não dá para fazer de fora. Roda antes do build e do dev
 * (prebuild/predev); aplicar duas vezes não muda nada. Se a versão mudar e um trecho sumir, falha para alguém revisar.
 *
 * 1. Largura da coluna ao arrastar com zoom ≠ 100%: o editor dividia a medida pelo zoom duas vezes e a coluna ficava
 *    de um tamanho diferente da prévia.
 * 2. Botão de moeda: formato com separador de milhar (R$ 1.234,50 na tela), não só "R$ 1234,50".
 * 3. Ajuda da fórmula: sintaxe e exemplo com ";" entre os argumentos, como se escreve no Google Sheets em português.
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const pasta = join(raiz, "node_modules", "@fortune-sheet");

const TROCAS = {
  core: [
    ["_cfg.columnlen[r] = Math.ceil(_size / ctx.zoomRatio);", "_cfg.columnlen[r] = Math.ceil(_size);"],
    ["_cfg.columnlen[ctx.luckysheet_cols_change_size_start[1]] = Math.ceil(_size / ctx.zoomRatio);", "_cfg.columnlen[ctx.luckysheet_cols_change_size_start[1]] = Math.ceil(_size);"],
    ['"".concat(currency, " #.00")', '"".concat(currency, " #,##0.00")'],
  ],
  react: [
    ['name += ", ...";', 'name += "; ...";'],
    ['}, name, i !== fn.p.length - 1 && ", ");', '}, name, i !== fn.p.length - 1 && "; ");'],
    ['}, param.example, i !== fn.p.length - 1 && ", ");', '}, param.example, i !== fn.p.length - 1 && "; ");'],
  ],
};

let mudou = false;
for (const [pacote, trocas] of Object.entries(TROCAS)) {
  for (const arquivo of ["index.esm.js", "index.js"]) {
    const caminho = join(pasta, pacote, "dist", arquivo);
    if (!existsSync(caminho)) continue;
    let texto = readFileSync(caminho, "utf8");
    for (const [de, para] of trocas) {
      if (texto.includes(de)) { texto = texto.split(de).join(para); mudou = true; }
      else if (!texto.includes(para)) throw new Error(`corrigir-fortune-sheet: trecho não encontrado em ${pacote}/${arquivo}: ${de}`);
    }
    writeFileSync(caminho, texto);
  }
}
// Só o servidor de dev reaproveita as dependências pré-empacotadas pelo Vite.
// No Railway a raiz de .vite pode ser um ponto de montagem (removê-la falha com EBUSY).
if (mudou && process.env.npm_lifecycle_event === "predev") {
  const cache = join(raiz, "node_modules", ".vite");
  if (existsSync(cache)) {
    for (const entrada of readdirSync(cache)) {
      rmSync(join(cache, entrada), { recursive: true, force: true });
    }
  }
}
console.log(mudou ? "fortune-sheet: correções aplicadas" : "fortune-sheet: já corrigido");

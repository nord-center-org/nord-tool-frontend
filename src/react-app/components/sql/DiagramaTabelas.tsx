import { useMemo, useRef } from "react";
import { Download } from "lucide-react";

import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import { lerDdl, posicoes } from "@/react-app/utils/diagramaSql";

const LARGURA = 240, LINHA = 22;

/** Desenha as tabelas do SQL colado, com as ligações das chaves estrangeiras (SPEC-40 E095, parte 1). */
export default function DiagramaTabelas({ sql }: { sql: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const { tabelas, ligacoes } = useMemo(() => lerDdl(sql), [sql]);
  const caixas = useMemo(() => posicoes(tabelas, 3, LARGURA, LINHA), [tabelas]);
  if (!sql.trim()) return <p className="text-xs text-slate-400">Cole um SQL com CREATE TABLE ou abra um arquivo .sql para ver o diagrama.</p>;
  if (!tabelas.length) return <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Não achei nenhum CREATE TABLE nesse SQL.</p>;
  const indice = new Map(tabelas.map((t, i) => [t.nome.toLowerCase(), i]));
  const w = Math.max(...caixas.map(c => c.x + c.w)) + 20, h = Math.max(...caixas.map(c => c.y + c.h)) + 20;
  const baixar = () => {
    if (!svg.current) return;
    const texto = new XMLSerializer().serializeToString(svg.current);
    baixarArquivo(new File([texto], "diagrama-tabelas.svg", { type: "image/svg+xml" }));
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
        <span className="mr-auto">{tabelas.length} {tabelas.length === 1 ? "tabela" : "tabelas"} e {ligacoes.length} {ligacoes.length === 1 ? "ligação" : "ligações"}</span>
        <button type="button" onClick={baixar} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 font-bold text-slate-700"><Download className="h-4 w-4" />Baixar SVG</button>
      </div>
      <div className="overflow-auto rounded-2xl border border-slate-200 bg-white p-2">
        <svg ref={svg} xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox={`-10 -10 ${w} ${h}`} fontFamily="sans-serif" fontSize={12} role="img" aria-label="Diagrama das tabelas">
          {ligacoes.map((l, k) => {
            const a = indice.get(l.de.toLowerCase()), b = indice.get(l.para.toLowerCase());
            if (a === undefined || b === undefined) return null;
            const ca = caixas[a], cb = caixas[b];
            const linhaA = tabelas[a].colunas.findIndex(c => c.nome === l.coluna) + 1;
            const y1 = ca.y + linhaA * LINHA + LINHA / 2 + 4, y2 = cb.y + LINHA / 2;
            const [x1, x2] = ca.x > cb.x ? [ca.x, cb.x + cb.w] : ca.x < cb.x ? [ca.x + ca.w, cb.x] : [ca.x + ca.w, cb.x + cb.w];
            const meio = ca.x === cb.x ? x1 + 20 : (x1 + x2) / 2;
            return <path key={k} d={`M${x1} ${y1} H${meio} V${y2} H${x2}`} fill="none" stroke="#2563eb" strokeWidth={1.5} markerEnd="url(#ponta)" />;
          })}
          <defs><marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2563eb" /></marker></defs>
          {tabelas.map((t, i) => {
            const c = caixas[i];
            return (
              <g key={`${t.nome}-${i}`} transform={`translate(${c.x} ${c.y})`}>
                <rect width={c.w} height={c.h} rx={8} fill="#ffffff" stroke="#cbd5e1" />
                <rect width={c.w} height={LINHA + 2} rx={8} fill="#1e293b" />
                <text x={10} y={16} fill="#ffffff" fontWeight="bold">{t.nome}</text>
                {t.colunas.map((col, j) => (
                  <g key={`${col.nome}-${j}`} transform={`translate(0 ${(j + 1) * LINHA + 4})`}>
                    <text x={10} y={15} fill="#0f172a" fontWeight={col.pk ? "bold" : "normal"}>{col.pk ? "PK " : col.fk ? "FK " : ""}{col.nome}</text>
                    <text x={c.w - 10} y={15} fill="#64748b" textAnchor="end">{col.tipo.length > 18 ? `${col.tipo.slice(0, 17)}…` : col.tipo}</text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

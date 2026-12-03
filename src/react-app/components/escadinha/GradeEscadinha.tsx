import { Box, Download, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

import MenuCelula, { type AlvoCelula } from "./MenuCelula";

import type { Lado } from "@/react-app/utils/escadinha";
import {
  COR_STATUS, LEGENDA, chaveCelula, type Avaliacao, type Grade, type LinhaGrade, type ModeloEscadinha, type StatusMarcado,
} from "@/react-app/utils/escadinhaCury";

interface GradeEscadinhaProps {
  modelo: ModeloEscadinha;
  linhas: LinhaGrade[];
  grade: Grade;
  avaliacao: Map<string, Avaliacao>;
  hoje: string;
  nomeTorre: string;
  /** Mostra só um ciclo (id) ou todos. */
  ciclo: string | null;
  /** Abre o pavimento (e lado) no modelo 3D. */
  onAbrirCelula: (idPavimento: string, lado: Lado) => void;
  /** Quem pode editar marca o status direto na célula; a marcação é a mesma do 3D (uma fonte só). */
  editavel?: boolean;
  onMarcar?: (chaves: string[], status: StatusMarcado | "", data?: string) => void;
}

const dataBr = (iso?: string) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "");
const nomeLinha = (l: LinhaGrade) => `${l.pavimento.tipo === "tipo" ? `${l.pavimento.sigla}º` : l.pavimento.nome} — Lado ${l.lado}`;
/** Texto escuro ou claro conforme o fundo do ciclo. */
const textoSobre = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? "#0f172a" : "#ffffff";
};

/**
 * A Escadinha no formato da Cury: ciclos coloridos no topo, atividades em pé, pavimento/lado nas linhas.
 * Cor = status. Clicar numa célula abre o menu de status (o mesmo do pavimento no 3D, gravando na mesma grade, então
 * as duas visões mudam juntas); sem permissão de edição, o clique leva ao pavimento no 3D. Atrasos, período do ciclo
 * e meta saem sozinhos das datas. O cabeçalho (ciclos e atividades) e a coluna de pavimentos ficam fixos ao rolar,
 * também em tela cheia.
 */
export default function GradeEscadinha({ modelo, linhas, grade, avaliacao, hoje, nomeTorre, ciclo, onAbrirCelula, editavel = false, onMarcar }: GradeEscadinhaProps) {
  const ciclos = useMemo(() => modelo.ciclos.filter(c => !ciclo || c.id === ciclo), [modelo, ciclo]);
  const raiz = useRef<HTMLDivElement>(null);
  const [cheia, setCheia] = useState(false);
  const [alvo, setAlvo] = useState<(AlvoCelula & { idPavimento: string; lado: Lado }) | null>(null);
  useEffect(() => {
    const mudou = () => setCheia(!!document.fullscreenElement && document.fullscreenElement === raiz.current);
    document.addEventListener("fullscreenchange", mudou);
    return () => document.removeEventListener("fullscreenchange", mudou);
  }, []);
  const alternarTelaCheia = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void raiz.current?.requestFullscreen?.().catch(() => undefined);
  };
  const clicarCelula = (e: MouseEvent, l: LinhaGrade, idAtividade: string, nomeAtividade: string) => {
    if (!editavel || !onMarcar) { onAbrirCelula(l.pavimento.id, l.lado); return; }
    setAlvo({
      chaves: [chaveCelula(l.pavimento.id, l.lado, idAtividade)],
      chaveOutroLado: chaveCelula(l.pavimento.id, l.lado === "A" ? "B" : "A", idAtividade),
      titulo: nomeAtividade, subtitulo: nomeLinha(l), x: e.clientX + 8, y: e.clientY,
      idPavimento: l.pavimento.id, lado: l.lado,
    });
  };

  const exportar = async () => {
    const XLSX = await import("xlsx");
    const atividades = ciclos.flatMap(c => c.atividades.map(a => ({ c, a })));
    const ROT: Record<string, string> = Object.fromEntries(LEGENDA.map(l => [l.status, l.rotulo]));
    const linhasPlanilha = [
      ["Pav. / Lado", ...atividades.map(x => x.c.nome)],
      ["", ...atividades.map(x => x.a.nome)],
      ...linhas.map(l => [nomeLinha(l), ...atividades.map(({ a }) => {
        const k = chaveCelula(l.pavimento.id, l.lado, a.id);
        const av = avaliacao.get(k);
        const c = grade[k];
        return av ? `${ROT[av.status]}${c?.s === "E" && c.d ? ` (${dataBr(c.d)})` : ""}` : "";
      })]),
    ];
    const planilha = XLSX.utils.aoa_to_sheet(linhasPlanilha);
    const livro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(livro, planilha, "Escadinha");
    XLSX.writeFile(livro, `escadinha-${nomeTorre.replace(/[^\w-]+/g, "-").toLowerCase()}-${hoje}.xlsx`);
  };

  return (
    <div ref={raiz} className={`flex h-full min-h-0 flex-col ${cheia ? "bg-slate-900 p-4" : ""}`} data-grade-escadinha>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
        {LEGENDA.map(l => (
          <span key={l.status} className="flex items-center gap-1" title={l.dica}>
            <span className="h-2.5 w-2.5 rounded-sm border border-slate-500" style={{ background: l.cor }} /> {l.rotulo}
          </span>
        ))}
        <span className="flex items-center gap-1 text-slate-400"><Box className="h-3 w-3" />
          {editavel && onMarcar ? "Clique numa célula para marcar; o 3D muda junto" : "Clique numa célula para abrir o pavimento no 3D"}
        </span>
        {cheia && <span className="text-xs font-extrabold text-white">{nomeTorre}</span>}
        <button type="button" onClick={alternarTelaCheia} aria-pressed={cheia} title={cheia ? "Sair da tela cheia (Esc)" : "Tela cheia"}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-100 hover:bg-slate-700">
          {cheia ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />} {cheia ? "Sair da tela cheia" : "Tela cheia"}
        </button>
        <button type="button" onClick={() => void exportar()}
          className=" flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-100 hover:bg-slate-700">
          <Download className="h-3.5 w-3.5" /> Baixar Excel
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto rounded-2xl border border-slate-700">
        <table className="border-separate border-spacing-0 text-[10px]">
          <thead className="sticky top-0 z-20">
            <tr>
              <th rowSpan={2} className="sticky left-0 z-30 min-w-[7.5rem] border-b border-r border-slate-700 bg-indigo-900 px-2 text-left font-extrabold text-white">Pav. / Lado</th>
              {ciclos.map(c => (
                <th key={c.id} colSpan={c.atividades.length} style={{ background: c.cor, color: textoSobre(c.cor) }}
                  className="border-b border-r border-slate-800/40 px-1 py-1 text-center font-extrabold leading-tight">
                  {c.nome.toUpperCase()}
                  <span className="block text-[9px] font-semibold opacity-80">{c.metasAtivas ? `${c.dias}d · meta ${c.metaPav}` : "sem meta"}</span>
                </th>
              ))}
            </tr>
            <tr>
              {ciclos.flatMap(c => c.atividades.map(a => (
                <th key={a.id} title={a.nome} className="h-40 min-w-[2.1rem] max-w-[2.1rem] border-b border-r border-indigo-800 bg-indigo-700 align-bottom">
                  <div className="mx-auto flex h-40 w-[2.1rem] items-end justify-center pb-1">
                    <span className="block max-h-[9.2rem] overflow-hidden text-ellipsis whitespace-nowrap font-bold text-white [writing-mode:vertical-rl] rotate-180">
                      {a.nome}
                    </span>
                  </div>
                  {a.install && <span className="mb-1 block rounded bg-blue-500 px-0.5 text-[7px] font-extrabold text-white">INST</span>}
                </th>
              )))}
            </tr>
          </thead>
          <tbody>
            {linhas.map(l => (
              <tr key={`${l.pavimento.id}|${l.lado}`}>
                <th className={`sticky left-0 z-10 whitespace-nowrap border-r border-slate-700 bg-slate-900 px-2 py-1 text-left font-bold text-slate-100 ${l.lado === "B" ? "border-b border-b-slate-600" : ""}`}>
                  {nomeLinha(l)}
                </th>
                {ciclos.flatMap(c => c.atividades.map(a => {
                  const k = chaveCelula(l.pavimento.id, l.lado, a.id);
                  const av = avaliacao.get(k);
                  const cel = grade[k];
                  if (!av) return <td key={a.id} />;
                  const titulo = [
                    `${a.nome} · ${nomeLinha(l)}`,
                    LEGENDA.find(x => x.status === av.status)?.rotulo,
                    av.janela ? `Plano: ${dataBr(av.janela[0])} a ${dataBr(av.janela[1])}` : "",
                    cel?.s === "E" && cel.d ? `Executado em ${dataBr(cel.d)}` : "",
                  ].filter(Boolean).join("\n");
                  return (
                    <td key={a.id} className={`border-r border-slate-800 p-0 ${l.lado === "B" ? "border-b border-b-slate-600" : "border-b border-b-slate-800"}`}>
                      <button type="button" title={`${titulo}\n${editavel && onMarcar ? "Clique para marcar" : "Clique para abrir o pavimento"}`} aria-label={titulo}
                        data-celula={k} onClick={e => clicarCelula(e, l, a.id, a.nome)}
                        style={{ background: COR_STATUS[av.status] }}
                        className="relative flex h-7 w-full min-w-[2.1rem] cursor-pointer items-center justify-center hover:brightness-110">
                        {av.status === "na" && <span className="text-[8px] font-extrabold text-white">N/A</span>}
                      </button>
                    </td>
                  );
                }))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Dentro da grade (e não num portal) para aparecer também em tela cheia. */}
      {alvo && onMarcar && (
        <MenuCelula alvo={alvo} hoje={hoje} onMarcar={onMarcar} onFechar={() => setAlvo(null)}
          onVer3D={() => { const a = alvo; if (document.fullscreenElement) void document.exitFullscreen?.(); onAbrirCelula(a.idPavimento, a.lado); }} />
      )}
    </div>
  );
}

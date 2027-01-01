import { useEffect, useState } from "react";
import { ListChecks, SquareArrowOutUpRight } from "lucide-react";
import { Link } from "react-router";

import { invocadorExe } from "@/react-app/utils/appExe";
import { lerProgramas, type ProgramaDoWindows } from "@/react-app/utils/paleta";
import { acharPrograma, agrupar, fraseDe, type ProgramaRevisado } from "@/react-app/utils/soNordtool";
import { PROGRAMAS, REVISAO_EM } from "@/react-app/utils/soNordtoolDados";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const COR = { substituido: "text-emerald-700", andamento: "text-amber-700", externo: "text-slate-700", fora: "text-slate-500" } as const;

/** Modo "só NordTool", parte 2 (SPEC-40 E113): o que já foi substituído, o que continua externo e por quê. */
export default function FerramentaSoNordtool() {
  const exe = invocadorExe();
  const [instalados, setInstalados] = useState<ProgramaDoWindows[]>([]);
  const [busca, setBusca] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    if (!exe) return;
    let vivo = true;
    exe("paleta_programas").then(v => { if (vivo) setInstalados(lerProgramas(v)); }, () => { if (vivo) setInstalados([]); });
    return () => { vivo = false; };
  }, [exe]);

  const abrir = async (p: ProgramaRevisado, alvo: ProgramaDoWindows) => {
    setAviso(null);
    try { await exe!("paleta_abrir", { caminho: alvo.caminho }); } catch { setAviso(`Não consegui abrir o ${p.nome}.`); }
  };

  const grupos = agrupar(PROGRAMAS, busca);
  const data = new Date(`${REVISAO_EM}T12:00:00`).toLocaleDateString("pt-BR");
  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><ListChecks className="h-5 w-5 text-blue-600" />Só NordTool</h1>
      <p className="text-xs text-slate-500">Os programas do seu PC e o que o NordTool já faz no lugar deles, pela revisão de {data}. O NordTool não desinstala nada: aposentar um programa é você tirar do PC, quando quiser.</p>
      <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar um programa" aria-label="Buscar um programa"
        className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm" />
      {aviso && <p role="status" className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">{aviso}</p>}
      {grupos.map(g => g.programas.length > 0 && (
        <section key={g.id} className="rounded-2xl border border-slate-200 p-3" aria-labelledby={`so-${g.id}`}>
          <h2 id={`so-${g.id}`} className={`text-sm font-bold ${COR[g.id]}`}>{g.titulo} ({g.programas.length})</h2>
          <ul className="mt-2 flex flex-col divide-y divide-slate-100">
            {g.programas.map(p => {
              const instalado = exe ? acharPrograma(instalados, p.busca) : null;
              return (
                <li key={p.nome} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="min-w-0">
                    <span className="block text-sm text-slate-800">{p.nome}{p.aposentado && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">aposentado</span>}</span>
                    <span className="text-[11px] text-slate-500">{fraseDe(p)}</span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    {p.rota && <Link to={p.rota} className={botao}>Abrir no NordTool</Link>}
                    {instalado && !p.aposentado && <button type="button" className={botao} onClick={() => abrir(p, instalado)}><SquareArrowOutUpRight className="h-3.5 w-3.5" />Abrir o programa</button>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

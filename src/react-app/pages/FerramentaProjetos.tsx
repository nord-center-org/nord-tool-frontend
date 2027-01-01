import { useCallback, useEffect, useState } from "react";
import { FolderKanban, FolderOpen, Loader2, RefreshCw, SquareArrowOutUpRight } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import { TIPOS, agruparPorPasta, lerProjetos, programaDe, quando, type ListaProjetos, type Tipo } from "@/react-app/utils/projetosModelos";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Projetos e modelos, parte 1 (SPEC-40 E049): os arquivos das suítes pesadas nas pastas da pessoa, juntos por projeto. */
export default function FerramentaProjetos() {
  const exe = invocadorExe();
  const [lista, setLista] = useState<ListaProjetos | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<Tipo | "">("");

  const ler = useCallback(async () => {
    if (!exe) return;
    setLendo(true); setErro(null);
    try {
      const r = lerProjetos(await exe("projetos_listar"));
      if (r) setLista(r); else setErro("O NordTool para Windows respondeu algo que esta tela não entende. Atualize o NordTool.");
    } catch (e) { setErro(mensagem(e)); } finally { setLendo(false); }
  }, [exe]);

  useEffect(() => { ler(); }, [ler]);

  const abrir = async (caminho: string, naPasta: boolean) => {
    if (!exe) return;
    setAviso(null);
    try { await exe("arquivos_abrir", { caminho, naPasta }); } catch (e) { setAviso(mensagem(e)); }
  };

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><FolderKanban className="h-5 w-5 text-blue-600" />Projetos e modelos</h1>
        <p className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-600">Esta tela procura os desenhos e modelos nas pastas do computador, por isso só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  const pastas = lista ? agruparPorPasta(lista.arquivos, busca, tipo) : [];
  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><FolderKanban className="h-5 w-5 text-blue-600" />Projetos e modelos</h1>
      <p className="text-xs text-slate-500">Os desenhos e modelos do AutoCAD, ZWCAD, Revit, SketchUp, ArchiCAD, Rhino e IFC que estão nas suas pastas (Área de Trabalho, Documentos, Downloads e OneDrive), com as plotagens em PDF ao lado. Só lê: nada é mudado.</p>

      <div className="flex flex-wrap items-center gap-2">
        <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar por nome ou pasta" aria-label="Buscar projetos"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-sm" />
        <select value={tipo} onChange={e => setTipo(e.target.value as Tipo | "")} aria-label="Tipo de arquivo" className="rounded-xl border border-slate-200 px-2 py-1.5 text-xs">
          <option value="">Todos os tipos</option>
          {TIPOS.map(x => <option key={x.id} value={x.id}>{x.nome}</option>)}
        </select>
        <button type="button" className={botao} onClick={ler} disabled={lendo}>{lendo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}Procurar de novo</button>
      </div>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-800">{erro}</p>}
      {aviso && <p role="status" className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">{aviso}</p>}
      {lista?.cortada && <p className="text-xs text-amber-700">Achei mais de 3.000 arquivos e mostro só os primeiros. Use a busca para achar o que falta.</p>}

      {!lista ? <p role="status" className="text-xs text-slate-500">{lendo ? "Procurando nas suas pastas…" : ""}</p>
        : pastas.length === 0 ? <p className="text-xs text-slate-500">{lista.arquivos.length === 0 ? "Não achei desenhos nem modelos nas suas pastas." : "Nada encontrado com essa busca."}</p>
        : (
          <ul className="flex flex-col gap-3">
            {pastas.map(p => (
              <li key={p.pasta} className="rounded-2xl border border-slate-200 p-3">
                <p className="text-sm font-bold text-slate-800">{p.nome}</p>
                <p className="truncate text-[11px] text-slate-500" title={p.pasta}>{p.pasta}</p>
                <ul className="mt-2 flex flex-col divide-y divide-slate-100">
                  {p.arquivos.map(a => (
                    <li key={a.caminho} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-slate-800">{a.nome}{a.ultimaRevisao && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">última revisão</span>}</span>
                        <span className="text-[11px] text-slate-500">{programaDe(a.extensao)} · {tamanhoLegivel(a.tamanho)}{a.modificado ? ` · ${quando(a.modificado)}` : ""}</span>
                      </span>
                      <span className="flex gap-2">
                        <button type="button" className={botao} onClick={() => abrir(a.caminho, false)}><SquareArrowOutUpRight className="h-3.5 w-3.5" />Abrir</button>
                        <button type="button" className={botao} onClick={() => abrir(a.caminho, true)}><FolderOpen className="h-3.5 w-3.5" />Mostrar na pasta</button>
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}

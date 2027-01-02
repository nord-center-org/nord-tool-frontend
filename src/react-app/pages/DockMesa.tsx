import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { useAuth } from "@/react-app/hooks/useAuth";
import { invocadorExe } from "@/react-app/utils/appExe";
import { chaveDock, chaveNomeGrupo, lerFixados, lerNomeGrupo, MAX_GRUPOS, sigla } from "@/react-app/utils/dock";
import type { ProgramaDoWindows } from "@/react-app/utils/paleta";

/** A dock e os grupos na área de trabalho (SPEC-40 E045): a própria janela é a alça para arrastar; um clique abre o programa. */
export default function DockMesa() {
  const { usuario } = useAuth();
  const conta = usuario?.id ?? 0;
  const exe = invocadorExe();
  const n = Number(new URLSearchParams(location.search).get("grupo"));
  const grupo = Number.isInteger(n) && n >= 1 && n <= MAX_GRUPOS ? n : 0;
  const [fixados, setFixados] = useState<ProgramaDoWindows[]>(() => lerFixados(localStorage, conta, grupo));
  const [nome, setNome] = useState(() => (grupo ? lerNomeGrupo(localStorage, conta, grupo) : ""));
  const [aviso, setAviso] = useState<string | null>(null);

  // A lista é trocada na tela Dock, na janela principal: o aviso de troca do armazenamento chega aqui.
  useEffect(() => {
    setFixados(lerFixados(localStorage, conta, grupo));
    const mudou = (e: StorageEvent) => {
      if (e.key === chaveDock(conta, grupo)) setFixados(lerFixados(localStorage, conta, grupo));
      if (grupo && e.key === chaveNomeGrupo(conta, grupo)) setNome(lerNomeGrupo(localStorage, conta, grupo));
    };
    window.addEventListener("storage", mudou);
    return () => window.removeEventListener("storage", mudou);
  }, [conta, grupo]);

  const abrir = (p: ProgramaDoWindows) => {
    setAviso(null);
    exe?.("paleta_abrir", { caminho: p.caminho }).catch(e => setAviso(typeof e === "string" ? e : "Não abriu."));
  };
  if (grupo) {
    return (
      <div data-tauri-drag-region className="flex h-screen cursor-move select-none flex-col gap-2 overflow-hidden bg-white/95 p-3 text-slate-800">
        <div data-tauri-drag-region className="flex items-center gap-2">
          <b data-tauri-drag-region className="mr-auto truncate text-xs">{nome}</b>
          {exe && <button type="button" aria-label="Tirar da área de trabalho" className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700" onClick={() => void exe("dock_mostrar", { ligar: false, grupo })}><X className="h-4 w-4" /></button>}
        </div>
        {fixados.length === 0 && <p data-tauri-drag-region className="text-xs text-slate-500">Escolha os programas em Ferramentas, Dock.</p>}
        <ul data-tauri-drag-region className="grid grid-cols-4 gap-2 overflow-y-auto">
          {fixados.map(p => (
            <li key={p.caminho}><button type="button" title={p.nome} aria-label={`Abrir ${p.nome}`} onClick={() => abrir(p)}
              className="flex h-14 w-14 cursor-pointer flex-col items-center justify-center rounded-2xl bg-slate-100 text-sm font-bold text-slate-700 hover:bg-blue-100">
              {sigla(p.nome)}<span className="w-12 truncate text-[9px] font-normal text-slate-500">{p.nome}</span></button></li>
          ))}
        </ul>
        {aviso && <span className="truncate text-[10px] text-red-600" title={aviso}>{aviso}</span>}
      </div>
    );
  }
  return (
    <div data-tauri-drag-region className="flex h-screen cursor-move select-none items-center gap-2 overflow-hidden bg-white/95 px-3 text-slate-800">
      {fixados.length === 0 && <p data-tauri-drag-region className="mr-auto text-xs text-slate-500">Escolha os programas em Ferramentas, Dock.</p>}
      <ul data-tauri-drag-region className="flex flex-1 items-center gap-2 overflow-x-auto">
        {fixados.map(p => (
          <li key={p.caminho}>
            <button type="button" title={p.nome} aria-label={`Abrir ${p.nome}`} onClick={() => abrir(p)}
              className="flex h-14 w-14 cursor-pointer flex-col items-center justify-center rounded-2xl bg-slate-100 text-sm font-bold text-slate-700 hover:bg-blue-100">
              {sigla(p.nome)}<span className="w-12 truncate text-[9px] font-normal text-slate-500">{p.nome}</span>
            </button>
          </li>
        ))}
      </ul>
      {aviso && <span className="max-w-32 truncate text-[10px] text-red-600" title={aviso}>{aviso}</span>}
      {exe && <button type="button" aria-label="Tirar da área de trabalho" className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700" onClick={() => void exe("dock_mostrar", { ligar: false })}><X className="h-4 w-4" /></button>}
    </div>
  );
}

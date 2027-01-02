import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { useAuth } from "@/react-app/hooks/useAuth";
import { invocadorExe } from "@/react-app/utils/appExe";
import { chaveDock, lerFixados, sigla } from "@/react-app/utils/dock";
import type { ProgramaDoWindows } from "@/react-app/utils/paleta";

/** A dock na área de trabalho (SPEC-40 E045, parte 1): a própria janela é a alça para arrastar; um clique abre o programa. */
export default function DockMesa() {
  const { usuario } = useAuth();
  const conta = usuario?.id ?? 0;
  const exe = invocadorExe();
  const [fixados, setFixados] = useState<ProgramaDoWindows[]>(() => lerFixados(localStorage, conta));
  const [aviso, setAviso] = useState<string | null>(null);

  // A lista é trocada na tela Dock, na janela principal: o aviso de troca do armazenamento chega aqui.
  useEffect(() => {
    setFixados(lerFixados(localStorage, conta));
    const mudou = (e: StorageEvent) => { if (e.key === chaveDock(conta)) setFixados(lerFixados(localStorage, conta)); };
    window.addEventListener("storage", mudou);
    return () => window.removeEventListener("storage", mudou);
  }, [conta]);

  const abrir = (p: ProgramaDoWindows) => {
    setAviso(null);
    exe?.("paleta_abrir", { caminho: p.caminho }).catch(e => setAviso(typeof e === "string" ? e : "Não abriu."));
  };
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

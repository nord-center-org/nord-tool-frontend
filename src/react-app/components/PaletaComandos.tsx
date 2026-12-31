import { useEffect, useMemo, useRef, useState, type KeyboardEvent as TecladoReact } from "react";
import { useNavigate } from "react-router";
import { AppWindow, ArrowRight, Calculator, Copy, FileText, Ruler, Search } from "lucide-react";

import type { GrupoNavegacao } from "@/react-app/utils/navegacao";
import { invocadorExe } from "@/react-app/utils/appExe";
import {
  buscaArquivosNoExe, eAtalhoDaPaleta, lerArquivos, lerProgramas, resultadosDaPaleta, type ArquivoDoWindows, type ProgramaDoWindows, type ResultadoPaleta,
} from "@/react-app/utils/paleta";

const EVENTO_EXE = "nordtool:paleta";

/**
 * Paleta de comandos (SPEC-40 E016): Ctrl+K no Web e no Apk, Alt+Espaço no Exe. Abre uma tela do NordTool, faz
 * contas e converte unidades; Enter numa conta ou conversão copia o resultado. No Exe, também acha programas (E016)
 * e arquivos pelo nome (E017): Enter abre o arquivo, Ctrl+Enter mostra na pasta.
 */
export default function PaletaComandos({ grupos }: { grupos: GrupoNavegacao[] }) {
  const navegar = useNavigate();
  const [aberta, setAberta] = useState(false);
  const [termo, setTermo] = useState("");
  const [ativo, setAtivo] = useState(0);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [programas, setProgramas] = useState<ProgramaDoWindows[]>([]);
  const [arquivos, setArquivos] = useState<ArquivoDoWindows[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);

  const resultados = useMemo(() => resultadosDaPaleta(termo, grupos, programas, arquivos), [termo, grupos, programas, arquivos]);

  // No Exe, os programas do menu Iniciar vêm a cada abertura (a lista muda quando algo é instalado).
  useEffect(() => {
    const exe = aberta ? invocadorExe() : null;
    if (!exe) return;
    let vivo = true;
    exe("paleta_programas").then(v => { if (vivo) setProgramas(lerProgramas(v)); }).catch(() => { if (vivo) setProgramas([]); });
    return () => { vivo = false; };
  }, [aberta]);

  // No Exe, os arquivos vêm do índice do Windows a cada pausa na digitação (E017).
  useEffect(() => {
    const exe = aberta && buscaArquivosNoExe(termo) ? invocadorExe() : null;
    if (!exe) { setArquivos(a => (a.length ? [] : a)); return; }
    let vivo = true;
    const espera = window.setTimeout(() => {
      exe("arquivos_buscar", { consulta: termo.trim() }).then(v => { if (vivo) setArquivos(lerArquivos(v)); }).catch(() => { if (vivo) setArquivos([]); });
    }, 150);
    return () => { vivo = false; window.clearTimeout(espera); };
  }, [aberta, termo]);

  useEffect(() => {
    const abrir = () => { setTermo(""); setAtivo(0); setCopiado(null); setAviso(null); setAberta(true); };
    const teclado = (e: KeyboardEvent) => {
      if (eAtalhoDaPaleta(e)) { e.preventDefault(); abrir(); }
    };
    window.addEventListener("keydown", teclado);
    window.addEventListener(EVENTO_EXE, abrir);
    return () => { window.removeEventListener("keydown", teclado); window.removeEventListener(EVENTO_EXE, abrir); };
  }, []);

  useEffect(() => { if (aberta) campo.current?.focus(); }, [aberta]);

  if (!aberta) return null;

  const escolher = async (r: ResultadoPaleta, naPasta = false) => {
    if (r.tipo === "tela") {
      setAberta(false);
      void navegar(r.path);
      return;
    }
    if (r.tipo === "programa") {
      const exe = invocadorExe();
      if (!exe) return;
      try {
        await exe("paleta_abrir", { caminho: r.caminho });
        setAberta(false);
      } catch (e) {
        setAviso(typeof e === "string" ? e : "Não deu para abrir o programa.");
      }
      return;
    }
    if (r.tipo === "arquivo") {
      const exe = invocadorExe();
      if (!exe) return;
      try {
        await exe("arquivos_abrir", { caminho: r.caminho, naPasta });
        setAberta(false);
      } catch (e) {
        setAviso(typeof e === "string" ? e : "Não deu para abrir o arquivo.");
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(r.valor);
      setCopiado(r.valor);
    } catch {
      setCopiado(null);
    }
  };

  const tecla = (e: TecladoReact<HTMLInputElement>) => {
    if (e.key === "Escape") { e.preventDefault(); setAberta(false); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setAtivo(a => Math.min(a + 1, resultados.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAtivo(a => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && resultados[ativo]) { e.preventDefault(); void escolher(resultados[ativo], e.ctrlKey || e.metaKey); }
  };

  const icone = (r: ResultadoPaleta) =>
    r.tipo === "conta" ? <Calculator className="h-4 w-4" />
      : r.tipo === "conversao" ? <Ruler className="h-4 w-4" />
        : r.tipo === "programa" ? <AppWindow className="h-4 w-4" />
          : r.tipo === "arquivo" ? <FileText className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-slate-900/40 px-4 pt-[15vh]" onMouseDown={() => setAberta(false)}>
      <div role="dialog" aria-modal="true" aria-label="Paleta de comandos" onMouseDown={e => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <label className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input ref={campo} value={termo} onChange={e => { setTermo(e.target.value); setAtivo(0); setCopiado(null); setAviso(null); }} onKeyDown={tecla}
            placeholder="Abrir uma tela, fazer uma conta ou converter (2,5 m em cm)" aria-label="O que você procura"
            className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
        </label>
        <ul role="listbox" aria-label="Resultados" className="max-h-80 overflow-y-auto py-2">
          {resultados.length === 0 && <li className="px-4 py-3 text-sm text-slate-500">Nada encontrado.</li>}
          {resultados.map((r, n) => (
            <li key={`${r.tipo}-${r.titulo}-${n}`} role="option" aria-selected={n === ativo}>
              <button type="button" onMouseEnter={() => setAtivo(n)} onClick={() => void escolher(r)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm ${n === ativo ? "bg-blue-50 text-blue-800" : "text-slate-700"}`}>
                <span className="text-slate-400">{icone(r)}</span>
                <span className="min-w-0 flex-1 truncate">{r.titulo}{r.tipo === "tela" && <span className="ml-2 text-xs text-slate-400">{r.grupo}</span>}{r.tipo === "programa" && <span className="ml-2 text-xs text-slate-400">Programa do Windows</span>}{r.tipo === "arquivo" && <span className="ml-2 text-xs text-slate-400">{r.pasta || "Arquivo"}</span>}</span>
                {(r.tipo === "conta" || r.tipo === "conversao") && (
                  <span className="inline-flex items-center gap-1 font-bold">{r.valor}<Copy className="h-3 w-3 opacity-60" /></span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400" role="status">
          {aviso ?? (copiado ? `Copiado: ${copiado}` : "Enter abre a tela, o programa ou o arquivo, ou copia o resultado · Ctrl+Enter mostra o arquivo na pasta · Esc fecha")}
        </p>
      </div>
    </div>
  );
}

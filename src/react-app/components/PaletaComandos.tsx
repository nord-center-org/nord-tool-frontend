import { useEffect, useMemo, useRef, useState, type KeyboardEvent as TecladoReact } from "react";
import { useNavigate } from "react-router";
import { AppWindow, ArrowRight, Building2, Calculator, Copy, FileText, LayoutGrid, Ruler, Rows3, Search, Star } from "lucide-react";

import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";

import type { GrupoNavegacao } from "@/react-app/utils/navegacao";
import { invocadorExe } from "@/react-app/utils/appExe";
import {
  buscaArquivosNoExe, eAtalhoDaPaleta, lerArquivos, lerProgramas, resultadosDaPaleta, type ArquivoDoWindows, type ObraNaPaleta, type PerfilNaPaleta, type ProgramaDoWindows, type ResultadoPaleta,
} from "@/react-app/utils/paleta";
import { lerPerfis, perfilDaObra } from "@/react-app/utils/perfis";
import {
  CLASSES_COR, CORES, alternarFavorito, chaveDoItem, eFavorito, guardavel, lerPreferencias, ordenarResultados, prioridadeDoItem, registrarUso,
  salvarPreferencias,
  type PreferenciasPaleta,
} from "@/react-app/utils/paletaPreferencias";

const EVENTO_EXE = "nordtool:paleta";

/**
 * Paleta de comandos (SPEC-40 E016): Ctrl+K no Web e no Apk, Alt+Espaço no Exe. Abre uma tela do NordTool, faz
 * contas e converte unidades; Enter numa conta ou conversão copia o resultado. No Exe, também acha programas (E016)
 * e arquivos pelo nome (E017): Enter abre o arquivo, Ctrl+Enter mostra na pasta. O que mais se usa sobe, a estrela
 * (ou Ctrl+D) marca favorito, e a cor e o tamanho das linhas ficam guardados neste aparelho (E018).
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
  const [prefs, setPrefs] = useState<PreferenciasPaleta>(() => lerPreferencias(typeof localStorage === "undefined" ? undefined : localStorage));
  const [agora, setAgora] = useState(0);
  const campo = useRef<HTMLInputElement>(null);
  const { usuario } = useAuth();
  const conta = usuario?.id ?? 0;
  // Os perfis de trabalho (E048) entram na busca pelo nome, pelas telas e pelos programas deles (E050).
  const perfis = useMemo<PerfilNaPaleta[]>(() => {
    if (!aberta || conta <= 0 || typeof localStorage === "undefined") return [];
    const rotulo = new Map(grupos.flatMap(g => g.items.map(i => [i.path, i.label] as const)));
    return lerPerfis(localStorage, conta).map(p => ({ id: p.id, nome: p.nome, itens: [...p.programas.map(x => x.nome), ...p.telas.flatMap(t => rotulo.get(t) ?? [])] }));
  }, [aberta, conta, grupos]);
  // As obras da conta entram na busca; escolher uma troca a obra e abre a prévia do perfil de engenharia (E050, parte 2).
  const { obras: obrasDaConta, idObra, trocarObra } = useObra();
  const comEngenharia = perfis.some(p => p.id === "engenharia" || /engenharia/i.test(p.nome));
  const obras = useMemo<ObraNaPaleta[]>(() => obrasDaConta.map(o => ({ id: o.id, nome: o.nmObra, atual: o.id === idObra })), [obrasDaConta, idObra]);

  const telasPermitidas = useMemo(() => new Set(grupos.flatMap(g => g.items.map(i => i.path))), [grupos]);
  const calcularResultados = (p: PreferenciasPaleta) => ordenarResultados(
    resultadosDaPaleta(termo, grupos, programas, arquivos, r => prioridadeDoItem(p, r, agora), perfis, obras), p, termo, agora, telasPermitidas,
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps -- calcularResultados só lê o que está nas dependências.
  const resultados = useMemo(() => calcularResultados(prefs), [termo, grupos, programas, arquivos, prefs, agora, telasPermitidas, perfis, obras]);

  const guardar = (p: PreferenciasPaleta) => {
    setPrefs(p);
    salvarPreferencias(typeof localStorage === "undefined" ? undefined : localStorage, p);
  };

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
    const abrir = () => { setTermo(""); setAtivo(0); setCopiado(null); setAviso(null); setAgora(Date.now()); setAberta(true); };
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
    if (guardavel(r)) guardar(registrarUso(prefs, r, Date.now()));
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
    if (r.tipo === "perfil") {
      setAberta(false);
      void navegar(`/ferramentas/perfis?abrir=${encodeURIComponent(r.id)}`);
      return;
    }
    if (r.tipo === "obra") {
      setAberta(false);
      if (!r.atual) trocarObra(r.id);
      const perfil = conta > 0 && typeof localStorage !== "undefined" ? perfilDaObra(lerPerfis(localStorage, conta)) : null;
      if (perfil) void navegar(`/ferramentas/perfis?abrir=${encodeURIComponent(perfil.id)}`);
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

  // Marca ou desmarca o favorito e mantém selecionado o mesmo item, mesmo que ele mude de lugar na lista.
  const favoritar = (r: ResultadoPaleta) => {
    if (!guardavel(r)) return;
    const novo = alternarFavorito(prefs, r);
    guardar(novo);
    const chave = chaveDoItem(r);
    const posicao = calcularResultados(novo).findIndex(x => guardavel(x) && chaveDoItem(x) === chave);
    if (posicao >= 0) setAtivo(posicao);
  };

  // Depois de trocar a cor ou a densidade, o foco volta para a busca, para digitar, usar as setas e o Esc.
  const ajustar = (p: PreferenciasPaleta) => {
    guardar(p);
    campo.current?.focus();
  };

  const tecla = (e: TecladoReact<HTMLInputElement>) => {
    if (e.key === "Escape") { e.preventDefault(); setAberta(false); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setAtivo(a => Math.min(a + 1, resultados.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAtivo(a => Math.max(a - 1, 0)); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && resultados[ativo]) { e.preventDefault(); favoritar(resultados[ativo]); }
    else if (e.key === "Enter" && resultados[ativo]) { e.preventDefault(); void escolher(resultados[ativo], e.ctrlKey || e.metaKey); }
  };

  const icone = (r: ResultadoPaleta) =>
    r.tipo === "conta" ? <Calculator className="h-4 w-4" />
      : r.tipo === "conversao" ? <Ruler className="h-4 w-4" />
        : r.tipo === "programa" ? <AppWindow className="h-4 w-4" />
          : r.tipo === "arquivo" ? <FileText className="h-4 w-4" />
            : r.tipo === "perfil" ? <LayoutGrid className="h-4 w-4" />
              : r.tipo === "obra" ? <Building2 className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-slate-900/40 px-4 pt-[15vh]" onMouseDown={() => setAberta(false)}>
      <div role="dialog" aria-modal="true" aria-label="Paleta de comandos" onMouseDown={e => e.stopPropagation()}
        onKeyDown={e => { if (e.key === "Escape") { e.preventDefault(); setAberta(false); } }}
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
            <li key={`${r.tipo}-${r.titulo}-${n}`} role="option" aria-selected={n === ativo} onMouseEnter={() => setAtivo(n)}
              className={`flex items-center ${n === ativo ? CLASSES_COR[prefs.cor].ativo : "text-slate-700"}`}>
              <button type="button" onClick={() => void escolher(r)}
                className={`flex min-w-0 flex-1 items-center gap-3 px-4 ${prefs.densidade === "compacta" ? "py-1.5" : "py-2.5"} text-left text-sm`}>
                <span className="text-slate-400">{icone(r)}</span>
                <span className="min-w-0 flex-1 truncate">{r.titulo}{r.tipo === "tela" && <span className="ml-2 text-xs text-slate-400">{r.grupo}</span>}{r.tipo === "programa" && <span className="ml-2 text-xs text-slate-400">Programa do Windows</span>}{r.tipo === "arquivo" && <span className="ml-2 text-xs text-slate-400">{r.pasta || "Arquivo"}</span>}{r.tipo === "perfil" && <span className="ml-2 text-xs text-slate-400">Perfil de trabalho{r.motivo ? `, ${r.motivo}` : ""}</span>}{r.tipo === "obra" && <span className="ml-2 text-xs text-slate-400">{`${r.atual ? "Obra atual" : "Trocar para esta obra"}${comEngenharia ? ", com o perfil de engenharia" : ""}`}</span>}</span>
                {(r.tipo === "conta" || r.tipo === "conversao") && (
                  <span className="inline-flex items-center gap-1 font-bold">{r.valor}<Copy className="h-3 w-3 opacity-60" /></span>
                )}
              </button>
              {guardavel(r) && (
                <button type="button" onClick={() => { favoritar(r); campo.current?.focus(); }}
                  aria-label={eFavorito(prefs, r) ? `Tirar ${r.titulo} dos favoritos` : `Marcar ${r.titulo} como favorito`}
                  className="mr-2 rounded-lg p-1.5 text-slate-300 hover:text-amber-500">
                  <Star className={`h-4 w-4 ${eFavorito(prefs, r) ? "fill-amber-400 text-amber-500" : ""}`} />
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-2">
          <p className="min-w-0 flex-1 text-[11px] text-slate-400" role="status">
            {aviso ?? (copiado ? `Copiado: ${copiado}` : "Enter abre ou copia · Ctrl+Enter mostra o arquivo na pasta · Ctrl+D marca favorito · Esc fecha")}
          </p>
          <div className="flex items-center gap-1" role="group" aria-label="Cor da paleta">
            {CORES.map(c => (
              <button key={c} type="button" onClick={() => ajustar({ ...prefs, cor: c })} aria-label={`Cor ${c}`} aria-pressed={prefs.cor === c}
                className={`h-3.5 w-3.5 rounded-full ${CLASSES_COR[c].ponto} ${prefs.cor === c ? "ring-2 ring-slate-400 ring-offset-1" : "opacity-60"}`} />
            ))}
          </div>
          <button type="button" onClick={() => ajustar({ ...prefs, densidade: prefs.densidade === "compacta" ? "normal" : "compacta" })}
            aria-label="Linhas compactas" aria-pressed={prefs.densidade === "compacta"} title="Linhas compactas"
            className={`rounded-lg p-1 ${prefs.densidade === "compacta" ? "text-slate-700" : "text-slate-300"} hover:text-slate-600`}>
            <Rows3 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

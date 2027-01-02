import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Dock, Pin, PinOff } from "lucide-react";

import { useAuth } from "@/react-app/hooks/useAuth";
import { invocadorExe } from "@/react-app/utils/appExe";
import { alternarFixado, guardarFixados, guardarNomeGrupo, lerFixados, lerNomeGrupo, MAX_FIXADOS, MAX_GRUPOS, mover } from "@/react-app/utils/dock";
import { lerProgramas, type ProgramaDoWindows } from "@/react-app/utils/paleta";

const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");
const botao = "inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
/** A dock e os grupos ligados, na ordem 0 (dock) a 4. */
const lerLigados = (v: unknown): boolean[] => {
  const o = (v ?? {}) as { ligado?: unknown; grupos?: unknown };
  return [o.ligado === true, ...(Array.isArray(o.grupos) ? o.grupos.map(g => g === true) : [])];
};
const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Dock própria (SPEC-40 E045): escolher os programas da dock e dos grupos com nome e pô-los na área de trabalho. Só no Exe. */
export default function FerramentaDock() {
  const { usuario } = useAuth();
  const conta = usuario?.id ?? 0;
  const [exe] = useState(() => invocadorExe());
  const loja = typeof localStorage !== "undefined" ? localStorage : null;
  const [grupo, setGrupo] = useState(0);
  const [fixados, setFixados] = useState<ProgramaDoWindows[]>(() => (loja ? lerFixados(loja, conta) : []));
  const [nomeGrupo, setNomeGrupo] = useState("");
  const [programas, setProgramas] = useState<ProgramaDoWindows[] | null>(null);
  const [busca, setBusca] = useState("");
  const [ligados, setLigados] = useState<boolean[] | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    if (!exe) return;
    exe("paleta_programas").then(v => setProgramas(lerProgramas(v)), e => { setProgramas([]); setAviso(mensagem(e)); });
    exe("dock_ler").then(v => setLigados(lerLigados(v)), e => setAviso(mensagem(e)));
  }, [exe]);

  const escolher = (g: number) => {
    setGrupo(g);
    setFixados(loja ? lerFixados(loja, conta, g) : []);
    setNomeGrupo(g > 0 && loja ? lerNomeGrupo(loja, conta, g) : "");
  };
  const ligada = ligados?.[grupo] ?? null;
  const mudar = (l: ProgramaDoWindows[]) => { setFixados(l); if (loja) guardarFixados(loja, conta, l, grupo); };
  const visiveis = useMemo(() => (programas ?? []).filter(p => semAcento(p.nome).includes(semAcento(busca.trim()))).slice(0, 60), [programas, busca]);
  const fixado = (p: ProgramaDoWindows) => fixados.some(x => x.caminho.toLowerCase() === p.caminho.toLowerCase());
  const trocar = () => {
    setAviso(null);
    exe?.("dock_mostrar", { ligar: !ligada, grupo }).then(v => setLigados(lerLigados(v)), e => setAviso(mensagem(e)));
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Dock className="h-5 w-5 text-blue-600" />Dock</h1>
      <p className="text-xs text-slate-500">Uma barrinha própria na área de trabalho e até {MAX_GRUPOS} grupos de ícones com nome, cada um com até {MAX_FIXADOS} programas, que abrem com um clique. Ficam por baixo das outras janelas e não mexem na barra de tarefas do Windows.</p>
      {!exe ? <p className="rounded-2xl border border-slate-200 p-4 text-xs text-slate-500">A dock existe só no NordTool para Windows.</p> : (
        <>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Dock ou grupo">
            {Array.from({ length: MAX_GRUPOS + 1 }, (_, g) => (
              <button key={g} type="button" role="tab" aria-selected={grupo === g} onClick={() => escolher(g)}
                className={`${botao} ${grupo === g ? "border-blue-600 bg-blue-50 text-blue-700" : ""}`}>{g === 0 ? "Dock" : (loja ? lerNomeGrupo(loja, conta, g) : `Grupo ${g}`)}{ligados?.[g] ? " •" : ""}</button>
            ))}
          </div>
          {grupo > 0 && (
            <label className="flex items-center gap-2 text-xs text-slate-600">Nome do grupo
              <input value={nomeGrupo} maxLength={40} onChange={e => setNomeGrupo(e.target.value)} onBlur={() => { if (loja) guardarNomeGrupo(loja, conta, grupo, nomeGrupo); }}
                aria-label="Nome do grupo" className="rounded-lg border border-slate-200 px-2 py-1" />
            </label>
          )}
          <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 p-4 text-xs shadow-sm">
            <b className="mr-auto text-slate-800">{fixados.length ? `${fixados.length} de ${MAX_FIXADOS} programas ${grupo ? "no grupo" : "na dock"}` : `Nenhum programa ${grupo ? "no grupo" : "na dock"} ainda`}</b>
            <button type="button" disabled={ligada === null} onClick={trocar} className={`${botao} ${ligada ? "" : "border-blue-600 bg-blue-600 text-white"}`}>{ligada ? "Tirar da área de trabalho" : "Pôr na área de trabalho"}</button>
            {fixados.length > 0 && (
              <ol className="flex w-full flex-wrap gap-2">
                {fixados.map((p, i) => (
                  <li key={p.caminho} className="flex items-center gap-1 rounded-xl bg-slate-50 px-2 py-1">
                    <button type="button" aria-label={`Mover ${p.nome} para a esquerda`} disabled={i === 0} onClick={() => mudar(mover(fixados, i, -1))} className="disabled:opacity-30"><ChevronLeft className="h-3.5 w-3.5" /></button>
                    <span className="font-bold text-slate-700">{p.nome}</span>
                    <button type="button" aria-label={`Mover ${p.nome} para a direita`} disabled={i === fixados.length - 1} onClick={() => mudar(mover(fixados, i, 1))} className="disabled:opacity-30"><ChevronRight className="h-3.5 w-3.5" /></button>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar um programa do menu Iniciar" aria-label="Buscar um programa" className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm" />
          {programas === null ? <p role="status" className="text-xs text-slate-500">Lendo os programas do menu Iniciar…</p> : (
            <ul className="flex flex-col gap-1">
              {visiveis.map(p => (
                <li key={p.caminho} className="flex items-center gap-2 rounded-xl border border-slate-100 px-3 py-1.5 text-xs">
                  <span className="mr-auto text-slate-800">{p.nome}</span>
                  <button type="button" className={botao} onClick={() => { const r = alternarFixado(fixados, p); if (typeof r === "string") setAviso(r); else { mudar(r); setAviso(null); } }}>
                    {fixado(p) ? <><PinOff className="h-3.5 w-3.5" />Tirar</> : <><Pin className="h-3.5 w-3.5" />Fixar</>}</button>
                </li>
              ))}
              {visiveis.length === 0 && <li className="text-xs text-slate-500">Nenhum programa com esse nome.</li>}
            </ul>
          )}
        </>
      )}
      {aviso && <p role="status" className="text-xs text-slate-700">{aviso}</p>}
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, Play, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";

import { useAuth } from "@/react-app/hooks/useAuth";
import { invocadorExe } from "@/react-app/utils/appExe";
import { GRUPOS_NAVEGACAO, gruposPermitidos } from "@/react-app/utils/navegacao";
import { lerProgramas, type ProgramaDoWindows } from "@/react-app/utils/paleta";
import { PERFIS_PADRAO, alternar, guardarPerfis, lerPerfis, novoPerfil, sugerirProgramas, telasDoPerfil, type Perfil } from "@/react-app/utils/perfis";
import { podeAbrirRota } from "@/react-app/utils/sessao";

/** Perfis de trabalho, parte 1 (SPEC-40 E048): cada modo junta telas do NordTool e, no Exe, programas do Windows. */
export default function FerramentaPerfis() {
  const { usuario } = useAuth();
  return <Perfis key={usuario?.id ?? 0} conta={usuario?.id ?? 0} />;
}

function Perfis({ conta }: { conta: number }) {
  const exe = invocadorExe();
  const navegar = useNavigate();
  const { usuario } = useAuth();
  const [perfis, setPerfis] = useState<Perfil[]>(() => (conta > 0 && typeof localStorage !== "undefined" ? lerPerfis(localStorage, conta) : PERFIS_PADRAO));
  const [atual, setAtual] = useState(0);
  const [programas, setProgramas] = useState<ProgramaDoWindows[]>([]);
  const [busca, setBusca] = useState("");
  const [nomeNovo, setNomeNovo] = useState("");
  const [confirmar, setConfirmar] = useState<"abrir" | "apagar" | "padrao" | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();

  // Vindo da paleta (E050): escolhe o perfil e mostra a prévia do que ele abre, que ainda pede confirmação.
  useEffect(() => {
    const id = params.get("abrir");
    if (!id) return;
    const i = perfis.findIndex(p => p.id === id);
    if (i >= 0) { setAtual(i); setConfirmar("abrir"); } else setAviso("Esse perfil não existe mais neste aparelho.");
    setParams({}, { replace: true });
  }, [params, perfis, setParams]);

  const grupos = useMemo(() => gruposPermitidos(GRUPOS_NAVEGACAO, p => podeAbrirRota(usuario?.permissoes, p)), [usuario]);
  const permitidas = useMemo(() => new Set(grupos.flatMap(g => g.items.map(i => i.path))), [grupos]);
  const rotulo = useMemo(() => new Map(grupos.flatMap(g => g.items.map(i => [i.path, i.label] as const))), [grupos]);
  const perfil = perfis[Math.min(atual, perfis.length - 1)];
  const telas = telasDoPerfil(perfil, permitidas);

  useEffect(() => {
    if (!exe) return;
    let vivo = true;
    exe("paleta_programas").then(v => { if (vivo) setProgramas(lerProgramas(v)); }, () => { if (vivo) setProgramas([]); });
    return () => { vivo = false; };
  }, [exe]);

  const mudar = (lista: Perfil[]) => {
    setPerfis(lista);
    if (conta > 0 && !guardarPerfis(localStorage, conta, lista)) setAviso("Não consegui guardar neste aparelho.");
  };
  const editar = (p: Partial<Perfil>) => mudar(perfis.map((x, i) => (i === atual ? { ...x, ...p } : x)));

  const abrir = async () => {
    setConfirmar(null); setAviso(null);
    let falhas = 0;
    for (const p of exe ? perfil.programas : []) {
      try { await exe!("paleta_abrir", { caminho: p.caminho }); } catch { falhas++; }
    }
    if (falhas) setAviso(`${falhas} ${falhas === 1 ? "programa não abriu" : "programas não abriram"}. Confira se ainda estão instalados.`);
    if (telas[0]) navegar(telas[0]);
  };

  const filtrados = busca.trim() ? programas.filter(p => p.nome.toLowerCase().includes(busca.trim().toLowerCase())).slice(0, 12) : sugerirProgramas(perfil, programas);
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  const caixa = "rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm";
  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><LayoutGrid className="h-5 w-5 text-blue-600" />Perfis de trabalho</h1>
      <p className="text-xs text-slate-500">Cada perfil junta as telas do NordTool e, no NordTool para Windows, os programas que você usa juntos. Fica só neste aparelho, na sua conta.</p>
      {aviso && <p role="status" className="rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-800">{aviso}</p>}
      <div role="tablist" className="flex flex-wrap items-center gap-1">
        {perfis.map((p, i) => <button key={p.id} type="button" role="tab" aria-selected={i === atual} onClick={() => { setAtual(i); setConfirmar(null); }} className={`${botao} ${i === atual ? "border-blue-600 bg-blue-600 text-white" : ""}`}>{p.nome}</button>)}
        <form className="flex items-center gap-1" onSubmit={e => { e.preventDefault(); const n = novoPerfil(nomeNovo, perfis); if (n) { mudar([...perfis, n]); setAtual(perfis.length); setNomeNovo(""); } }}>
          <input value={nomeNovo} onChange={e => setNomeNovo(e.target.value.slice(0, 60))} placeholder="Novo perfil" aria-label="Nome do novo perfil" className="w-32 rounded-lg border border-slate-200 px-2 py-1 text-xs" />
          <button type="submit" className={botao} disabled={!nomeNovo.trim()} aria-label="Criar perfil"><Plus className="h-4 w-4" /></button>
        </form>
      </div>

      <section className={caixa}>
        <div className="flex flex-wrap items-center gap-2">
          <input value={perfil.nome} onChange={e => editar({ nome: e.target.value.slice(0, 60) })} aria-label="Nome do perfil" className="mr-auto rounded-lg border border-slate-200 px-2 py-1 font-bold" />
          {confirmar !== "abrir" && <button type="button" className={`${botao} border-slate-800 bg-slate-800 text-white`} disabled={!telas.length && !perfil.programas.length} onClick={() => setConfirmar("abrir")}><Play className="h-4 w-4" />Abrir este perfil</button>}
          {perfis.length > 1 && confirmar !== "apagar" && <button type="button" className={botao} onClick={() => setConfirmar("apagar")}><Trash2 className="h-4 w-4" />Apagar</button>}
        </div>
        {confirmar === "abrir" && (
          <div role="group" className="mt-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
            <p className="font-bold">Vai abrir:</p>
            <ul className="mt-1 list-disc pl-5">
              {exe && perfil.programas.map(p => <li key={p.caminho}>{p.nome}</li>)}
              {telas[0] && <li>A tela {rotulo.get(telas[0])}{telas.length > 1 ? `; as outras ${telas.length - 1} ficam nos atalhos abaixo` : ""}</li>}
            </ul>
            <div className="mt-2 flex gap-2">
              <button type="button" className={`${botao} border-blue-600 bg-blue-600 text-white`} onClick={() => void abrir()}>Abrir</button>
              <button type="button" className={botao} onClick={() => setConfirmar(null)}>Cancelar</button>
            </div>
          </div>
        )}
        {confirmar === "apagar" && (
          <p role="group" className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-700">Apagar o perfil {perfil.nome} deste aparelho?
            <button type="button" className={`${botao} border-red-600 bg-red-600 text-white`} onClick={() => { mudar(perfis.filter((_, i) => i !== atual)); setAtual(0); setConfirmar(null); }}>Apagar</button>
            <button type="button" className={botao} onClick={() => setConfirmar(null)}>Cancelar</button></p>
        )}
        {telas.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {telas.map(t => <button key={t} type="button" className={botao} onClick={() => navegar(t)}>{rotulo.get(t)}</button>)}
          </div>
        )}
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        <section className={caixa}>
          <h2 className="font-bold text-slate-700">Telas do NordTool ({telas.length})</h2>
          <p className="text-xs text-slate-500">Só aparecem as telas que sua conta pode abrir.</p>
          <div className="mt-2 max-h-80 space-y-2 overflow-y-auto">
            {grupos.map(g => (
              <fieldset key={g.title}>
                <legend className="text-xs font-bold text-slate-500">{g.title}</legend>
                {g.items.map(i => (
                  <label key={i.path} className="flex items-center gap-2 text-xs text-slate-700">
                    <input type="checkbox" checked={perfil.telas.includes(i.path)} onChange={() => editar({ telas: alternar(perfil.telas, i.path) })} />{i.label}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        </section>
        <section className={caixa}>
          <h2 className="font-bold text-slate-700">Programas do Windows ({perfil.programas.length})</h2>
          {!exe ? <p className="mt-1 text-xs text-slate-500">Os programas entram no perfil pelo NordTool para Windows.</p> : <>
            <ul className="mt-2 space-y-1">
              {perfil.programas.map(p => (
                <li key={p.caminho} className="flex items-center gap-2 text-xs text-slate-700">{p.nome}
                  <button type="button" className="ml-auto text-slate-400 hover:text-red-600" aria-label={`Tirar ${p.nome}`} onClick={() => editar({ programas: perfil.programas.filter(x => x.caminho !== p.caminho) })}><X className="h-3.5 w-3.5" /></button>
                </li>
              ))}
            </ul>
            <input value={busca} onChange={e => setBusca(e.target.value.slice(0, 60))} placeholder="Buscar no menu Iniciar" aria-label="Buscar programa no menu Iniciar" className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-1 text-xs" />
            <p className="mt-1 text-xs text-slate-400">{busca.trim() ? "Resultados" : "Sugestões para este perfil"}</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {filtrados.map(p => <button key={p.caminho} type="button" className={botao} onClick={() => editar({ programas: alternar(perfil.programas, { nome: p.nome, caminho: p.caminho }, (a, b) => a.caminho === b.caminho) })}><Plus className="h-3.5 w-3.5" />{p.nome}</button>)}
              {!filtrados.length && <span className="text-xs text-slate-400">Nada encontrado.</span>}
            </div>
          </>}
        </section>
      </div>
      {confirmar !== "padrao"
        ? <button type="button" className={`${botao} self-start`} onClick={() => setConfirmar("padrao")}><RotateCcw className="h-4 w-4" />Voltar aos perfis prontos</button>
        : <p role="group" className="flex flex-wrap items-center gap-2 text-xs text-slate-700">Trocar os seus perfis pelos três prontos?
            <button type="button" className={`${botao} border-red-600 bg-red-600 text-white`} onClick={() => { mudar(PERFIS_PADRAO); setAtual(0); setConfirmar(null); }}>Trocar</button>
            <button type="button" className={botao} onClick={() => setConfirmar(null)}>Cancelar</button></p>}
    </div>
  );
}

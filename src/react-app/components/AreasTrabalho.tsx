import { useCallback, useEffect, useState } from "react";
import { FolderOpen, Loader2, Save, Trash2 } from "lucide-react";

import type { Invocar } from "@/react-app/utils/appExe";
import { MAX_AREAS, juntarArea, lerAreasTrabalho, montarArea, nomePrograma, type AreaTrabalho } from "@/react-app/utils/areasTrabalho";
import type { Desenho, JanelaAberta } from "@/react-app/utils/zonasJanela";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Zonas de janela, parte 2 (SPEC-40 E043): salva o desenho com os programas e abre tudo já arrumado. */
export default function AreasTrabalho({ exe, desenho, monitor, escolhas, janelas }: { exe: Invocar; desenho: Desenho; monitor: number; escolhas: (number | null)[]; janelas: JanelaAberta[] }) {
  const [areas, setAreas] = useState<AreaTrabalho[]>([]);
  const [nome, setNome] = useState("");
  const [abrindo, setAbrindo] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => { exe("zonas_areas_listar").then(v => setAreas(lerAreasTrabalho(v)), e => setAviso(mensagem(e))); }, [exe]);
  const gravar = useCallback((lista: AreaTrabalho[], texto: string) => {
    setAviso(null);
    exe("zonas_areas_salvar", { lista }).then(v => { setAreas(lerAreasTrabalho(v)); setAviso(texto); }, e => setAviso(mensagem(e)));
  }, [exe]);

  const nova = montarArea(nome, desenho, monitor, escolhas, janelas);
  const abrir = (a: AreaTrabalho) => {
    setAbrindo(a.nome);
    setAviso(null);
    exe("zonas_areas_abrir", { nome: a.nome }).then(v => {
      const falhas = Array.isArray(v) ? v.filter((f): f is string => typeof f === "string") : [];
      setAviso(falhas.length ? falhas.join(" ") : `${a.nome} aberta e arrumada.`);
    }, e => setAviso(mensagem(e))).finally(() => setAbrindo(null));
  };

  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4 shadow-sm">
      <h2 className="text-sm font-bold text-slate-800">Áreas de trabalho</h2>
      <p className="text-sm text-slate-600">Salve o desenho acima com os programas de cada zona. Depois, um toque abre o que estiver fechado e arruma tudo no lugar.</p>
      <div className="flex flex-wrap items-center gap-2">
        <input aria-label="Nome da área" className="w-48 rounded-xl border border-slate-200 px-2 py-1 text-sm" placeholder="Ex.: Obra, Dev, Edição" maxLength={60} value={nome} onChange={e => setNome(e.target.value)} />
        <button type="button" className={botao} disabled={!nova || (areas.length >= MAX_AREAS && !areas.some(a => a.nome === nome.trim()))}
          onClick={() => nova && gravar(juntarArea(areas, nova), `${nova.nome} salva com ${nova.lugares.length} programas.`)}><Save className="h-3.5 w-3.5" />Salvar como área</button>
      </div>
      <ul className="flex flex-col gap-1">
        {areas.map(a => (
          <li key={a.nome} className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <span className="font-bold">{a.nome}</span>
            <span className="text-xs text-slate-500">Monitor {a.monitor + 1}: {a.lugares.map(l => nomePrograma(l.programa)).join(", ")}</span>
            <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={abrindo !== null} onClick={() => abrir(a)}>
              {abrindo === a.nome ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FolderOpen className="h-3.5 w-3.5" />}Abrir
            </button>
            <button type="button" className={botao} disabled={abrindo !== null} onClick={() => gravar(areas.filter(x => x.nome !== a.nome), `${a.nome} saiu da lista.`)}><Trash2 className="h-3.5 w-3.5" />Tirar</button>
          </li>
        ))}
      </ul>
      {aviso && <p className="text-sm text-slate-700">{aviso}</p>}
      <p className="text-[11px] text-slate-400">Só entram programas .exe. Programas que já estão abertos são só arrumados; os fechados abrem sem nenhum arquivo.</p>
    </section>
  );
}

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { GitMerge, Loader2, Network, Plus, Trash2 } from "lucide-react";

import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import EditorMapaMental from "@/react-app/components/mapas/EditorMapaMental";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { mapaMentalService, type MapaSalvo, type TipoMapa } from "@/react-app/services/MapaMentalService";
import { LAYOUTS, mapaNovo, type Layout } from "@/react-app/utils/mapaMental";
import { podeAcessar } from "@/react-app/utils/sessao";

const botaoPrimario = "inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50";
const quando = (iso: string) => new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

/**
 * FUNC-11: mapas mentais. Em Ferramentas (`fluxo=false`) cada pessoa vê os próprios mapas livres; no Organizacional
 * (`fluxo=true`) o Fluxo de atividades é da equipe, com responsável, prazo e status em cada etapa.
 */
export default function MapasMentais({ fluxo = false }: { fluxo?: boolean }) {
  const { usuario } = useAuth();
  const tipo: TipoMapa = fluxo ? "FLUXO" : "LIVRE";
  const modulo = fluxo ? "FLUXO_ATIVIDADES" : "MAPAS_MENTAIS";
  const podeEditar = podeAcessar(usuario?.permissoes, modulo, "ESCRITA");
  const admin = podeAcessar(usuario?.permissoes, modulo, "ADMIN");

  const [lista, setLista] = useState<MapaSalvo[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aberto, setAberto] = useState<MapaSalvo | null>(null);
  const [novo, setNovo] = useState<{ titulo: string; layout: Layout } | null>(null);
  const [apagando, setApagando] = useState<MapaSalvo | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(async () => {
    setErro(null);
    try { setLista(await mapaMentalService.listar(tipo)); } catch { setErro("Não foi possível carregar os mapas."); setLista([]); }
  }, [tipo]);
  useEffect(() => { void carregar(); }, [carregar]);

  const abrir = async (m: MapaSalvo) => {
    setOcupado(true);
    try { setAberto(await mapaMentalService.abrir(m.id)); } catch { setErro("Não foi possível abrir o mapa."); } finally { setOcupado(false); }
  };

  const criar = async (e: FormEvent) => {
    e.preventDefault();
    if (!novo) return;
    const titulo = novo.titulo.trim() || (fluxo ? "Novo fluxo" : "Novo mapa");
    setOcupado(true);
    try {
      const m = await mapaMentalService.criar(tipo, titulo, JSON.stringify(mapaNovo(titulo, novo.layout)));
      setNovo(null);
      setAberto(m);
    } catch { setErro("Não foi possível criar o mapa."); } finally { setOcupado(false); }
  };

  const apagar = async () => {
    if (!apagando) return;
    setOcupado(true);
    try { await mapaMentalService.excluir(apagando.id); setApagando(null); await carregar(); } catch { setErro("Não foi possível apagar o mapa."); } finally { setOcupado(false); }
  };

  if (aberto) {
    return (
      <div className="mx-auto max-w-[1600px]">
        <EditorMapaMental key={aberto.id} salvo={aberto} fluxo={fluxo} podeEditar={podeEditar} onVoltar={() => { setAberto(null); void carregar(); }} />
      </div>
    );
  }

  const podeApagar = (m: MapaSalvo) => podeEditar && (!fluxo || m.idDono === usuario?.id || admin);

  return (
    <div className="mx-auto max-w-6xl">
      <CabecalhoPagina icone={fluxo ? GitMerge : Network} titulo={fluxo ? "Fluxo de atividades" : "Mapas mentais"}
        subtitulo={fluxo ? "Fluxos da equipe em mapa: etapas com responsável, prazo e status" : "Seus mapas: ideias em ramos, árvore, organograma ou linha do tempo"}
        acoes={podeEditar && <button type="button" className={botaoPrimario} onClick={() => setNovo({ titulo: "", layout: fluxo ? "arvore" : "mapa" })}><Plus className="h-4 w-4" />{fluxo ? "Novo fluxo" : "Novo mapa"}</button>} />

      {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      {lista === null ? (
        <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Carregando…</p>
      ) : lista.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-bold text-slate-700">{fluxo ? "Nenhum fluxo ainda" : "Nenhum mapa ainda"}</p>
          <p className="mt-1 text-sm text-slate-500">{podeEditar ? `Crie o primeiro em "${fluxo ? "Novo fluxo" : "Novo mapa"}".` : "Quando a equipe criar, ele aparece aqui."}</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label={fluxo ? "Fluxos" : "Mapas"}>
          {lista.map(m => (
            <li key={m.id} className="group relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-blue-300">
              <button type="button" onClick={() => void abrir(m)} disabled={ocupado} className="block w-full text-left">
                <p className="truncate pr-8 font-bold text-slate-800">{m.nmTitulo}</p>
                <p className="mt-1 text-xs text-slate-500">Alterado em {quando(m.dhAlteracao)}{m.nmAlteracao ? ` por ${m.nmAlteracao}` : ""}</p>
                {fluxo && m.nmDono && <p className="mt-0.5 text-xs text-slate-400">Criado por {m.nmDono}</p>}
              </button>
              {podeApagar(m) && (
                <button type="button" onClick={() => setApagando(m)} aria-label={`Apagar ${m.nmTitulo}`} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {novo && (
        <ModalBase titulo={fluxo ? "Novo fluxo" : "Novo mapa"} onFechar={() => setNovo(null)} largura="max-w-md">
          <form onSubmit={e => void criar(e)} className="space-y-3">
            <Campo rotulo="Nome"><input autoFocus value={novo.titulo} maxLength={120} onChange={e => setNovo({ ...novo, titulo: e.target.value })} className={classeInput} placeholder={fluxo ? "Ex.: Liberação de unidade" : "Ex.: Ideias para a obra"} /></Campo>
            <Campo rotulo="Layout" dica="Dá para trocar depois.">
              <select value={novo.layout} onChange={e => setNovo({ ...novo, layout: e.target.value as Layout })} className={classeInput}>
                {LAYOUTS.map(l => <option key={l.valor} value={l.valor}>{l.rotulo}</option>)}
              </select>
            </Campo>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setNovo(null)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold">Cancelar</button>
              <button type="submit" disabled={ocupado} className={botaoPrimario}>{ocupado && <Loader2 className="h-4 w-4 animate-spin" />}Criar e abrir</button>
            </div>
          </form>
        </ModalBase>
      )}

      {apagando && (
        <ModalBase titulo="Apagar mapa" onFechar={() => setApagando(null)} largura="max-w-md">
          <p className="text-sm text-slate-600">Apagar "<strong>{apagando.nmTitulo}</strong>"? Não dá para desfazer.</p>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setApagando(null)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold">Cancelar</button>
            <button type="button" onClick={() => void apagar()} disabled={ocupado} className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-700">Apagar "{apagando.nmTitulo.slice(0, 30)}"</button>
          </div>
        </ModalBase>
      )}
    </div>
  );
}

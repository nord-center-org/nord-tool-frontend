import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import { ControleChavesService, type TipoItemControleChaves } from '../../services/ControleChavesService';
import { formatarHora } from '../../utils/controleChaves';

export interface ItemEscolhido { id: number; nome: string }

interface Opcao extends ItemEscolhido {
  emCampo: boolean;
  entregue: boolean;
  retirante?: string | null;
  desde?: string | null;
}

interface Props {
  tipo: TipoItemControleChaves;
  idObra?: string;
  multiplo: boolean;
  selecionados: ItemEscolhido[];
  onAlterar: (itens: ItemEscolhido[]) => void;
}

/**
 * Busca de apartamento ou ferramenta da Nova Retirada. Cada opção mostra se a chave está no quadro, em campo
 * (com quem e desde quando, sem poder escolher) ou já entregue ao cliente.
 */
export default function BuscaItem({ tipo, idObra, multiplo, selecionados, onAlterar }: Props) {
  const inputId = useId();
  const listboxId = useId();
  const apartamento = tipo === 'APARTAMENTO';
  const rotulo = apartamento ? (multiplo ? 'Apartamentos' : 'Apartamento') : (multiplo ? 'Ferramentas' : 'Ferramenta');
  const [busca, setBusca] = useState(!multiplo && selecionados[0] ? selecionados[0].nome : '');
  const [opcoes, setOpcoes] = useState<Opcao[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aberta, setAberta] = useState(false);
  const [ativa, setAtiva] = useState(-1);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCarregando(true);
      setErro(null);
      try {
        const termo = busca.trim();
        const lista: Opcao[] = apartamento
          ? (await ControleChavesService.listarApartamentos(termo, { idObra, limite: 20, signal: controller.signal })).map(a => ({
            id: a.idApartamentoVistoria, nome: a.nmApartamentoVistoria, emCampo: !!a.inEmCampo, entregue: !!a.inEntregue,
            retirante: a.nmPessoaRetirante, desde: a.dtRetirada,
          }))
          : (await ControleChavesService.listarFerramentas(termo, { idObra, limite: 20, signal: controller.signal })).map(f => ({
            id: f.idFerramenta, nome: f.nmFerramenta, emCampo: !!f.inEmCampo, entregue: false,
            retirante: f.nmPessoaRetirante, desde: f.dtRetirada,
          }));
        setOpcoes(lista);
        setAtiva(lista.findIndex(o => !o.emCampo));
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setOpcoes([]);
        setErro(err instanceof Error ? err.message : `Falha ao buscar ${apartamento ? 'apartamentos' : 'ferramentas'}.`);
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }, 300);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [busca, apartamento, idObra, tentativa]);

  const escolhido = (id: number) => selecionados.some(s => s.id === id);

  const escolher = (opcao: Opcao) => {
    if (opcao.emCampo) return;
    if (multiplo) {
      onAlterar(escolhido(opcao.id) ? selecionados.filter(s => s.id !== opcao.id) : [...selecionados, { id: opcao.id, nome: opcao.nome }]);
      setBusca('');
    } else {
      onAlterar([{ id: opcao.id, nome: opcao.nome }]);
      setBusca(opcao.nome);
      setAberta(false);
    }
  };

  const mover = (passo: number) => {
    if (!opcoes.length) return;
    let i = ativa;
    for (let n = 0; n < opcoes.length; n += 1) {
      i = Math.min(opcoes.length - 1, Math.max(0, i + passo));
      if (!opcoes[i].emCampo) break;
    }
    setAtiva(i);
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-slate-600">{rotulo}</label>
      {multiplo && selecionados.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={`${rotulo} escolhidos`}>
          {selecionados.map(s => (
            <li key={s.id} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              {s.nome}
              <button type="button" aria-label={`Tirar ${s.nome}`} onClick={() => onAlterar(selecionados.filter(x => x.id !== s.id))}
                className="rounded-full p-0.5 hover:bg-emerald-100"><X size={12} /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative">
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={aberta}
          aria-controls={listboxId}
          aria-activedescendant={aberta && ativa >= 0 ? `${listboxId}-${ativa}` : undefined}
          value={busca}
          placeholder={apartamento ? 'Pesquisar apartamento...' : 'Pesquisar ferramenta...'}
          autoComplete="off"
          onFocus={() => setAberta(true)}
          onChange={event => {
            setBusca(event.target.value);
            if (!multiplo) onAlterar([]);
            setAberta(true);
          }}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') { event.preventDefault(); setAberta(true); mover(1); }
            else if (event.key === 'ArrowUp') { event.preventDefault(); mover(-1); }
            else if (event.key === 'Enter' && aberta && ativa >= 0 && opcoes[ativa]) { event.preventDefault(); escolher(opcoes[ativa]); }
            else if (event.key === 'Escape' && aberta) { event.stopPropagation(); setAberta(false); }
          }}
          className="w-full p-3 pr-10 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {busca && (
          <button type="button" aria-label={`Limpar ${rotulo.toLocaleLowerCase('pt-BR')}`} onClick={() => {
            setBusca('');
            if (!multiplo) onAlterar([]);
            setAberta(true);
          }} className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"><X size={18} /></button>
        )}
        {aberta && !carregando && !erro && opcoes.length > 0 && (
          <ul id={listboxId} role="listbox" aria-multiselectable={multiplo || undefined}
            className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
            {opcoes.map((opcao, index) => (
              <li
                id={`${listboxId}-${index}`}
                key={opcao.id}
                role="option"
                aria-selected={escolhido(opcao.id)}
                aria-disabled={opcao.emCampo || undefined}
                onMouseDown={event => event.preventDefault()}
                onClick={() => escolher(opcao)}
                className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${opcao.emCampo ? 'cursor-not-allowed text-slate-400' : 'cursor-pointer'} ${index === ativa ? 'bg-emerald-50 text-emerald-900' : opcao.emCampo ? '' : 'text-slate-700 hover:bg-slate-50'}`}
              >
                <span className="font-mono font-semibold">{multiplo && escolhido(opcao.id) ? '✓ ' : ''}{opcao.nome}</span>
                {opcao.emCampo ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    Em campo{opcao.retirante ? ` · ${opcao.retirante}` : ''}{opcao.desde ? ` · desde ${formatarHora(opcao.desde)}` : ''}
                  </span>
                ) : opcao.entregue ? (
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800">Entregue</span>
                ) : (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">No quadro</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {aberta && carregando && <p className="text-sm text-slate-500">Buscando {apartamento ? 'apartamentos' : 'ferramentas'}...</p>}
      {aberta && !carregando && !erro && opcoes.length === 0 && (
        <p className="text-sm text-slate-500">Nenhum{apartamento ? ' apartamento encontrado' : 'a ferramenta encontrada'}.</p>
      )}
      {erro && !carregando && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <span>{erro}</span>
          <button type="button" onClick={() => setTentativa(v => v + 1)} className="shrink-0 font-semibold hover:text-red-900">Tentar novamente</button>
        </div>
      )}
    </div>
  );
}

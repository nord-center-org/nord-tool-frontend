import { useId, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { PessoaControleChaves } from '../../services/ControleChavesService';
import { filtrarPessoas } from '../../utils/controleChaves';

const descricao = (p: PessoaControleChaves) => [p.nmNome, p.nmCargo, p.nmEmpresa].filter(Boolean).join(' · ');

interface Props {
  rotulo: string;
  pessoas: PessoaControleChaves[];
  /** Mostradas no topo quando não há busca (quem mais retira neste aparelho). */
  frequentes?: PessoaControleChaves[];
  selecionado: number | null;
  onSelecionar: (pessoa: PessoaControleChaves | null) => void;
  carregando?: boolean;
}

/** Campo de pessoa com busca por nome, cargo ou empresa (Retirado por, Devolvido por). */
export default function BuscaPessoa({ rotulo, pessoas, frequentes = [], selecionado, onSelecionar, carregando }: Props) {
  const inputId = useId();
  const listboxId = useId();
  const atual = pessoas.find(p => p.id === selecionado) ?? null;
  const [busca, setBusca] = useState(atual ? descricao(atual) : '');
  const [aberta, setAberta] = useState(false);
  const [ativa, setAtiva] = useState(0);

  const opcoes = useMemo(() => {
    const termo = busca.trim();
    if (!termo || (atual && termo === descricao(atual))) {
      const idsFrequentes = new Set(frequentes.map(p => p.id));
      return [...frequentes, ...pessoas.filter(p => !idsFrequentes.has(p.id))].slice(0, 50);
    }
    return filtrarPessoas(pessoas, termo).slice(0, 50);
  }, [busca, pessoas, frequentes, atual]);
  const qtFrequentes = !busca.trim() || (atual && busca.trim() === descricao(atual)) ? frequentes.length : 0;

  const escolher = (p: PessoaControleChaves) => {
    onSelecionar(p);
    setBusca(descricao(p));
    setAberta(false);
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-slate-600">{rotulo}</label>
      <div className="relative">
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={aberta}
          aria-controls={listboxId}
          aria-activedescendant={aberta && opcoes[ativa] ? `${listboxId}-${ativa}` : undefined}
          value={busca}
          placeholder={carregando ? 'Carregando pessoas...' : 'Nome, cargo ou empresa'}
          autoComplete="off"
          onFocus={() => { setAberta(true); setAtiva(0); }}
          onBlur={() => setAberta(false)}
          onChange={event => { setBusca(event.target.value); onSelecionar(null); setAberta(true); setAtiva(0); }}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') { event.preventDefault(); setAberta(true); setAtiva(i => Math.min(i + 1, opcoes.length - 1)); }
            else if (event.key === 'ArrowUp') { event.preventDefault(); setAtiva(i => Math.max(i - 1, 0)); }
            else if (event.key === 'Enter' && aberta && opcoes[ativa]) { event.preventDefault(); escolher(opcoes[ativa]); }
            else if (event.key === 'Escape' && aberta) { event.stopPropagation(); setAberta(false); }
          }}
          className="w-full p-3 pr-10 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {busca && (
          <button type="button" aria-label={`Limpar ${rotulo.toLocaleLowerCase('pt-BR')}`} onClick={() => { setBusca(''); onSelecionar(null); setAberta(true); }}
            className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"><X size={18} /></button>
        )}
        {aberta && opcoes.length > 0 && (
          <ul id={listboxId} role="listbox" className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
            {opcoes.map((p, index) => (
              <li
                id={`${listboxId}-${index}`}
                key={p.id}
                role="option"
                aria-selected={p.id === selecionado}
                onMouseDown={event => event.preventDefault()}
                onClick={() => escolher(p)}
                className={`cursor-pointer rounded-lg px-3 py-2 text-sm ${index === ativa ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'} ${index === qtFrequentes - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <span className="font-semibold">{p.nmNome}</span>
                {(p.nmCargo || p.nmEmpresa) && <span className="text-slate-500"> · {[p.nmCargo, p.nmEmpresa].filter(Boolean).join(' · ')}</span>}
                {index < qtFrequentes && <span className="ml-2 text-[11px] font-semibold text-emerald-700">frequente</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {aberta && !carregando && opcoes.length === 0 && <p className="text-sm text-slate-500">Ninguém encontrado com esse nome, cargo ou empresa.</p>}
    </div>
  );
}

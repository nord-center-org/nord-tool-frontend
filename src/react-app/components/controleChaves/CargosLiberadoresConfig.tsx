import { useEffect, useState } from 'react';
import { ControleChavesService } from '../../services/ControleChavesService';
import { OpcoesColaboradorService, type Cargo } from '../../services/OpcoesColaboradorService';

/** P1-37: quais cargos podem liberar chaves. Nenhum marcado = todos com acesso de escrita ao módulo. */
export default function CargosLiberadoresConfig() {
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [marcados, setMarcados] = useState<Set<number>>(new Set());
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(null);
    Promise.all([OpcoesColaboradorService.listarCargos(), ControleChavesService.buscarConfiguracao()])
      .then(([lista, config]) => {
        if (!ativo) return;
        setCargos([...lista].sort((a, b) => a.nmCargo.localeCompare(b.nmCargo, 'pt-BR')));
        setMarcados(new Set(config.idsCargosLiberadores ?? []));
      })
      .catch((err: unknown) => { if (ativo) setErro(err instanceof Error ? err.message : 'Falha ao carregar os cargos.'); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, [tentativa]);

  const alternar = (id: number, marcar: boolean) => {
    setMensagem('');
    setMarcados(atual => {
      const proximo = new Set(atual);
      if (marcar) proximo.add(id); else proximo.delete(id);
      return proximo;
    });
  };

  const salvar = async () => {
    setSalvando(true);
    setErro(null);
    setMensagem('');
    try {
      const config = await ControleChavesService.salvarConfiguracao([...marcados]);
      setMarcados(new Set(config.idsCargosLiberadores ?? []));
      setMensagem('Cargos salvos.');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <fieldset className="space-y-2 border-t border-slate-100 pt-3">
      <legend className="block text-xs font-bold uppercase tracking-wider text-slate-500">Cargos que podem liberar chaves</legend>
      <p className="text-xs text-slate-500">Sem nenhum marcado, todos com acesso de escrita ao Controle de Chaves podem liberar. Administradores do módulo sempre podem.</p>
      {carregando && <p className="text-sm text-slate-500">Carregando cargos...</p>}
      {erro && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <span>{erro}</span>
          <button type="button" onClick={() => setTentativa(v => v + 1)} className="shrink-0 font-semibold underline">Tentar novamente</button>
        </div>
      )}
      {!carregando && !erro && !cargos.length && <p className="text-sm text-slate-500">Nenhum cargo cadastrado.</p>}
      {!carregando && cargos.length > 0 && (
        <>
          <div className="grid max-h-56 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2">
            {cargos.map(c => (
              <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                <input type="checkbox" checked={marcados.has(c.id)} onChange={e => alternar(c.id, e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                {c.nmCargo}
              </label>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => void salvar()} disabled={salvando}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
              {salvando ? 'Salvando...' : 'Salvar cargos'}
            </button>
            <span aria-live="polite" className="text-sm text-emerald-700">{mensagem}</span>
          </div>
        </>
      )}
    </fieldset>
  );
}

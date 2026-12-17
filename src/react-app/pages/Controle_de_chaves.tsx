import { useState, useEffect, useId, useMemo, useCallback, useRef, type ReactNode } from 'react';
import {
  LayoutDashboard, Archive, PlusCircle, Key, Box, CheckCircle, Clock, X, Search, ChevronLeft, ChevronRight,
  ChevronsLeft, ChevronsRight, AlertTriangle, QrCode, Camera, Copy, Send, FileSpreadsheet, FileText, Ban, RefreshCw, Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  ControleChavesService, type DashboardControleChaves, type PaginaRetiradasControleChaves, type PessoaControleChaves,
  type RetiradaControleChaves, type TipoItemControleChaves, type ConfiguracaoControleChaves, type ApartamentoControleChaves,
} from '../services/ControleChavesService';
import {
  EVENTO_OBRA_CONTROLE_CHAVES, lerObraControleChaves, lerRetirantesFrequentes, salvarRetirantesFrequentes,
} from '../utils/preferenciasControleChaves';
import { classeStatusRetirada, itemDaRetirada, rotuloStatusRetirada } from '../utils/itemControleChaves';
import {
  MOTIVOS_RAPIDOS, estaAtrasada, formatarDataHora, formatarDuracao, linkWhatsApp, minutosEmCampo, nivelTempoEmCampo,
  normalizarCodigoLido, periodoRapido, previsaoPadrao, registrarRetirante, retirantesFrequentes, textoComprovante,
  totalPaginas, type PeriodoRapido,
} from '../utils/controleChaves';
import { podeAcessar } from '../utils/sessao';
import { baixarArquivo } from '../utils/baixarArquivo';
import BuscaItem, { type ItemEscolhido } from '../components/controleChaves/BuscaItem';
import BuscaPessoa from '../components/controleChaves/BuscaPessoa';
import LeitorCodigoCamera from '../components/controleChaves/LeitorCodigoCamera';
import { leitorDisponivel } from '../components/controleChaves/camera';

type Modal =
  | { tipo: 'retirada' }
  | { tipo: 'comprovante'; retiradas: RetiradaControleChaves[] }
  | { tipo: 'confirmar'; retiradas: RetiradaControleChaves[] }
  | { tipo: 'cancelar'; retirada: RetiradaControleChaves }
  | { tipo: 'grupo'; grupo: 'QUADRO' | 'ENTREGUE' }
  | { tipo: 'linhaTempo'; tipoItem: TipoItemControleChaves; id: number; nome: string }
  | { tipo: 'etiquetas' }
  | { tipo: 'camera' };

const INTERVALO_ATUALIZACAO = 60_000;
const LIMITE_EXPORTACAO = 5_000;
const LIMITE_LISTA = 100;

const nomeItem = (r: RetiradaControleChaves) => itemDaRetirada(r).nome || '—';
const retiradaAberta = (r: RetiradaControleChaves) => r.nmStatusRetiradaControle === 'ABERTO' && !r.dtRecebimento;
const mensagemErro = (err: unknown, padrao: string) => (err instanceof Error && err.message ? err.message : padrao);
const ehCancelamento = (err: unknown) => err instanceof DOMException && err.name === 'AbortError';

const CORES_NIVEL = {
  normal: 'border-slate-100',
  atencao: 'border-amber-200 bg-amber-50/60',
  atrasada: 'border-red-200 bg-red-50/70',
} as const;
const CORES_TEMPO = { normal: 'text-slate-600', atencao: 'text-amber-700 font-semibold', atrasada: 'text-red-700 font-bold' } as const;

/** Diálogo acessível: Esc fecha, o foco fica dentro e volta para quem abriu, o X diz "Fechar". */
function Dialogo({ titulo, onFechar, children, lateral = false, largura = 'max-w-md' }: {
  titulo: string; onFechar: () => void; children: ReactNode; lateral?: boolean; largura?: string;
}) {
  const tituloId = useId();
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef(onFechar);

  useEffect(() => { fechar.current = onFechar; }, [onFechar]);

  useEffect(() => {
    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focaveis = () => Array.from(caixa.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []);
    const primeiro = focaveis().find(el => el.dataset.fechar === undefined) ?? focaveis()[0];
    primeiro?.focus();
    const teclado = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        fechar.current();
      } else if (event.key === 'Tab') {
        const lista = focaveis();
        if (!lista.length) return;
        const inicio = lista[0];
        const fim = lista[lista.length - 1];
        if (event.shiftKey && document.activeElement === inicio) { event.preventDefault(); fim.focus(); }
        else if (!event.shiftKey && document.activeElement === fim) { event.preventDefault(); inicio.focus(); }
      }
    };
    document.addEventListener('keydown', teclado);
    return () => {
      document.removeEventListener('keydown', teclado);
      anterior?.focus();
    };
  }, []);

  return (
    <div className={`fixed inset-0 z-50 flex bg-slate-900/60 backdrop-blur-sm ${lateral ? 'justify-end' : 'items-center justify-center p-4'}`}
      onMouseDown={event => { if (event.target === event.currentTarget) onFechar(); }}>
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby={tituloId}
        className={lateral
          ? 'h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl'
          : `max-h-[92vh] w-full ${largura} overflow-y-auto rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-8`}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id={tituloId} className="text-xl font-bold text-slate-900">{titulo}</h2>
          <button type="button" data-fechar onClick={onFechar} aria-label="Fechar" title="Fechar"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X size={24} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface TabelaAbertasProps {
  titulo: string;
  itens: RetiradaControleChaves[];
  agora: number;
  carregando: boolean;
  erro: boolean;
  selecionadas: Set<number>;
  podeReceber: boolean;
  onSelecionar: (ids: number[], marcar: boolean) => void;
  onReceber: (r: RetiradaControleChaves) => void;
  onAbrirItem: (r: RetiradaControleChaves) => void;
}

/** Retiradas em aberto: a que está há mais tempo em campo primeiro; cartões no celular. */
function TabelaRetiradasAbertas({ titulo, itens, agora, carregando, erro, selecionadas, podeReceber, onSelecionar, onReceber, onAbrirItem }: TabelaAbertasProps) {
  const ordenadas = useMemo(() => [...itens].sort((a, b) => minutosEmCampo(b.dtRetirada, agora) - minutosEmCampo(a.dtRetirada, agora)), [itens, agora]);
  const atrasadas = ordenadas.filter(r => estaAtrasada(r.dtRetirada, r.dtPrevisaoDevolucao, agora)).length;
  const todasMarcadas = ordenadas.length > 0 && ordenadas.every(r => selecionadas.has(r.idRequisicao));

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6" aria-label={titulo}>
      <h3 className="mb-4 flex flex-wrap items-center gap-2 text-lg font-bold text-slate-800">
        {titulo} <span className="text-sm font-semibold text-slate-400">({itens.length})</span>
        {atrasadas > 0 && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">{atrasadas} atrasada{atrasadas > 1 ? 's' : ''}</span>}
      </h3>
      {carregando && !itens.length && <p className="py-6 text-center text-sm text-slate-500">Carregando...</p>}
      {!carregando && !erro && !itens.length && <p className="py-6 text-center text-sm text-slate-500">Nenhuma retirada em aberto.</p>}

      {ordenadas.length > 0 && (
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                {podeReceber && (
                  <th className="pb-3 pr-2">
                    <input type="checkbox" checked={todasMarcadas} aria-label={`Selecionar todas de ${titulo}`}
                      onChange={e => onSelecionar(ordenadas.map(r => r.idRequisicao), e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                  </th>
                )}
                <th className="pb-3">Código</th>
                <th className="pb-3">Item</th>
                <th className="pb-3">Retirado por</th>
                <th className="pb-3">Em campo há</th>
                <th className="pb-3">Devolver até</th>
                <th className="pb-3"><span className="sr-only">Ação</span></th>
              </tr>
            </thead>
            <tbody>
              {ordenadas.map(r => {
                const nivel = nivelTempoEmCampo(r.dtRetirada, r.dtPrevisaoDevolucao, agora);
                return (
                  <tr key={r.idRequisicao} className={`border-b ${CORES_NIVEL[nivel]}`}>
                    {podeReceber && (
                      <td className="py-3 pr-2">
                        <input type="checkbox" checked={selecionadas.has(r.idRequisicao)} aria-label={`Selecionar ${r.cdCodigoRetirada}`}
                          onChange={e => onSelecionar([r.idRequisicao], e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                      </td>
                    )}
                    <td className="py-3 font-mono text-xs font-bold text-emerald-700">{r.cdCodigoRetirada}</td>
                    <td className="py-3">
                      <button type="button" onClick={() => onAbrirItem(r)} className="font-mono text-sm font-semibold text-slate-800 underline-offset-2 hover:underline">{nomeItem(r)}</button>
                      {r.inDadosIncompletos && <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">dados incompletos</span>}
                    </td>
                    <td className="py-3 text-sm text-slate-600">{r.retiranteControleChavesDto?.nmPessoaRetirante ?? '—'}</td>
                    <td className={`py-3 text-sm ${CORES_TEMPO[nivel]}`}>{formatarDuracao(minutosEmCampo(r.dtRetirada, agora))}</td>
                    <td className="py-3 text-sm text-slate-500">{r.dtPrevisaoDevolucao ? formatarDataHora(r.dtPrevisaoDevolucao) : '—'}</td>
                    <td className="py-3">
                      {podeReceber && retiradaAberta(r) && (
                        <button type="button" onClick={() => onReceber(r)} title="Receber" aria-label={`Receber ${r.cdCodigoRetirada}`}
                          className="rounded-lg bg-emerald-100 p-2 text-emerald-700 transition-colors hover:bg-emerald-200"><CheckCircle size={18} /></button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {ordenadas.length > 0 && (
        <ul className="space-y-3 sm:hidden">
          {ordenadas.map(r => {
            const nivel = nivelTempoEmCampo(r.dtRetirada, r.dtPrevisaoDevolucao, agora);
            return (
              <li key={r.idRequisicao} className={`rounded-xl border p-3 ${CORES_NIVEL[nivel]}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button type="button" onClick={() => onAbrirItem(r)} className="font-mono text-base font-bold text-slate-900">{nomeItem(r)}</button>
                    <p className="text-sm text-slate-600">
                      {r.retiranteControleChavesDto?.nmPessoaRetirante ?? '—'} · <span className={CORES_TEMPO[nivel]}>há {formatarDuracao(minutosEmCampo(r.dtRetirada, agora))}</span>
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">{r.cdCodigoRetirada}</p>
                  </div>
                  {podeReceber && (
                    <input type="checkbox" checked={selecionadas.has(r.idRequisicao)} aria-label={`Selecionar ${r.cdCodigoRetirada}`}
                      onChange={e => onSelecionar([r.idRequisicao], e.target.checked)} className="mt-1 h-5 w-5 accent-emerald-600" />
                  )}
                </div>
                {podeReceber && retiradaAberta(r) && (
                  <button type="button" onClick={() => onReceber(r)}
                    className="mt-3 w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700">Receber</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const App = () => {
  const { usuario } = useAuth();
  const podeEscrever = podeAcessar(usuario?.permissoes, 'CONTROLE_CHAVES', 'ESCRITA');
  const ehAdmin = podeAcessar(usuario?.permissoes, 'CONTROLE_CHAVES', 'ADMIN');
  const [configuracao, setConfiguracao] = useState<ConfiguracaoControleChaves | null>(null);
  const podeLiberar = configuracao ? configuracao.inPodeLiberar : podeEscrever;
  const podeCancelar = configuracao ? configuracao.inPodeCancelar : ehAdmin;

  const [activeTab, setActiveTab] = useState<'dashboard' | 'historico'>('dashboard');
  const [modal, setModal] = useState<Modal | null>(null);
  const [idObra, setIdObra] = useState<string>(() => lerObraControleChaves());
  const [agora, setAgora] = useState(() => Date.now());

  // Painel
  const [dashboard, setDashboard] = useState<DashboardControleChaves | null>(null);
  const [carregandoDashboard, setCarregandoDashboard] = useState(true);
  const [erroDashboard, setErroDashboard] = useState<string | null>(null);
  const [atualizadoEm, setAtualizadoEm] = useState<number | null>(null);
  const [selecionadas, setSelecionadas] = useState<Set<number>>(new Set());
  const [soAtrasadas, setSoAtrasadas] = useState(false);
  const [pessoaFiltro, setPessoaFiltro] = useState<string | null>(null);
  const [codigoRecebimento, setCodigoRecebimento] = useState('');
  const [buscandoCodigo, setBuscandoCodigo] = useState(false);
  const [erroCodigo, setErroCodigo] = useState<string | null>(null);

  // Histórico
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [buscaHistorico, setBuscaHistorico] = useState('');
  const [statusHistorico, setStatusHistorico] = useState('');
  const [deHistorico, setDeHistorico] = useState('');
  const [ateHistorico, setAteHistorico] = useState('');
  const [tentativaHistorico, setTentativaHistorico] = useState(0);
  const [paginaHistorico, setPaginaHistorico] = useState<PaginaRetiradasControleChaves | null>(null);
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);
  const [erroHistorico, setErroHistorico] = useState<string | null>(null);
  const [exportando, setExportando] = useState<'xlsx' | 'pdf' | null>(null);

  // Diálogos
  const [erroModal, setErroModal] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [pessoas, setPessoas] = useState<PessoaControleChaves[]>([]);
  const [carregandoPessoas, setCarregandoPessoas] = useState(false);
  const [frequencia, setFrequencia] = useState<Record<string, number>>(() => lerRetirantesFrequentes());

  const recarregarDashboard = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregandoDashboard(true);
    try {
      const dados = await ControleChavesService.buscarDashboard(idObra || undefined);
      setDashboard(dados);
      setErroDashboard(null);
      setAtualizadoEm(Date.now());
      setAgora(Date.now());
    } catch (err) {
      if (!silencioso) setDashboard(null);
      setErroDashboard(mensagemErro(err, 'Falha ao carregar o painel.'));
    } finally {
      setCarregandoDashboard(false);
    }
  }, [idObra]);

  useEffect(() => { void recarregarDashboard(); }, [recarregarDashboard]);

  // P1-28: volta para a aba, foco na janela e a cada 60 s (só com a aba visível).
  useEffect(() => {
    const atualizarSeVisivel = () => { if (document.visibilityState === 'visible') void recarregarDashboard(true); };
    const intervalo = window.setInterval(atualizarSeVisivel, INTERVALO_ATUALIZACAO);
    document.addEventListener('visibilitychange', atualizarSeVisivel);
    window.addEventListener('focus', atualizarSeVisivel);
    return () => {
      window.clearInterval(intervalo);
      document.removeEventListener('visibilitychange', atualizarSeVisivel);
      window.removeEventListener('focus', atualizarSeVisivel);
    };
  }, [recarregarDashboard]);

  useEffect(() => {
    const relogio = window.setInterval(() => setAgora(Date.now()), 10_000);
    return () => window.clearInterval(relogio);
  }, []);

  useEffect(() => {
    const atualizarObra = () => { setIdObra(lerObraControleChaves()); setCurrentPage(1); };
    window.addEventListener(EVENTO_OBRA_CONTROLE_CHAVES, atualizarObra);
    window.addEventListener('storage', atualizarObra);
    return () => {
      window.removeEventListener(EVENTO_OBRA_CONTROLE_CHAVES, atualizarObra);
      window.removeEventListener('storage', atualizarObra);
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    ControleChavesService.buscarConfiguracao()
      .then(c => { if (ativo) setConfiguracao(c); })
      .catch(() => { /* Sem a configuração, vale o nível de acesso da sessão. */ });
    return () => { ativo = false; };
  }, []);

  const filtroHistorico = useMemo(() => ({
    busca: buscaHistorico.trim(), status: statusHistorico, idObra: idObra || undefined,
    de: deHistorico || undefined, ate: ateHistorico || undefined,
  }), [buscaHistorico, statusHistorico, idObra, deHistorico, ateHistorico]);

  // P1-14: só a página da tela, filtrada no servidor.
  useEffect(() => {
    if (activeTab !== 'historico') return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCarregandoHistorico(true);
      setErroHistorico(null);
      try {
        const pagina = await ControleChavesService.listarHistorico(
          { ...filtroHistorico, limite: itemsPerPage, pagina: currentPage - 1 }, { signal: controller.signal });
        setPaginaHistorico(pagina);
      } catch (err) {
        if (ehCancelamento(err)) return;
        setPaginaHistorico(null);
        setErroHistorico(mensagemErro(err, 'Falha ao carregar o histórico.'));
      } finally {
        if (!controller.signal.aborted) setCarregandoHistorico(false);
      }
    }, 300);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [activeTab, filtroHistorico, itemsPerPage, currentPage, tentativaHistorico]);

  const abertas = useMemo(() => (dashboard?.retiradasAbertas ?? []).filter(retiradaAberta), [dashboard?.retiradasAbertas]);
  const abertasVisiveis = useMemo(() => abertas.filter(r =>
    (!soAtrasadas || estaAtrasada(r.dtRetirada, r.dtPrevisaoDevolucao, agora))
    && (!pessoaFiltro || (r.retiranteControleChavesDto?.nmPessoaRetirante ?? 'Sem nome') === pessoaFiltro)),
  [abertas, soAtrasadas, pessoaFiltro, agora]);
  const qtAtrasadas = useMemo(() => abertas.filter(r => estaAtrasada(r.dtRetirada, r.dtPrevisaoDevolucao, agora)).length, [abertas, agora]);
  const abertasChaves = abertasVisiveis.filter(r => r.nmTipoItem !== 'FERRAMENTA');
  const abertasFerramentas = abertasVisiveis.filter(r => r.nmTipoItem === 'FERRAMENTA');
  const selecionadasAbertas = abertas.filter(r => selecionadas.has(r.idRequisicao));
  const obraIgnorada = !!idObra && !!dashboard && !dashboard.idObraAplicada;
  const totalObra = dashboard ? dashboard.qtChavesEmCampo + dashboard.qtChavesNoQuadro + dashboard.qtChavesEntregues : null;
  const segundosAtualizado = atualizadoEm ? Math.max(0, Math.round((agora - atualizadoEm) / 1000)) : null;

  const total = paginaHistorico?.total ?? 0;
  const paginas = totalPaginas(total, itemsPerPage);
  const historico = paginaHistorico?.itens ?? [];

  const depoisDeMudar = async () => {
    setSelecionadas(new Set());
    await recarregarDashboard(true);
    setTentativaHistorico(v => v + 1);
  };

  const carregarPessoas = async () => {
    if (pessoas.length || carregandoPessoas) return;
    setCarregandoPessoas(true);
    try {
      const dados = await ControleChavesService.listarPessoas();
      setPessoas(Array.isArray(dados) ? dados : []);
    } catch (err) {
      setErroModal(mensagemErro(err, 'Erro ao carregar as pessoas.'));
    } finally {
      setCarregandoPessoas(false);
    }
  };

  const abrir = (proximo: Modal) => {
    setErroModal(null);
    setSalvando(false);
    setModal(proximo);
    if (proximo.tipo === 'retirada' || proximo.tipo === 'confirmar') void carregarPessoas();
  };
  const fechar = () => { if (!salvando) { setModal(null); setErroModal(null); } };

  const marcar = (ids: number[], valor: boolean) => setSelecionadas(atual => {
    const proximo = new Set(atual);
    ids.forEach(id => (valor ? proximo.add(id) : proximo.delete(id)));
    return proximo;
  });

  const abrirItem = (r: RetiradaControleChaves) => {
    const ferramenta = r.nmTipoItem === 'FERRAMENTA';
    const id = ferramenta ? r.ferramentaControleChavesDto?.idFerramenta : r.apartamentoControleChavesDto?.idApartamentoVistoria;
    if (id) abrir({ tipo: 'linhaTempo', tipoItem: ferramenta ? 'FERRAMENTA' : 'APARTAMENTO', id, nome: nomeItem(r) });
  };

  // P1-23: digitar o código (ou ler o QR) e cair direto no confirmar.
  const receberPorCodigo = async (texto: string) => {
    const codigo = normalizarCodigoLido(texto);
    if (!codigo) { setErroCodigo('Digite o código da retirada.'); return; }
    setBuscandoCodigo(true);
    setErroCodigo(null);
    try {
      const retirada = await ControleChavesService.buscarAbertaPorCodigo(codigo);
      setCodigoRecebimento('');
      abrir({ tipo: 'confirmar', retiradas: [retirada] });
    } catch (err) {
      setErroCodigo(mensagemErro(err, 'Nenhuma chave em campo com esse código.'));
    } finally {
      setBuscandoCodigo(false);
    }
  };

  const verEmCampoNoHistorico = () => {
    setStatusHistorico('ABERTO');
    setBuscaHistorico('');
    setDeHistorico('');
    setAteHistorico('');
    setCurrentPage(1);
    setActiveTab('historico');
  };

  const aplicarPeriodo = (periodo: PeriodoRapido) => {
    const { de, ate } = periodoRapido(periodo, new Date());
    setDeHistorico(de);
    setAteHistorico(ate);
    setCurrentPage(1);
  };

  const exportar = async (formato: 'xlsx' | 'pdf') => {
    if (exportando) return;
    setExportando(formato);
    setErroHistorico(null);
    try {
      const todas: RetiradaControleChaves[] = [];
      for (let pagina = 0; todas.length < LIMITE_EXPORTACAO; pagina += 1) {
        const lote = await ControleChavesService.listarHistorico({ ...filtroHistorico, limite: 100, pagina });
        todas.push(...lote.itens);
        if (lote.itens.length < 100 || todas.length >= lote.total) break;
      }
      const { pdfHistorico, planilhaHistorico } = await import('../utils/exportarControleChaves');
      const hoje = new Date().toISOString().slice(0, 10);
      const nome = `controle-chaves-${hoje}`;
      const periodo = deHistorico || ateHistorico ? `${deHistorico || 'início'} a ${ateHistorico || 'hoje'}` : 'todo o período';
      const descricao = `${total} retiradas · ${periodo}${statusHistorico ? ` · ${rotuloStatusRetirada(statusHistorico)}` : ''}${buscaHistorico.trim() ? ` · busca "${buscaHistorico.trim()}"` : ''}`;
      baixarArquivo(formato === 'xlsx' ? planilhaHistorico(todas, nome) : await pdfHistorico(todas, 'Histórico do Controle de Chaves', descricao, nome));
    } catch (err) {
      setErroHistorico(mensagemErro(err, 'Não foi possível exportar.'));
    } finally {
      setExportando(null);
    }
  };

  const tituloModal = (m: Modal): string => {
    switch (m.tipo) {
      case 'retirada': return 'Nova Retirada';
      case 'comprovante': return 'Retirada registrada';
      case 'confirmar': return m.retiradas.length > 1 ? `Receber ${m.retiradas.length} chaves` : 'Confirmar Recebimento';
      case 'cancelar': return 'Cancelar retirada';
      case 'grupo': return m.grupo === 'QUADRO' ? 'Chaves no quadro' : 'Chaves entregues';
      case 'linhaTempo': return `Linha do tempo · ${m.nome}`;
      case 'etiquetas': return 'Etiquetas QR das chaves';
      case 'camera': return 'Ler QR da chave';
    }
  };

  const cartoes = [
    { id: 'campo', label: 'Em campo', value: dashboard?.qtChavesEmCampo, color: 'text-amber-500', icon: Clock, acao: verEmCampoNoHistorico, dica: 'Ver no histórico' },
    { id: 'quadro', label: 'No quadro', value: dashboard?.qtChavesNoQuadro, color: 'text-emerald-500', icon: Box, acao: () => abrir({ tipo: 'grupo', grupo: 'QUADRO' }), dica: 'Ver apartamentos' },
    { id: 'entregues', label: 'Entregues', value: dashboard?.qtChavesEntregues, color: 'text-blue-500', icon: CheckCircle, acao: () => abrir({ tipo: 'grupo', grupo: 'ENTREGUE' }), dica: 'Ver apartamentos' },
    { id: 'atrasadas', label: 'Atrasadas', value: dashboard ? qtAtrasadas : undefined, color: qtAtrasadas ? 'text-red-600' : 'text-slate-400', icon: AlertTriangle, acao: () => setSoAtrasadas(v => !v), dica: soAtrasadas ? 'Mostrar todas' : 'Mostrar só atrasadas' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-12 text-slate-900">
      <header className="mx-auto mb-8 rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-emerald-600">
            <Key className="h-6 w-6" /> Controle de Chaves
          </h1>
          <nav className="flex flex-wrap gap-2" aria-label="Seções do Controle de Chaves">
            {([
              { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
              { id: 'historico', label: 'Histórico', icon: Archive },
            ] as const).map(tab => (
              <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} aria-current={activeTab === tab.id ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${activeTab === tab.id
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30' : 'text-slate-500 hover:bg-slate-100'}`}>
                <tab.icon size={16} /> {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto space-y-8">
        {obraIgnorada && (
          <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            A obra escolhida em Configurações não existe mais ou não está entre as suas. Mostrando todas; escolha a obra de novo em Configurações.
          </p>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <form className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              onSubmit={event => { event.preventDefault(); void receberPorCodigo(codigoRecebimento); }}>
              <div className="min-w-[200px] flex-1">
                <label htmlFor="receber-por-codigo" className="mb-1 block text-sm font-semibold text-slate-600">Receber por código</label>
                <input id="receber-por-codigo" value={codigoRecebimento} onChange={e => { setCodigoRecebimento(e.target.value); setErroCodigo(null); }}
                  placeholder="RET-2026-000123 ou só 123" autoComplete="off" disabled={!podeEscrever}
                  aria-describedby={erroCodigo ? 'erro-receber-por-codigo' : undefined}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <button type="submit" disabled={buscandoCodigo || !podeEscrever}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
                <Search size={16} /> {buscandoCodigo ? 'Buscando...' : 'Buscar'}
              </button>
              {leitorDisponivel() && (
                <button type="button" onClick={() => abrir({ tipo: 'camera' })} disabled={!podeEscrever}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                  <Camera size={16} /> Ler QR
                </button>
              )}
              {erroCodigo && <p id="erro-receber-por-codigo" role="alert" className="w-full text-sm text-red-700">{erroCodigo}</p>}
            </form>

            <div>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {cartoes.map(card => (
                  <button key={card.id} type="button" onClick={card.acao} title={card.dica} aria-label={`${card.label}: ${card.value ?? '—'}. ${card.dica}`}
                    aria-pressed={card.id === 'atrasadas' ? soAtrasadas : undefined}
                    className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:p-6 ${card.id === 'atrasadas' && soAtrasadas ? 'border-red-300' : 'border-slate-200/80'}`}>
                    <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-slate-400">
                      <card.icon size={16} /> {card.label}
                    </span>
                    <span className={`mt-2 block text-4xl font-black ${card.color}`}>{carregandoDashboard && !dashboard ? '…' : card.value ?? '—'}</span>
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>{totalObra !== null ? `Em campo + no quadro + entregues = ${totalObra} chaves` : ''}</span>
                <span className="flex items-center gap-2">
                  {segundosAtualizado !== null && <span>atualizado há {segundosAtualizado < 60 ? `${segundosAtualizado} s` : formatarDuracao(Math.floor(segundosAtualizado / 60))}</span>}
                  <button type="button" onClick={() => void recarregarDashboard(true)} aria-label="Atualizar agora" title="Atualizar agora"
                    className="rounded-lg p-1 hover:bg-slate-200"><RefreshCw size={14} /></button>
                </span>
              </div>
            </div>
            {erroDashboard && (
              <div role="alert" className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <span>{erroDashboard}</span>
                <button type="button" onClick={() => void recarregarDashboard()} className="font-semibold">Tentar novamente</button>
              </div>
            )}

            {(dashboard?.porPessoa?.length ?? 0) > 0 && (
              <section aria-label="Por pessoa" className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
                <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-800"><Users size={18} /> Por pessoa</h3>
                <div className="flex flex-wrap gap-2">
                  {dashboard?.porPessoa.map(p => {
                    const ativo = pessoaFiltro === p.nmPessoaRetirante;
                    return (
                      <button key={`${p.idUserRetirada ?? p.nmPessoaRetirante}`} type="button" aria-pressed={ativo}
                        onClick={() => setPessoaFiltro(ativo ? null : p.nmPessoaRetirante)}
                        className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${ativo ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'}`}>
                        {p.nmPessoaRetirante} <span className={ativo ? 'text-emerald-100' : 'text-slate-400'}>{p.qtItens}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-800">
                Retiradas em aberto
                {(soAtrasadas || pessoaFiltro) && (
                  <button type="button" onClick={() => { setSoAtrasadas(false); setPessoaFiltro(null); }}
                    className="ml-3 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200">
                    {[soAtrasadas ? 'só atrasadas' : '', pessoaFiltro ?? ''].filter(Boolean).join(' · ')} · limpar
                  </button>
                )}
              </h3>
              <div className="flex flex-wrap gap-2">
                {podeEscrever && selecionadasAbertas.length > 0 && (
                  <button type="button" onClick={() => abrir({ tipo: 'confirmar', retiradas: selecionadasAbertas })}
                    className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                    <CheckCircle size={18} /> Receber selecionadas ({selecionadasAbertas.length})
                  </button>
                )}
                <button type="button" onClick={() => abrir({ tipo: 'etiquetas' })}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  <QrCode size={18} /> Etiquetas QR
                </button>
                <button type="button" onClick={() => abrir({ tipo: 'retirada' })} disabled={!podeLiberar}
                  title={podeLiberar ? undefined : 'Seu cargo não está entre os que podem liberar chaves'}
                  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
                  <PlusCircle size={18} /> Nova Retirada
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
              <TabelaRetiradasAbertas titulo="Chaves" itens={abertasChaves} agora={agora} carregando={carregandoDashboard} erro={!!erroDashboard}
                selecionadas={selecionadas} podeReceber={podeEscrever} onSelecionar={marcar}
                onReceber={r => abrir({ tipo: 'confirmar', retiradas: [r] })} onAbrirItem={abrirItem} />
              <TabelaRetiradasAbertas titulo="Ferramentas" itens={abertasFerramentas} agora={agora} carregando={carregandoDashboard} erro={!!erroDashboard}
                selecionadas={selecionadas} podeReceber={podeEscrever} onSelecionar={marcar}
                onReceber={r => abrir({ tipo: 'confirmar', retiradas: [r] })} onAbrirItem={abrirItem} />
            </div>
          </div>
        )}

        {activeTab === 'historico' && (
          <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-lg font-bold text-slate-800">Histórico de Retiradas</h3>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => void exportar('xlsx')} disabled={!!exportando || !total}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                  <FileSpreadsheet size={16} /> {exportando === 'xlsx' ? 'Gerando...' : 'Excel'}
                </button>
                <button type="button" onClick={() => void exportar('pdf')} disabled={!!exportando || !total}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                  <FileText size={16} /> {exportando === 'pdf' ? 'Gerando...' : 'PDF'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="status-historico" className="mb-1 block text-xs font-semibold text-slate-500">Status</label>
                <select id="status-historico" value={statusHistorico} onChange={e => { setStatusHistorico(e.target.value); setCurrentPage(1); }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">Todos</option>
                  <option value="ABERTO">{rotuloStatusRetirada('ABERTO')}</option>
                  <option value="RECEBIDO">{rotuloStatusRetirada('RECEBIDO')}</option>
                  <option value="CANCELADO">{rotuloStatusRetirada('CANCELADO')}</option>
                </select>
              </div>
              <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                <label htmlFor="busca-historico" className="mb-1 block text-xs font-semibold text-slate-500">Pesquisar</label>
                <Search className="absolute bottom-2.5 left-3 text-slate-400" size={18} />
                <input id="busca-historico" type="search" value={buscaHistorico} onChange={e => { setBuscaHistorico(e.target.value); setCurrentPage(1); }}
                  placeholder="Item, pessoa, código ou motivo"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label htmlFor="de-historico" className="mb-1 block text-xs font-semibold text-slate-500">De</label>
                <input id="de-historico" type="date" value={deHistorico} max={ateHistorico || undefined} onChange={e => { setDeHistorico(e.target.value); setCurrentPage(1); }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label htmlFor="ate-historico" className="mb-1 block text-xs font-semibold text-slate-500">Até</label>
                <input id="ate-historico" type="date" value={ateHistorico} min={deHistorico || undefined} onChange={e => { setAteHistorico(e.target.value); setCurrentPage(1); }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="flex flex-wrap gap-1" role="group" aria-label="Atalhos de período">
                {([['hoje', 'Hoje'], ['7dias', '7 dias'], ['mes', 'Mês']] as [PeriodoRapido, string][]).map(([id, rotulo]) => (
                  <button key={id} type="button" onClick={() => aplicarPeriodo(id)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">{rotulo}</button>
                ))}
                {(deHistorico || ateHistorico) && (
                  <button type="button" onClick={() => { setDeHistorico(''); setAteHistorico(''); setCurrentPage(1); }}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 underline">Todo o período</button>
                )}
              </div>
              <div>
                <label htmlFor="por-pagina-historico" className="mb-1 block text-xs font-semibold text-slate-500">Por página</label>
                <select id="por-pagina-historico" value={itemsPerPage} onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
              </div>
            </div>

            {erroHistorico && (
              <div role="alert" className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <span>{erroHistorico}</span>
                <button type="button" onClick={() => setTentativaHistorico(v => v + 1)} className="font-semibold underline">Tentar novamente</button>
              </div>
            )}
            {carregandoHistorico && <p className="py-6 text-center text-sm text-slate-500">Carregando histórico...</p>}
            {!carregandoHistorico && !erroHistorico && historico.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">Nenhuma retirada com esses filtros.</p>
            )}

            {!carregandoHistorico && historico.length > 0 && (
              <>
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <th className="pb-3">Código</th>
                        <th className="pb-3">Retirada</th>
                        <th className="pb-3">Item</th>
                        <th className="pb-3">Retirado por</th>
                        <th className="pb-3">Motivo</th>
                        <th className="pb-3">Devolução</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3"><span className="sr-only">Ação</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {historico.map(r => {
                        const aberta = retiradaAberta(r);
                        const cancelada = r.nmStatusRetiradaControle === 'CANCELADO';
                        return (
                          <tr key={r.idRequisicao} className={`border-b border-slate-100 align-top ${aberta ? 'bg-amber-50/30' : ''} ${cancelada ? 'text-slate-400' : ''}`}>
                            <td className={`py-3 font-mono text-xs font-bold ${cancelada ? 'line-through' : 'text-slate-500'}`}>{r.cdCodigoRetirada}</td>
                            <td className={`py-3 text-sm ${cancelada ? 'line-through' : 'text-slate-600'}`}>
                              {formatarDataHora(r.dtRetirada)}
                              {r.dtPrevisaoDevolucao && <span className="block text-xs text-slate-400">até {formatarDataHora(r.dtPrevisaoDevolucao)}</span>}
                            </td>
                            <td className="py-3">
                              <button type="button" onClick={() => abrirItem(r)} className={`font-mono text-sm font-semibold underline-offset-2 hover:underline ${cancelada ? 'line-through' : 'text-slate-800'}`}>{nomeItem(r)}</button>
                              {r.inDadosIncompletos && <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">dados incompletos</span>}
                            </td>
                            <td className={`py-3 text-sm ${cancelada ? 'line-through' : 'text-slate-600'}`}>
                              {r.retiranteControleChavesDto?.nmPessoaRetirante ?? '—'}
                              <span className="block text-xs text-slate-400">liberada por {r.liberadorControleChavesDto?.nmPessoaLiberador ?? '—'}</span>
                            </td>
                            <td className="py-3 text-sm text-slate-500">{r.dsMotivo ?? '—'}</td>
                            <td className="py-3 text-sm text-slate-600">
                              {r.dtRecebimento ? (
                                <>
                                  {formatarDataHora(r.dtRecebimento)}
                                  <span className="block text-xs text-slate-400">
                                    {r.nmPessoaDevolucao ? `trouxe ${r.nmPessoaDevolucao} · ` : ''}recebeu {r.recebedorControleChavesDto?.nmPessoaRecebedor ?? '—'}
                                  </span>
                                </>
                              ) : cancelada ? (
                                <span className="text-xs">{r.nmPessoaCancelamento ?? '—'}: {r.txMotivoCancelamento ?? ''}</span>
                              ) : '—'}
                            </td>
                            <td className="py-3">
                              <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${classeStatusRetirada(r.nmStatusRetiradaControle)}`}>{rotuloStatusRetirada(r.nmStatusRetiradaControle)}</span>
                            </td>
                            <td className="py-3">
                              <div className="flex gap-1">
                                {aberta && podeEscrever && (
                                  <button type="button" onClick={() => abrir({ tipo: 'confirmar', retiradas: [r] })} title="Receber" aria-label={`Receber ${r.cdCodigoRetirada}`}
                                    className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"><CheckCircle size={18} /></button>
                                )}
                                {aberta && podeCancelar && (
                                  <button type="button" onClick={() => abrir({ tipo: 'cancelar', retirada: r })} title="Cancelar retirada" aria-label={`Cancelar ${r.cdCodigoRetirada}`}
                                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"><Ban size={18} /></button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <ul className="space-y-3 sm:hidden">
                  {historico.map(r => {
                    const aberta = retiradaAberta(r);
                    const cancelada = r.nmStatusRetiradaControle === 'CANCELADO';
                    return (
                      <li key={r.idRequisicao} className="rounded-xl border border-slate-200 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <button type="button" onClick={() => abrirItem(r)} className={`font-mono text-base font-bold ${cancelada ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{nomeItem(r)}</button>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${classeStatusRetirada(r.nmStatusRetiradaControle)}`}>{rotuloStatusRetirada(r.nmStatusRetiradaControle)}</span>
                        </div>
                        <p className="text-sm text-slate-600">{r.retiranteControleChavesDto?.nmPessoaRetirante ?? '—'} · {formatarDataHora(r.dtRetirada)}</p>
                        {r.dtRecebimento && <p className="text-xs text-slate-500">Devolvida {formatarDataHora(r.dtRecebimento)}</p>}
                        {cancelada && <p className="text-xs text-slate-500">Cancelada: {r.txMotivoCancelamento}</p>}
                        <p className="font-mono text-[11px] text-slate-400">{r.cdCodigoRetirada}</p>
                        {aberta && (podeEscrever || podeCancelar) && (
                          <div className="mt-3 flex gap-2">
                            {podeEscrever && <button type="button" onClick={() => abrir({ tipo: 'confirmar', retiradas: [r] })} className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white">Receber</button>}
                            {podeCancelar && <button type="button" onClick={() => abrir({ tipo: 'cancelar', retirada: r })} className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700">Cancelar</button>}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <nav className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600" aria-label="Páginas do histórico">
              <span>Página {currentPage} de {paginas} · {total} retirada{total === 1 ? '' : 's'}</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setCurrentPage(1)} disabled={currentPage <= 1} aria-label="Primeira página" className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-30"><ChevronsLeft size={16} /></button>
                <button type="button" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage <= 1} aria-label="Página anterior" className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
                <button type="button" onClick={() => setCurrentPage(p => Math.min(paginas, p + 1))} disabled={currentPage >= paginas} aria-label="Próxima página" className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-30"><ChevronRight size={16} /></button>
                <button type="button" onClick={() => setCurrentPage(paginas)} disabled={currentPage >= paginas} aria-label="Última página" className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-30"><ChevronsRight size={16} /></button>
              </div>
            </nav>
          </div>
        )}
      </main>

      {modal && (
        <Dialogo titulo={tituloModal(modal)} onFechar={fechar} lateral={modal.tipo === 'linhaTempo'}
          largura={modal.tipo === 'etiquetas' || modal.tipo === 'grupo' ? 'max-w-2xl' : 'max-w-md'}>
          {erroModal && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{erroModal}</div>}
          {modal.tipo === 'retirada' && (
            <NovaRetirada idObra={idObra} pessoas={pessoas} carregandoPessoas={carregandoPessoas} frequencia={frequencia}
              liberador={usuario?.nome ?? 'você'} salvando={salvando}
              onErro={setErroModal}
              onConfirmar={async payload => {
                setSalvando(true);
                setErroModal(null);
                try {
                  const criadas = payload.ids.length > 1
                    ? await ControleChavesService.criarRetiradaLote({
                      nmTipoItem: payload.tipo, idsItem: payload.ids, idUserRetirada: payload.idRetirante,
                      dtPrevisaoDevolucao: payload.previsao, dsMotivo: payload.motivo,
                    })
                    : [await ControleChavesService.criarRetirada({
                      nmTipoItem: payload.tipo, idUserRetirada: payload.idRetirante,
                      idApartamentoVistoria: payload.tipo === 'APARTAMENTO' ? payload.ids[0] : undefined,
                      idFerramenta: payload.tipo === 'FERRAMENTA' ? payload.ids[0] : undefined,
                      dtPrevisaoDevolucao: payload.previsao, dsMotivo: payload.motivo,
                    })];
                  const proxima = registrarRetirante(frequencia, payload.idRetirante);
                  setFrequencia(proxima);
                  salvarRetirantesFrequentes(proxima);
                  setSalvando(false);
                  setModal({ tipo: 'comprovante', retiradas: criadas });
                  void depoisDeMudar();
                } catch (err) {
                  setErroModal(mensagemErro(err, 'Falha ao registrar a retirada.'));
                  setSalvando(false);
                }
              }} />
          )}
          {modal.tipo === 'comprovante' && <Comprovante retiradas={modal.retiradas} pessoas={pessoas} onFechar={fechar} />}
          {modal.tipo === 'confirmar' && (
            <ConfirmarRecebimento key={pessoas.length} retiradas={modal.retiradas} pessoas={pessoas} carregandoPessoas={carregandoPessoas}
              recebedor={usuario?.nome ?? 'você'} salvando={salvando}
              onConfirmar={async idDevolucao => {
                setSalvando(true);
                setErroModal(null);
                try {
                  if (modal.retiradas.length > 1) {
                    await ControleChavesService.receberRetiradaLote(modal.retiradas.map(r => r.idRequisicao), idDevolucao ?? undefined);
                  } else {
                    await ControleChavesService.receberRetirada(modal.retiradas[0].idRequisicao, idDevolucao ?? undefined);
                  }
                  setSalvando(false);
                  setModal(null);
                  await depoisDeMudar();
                } catch (err) {
                  setErroModal(mensagemErro(err, 'Falha ao confirmar o recebimento.'));
                  setSalvando(false);
                }
              }} />
          )}
          {modal.tipo === 'cancelar' && (
            <CancelarRetirada retirada={modal.retirada} salvando={salvando}
              onConfirmar={async motivo => {
                setSalvando(true);
                setErroModal(null);
                try {
                  await ControleChavesService.cancelarRetirada(modal.retirada.idRequisicao, motivo);
                  setSalvando(false);
                  setModal(null);
                  await depoisDeMudar();
                } catch (err) {
                  setErroModal(mensagemErro(err, 'Falha ao cancelar a retirada.'));
                  setSalvando(false);
                }
              }} />
          )}
          {modal.tipo === 'grupo' && <ListaGrupo grupo={modal.grupo} idObra={idObra} />}
          {modal.tipo === 'linhaTempo' && <LinhaDoTempo tipoItem={modal.tipoItem} id={modal.id} agora={agora} />}
          {modal.tipo === 'etiquetas' && <Etiquetas idObra={idObra} />}
          {modal.tipo === 'camera' && (
            <LeitorCodigoCamera onCancelar={() => setModal(null)} onLido={texto => { setModal(null); void receberPorCodigo(texto); }} />
          )}
        </Dialogo>
      )}
    </div>
  );
};

interface PedidoRetirada { tipo: TipoItemControleChaves; ids: number[]; idRetirante: number; previsao?: string; motivo?: string }

function NovaRetirada({ idObra, pessoas, carregandoPessoas, frequencia, liberador, salvando, onErro, onConfirmar }: {
  idObra: string; pessoas: PessoaControleChaves[]; carregandoPessoas: boolean; frequencia: Record<string, number>;
  liberador: string; salvando: boolean; onErro: (mensagem: string | null) => void; onConfirmar: (pedido: PedidoRetirada) => void;
}) {
  const previsaoId = useId();
  const motivoId = useId();
  const [tipo, setTipo] = useState<TipoItemControleChaves>('APARTAMENTO');
  const [varias, setVarias] = useState(false);
  const [itens, setItens] = useState<ItemEscolhido[]>([]);
  const [idRetirante, setIdRetirante] = useState<number | null>(null);
  const [previsao, setPrevisao] = useState(() => previsaoPadrao(new Date()));
  const [motivoRapido, setMotivoRapido] = useState<string | null>(null);
  const [motivoTexto, setMotivoTexto] = useState('');
  const frequentes = useMemo(() => retirantesFrequentes(pessoas, frequencia), [pessoas, frequencia]);

  const trocarTipo = (novo: TipoItemControleChaves) => { setTipo(novo); setItens([]); };
  const motivo = [motivoRapido, motivoTexto.trim()].filter(Boolean).join(': ').slice(0, 150) || undefined;

  const confirmar = () => {
    if (!itens.length) { onErro(tipo === 'APARTAMENTO' ? 'Escolha o apartamento.' : 'Escolha a ferramenta.'); return; }
    if (idRetirante === null) { onErro('Escolha quem está retirando.'); return; }
    onErro(null);
    onConfirmar({ tipo, ids: itens.map(i => i.id), idRetirante, previsao: previsao || undefined, motivo });
  };

  const alternador = (opcoes: [string, string, boolean, () => void][], rotulo: string) => (
    <div className="flex rounded-xl bg-slate-100 p-1" role="group" aria-label={rotulo}>
      {opcoes.map(([id, texto, ativo, acao]) => (
        <button key={id} type="button" aria-pressed={ativo} onClick={acao}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${ativo ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>{texto}</button>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {alternador([
        ['APARTAMENTO', 'Apartamento', tipo === 'APARTAMENTO', () => trocarTipo('APARTAMENTO')],
        ['FERRAMENTA', 'Ferramenta', tipo === 'FERRAMENTA', () => trocarTipo('FERRAMENTA')],
      ], 'Tipo de item')}
      {alternador([
        ['uma', 'Uma', !varias, () => { setVarias(false); setItens(i => i.slice(0, 1)); }],
        ['varias', 'Várias de uma vez', varias, () => setVarias(true)],
      ], 'Quantidade')}
      <BuscaItem key={`${tipo}-${varias}`} tipo={tipo} idObra={idObra || undefined} multiplo={varias} selecionados={itens} onAlterar={setItens} />
      <BuscaPessoa key={pessoas.length} rotulo="Retirado por" pessoas={pessoas} frequentes={frequentes} selecionado={idRetirante} carregando={carregandoPessoas}
        onSelecionar={p => setIdRetirante(p?.id ?? null)} />
      <div>
        <label htmlFor={previsaoId} className="mb-1 block text-sm font-semibold text-slate-600">Devolver até <span className="font-normal text-slate-400">(opcional)</span></label>
        <input id={previsaoId} type="datetime-local" value={previsao} onChange={e => setPrevisao(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 outline-none focus:ring-2 focus:ring-emerald-500" />
      </div>
      <fieldset>
        <legend className="mb-1 block text-sm font-semibold text-slate-600">Motivo <span className="font-normal text-slate-400">(opcional)</span></legend>
        <div className="mb-2 flex flex-wrap gap-2">
          {MOTIVOS_RAPIDOS.map(m => (
            <button key={m} type="button" aria-pressed={motivoRapido === m} onClick={() => setMotivoRapido(atual => (atual === m ? null : m))}
              className={`rounded-full border px-3 py-1 text-sm font-semibold ${motivoRapido === m ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{m}</button>
          ))}
        </div>
        <label htmlFor={motivoId} className="sr-only">Detalhe do motivo</label>
        <input id={motivoId} value={motivoTexto} onChange={e => setMotivoTexto(e.target.value)} maxLength={120} placeholder="Detalhe (ex.: troca de tomada)"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
      </fieldset>
      <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Liberado por <strong>{liberador}</strong> (usuário logado).</p>
      <button type="button" onClick={confirmar} disabled={salvando}
        className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
        {salvando ? 'Confirmando...' : varias && itens.length > 1 ? `Confirmar ${itens.length} retiradas` : 'Confirmar'}
      </button>
    </div>
  );
}

function Comprovante({ retiradas, pessoas, onFechar }: { retiradas: RetiradaControleChaves[]; pessoas: PessoaControleChaves[]; onFechar: () => void }) {
  const [copiado, setCopiado] = useState(false);
  const primeira = retiradas[0];
  const pessoa = pessoas.find(p => p.id === primeira?.retiranteControleChavesDto?.idUserRetirada);
  const codigo = retiradas.length > 1 ? (primeira?.cdLoteRetirada ?? primeira?.cdCodigoRetirada) : primeira?.cdCodigoRetirada;
  const texto = textoComprovante({
    codigo: codigo ?? '',
    item: retiradas.map(nomeItem).join(', '),
    retirante: primeira?.retiranteControleChavesDto?.nmPessoaRetirante ?? '—',
    cargoEmpresa: [pessoa?.nmCargo, pessoa?.nmEmpresa].filter(Boolean).join(' · ') || null,
    liberador: primeira?.liberadorControleChavesDto?.nmPessoaLiberador ?? '—',
    dtRetirada: primeira?.dtRetirada,
    dtPrevisao: primeira?.dtPrevisaoDevolucao,
    motivo: primeira?.dsMotivo,
  });

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };
  const enviar = async () => {
    if (navigator.share) {
      try { await navigator.share({ text: texto }); return; } catch (err) { if (ehCancelamento(err)) return; }
    }
    window.open(linkWhatsApp(texto), '_blank', 'noopener');
  };

  if (!primeira) return null;
  return (
    <div className="space-y-4">
      <p className="text-center font-mono text-3xl font-black tracking-tight text-emerald-700">{codigo}</p>
      {retiradas.length > 1 && <p className="text-center text-sm text-slate-500">{retiradas.length} chaves · cada uma com o próprio código</p>}
      <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 rounded-xl bg-slate-50 p-4 text-sm">
        <dt className="text-slate-500">Item</dt>
        <dd className="font-semibold text-slate-800">{retiradas.map(r => `${nomeItem(r)}${retiradas.length > 1 ? ` (${r.cdCodigoRetirada})` : ''}`).join(', ')}</dd>
        <dt className="text-slate-500">Retirado por</dt>
        <dd className="text-slate-800">{[primeira.retiranteControleChavesDto?.nmPessoaRetirante, pessoa?.nmCargo, pessoa?.nmEmpresa].filter(Boolean).join(' · ')}</dd>
        <dt className="text-slate-500">Liberado por</dt>
        <dd className="text-slate-800">{primeira.liberadorControleChavesDto?.nmPessoaLiberador ?? '—'}</dd>
        <dt className="text-slate-500">Hora</dt>
        <dd className="text-slate-800">{formatarDataHora(primeira.dtRetirada)}</dd>
        {primeira.dtPrevisaoDevolucao && (<><dt className="text-slate-500">Devolver até</dt><dd className="text-slate-800">{formatarDataHora(primeira.dtPrevisaoDevolucao)}</dd></>)}
        {primeira.dsMotivo && (<><dt className="text-slate-500">Motivo</dt><dd className="text-slate-800">{primeira.dsMotivo}</dd></>)}
      </dl>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => void copiar()} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <Copy size={16} /> {copiado ? 'Copiado' : 'Copiar'}
        </button>
        <button type="button" onClick={() => void enviar()} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
          <Send size={16} /> Enviar no WhatsApp
        </button>
      </div>
      <p aria-live="polite" className="sr-only">{copiado ? 'Comprovante copiado' : ''}</p>
      <button type="button" onClick={onFechar} className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white">Concluir</button>
    </div>
  );
}

function ConfirmarRecebimento({ retiradas, pessoas, carregandoPessoas, recebedor, salvando, onConfirmar }: {
  retiradas: RetiradaControleChaves[]; pessoas: PessoaControleChaves[]; carregandoPessoas: boolean; recebedor: string;
  salvando: boolean; onConfirmar: (idDevolucao: number | null) => void;
}) {
  const umaSo = retiradas.length === 1;
  const retirante = retiradas[0]?.retiranteControleChavesDto?.idUserRetirada ?? null;
  const mesmoRetirante = retiradas.every(r => r.retiranteControleChavesDto?.idUserRetirada === retirante);
  // P1-21: já vem com quem retirou; trocar só quando outra pessoa trouxe.
  const [idDevolucao, setIdDevolucao] = useState<number | null>(mesmoRetirante ? retirante : null);
  const item = itemDaRetirada(retiradas[0]);

  return (
    <div className="space-y-4">
      {umaSo ? (
        <p className="text-slate-600">
          Confirma o recebimento da retirada <strong className="text-slate-900">{retiradas[0].cdCodigoRetirada}</strong>, {item.rotulo.toLocaleLowerCase('pt-BR')} <strong className="text-slate-900">{item.nome || '—'}</strong>, retirada por <strong className="text-slate-900">{retiradas[0].retiranteControleChavesDto?.nmPessoaRetirante ?? '—'}</strong>?
        </p>
      ) : (
        <>
          <p className="text-slate-600">Confirma o recebimento destas {retiradas.length} retiradas?</p>
          <ul className="max-h-40 space-y-1 overflow-y-auto rounded-xl bg-slate-50 p-3 text-sm">
            {retiradas.map(r => <li key={r.idRequisicao}><span className="font-mono font-semibold">{nomeItem(r)}</span> · {r.retiranteControleChavesDto?.nmPessoaRetirante ?? '—'}</li>)}
          </ul>
        </>
      )}
      {(pessoas.length > 0 || carregandoPessoas) && (
        <BuscaPessoa rotulo="Devolvido por" pessoas={pessoas} selecionado={idDevolucao} carregando={carregandoPessoas}
          onSelecionar={p => setIdDevolucao(p?.id ?? null)} />
      )}
      {!mesmoRetirante && idDevolucao === null && <p className="text-xs text-slate-500">Sem ninguém escolhido, cada chave fica como devolvida por quem a retirou.</p>}
      <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Recebido por <strong>{recebedor}</strong> (usuário logado).</p>
      <button type="button" disabled={salvando} onClick={() => onConfirmar(idDevolucao)}
        className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white transition-colors hover:bg-slate-800 disabled:opacity-50">
        {salvando ? 'Confirmando...' : umaSo ? 'Confirmar' : `Receber ${retiradas.length}`}
      </button>
    </div>
  );
}

function CancelarRetirada({ retirada, salvando, onConfirmar }: { retirada: RetiradaControleChaves; salvando: boolean; onConfirmar: (motivo: string) => void }) {
  const motivoId = useId();
  const [motivo, setMotivo] = useState('');
  const [tentou, setTentou] = useState(false);
  const vazio = !motivo.trim();
  return (
    <div className="space-y-4">
      <p className="text-slate-600">
        A retirada <strong className="text-slate-900">{retirada.cdCodigoRetirada}</strong> ({nomeItem(retirada)}) sai da conta de chaves em campo e fica riscada no histórico. Use só para lançamento feito por engano.
      </p>
      <div>
        <label htmlFor={motivoId} className="mb-1 block text-sm font-semibold text-slate-600">Motivo do cancelamento</label>
        <textarea id={motivoId} value={motivo} onChange={e => setMotivo(e.target.value)} maxLength={300} rows={3}
          aria-invalid={tentou && vazio} aria-describedby={tentou && vazio ? `${motivoId}-erro` : undefined}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
        {tentou && vazio && <p id={`${motivoId}-erro`} className="mt-1 text-sm text-red-700">Escreva o motivo.</p>}
      </div>
      <button type="button" disabled={salvando} onClick={() => { setTentou(true); if (!vazio) onConfirmar(motivo.trim()); }}
        className="w-full rounded-xl bg-red-600 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50">
        {salvando ? 'Cancelando...' : `Cancelar ${retirada.cdCodigoRetirada}`}
      </button>
    </div>
  );
}

/** P1-26: apartamentos de um grupo do painel (no quadro ou entregues). */
function ListaGrupo({ grupo, idObra }: { grupo: 'QUADRO' | 'ENTREGUE'; idObra: string }) {
  const buscaId = useId();
  const [busca, setBusca] = useState('');
  const [itens, setItens] = useState<ApartamentoControleChaves[]>([]);
  const [pagina, setPagina] = useState(0);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCarregando(true);
      setErro(null);
      try {
        const lote = await ControleChavesService.listarApartamentos(busca.trim(), { idObra: idObra || undefined, grupo, limite: LIMITE_LISTA, pagina, signal: controller.signal });
        setItens(atual => (pagina === 0 ? lote : [...atual, ...lote]));
        setTemMais(lote.length === LIMITE_LISTA);
      } catch (err) {
        if (ehCancelamento(err)) return;
        setErro(mensagemErro(err, 'Falha ao carregar os apartamentos.'));
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [busca, grupo, idObra, pagina]);

  return (
    <div className="space-y-3">
      {grupo === 'QUADRO' && <p className="text-sm text-slate-500">Apartamentos ainda não entregues e com a chave no quadro. As ferramentas no quadro também entram no número do cartão.</p>}
      <label htmlFor={buscaId} className="sr-only">Pesquisar apartamento</label>
      <input id={buscaId} type="search" value={busca} onChange={e => { setBusca(e.target.value); setPagina(0); }} placeholder="Pesquisar apartamento..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {!carregando && !erro && !itens.length && <p className="py-4 text-center text-sm text-slate-500">Nenhum apartamento neste grupo.</p>}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {itens.map(a => <li key={a.idApartamentoVistoria} className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm font-semibold text-slate-700">{a.nmApartamentoVistoria}</li>)}
      </ul>
      {carregando && <p className="text-center text-sm text-slate-500">Carregando...</p>}
      {temMais && !carregando && (
        <button type="button" onClick={() => setPagina(p => p + 1)} className="w-full rounded-xl border border-slate-200 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Carregar mais</button>
      )}
    </div>
  );
}

/** P1-32: todas as retiradas de um apartamento ou ferramenta, com quanto tempo ficou fora. */
function LinhaDoTempo({ tipoItem, id, agora }: { tipoItem: TipoItemControleChaves; id: number; agora: number }) {
  const [itens, setItens] = useState<RetiradaControleChaves[]>([]);
  const [total, setTotal] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const pagina = await ControleChavesService.listarHistorico({
          idApartamento: tipoItem === 'APARTAMENTO' ? id : undefined, idFerramenta: tipoItem === 'FERRAMENTA' ? id : undefined, limite: 100,
        }, { signal: controller.signal });
        const ordenadas = [...pagina.itens].sort((a, b) => (b.dtRetirada ?? '').localeCompare(a.dtRetirada ?? ''));
        setItens(ordenadas);
        setTotal(pagina.total);
      } catch (err) {
        if (!ehCancelamento(err)) setErro(mensagemErro(err, 'Falha ao carregar a linha do tempo.'));
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    })();
    return () => controller.abort();
  }, [tipoItem, id]);

  if (carregando) return <p className="text-sm text-slate-500">Carregando...</p>;
  if (erro) return <p role="alert" className="text-sm text-red-700">{erro}</p>;
  if (!itens.length) return <p className="text-sm text-slate-500">Nenhuma retirada registrada.</p>;
  return (
    <div>
      <p className="mb-4 text-sm text-slate-500">{total} retirada{total === 1 ? '' : 's'}{total > itens.length ? ` (mostrando as ${itens.length} mais recentes)` : ''}</p>
      <ol className="relative space-y-5 border-l-2 border-slate-200 pl-5">
        {itens.map(r => {
          const fim = r.dtRecebimento ?? r.dtCancelamento;
          const minutos = fim ? Math.max(0, minutosEmCampo(r.dtRetirada, new Date(fim).getTime())) : minutosEmCampo(r.dtRetirada, agora);
          const cancelada = r.nmStatusRetiradaControle === 'CANCELADO';
          return (
            <li key={r.idRequisicao} className="relative">
              <span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ${retiradaAberta(r) ? 'bg-amber-500' : cancelada ? 'bg-slate-400' : 'bg-emerald-500'}`} aria-hidden="true" />
              <p className={`text-sm font-semibold ${cancelada ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                {formatarDataHora(r.dtRetirada)} · {r.retiranteControleChavesDto?.nmPessoaRetirante ?? '—'}
              </p>
              <p className="text-xs text-slate-500">
                <span className={`mr-2 rounded-full px-2 py-0.5 font-semibold ${classeStatusRetirada(r.nmStatusRetiradaControle)}`}>{rotuloStatusRetirada(r.nmStatusRetiradaControle)}</span>
                {cancelada ? r.txMotivoCancelamento : `${retiradaAberta(r) ? 'fora há' : 'ficou fora'} ${formatarDuracao(minutos)}`}
                {r.dsMotivo ? ` · ${r.dsMotivo}` : ''}
              </p>
              <p className="font-mono text-[11px] text-slate-400">{r.cdCodigoRetirada}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** P1-23: etiquetas QR com o nome do apartamento, para colar no chaveiro. */
function Etiquetas({ idObra }: { idObra: string }) {
  const buscaId = useId();
  const [busca, setBusca] = useState('');
  const [itens, setItens] = useState<ApartamentoControleChaves[]>([]);
  const [escolhidos, setEscolhidos] = useState<Map<number, string>>(new Map());
  const [carregando, setCarregando] = useState(true);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCarregando(true);
      setErro(null);
      try {
        setItens(await ControleChavesService.listarApartamentos(busca.trim(), { idObra: idObra || undefined, limite: LIMITE_LISTA, signal: controller.signal }));
      } catch (err) {
        if (!ehCancelamento(err)) setErro(mensagemErro(err, 'Falha ao carregar os apartamentos.'));
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [busca, idObra]);

  const alternar = (a: ApartamentoControleChaves, marcar: boolean) => setEscolhidos(atual => {
    const proximo = new Map(atual);
    if (marcar) proximo.set(a.idApartamentoVistoria, a.nmApartamentoVistoria); else proximo.delete(a.idApartamentoVistoria);
    return proximo;
  });

  const gerar = async () => {
    setGerando(true);
    setErro(null);
    try {
      const { pdfEtiquetas } = await import('../utils/exportarControleChaves');
      const nomes = [...escolhidos.values()].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
      baixarArquivo(await pdfEtiquetas(nomes, 'etiquetas-chaves'));
    } catch (err) {
      setErro(mensagemErro(err, 'Não foi possível gerar as etiquetas.'));
    } finally {
      setGerando(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">Escolha os apartamentos e baixe um PDF com uma etiqueta por chave (24 por folha A4). Ler a etiqueta em "Ler QR" acha a retirada em campo daquele apartamento.</p>
      <label htmlFor={buscaId} className="sr-only">Pesquisar apartamento</label>
      <input id={buscaId} type="search" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Pesquisar apartamento (ex.: N1-01)"
        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-slate-500">{escolhidos.size} escolhido{escolhidos.size === 1 ? '' : 's'}</span>
        <div className="flex gap-2">
          <button type="button" onClick={() => itens.forEach(a => alternar(a, true))} disabled={!itens.length} className="font-semibold text-emerald-700 hover:underline disabled:opacity-40">Marcar os listados</button>
          <button type="button" onClick={() => setEscolhidos(new Map())} disabled={!escolhidos.size} className="font-semibold text-slate-500 hover:underline disabled:opacity-40">Limpar</button>
        </div>
      </div>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {carregando ? <p className="text-sm text-slate-500">Carregando...</p> : (
        <ul className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4">
          {itens.map(a => (
            <li key={a.idApartamentoVistoria}>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm text-slate-700">
                <input type="checkbox" checked={escolhidos.has(a.idApartamentoVistoria)} onChange={e => alternar(a, e.target.checked)} className="accent-emerald-600" />
                {a.nmApartamentoVistoria}
              </label>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => void gerar()} disabled={!escolhidos.size || gerando}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 font-bold text-white disabled:opacity-50">
        <QrCode size={18} /> {gerando ? 'Gerando...' : `Baixar etiquetas (${escolhidos.size})`}
      </button>
    </div>
  );
}

export default App;

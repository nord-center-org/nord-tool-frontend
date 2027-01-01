import { useCallback, useEffect, useRef, useState, type KeyboardEvent as TecladoReact } from "react";
import { useSearchParams } from "react-router";
import { Archive, ArchiveRestore, ArrowUp, BadgeCheck, ChevronRight, Columns2, Copy, Download, Eye, File, Folder, FolderInput, FolderOpen, Loader2, MousePointerClick, PencilLine, Plus, RefreshCw, Trash2, Undo2, X } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import {
  EXPLORADOR_ESCRITA_DISPONIVEL, AVISO_EXPLORADOR_LEITURA, chavePastaExplorador, pastaDaSolicitacao,
  abaAtiva, abrirAba, ehCompactado, fecharAba, filtrarItens, lerAcao, lerConteudo, itemDoPedido, lerPasta, lerPrevia, lerRaizes, navegar, nomeDaPasta, painelNovo, pastaDoArquivo, tamanhoLegivel,
  type AcaoExplorador, type ConteudoCompactado, type PedidoNaAba, type ItemExplorador, type Painel, type ResultadoPastaExplorador, type PreviaExplorador, type RaizExplorador,
} from "@/react-app/utils/explorador";

let proximoId = 1;
const novoId = () => proximoId++; // ids das abas, só nesta sessão da tela

const dataCurta = (ms: number) =>
  ms ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(ms)) : "";

/** Pré-visualização do arquivo selecionado (E019, parte 2): imagem, texto ou só o nome, o tamanho e a data. */
function PreviaArquivo({ item }: { item: ItemExplorador }) {
  const [previa, setPrevia] = useState<PreviaExplorador | null>(null);
  const [conteudo, setConteudo] = useState<ConteudoCompactado | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const compactado = EXPLORADOR_ESCRITA_DISPONIVEL && ehCompactado(item.nome);
  useEffect(() => {
    const exe = invocadorExe();
    if (!exe) return;
    let vivo = true;
    exe(compactado ? "compactados_listar" : "explorador_previa", { caminho: item.caminho })
      .then(v => { if (vivo) { if (compactado) setConteudo(lerConteudo(v)); else setPrevia(lerPrevia(v)); setErro(null); } })
      .catch(e => { if (vivo) { setPrevia(null); setErro(typeof e === "string" ? e : "Não deu para ler o arquivo."); } });
    return () => { vivo = false; };
  }, [item.caminho, compactado]);
  return (
    <div className="h-56 shrink-0 overflow-auto border-t border-slate-100 bg-slate-50 p-3" aria-label={`Pré-visualização de ${item.nome}`}>
      <p className="mb-2 truncate text-xs text-slate-500"><span className="font-bold text-slate-700">{item.nome}</span> · {tamanhoLegivel(item.tamanho)} · {dataCurta(item.modificado)}</p>
      {erro && <p role="alert" className="text-xs text-red-700">{erro}</p>}
      {conteudo && (
        <ul aria-label={`Conteúdo de ${item.nome}`} className="space-y-0.5 font-mono text-[11px] text-slate-700">
          {conteudo.nomes.length === 0 && <li className="font-sans text-slate-500">Arquivo compactado vazio.</li>}
          {conteudo.nomes.map((n, k) => <li key={k} className="truncate">{n}</li>)}
          {conteudo.cortado && <li className="font-sans text-slate-400">Mostrando os primeiros 2.000 nomes.</li>}
        </ul>
      )}
      {previa?.tipo === "imagem" && <img src={`data:${previa.mime};base64,${previa.dados}`} alt={item.nome} className="mx-auto max-h-40 object-contain" />}
      {previa?.tipo === "texto" && (
        <pre className="whitespace-pre-wrap break-words font-mono text-[11px] text-slate-700">{previa.dados}{previa.cortado ? "\n…" : ""}</pre>
      )}
      {previa?.tipo === "grande" && <p className="text-xs text-slate-500">Imagem grande demais para pré-visualizar (mais de 8 MB).</p>}
      {previa?.tipo === "nenhum" && <p className="text-xs text-slate-500">Sem pré-visualização para este tipo de arquivo. Duplo clique abre.</p>}
    </div>
  );
}

/** Um painel do explorador: abas, caminho clicável, filtro e a lista da pasta da aba ativa. */
type Agir = (comando: string, args: Record<string, unknown>) => Promise<boolean>;
const botaoAcao = "inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-30";

function PainelExplorador({ painel, mudar, raizes, foco, aoFocar, classe = "flex", comPrevia, destino, recarga, agir, pedido, usarPedido, avisar, ocupado }: {
  painel: Painel; mudar: (p: Painel) => void; raizes: RaizExplorador[]; foco: boolean; aoFocar: () => void; classe?: string; comPrevia: boolean;
  destino: string | null; recarga: number; agir: Agir; pedido?: PedidoNaAba | null; usarPedido: (id: number) => void;
  avisar: (texto: string) => void; ocupado: boolean;
}) {
  const [resultado, setResultado] = useState<ResultadoPastaExplorador | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const [nomeNovo, setNomeNovo] = useState<string | null>(null); // não nulo enquanto renomeia o selecionado
  const aba = abaAtiva(painel);
  const caminho = aba.caminho;
  const chave = chavePastaExplorador(aba, versao, recarga);
  const pasta = pastaDaSolicitacao(resultado, chave);

  useEffect(() => {
    const exe = invocadorExe();
    if (!exe) return;
    let vivo = true;
    setCarregando(true);
    setSelecionado(null);
    setErro(null);
    exe("explorador_listar", { caminho })
      .then(v => { if (vivo) { setResultado({ chave, pasta: lerPasta(v) }); setErro(null); } })
      .catch(e => { if (vivo) { setResultado({ chave, pasta: null }); setErro(typeof e === "string" ? e : "Não deu para abrir esta pasta."); } })
      .finally(() => { if (vivo) setCarregando(false); });
    return () => { vivo = false; };
  }, [caminho, chave]);

  const abrirItem = async (item: ItemExplorador, naPasta = false) => {
    if (!pasta?.itens.some(i => i.caminho === item.caminho)) return;
    if (item.pasta && !naPasta) { mudar(navegar(painel, item.caminho)); setFiltro(""); return; }
    try {
      await invocadorExe()?.("arquivos_abrir", { caminho: item.caminho, naPasta });
    } catch (e) {
      setErro(typeof e === "string" ? e : "Não deu para abrir o arquivo.");
    }
  };

  // Aberto pelo menu de contexto do Windows (E020): na aba aberta para o pedido, seleciona o arquivo pelo caminho
  // completo quando a pasta certa chega, e consome o pedido.
  useEffect(() => {
    const achado = itemDoPedido(pasta?.itens ?? [], pedido, aba.id, new Set());
    if (achado && pedido) { setSelecionado(achado.caminho); usarPedido(pedido.id); }
  }, [pasta, pedido, aba.id, usarPedido]);

  const itens = filtrarItens(pasta?.itens ?? [], filtro);
  const pai = pasta && pasta.trilha.length > 1 ? pasta.trilha[pasta.trilha.length - 2] : null;
  const item = itens.find(i => i.caminho === selecionado) ?? null;
  const copiarOuMover = (comando: "explorador_copiar" | "explorador_mover") => item && destino && void agir(comando, { caminho: item.caminho, destino });
  const testar = async (caminho: string) => {
    try {
      const r = await invocadorExe()?.("compactados_testar", { caminho });
      avisar(typeof r === "string" ? r : "Teste feito.");
    } catch (e) {
      avisar(typeof e === "string" ? e : "Não deu para testar o arquivo.");
    }
  };
  const renomear = async () => {
    if (item && nomeNovo !== null && nomeNovo.trim() && nomeNovo.trim() !== item.nome && !(await agir("explorador_renomear", { caminho: item.caminho, nome: nomeNovo }))) return;
    setNomeNovo(null);
  };

  const tecla = (e: TecladoReact<HTMLDivElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "t") { e.preventDefault(); mudar(abrirAba(painel, caminho, novoId())); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "w") { e.preventDefault(); mudar(fecharAba(painel, painel.ativa)); }
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    if (ocupado && ["F2", "F5", "F6", "Delete"].includes(e.key)) { e.preventDefault(); return; }
    if (e.key === "Backspace" && pai) { e.preventDefault(); mudar(navegar(painel, pai.caminho)); }
    else if (EXPLORADOR_ESCRITA_DISPONIVEL && e.key === "F2" && item) { e.preventDefault(); setNomeNovo(item.nome); }
    else if (EXPLORADOR_ESCRITA_DISPONIVEL && (e.key === "F5" || e.key === "F6")) { e.preventDefault(); copiarOuMover(e.key === "F5" ? "explorador_copiar" : "explorador_mover"); }
    else if (EXPLORADOR_ESCRITA_DISPONIVEL && e.key === "Delete" && item) { e.preventDefault(); void agir("explorador_lixeira", { caminho: item.caminho }); }
  };

  return (
    <div onKeyDown={tecla} onMouseDown={aoFocar} onFocus={aoFocar}
      className={`${classe} min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-white ${foco ? "border-blue-300" : "border-slate-200"}`}>
      <div role="tablist" aria-label="Abas" className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 bg-slate-50 px-2 pt-2">
        {painel.abas.map(a => (
          <div key={a.id} className={`flex items-center rounded-t-lg text-xs ${a.id === painel.ativa ? "bg-white font-bold text-slate-800" : "text-slate-500"}`}>
            <button type="button" role="tab" aria-selected={a.id === painel.ativa} onClick={() => mudar({ ...painel, ativa: a.id })}
              className="flex max-w-40 items-center gap-1.5 truncate px-3 py-1.5"><Folder className="h-3.5 w-3.5 shrink-0" />{nomeDaPasta(a.caminho)}</button>
            {painel.abas.length > 1 && (
              <button type="button" onClick={() => mudar(fecharAba(painel, a.id))} aria-label={`Fechar a aba ${nomeDaPasta(a.caminho)}`}
                className="mr-1 rounded p-0.5 text-slate-400 hover:bg-slate-100"><X className="h-3 w-3" /></button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => mudar(abrirAba(painel, caminho, novoId()))} aria-label="Nova aba (Ctrl+T)" title="Nova aba (Ctrl+T)"
          className="rounded p-1 text-slate-400 hover:bg-slate-100"><Plus className="h-3.5 w-3.5" /></button>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-3 py-2">
        <select aria-label="Pasta raiz" value={pasta?.trilha[0]?.caminho ?? ""} onChange={e => mudar(navegar(painel, e.target.value))}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700">
          {raizes.map(r => <option key={r.caminho} value={r.caminho}>{r.nome}</option>)}
        </select>
        <button type="button" disabled={!pai} onClick={() => pai && mudar(navegar(painel, pai.caminho))} aria-label="Pasta de cima"
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
        <nav aria-label="Caminho" className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto text-xs text-slate-600">
          {pasta?.trilha.map((t, n) => (
            <span key={t.caminho} className="flex shrink-0 items-center">
              {n > 0 && <ChevronRight className="h-3 w-3 text-slate-300" />}
              <button type="button" onClick={() => mudar(navegar(painel, t.caminho))} className="rounded px-1 hover:bg-slate-100">{t.nome}</button>
            </span>
          ))}
        </nav>
        <input value={filtro} onChange={e => setFiltro(e.target.value)} placeholder="Filtrar" aria-label="Filtrar nesta pasta"
          className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none focus:border-blue-300" />
        <button type="button" onClick={() => setVersao(v => v + 1)} aria-label="Atualizar" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
          <RefreshCw className={`h-4 w-4 ${carregando ? "animate-spin" : ""}`} />
        </button>
      </div>
      {EXPLORADOR_ESCRITA_DISPONIVEL && item && (
        <fieldset disabled={ocupado} className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 px-3 py-1.5">
          <button type="button" disabled={!destino} onClick={() => copiarOuMover("explorador_copiar")} title="Copiar para o outro painel (F5)" className={botaoAcao}><Copy className="h-3.5 w-3.5" />Copiar</button>
          <button type="button" disabled={!destino} onClick={() => copiarOuMover("explorador_mover")} title="Mover para o outro painel (F6)" className={botaoAcao}><FolderInput className="h-3.5 w-3.5" />Mover</button>
          {!item.pasta && ehCompactado(item.nome) && (
            <button type="button" onClick={() => void agir("compactados_extrair", { caminho: item.caminho })} title="Extrair numa pasta nova ao lado"
              className={botaoAcao}><ArchiveRestore className="h-3.5 w-3.5" />Extrair</button>
          )}
          {!item.pasta && ehCompactado(item.nome) && (
            <button type="button" onClick={() => void testar(item.caminho)} title="Ler o arquivo inteiro e conferir se está íntegro"
              className={botaoAcao}><BadgeCheck className="h-3.5 w-3.5" />Testar</button>
          )}
          {(["zip", "7z"] as const).map(f => (
            <button key={f} type="button" onClick={() => void agir("compactados_compactar", { caminho: item.caminho, formato: f })}
              title={`Compactar num ${f.toUpperCase()} novo ao lado`} className={botaoAcao}><Archive className="h-3.5 w-3.5" />{f.toUpperCase()}</button>
          ))}
          <button type="button" onClick={() => setNomeNovo(item.nome)} title="Renomear (F2)" className={botaoAcao}><PencilLine className="h-3.5 w-3.5" />Renomear</button>
          <button type="button" onClick={() => void agir("explorador_lixeira", { caminho: item.caminho })} title="Mandar para a Lixeira do Windows (Delete)" className={botaoAcao}><Trash2 className="h-3.5 w-3.5" />Lixeira</button>
        </fieldset>
      )}
      {erro && <p role="alert" className="mx-3 mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{erro}</p>}
      <ul role="listbox" aria-label="Arquivos e pastas" className="min-h-0 flex-1 overflow-y-auto py-1 text-sm">
        {pasta && itens.length === 0 && <li className="px-4 py-3 text-xs text-slate-400">{filtro ? "Nada com esse nome aqui." : "Pasta vazia."}</li>}
        {itens.map(i => (
          <li key={i.caminho} role="option" aria-selected={selecionado === i.caminho}>
            {nomeNovo !== null && selecionado === i.caminho ? (
              <input autoFocus value={nomeNovo} onChange={e => setNomeNovo(e.target.value)} aria-label={`Novo nome de ${i.nome}`}
                onKeyDown={e => { e.stopPropagation(); if (e.key === "Enter") void renomear(); else if (e.key === "Escape") setNomeNovo(null); }}
                onBlur={() => setNomeNovo(null)} className="mx-2 my-0.5 w-[calc(100%-1rem)] rounded border border-blue-300 px-2 py-1 text-sm outline-none" />
            ) : <button type="button" onClick={() => setSelecionado(i.caminho)} onDoubleClick={() => void abrirItem(i)}
              onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); void abrirItem(i, e.ctrlKey || e.metaKey); } }}
              className={`grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 px-3 py-1.5 text-left ${selecionado === i.caminho ? "bg-blue-50 text-blue-800" : "text-slate-700 hover:bg-slate-50"}`}>
              <span className="flex min-w-0 items-center gap-2 truncate">
                {i.pasta ? <Folder className="h-4 w-4 shrink-0 text-amber-500" /> : <File className="h-4 w-4 shrink-0 text-slate-400" />}{i.nome}
              </span>
              <span className="text-xs text-slate-400">{i.pasta ? "" : tamanhoLegivel(i.tamanho)}</span>
              <span className="hidden text-xs text-slate-400 sm:inline">{dataCurta(i.modificado)}</span>
            </button>}
          </li>
        ))}
      </ul>
      {pasta?.cortada && <p className="border-t border-slate-100 px-3 py-1.5 text-[11px] text-slate-400">Mostrando os primeiros 5.000 itens.</p>}
      {comPrevia && (() => {
        return item && !item.pasta ? <PreviaArquivo key={item.caminho} item={item} /> : null;
      })()}
    </div>
  );
}

/**
 * Explorador de arquivos (SPEC-40 E019): abas e painel duplo sobre as pastas da pessoa, no NordTool para Windows, com
 * pré-visualização de imagens e textos do arquivo selecionado (parte 2) e copiar, mover, renomear e lixeira (parte 3). Duplo clique ou Enter abre; Ctrl+Enter mostra o arquivo na pasta; Ctrl+T e Ctrl+W abrem e fecham abas.
 */
export default function FerramentaExplorador() {
  const [raizes, setRaizes] = useState<RaizExplorador[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [paineis, setPaineis] = useState<Painel[]>([]);
  const [duplo, setDuplo] = useState(true);
  const [comPrevia, setComPrevia] = useState(true);
  const [foco, setFoco] = useState(0);
  const [recarga, setRecarga] = useState(0);
  const [feitas, setFeitas] = useState<AcaoExplorador[]>([]); // o que dá para desfazer nesta sessão, a mais nova primeiro
  const [aviso, setAviso] = useState<string | null>(null);
  const [menuWindows, setMenuWindows] = useState(false);
  const [params] = useSearchParams();
  const arquivoPedido = EXPLORADOR_ESCRITA_DISPONIVEL ? params.get("arquivo") ?? "" : "";
  const idPedido = Number(params.get("pedido") ?? "0");
  const [pedidoNaAba, setPedidoNaAba] = useState<PedidoNaAba | null>(null);
  const usados = useRef(new Set<number>());
  const [ocupado, setOcupado] = useState(false);
  const emCurso = useRef(false); // trava síncrona: dois cliques seguidos não disparam duas ações
  const iniciado = useRef(false);
  const exe = invocadorExe();

  useEffect(() => {
    if (!exe || iniciado.current) return;
    iniciado.current = true;
    exe("explorador_raizes").then(v => {
      const r = lerRaizes(v);
      setRaizes(r);
      if (r.length > 0) setPaineis([painelNovo(r[0].caminho, novoId()), painelNovo((r[2] ?? r[0]).caminho, novoId())]);
    }).catch(e => setErro(typeof e === "string" ? e : "Não deu para abrir o explorador."));
  }, [exe]);

  /** Copiar, mover, renomear ou lixeira (parte 3): o Exe confere e registra; a tela só guarda o que dá para desfazer. */
  const agir = useCallback<Agir>(async (comando, args) => {
    if (!EXPLORADOR_ESCRITA_DISPONIVEL) { setAviso(AVISO_EXPLORADOR_LEITURA); return false; }
    if (emCurso.current) { setAviso("Espere a ação em curso terminar, ou aperte Parar."); return false; }
    emCurso.current = true;
    setOcupado(true);
    try {
      const a = lerAcao(await exe?.(comando, args));
      if (a) {
        setAviso(`${a.resumo}. ${a.desfazivel ? "Ctrl+Z desfaz." : "Volta pela Lixeira do Windows."}`);
        if (a.desfazivel) setFeitas(f => [a, ...f].slice(0, 20));
      }
      setRecarga(n => n + 1);
      return true;
    } catch (e) {
      setAviso(typeof e === "string" ? e : "Não deu para fazer isso.");
      return false;
    } finally {
      emCurso.current = false;
      setOcupado(false);
    }
  }, [exe]);

  const desfazer = async () => {
    if (!EXPLORADOR_ESCRITA_DISPONIVEL || emCurso.current) return;
    const [a, ...resto] = feitas;
    if (!a) return;
    emCurso.current = true;
    setOcupado(true);
    try {
      await exe?.("ponte_desfazer", { id: a.id });
      setAviso(`Desfeito: ${a.resumo}.`);
      exe?.("compactados_menu_ligado").then(v => setMenuWindows(v === true)).catch(() => undefined);
    } catch (e) {
      setAviso(typeof e === "string" ? e : "Não deu para desfazer.");
    }
    emCurso.current = false;
    setOcupado(false);
    setFeitas(resto);
    setRecarga(n => n + 1);
  };

  useEffect(() => {
    if (EXPLORADOR_ESCRITA_DISPONIVEL) exe?.("compactados_menu_ligado").then(v => setMenuWindows(v === true)).catch(() => undefined);
  }, [exe]);

  // Pedido do menu de contexto: uma aba nova no primeiro painel, na pasta do arquivo, presa a este pedido.
  useEffect(() => {
    const pasta = pastaDoArquivo(arquivoPedido)?.pasta;
    if (!raizes || !pasta || !idPedido || usados.current.has(idPedido)) return;
    const aba = novoId();
    setPedidoNaAba({ id: idPedido, caminho: arquivoPedido, aba });
    setPaineis(ps => [painelNovo(pasta, aba), ...ps.slice(1)]);
  }, [raizes, arquivoPedido, idPedido]);
  const usarPedido = useCallback((id: number) => { usados.current.add(id); setPedidoNaAba(p => (p?.id === id ? null : p)); }, []);

  const alternarMenu = async () => {
    if (await agir("compactados_menu", { ligar: !menuWindows })) setMenuWindows(m => !m);
  };

  const mudarPainel = useCallback((n: number) => (p: Painel) => setPaineis(ps => ps.map((x, i) => (i === n ? p : x))), []);

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><FolderOpen className="h-6 w-6 text-blue-600" />Explorador de arquivos</h1>
          <p className="text-sm text-slate-600">O explorador abre as pastas do computador, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col gap-3 py-4"
      onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && (e.target as HTMLElement).tagName !== "INPUT") { e.preventDefault(); void desfazer(); } }}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><FolderOpen className="h-5 w-5 text-blue-600" />Explorador de arquivos</h1>
        <div className="flex items-center gap-2">
        <button type="button" disabled={!EXPLORADOR_ESCRITA_DISPONIVEL || !feitas.length} onClick={() => void desfazer()} title="Desfazer a última ação (Ctrl+Z)"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 disabled:opacity-30">
          <Undo2 className="h-4 w-4" />Desfazer
        </button>
        {EXPLORADOR_ESCRITA_DISPONIVEL && <button type="button" onClick={() => void alternarMenu()} aria-pressed={menuWindows}
          title="Abrir com o NordTool no menu de contexto dos ZIP, 7z, RAR e TAR (no Windows 11, em Mostrar mais opções)"
          className={`hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold lg:inline-flex ${menuWindows ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600"}`}>
          <MousePointerClick className="h-4 w-4" />Menu do Windows
        </button>}
        <button type="button" onClick={() => setComPrevia(v => !v)} aria-pressed={comPrevia} title="Pré-visualização do arquivo selecionado"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${comPrevia ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600"}`}>
          <Eye className="h-4 w-4" />Pré-visualização
        </button>
        <button type="button" onClick={() => setDuplo(d => !d)} aria-pressed={duplo} title="Painel duplo"
          className={`hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold md:inline-flex ${duplo ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600"}`}>
          <Columns2 className="h-4 w-4" />Painel duplo
        </button>
        </div>
      </div>
      {!EXPLORADOR_ESCRITA_DISPONIVEL && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">{AVISO_EXPLORADOR_LEITURA}</p>}
      {ocupado && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-800">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />Trabalhando…
          <button type="button" onClick={() => void exe?.("compactados_parar").catch(() => undefined)} className="ml-auto rounded-lg border border-blue-200 px-2 py-0.5 font-bold">Parar</button>
        </p>
      )}
      {aviso && <p role="status" className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">{aviso}</p>}
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {!raizes && !erro && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Carregando…</p>}
      {raizes && raizes.length === 0 && <p className="text-sm text-slate-500">Nenhuma das pastas da pessoa existe neste computador.</p>}
      {raizes && paineis.length > 0 && (
        <div className="flex min-h-0 flex-1 gap-3">
          {paineis.slice(0, duplo ? 2 : 1).map((p, n) => (
            <PainelExplorador key={n} painel={p} mudar={mudarPainel(n)} raizes={raizes} foco={foco === n} aoFocar={() => setFoco(n)}
              classe={n === 1 ? "hidden md:flex" : "flex"} comPrevia={comPrevia} recarga={recarga} agir={agir}
              destino={duplo && paineis[1 - n] ? abaAtiva(paineis[1 - n]).caminho : null} pedido={n === 0 ? pedidoNaAba : null} usarPedido={usarPedido} avisar={setAviso} ocupado={ocupado} />
          ))}
        </div>
      )}
    </div>
  );
}

import PainelOrquestracao from "@/react-app/components/lugia/PainelOrquestracao";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Bot, Check, CheckCheck, Copy, Crop, ExternalLink, FileText, Hammer, MessagesSquare, Image as ImageIcon, Loader2, MessageSquarePlus, PanelLeft, Paperclip, Pencil, Send, Sparkles, Square, Trash2, Users, X,
} from "lucide-react";

import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useCapturaLugia } from "@/react-app/hooks/useCapturaLugia";
import { lerArquivoBase64, lugiaDisponivel, lugiaService as servico, type AnexoEnvio, type ConversaResumo } from "@/react-app/services/LugiaService";
import {
  agruparModelos, lerModeloPreferido, MAX_ANEXOS, modeloInicial, recursosJanelaLateral, rotuloModelo, SITES_IA, rotuloProvedor, conversaSensivel, modelosDaConversa, salvarModeloPreferido, textoDaMensagem, validarArquivo,
  type MensagemTela, type ModeloIa,
} from "@/react-app/utils/lugia";
import {
  ehConversaComPessoa, ehMinha, filtrarConversas, indiceUltimaMinha, nomeDoOutro, OPCAO_PESSOA, souDono, statusLeitura, totalNaoLidas,
  type FiltroConversas, type PessoaLugia,
} from "@/react-app/utils/lugiaPessoa";
import {
  ASSISTENTE_LUGIA, assistentePorCodigo, autorDoBalao, avisoSemLogin, ehAssistenteHumano, faixaDaConversa, opcoesAssistente, type AssistenteLugia,
} from "@/react-app/utils/lugiaAssistente";
import { conectarTempoReal, conversaDaUrl } from "@/react-app/utils/lugiaTempoReal";

/**
 * Conversa com pessoa: reserva caso o canal em tempo real (v8) caia — confere de tempos em tempos se chegou
 * mensagem nova (sem IA, só o banco). Com o canal aberto, a conferência fica bem mais espaçada.
 */
const INTERVALO_ATUALIZAR_MS = 15_000;
const INTERVALO_COM_CANAL_MS = 60_000;

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);
const armazenamento = () => (typeof window === "undefined" ? undefined : window.localStorage);

interface AnexoLocal extends AnexoEnvio {
  chave: string;
}

/** Lugia: chat com Claude, ChatGPT e Gemini num lugar só, com histórico e anexos. */
export default function LugiaPage() {
  // Conversa e rascunho ficam guardados enquanto a pessoa vai a outra tela tirar um print.
  const captura = useCapturaLugia();
  const { usuario, pode } = useAuth();
  const adminLugia = pode("LUGIA", "ADMIN");
  const eu = usuario?.id ?? null;
  const { atualizarSessao, consumirPrints, prints } = captura;
  const [orquestrar, setOrquestrar] = useState(false);
  const [modelos, setModelos] = useState<ModeloIa[] | null>(null);
  // Modo Executar: o pedido vai para o agente Claude, que mexe no código do NordTool (só ADMIN do módulo).
  const [agenteDisponivel, setAgenteDisponivel] = useState(false);
  const [modo, setModo] = useState<"chat" | "agente">("chat");
  const [modelo, setModelo] = useState<string | null>(null);
  const [conversas, setConversas] = useState<ConversaResumo[]>([]);
  const [idConversa, setIdConversa] = useState<number | null>(captura.sessao.idConversa);
  const [mensagens, setMensagens] = useState<MensagemTela[]>([]);
  const [texto, setTexto] = useState(captura.sessao.rascunho);
  const [anexos, setAnexos] = useState<AnexoLocal[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [carregandoConversa, setCarregandoConversa] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [listaAberta, setListaAberta] = useState(false);
  const [editando, setEditando] = useState<{ id: number; titulo: string } | null>(null);
  // Lugia v5: conversa com uma pessoa (escolhida no seletor de modelo), sem passar por IA.
  const [pessoas, setPessoas] = useState<PessoaLugia[] | null>(null);
  const [idPessoa, setIdPessoa] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<FiltroConversas>("todas");
  // Lugia v6: "Falar com" a Lugia (IAs) ou um assistente humano da Central da Equipe, como o Rodolfo.
  const [assistentes, setAssistentes] = useState<AssistenteLugia[]>([]);
  const [assistente, setAssistente] = useState<string>(ASSISTENTE_LUGIA);
  const [ligando, setLigando] = useState<number | null>(null);
  const cancelar = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement>(null);
  const entradaArquivo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!lugiaDisponivel()) return;
    (async () => {
      try {
        servico.assistentes().then(setAssistentes).catch(() => setAssistentes([]));
        const [m, c] = await Promise.all([servico.modelos(), servico.conversas()]);
        setModelos(m.modelos);
        setAgenteDisponivel(m.agenteDisponivel);
        setModelo(modeloInicial(m.modelos, lerModeloPreferido(armazenamento())));
        setConversas(c);
      } catch (e) {
        setModelos([]);
        setErro(mensagem(e, "Não foi possível conectar à Lugia."));
      }
    })();
    return () => cancelar.current?.abort();
  }, []);

  // Voltando de um print: reabre a conversa que estava aberta.
  useEffect(() => {
    const id = captura.sessao.idConversa;
    if (!id || !lugiaDisponivel()) return;
    setCarregandoConversa(true);
    servico.mensagens(id)
      .then(setMensagens)
      .catch(e => setErro(mensagem(e, "Não foi possível abrir a conversa.")))
      .finally(() => setCarregandoConversa(false));
    // Só na montagem: depois disso a própria tela controla a conversa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { atualizarSessao({ rascunho: texto }); }, [texto, atualizarSessao]);
  useEffect(() => { atualizarSessao({ idConversa }); }, [idConversa, atualizarSessao]);

  // Prints marcados em outras telas entram como anexos da próxima mensagem.
  useEffect(() => {
    if (prints.length === 0) return;
    const novos = consumirPrints();
    setAnexos(atuais => {
      const cabem = Math.max(0, MAX_ANEXOS - atuais.length);
      if (novos.length > cabem) setErro(`No máximo ${MAX_ANEXOS} anexos por mensagem.`);
      return [...atuais, ...novos.slice(0, cabem).map(p => ({ chave: `${p.nome}-${Math.random()}`, nome: p.nome, mime: p.mime, base64: p.base64 }))];
    });
    const tela = novos[novos.length - 1]?.tela;
    if (tela) setTexto(atual => (atual.trim() ? atual : `Na tela ${tela}: `));
  }, [prints, consumirPrints]);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens]);

  const conversaAtual = useMemo(() => conversas.find(c => c.id === idConversa) ?? null, [conversas, idConversa]);
  // SPEC-10 E03: numa conversa com anexo (agora ou antes), quem não recebe dado pessoal sai do seletor.
  const sensivel = conversaSensivel({ marcada: conversaAtual?.dadoSensivel, mensagens, anexosNaTela: anexos.length });
  const { visiveis: modelosVisiveis, escondidos } = useMemo(() => modelosDaConversa(modelos ?? [], sensivel), [modelos, sensivel]);
  const grupos = useMemo(() => agruparModelos(modelosVisiveis), [modelosVisiveis]);
  useEffect(() => {
    if (modelo && modelo !== OPCAO_PESSOA && modelos?.some(m => m.id === modelo) && !modelosVisiveis.some(m => m.id === modelo)) {
      setModelo(modelosVisiveis[0]?.id ?? null);
    }
  }, [modelo, modelos, modelosVisiveis]);
  const opcoesFalar = useMemo(() => opcoesAssistente(assistentes), [assistentes]);
  const assistenteNovo = idConversa == null && ehAssistenteHumano(assistente) ? assistentePorCodigo(assistentes, assistente) ?? null : null;
  // Conversa aberta com pessoa, ou conversa nova com o Rodolfo (v6) ou com "Conversar com uma pessoa" escolhido.
  const comPessoa = conversaAtual ? ehConversaComPessoa(conversaAtual) : idConversa == null && (assistenteNovo != null || modelo === OPCAO_PESSOA);
  const faixa = conversaAtual ? faixaDaConversa(conversaAtual, eu, assistentes) : null;
  const naoLidas = totalNaoLidas(conversas);
  const visiveis = filtrarConversas(conversas, filtro);
  const executando = modo === "agente" && agenteDisponivel && !comPessoa;
  const ultimaMinha = comPessoa ? indiceUltimaMinha(mensagens, eu) : -1;

  const carregarPessoas = useCallback(() => {
    if (pessoas !== null) return;
    servico.pessoas()
      .then(lista => { setPessoas(lista); setIdPessoa(atual => atual ?? lista[0]?.id ?? null); })
      .catch(e => { setPessoas([]); setErro(mensagem(e, "Não foi possível carregar as pessoas.")); });
  }, [pessoas]);

  const escolherModelo = (id: string) => {
    setModelo(id);
    // "Conversar com uma pessoa" não vira o modelo preferido: a próxima conversa com IA continua no de sempre.
    if (id === OPCAO_PESSOA) carregarPessoas();
    else salvarModeloPreferido(armazenamento(), id);
  };

  // Lugia v8: a mensagem do outro lado chega na hora pelo canal em tempo real.
  const [aoVivo, setAoVivo] = useState(false);
  const conversaAbertaRef = useRef<{ id: number | null; comPessoa: boolean }>({ id: null, comPessoa: false });
  conversaAbertaRef.current = { id: idConversa, comPessoa };
  useEffect(() => {
    if (!lugiaDisponivel()) return;
    return conectarTempoReal({
      abrir: sinal => servico.abrirEventos(sinal),
      aoMudarEstado: setAoVivo,
      aoMensagem: ({ idConversa: id }) => {
        servico.conversas().then(setConversas).catch(() => undefined);
        const aberta = conversaAbertaRef.current;
        if (aberta.id === id) {
          servico.mensagens(id)
            .then(novas => setMensagens(atuais => (JSON.stringify(atuais) === JSON.stringify(novas) ? atuais : novas)))
            .catch(() => undefined);
        }
      },
    });
  }, []);

  // Veio da notificação (/lugia?conversa=40): abre a conversa avisada.
  const pedidaNaUrl = useRef(typeof window === "undefined" ? null : conversaDaUrl(window.location.search));
  useEffect(() => {
    const id = pedidaNaUrl.current;
    if (id == null || !lugiaDisponivel() || modelos === null) return;
    pedidaNaUrl.current = null;
    void abrirConversaRef.current?.(id);
  }, [modelos]);

  // Reserva: se o canal cair, a mensagem do outro lado ainda chega sem recarregar a tela.
  useEffect(() => {
    if (!lugiaDisponivel() || enviando) return;
    const temPessoa = conversas.some(ehConversaComPessoa);
    if (!temPessoa && !comPessoa) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      servico.conversas().then(setConversas).catch(() => undefined);
      if (idConversa != null && comPessoa) {
        servico.mensagens(idConversa)
          .then(novas => setMensagens(atuais => (JSON.stringify(atuais) === JSON.stringify(novas) ? atuais : novas)))
          .catch(() => undefined);
      }
    }, aoVivo ? INTERVALO_COM_CANAL_MS : INTERVALO_ATUALIZAR_MS);
    return () => window.clearInterval(id);
  }, [conversas, comPessoa, idConversa, enviando, aoVivo]);

  const novaConversa = () => {
    if (enviando) return;
    setIdConversa(null);
    setMensagens([]);
    setErro(null);
    setListaAberta(false);
  };

  const abrirConversa = useCallback(async (id: number) => {
    if (enviando || carregandoConversa) return;
    setListaAberta(false);
    setErro(null);
    setIdConversa(id);
    setCarregandoConversa(true);
    // Abrindo conversa com IA depois de escolher "pessoa": volta ao modelo de sempre.
    if (modelo === OPCAO_PESSOA && !ehConversaComPessoa(conversas.find(c => c.id === id)) && modelos) {
      setModelo(modeloInicial(modelos, lerModeloPreferido(armazenamento())));
    }
    try {
      setMensagens(await servico.mensagens(id));
      // Abrir conta como leitura: zera o contador desta conversa na lista.
      setConversas(l => l.map(c => (c.id === id && c.naoLidas ? { ...c, naoLidas: 0 } : c)));
    } catch (e) {
      setErro(mensagem(e, "Não foi possível abrir a conversa."));
    } finally {
      setCarregandoConversa(false);
    }
  }, [enviando, carregandoConversa, modelo, modelos, conversas]);
  const abrirConversaRef = useRef<typeof abrirConversa | null>(null);
  abrirConversaRef.current = abrirConversa;

  const excluirConversa = async (id: number) => {
    if (!window.confirm("Excluir esta conversa?")) return;
    try {
      await servico.excluir(id);
      setConversas(l => l.filter(c => c.id !== id));
      if (id === idConversa) novaConversa();
    } catch (e) {
      setErro(mensagem(e, "Não foi possível excluir a conversa."));
    }
  };

  const salvarTitulo = async () => {
    if (!editando) return;
    const titulo = editando.titulo.trim();
    setEditando(null);
    if (!titulo) return;
    try {
      await servico.renomear(editando.id, titulo);
      setConversas(l => l.map(c => (c.id === editando.id ? { ...c, titulo } : c)));
    } catch (e) {
      setErro(mensagem(e, "Não foi possível renomear a conversa."));
    }
  };

  const anexar = async (arquivos: FileList | null) => {
    if (!arquivos) return;
    let total = anexos.length;
    for (const arquivo of Array.from(arquivos)) {
      const problema = validarArquivo(arquivo, total);
      if (problema) {
        setErro(problema);
        continue;
      }
      total++;
      try {
        const base64 = await lerArquivoBase64(arquivo);
        setAnexos(l => [...l, { chave: `${arquivo.name}-${arquivo.lastModified}-${Math.random()}`, nome: arquivo.name, mime: arquivo.type, base64 }]);
      } catch (e) {
        setErro(mensagem(e, `Não foi possível ler ${arquivo.name}.`));
      }
    }
    if (entradaArquivo.current) entradaArquivo.current.value = "";
  };

  const enviar = async (evento?: FormEvent) => {
    evento?.preventDefault();
    if (carregandoConversa) return;
    if (comPessoa) {
      await enviarParaPessoa();
      return;
    }
    const executar = executando;
    if (enviando || (!executar && !modelo) || (!texto.trim() && anexos.length === 0)) return;
    const provedor = executar ? "agente" : modelos?.find(m => m.id === modelo)?.provedor;
    const daVez: MensagemTela = {
      papel: "usuario",
      partes: [
        ...anexos.map(a => (a.mime === "application/pdf" ? { tipo: "pdf" as const, nome: a.nome } : { tipo: "imagem" as const, nome: a.nome, mime: a.mime })),
        ...(texto.trim() ? [{ tipo: "texto" as const, texto }] : []),
      ],
    };
    const pedido = {
      idConversa: idConversa ?? undefined,
      ...(executar ? { modo: "agente" as const } : { modelo: modelo ?? undefined, modo: "chat" as const }),
      texto,
      anexos: anexos.map(({ nome, mime, base64 }) => ({ nome, mime, base64 })),
    };
    setMensagens(l => [...l, daVez, { papel: "assistente", provedor, partes: [{ tipo: "texto", texto: "" }] }]);
    setTexto("");
    setAnexos([]);
    setErro(null);
    setEnviando(true);

    const controle = new AbortController();
    cancelar.current = controle;
    const acrescentar = (delta: string) =>
      setMensagens(l => {
        const copia = [...l];
        const ultima = copia[copia.length - 1];
        copia[copia.length - 1] = { ...ultima, partes: [{ tipo: "texto", texto: textoDaMensagem(ultima) + delta }] };
        return copia;
      });
    const registrarPasso = (passo: string) =>
      setMensagens(l => {
        const copia = [...l];
        const ultima = copia[copia.length - 1];
        copia[copia.length - 1] = { ...ultima, passos: [...(ultima.passos ?? []), passo].slice(-6) };
        return copia;
      });

    try {
      await servico.conversar(pedido, {
        onConversa: id => {
          if (!idConversa) {
            setIdConversa(id);
            const titulo = texto.trim().replace(/\s+/g, " ").slice(0, 60) || anexos[0]?.nome || "Nova conversa";
            setConversas(l => [{ id, titulo, atualizadaEm: new Date().toISOString() }, ...l.filter(c => c.id !== id)]);
          }
        },
        onTexto: acrescentar,
        onFerramenta: registrarPasso,
        onProvedor: id =>
          setMensagens(l => {
            const copia = [...l];
            copia[copia.length - 1] = { ...copia[copia.length - 1], provedor: id };
            return copia;
          }),
        onErro: m => setErro(m),
      }, controle.signal);
    } catch (e) {
      if (!controle.signal.aborted) setErro(mensagem(e, "Não foi possível enviar a mensagem."));
    } finally {
      setEnviando(false);
      cancelar.current = null;
      setMensagens(l => l.map(m => (m.passos ? { ...m, passos: undefined } : m)));
      // Resposta vazia (erro antes do primeiro texto) não fica como balão em branco.
      setMensagens(l => (l.length && l[l.length - 1].papel === "assistente" && !textoDaMensagem(l[l.length - 1]) ? l.slice(0, -1) : l));
    }
  };

  /** Lugia v6 (ADMIN): liga a ficha do assistente ao login escolhido. */
  const ligarAssistente = async (codigo: string) => {
    if (ligando == null) return;
    try {
      const atualizado = await servico.ligarAssistente(codigo, ligando);
      setAssistentes(l => l.map(a => (a.codigo === codigo && atualizado ? atualizado : a)));
      setLigando(null);
    } catch (e) {
      setErro(mensagem(e, "Não foi possível ligar o login."));
    }
  };

  /** Lugia v5/v6: grava a mensagem na conversa com a pessoa (ou com o Rodolfo); nenhuma IA responde. */
  const enviarParaPessoa = async () => {
    const nova = idConversa == null;
    if (enviando || (nova && !assistenteNovo && idPessoa == null) || (nova && assistenteNovo && !assistenteNovo.disponivel)
      || (!texto.trim() && anexos.length === 0)) return;
    const pessoa = assistenteNovo ? null : pessoas?.find(p => p.id === idPessoa);
    const daVez: MensagemTela = {
      papel: "pessoa", idAutor: eu, nmAutor: usuario?.nome ?? null,
      partes: [
        ...anexos.map(a => (a.mime === "application/pdf" ? { tipo: "pdf" as const, nome: a.nome } : { tipo: "imagem" as const, nome: a.nome, mime: a.mime })),
        ...(texto.trim() ? [{ tipo: "texto" as const, texto }] : []),
      ],
    };
    const pedido = {
      ...(!nova ? { idConversa: idConversa ?? undefined } : assistenteNovo ? { assistente: assistenteNovo.codigo } : { idPessoa: idPessoa ?? undefined }),
      texto,
      anexos: anexos.map(({ nome, mime, base64 }) => ({ nome, mime, base64 })),
    };
    setMensagens(l => [...l, daVez]);
    setTexto("");
    setAnexos([]);
    setErro(null);
    setEnviando(true);
    let id = idConversa;
    try {
      await servico.conversar(pedido, {
        onConversa: recebido => { id = recebido; if (nova) setIdConversa(recebido); },
        onTexto: () => undefined,
        onErro: m => setErro(m),
      });
      if (nova && id != null && (pessoa || assistenteNovo)) {
        const nome = assistenteNovo ? assistenteNovo.nome : pessoa?.nome ?? "";
        const titulo = `${nome} · ${texto.trim().replace(/\s+/g, " ").slice(0, 60) || anexos[0]?.nome || "Nova conversa"}`;
        setConversas(l => [{
          id: id as number, titulo, atualizadaEm: new Date().toISOString(), idDono: eu, nmDono: usuario?.nome ?? null,
          idPessoa: pessoa?.id ?? -1, nmPessoa: pessoa?.nome ?? nome, naoLidas: 0, assistente: assistenteNovo?.codigo ?? null,
        }, ...l.filter(c => c.id !== id)]);
      }
      if (id != null) setMensagens(await servico.mensagens(id));
      servico.conversas().then(setConversas).catch(() => undefined);
    } catch (e) {
      setErro(mensagem(e, "Não foi possível enviar a mensagem."));
      setMensagens(l => l.filter(m => m !== daVez));
      setTexto(atual => atual || pedido.texto);
    } finally {
      setEnviando(false);
    }
  };

  const teclaNoTexto = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void enviar();
    }
  };

  if (!lugiaDisponivel()) {
    return (
      <div className="mx-auto max-w-3xl">
        <CabecalhoPagina icone={Sparkles} titulo="Lugia" subtitulo="Claude, ChatGPT e Gemini num lugar só" />
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800" role="status">
          A Lugia ainda não foi configurada neste ambiente (defina VITE_LUGIA_BASE_URL no build).
        </p>
      </div>
    );
  }

  const listaConversas = (
    <nav aria-label="Conversas" className="flex h-full flex-col gap-2">
      <button type="button" onClick={novaConversa} disabled={enviando}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
        <MessageSquarePlus className="h-4 w-4" /> Nova conversa
      </button>
      <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Quais conversas mostrar">
        {([["todas", "Todas"], ["pessoas", "Com pessoas"]] as const).map(([valor, rotulo]) => (
          <button key={valor} type="button" role="radio" aria-checked={filtro === valor} onClick={() => setFiltro(valor)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold ${
              filtro === valor ? "bg-slate-800 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
            {rotulo}
            {valor === "pessoas" && naoLidas > 0 && <span className="rounded-full bg-red-600 px-1.5 text-[10px] text-white" aria-label={`${naoLidas} não lidas`}>{naoLidas}</span>}
          </button>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-slate-500" role="status" aria-label="Mensagens em tempo real">
        <span className={`h-2 w-2 rounded-full ${aoVivo ? "bg-emerald-500" : "bg-slate-300"}`} aria-hidden="true" />
        {aoVivo ? "Mensagens chegando na hora" : "Reconectando… as mensagens chegam a cada 15 s"}
      </p>
      <p className="mt-2 px-1 text-[11px] font-extrabold uppercase tracking-widest text-slate-400">Histórico</p>
      <ul className="-mx-1 flex-1 space-y-1 overflow-y-auto px-1">
        {visiveis.length === 0 && (
          <li className="px-2 py-1 text-sm text-slate-400">
            {filtro === "pessoas" ? "Nenhuma conversa com pessoas. Em Nova conversa, escolha “Conversar com uma pessoa” no lugar do modelo." : "Nenhuma conversa ainda."}
          </li>
        )}
        {visiveis.map(c => (
          <li key={c.id} className={`group flex items-center gap-1 rounded-xl ${c.id === idConversa ? "bg-blue-50" : "hover:bg-slate-100"}`}>
            {editando?.id === c.id ? (
              <input autoFocus value={editando.titulo} maxLength={200} aria-label="Título da conversa"
                onChange={e => setEditando({ id: c.id, titulo: e.target.value })}
                onBlur={() => void salvarTitulo()}
                onKeyDown={e => { if (e.key === "Enter") void salvarTitulo(); if (e.key === "Escape") setEditando(null); }}
                className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1.5 text-sm" />
            ) : (
              <button type="button" onClick={() => void abrirConversa(c.id)}
                className={`min-w-0 flex-1 px-3 py-2 text-left text-sm ${c.id === idConversa || (c.naoLidas ?? 0) > 0 ? "font-bold text-blue-700" : "text-slate-700"}`}>
                <span className="flex items-center gap-1.5">
                  {ehConversaComPessoa(c) && <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />}
                  <span className="truncate">{c.titulo}</span>
                  {(c.naoLidas ?? 0) > 0 && (
                    <span className="ml-auto shrink-0 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white" aria-label={`${c.naoLidas} não lidas`}>{c.naoLidas}</span>
                  )}
                </span>
                {ehConversaComPessoa(c) && (
                  <span className="block truncate text-[11px] font-normal text-slate-400">
                    com {c.assistente && souDono(c, eu) ? assistentePorCodigo(assistentes, c.assistente)?.nome ?? nomeDoOutro(c, eu) : nomeDoOutro(c, eu)}
                  </span>
                )}
              </button>
            )}
            {souDono(c, eu) && <>
            <button type="button" aria-label="Renomear conversa" onClick={() => setEditando({ id: c.id, titulo: c.titulo })}
              className="rounded-lg p-1.5 text-slate-400 opacity-100 hover:text-slate-700 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button type="button" aria-label="Excluir conversa" onClick={() => void excluirConversa(c.id)}
              className="mr-1 rounded-lg p-1.5 text-slate-400 opacity-100 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            </>}
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <div className="mx-auto flex h-[calc(100dvh-7rem)] flex-col">
      <CabecalhoPagina icone={Sparkles} titulo="Lugia" subtitulo="Claude, ChatGPT e Gemini num lugar só"
        acoes={<>
          <button type="button" aria-pressed={orquestrar} onClick={() => setOrquestrar(v => !v)} disabled={enviando}
            className="rounded-xl bg-blue-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">
            {orquestrar ? "Voltar ao chat" : "Orquestrar"}
          </button>
          {/* As próprias contas (assinaturas) não podem ser usadas pela API nem embutidas: abre o site numa janela ao lado. */}
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Abrir com a sua conta">
            <span className="hidden text-xs font-semibold text-slate-400 lg:inline">Com a sua conta:</span>
            {SITES_IA.map(s => (
              <button key={s.id} type="button" title={`Abrir o ${s.nome} numa janela ao lado, com a sua conta`}
                onClick={() => window.open(s.url, `lugia-${s.id}`, recursosJanelaLateral(window.screen.availWidth, window.screen.availHeight))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                {s.nome} <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setListaAberta(v => !v)} aria-expanded={listaAberta} aria-controls="lugia-conversas"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 md:hidden">
            <PanelLeft className="h-4 w-4" /> Conversas
            {naoLidas > 0 && <span className="rounded-full bg-red-600 px-1.5 text-[10px] text-white" aria-label={`${naoLidas} não lidas`}>{naoLidas}</span>}
          </button>
        </>} />

      {orquestrar ? <PainelOrquestracao /> : (
      <div className="flex min-h-0 flex-1 gap-4">
        <aside id="lugia-conversas" className={`${listaAberta ? "fixed inset-x-4 bottom-4 top-24 z-30 shadow-xl" : "hidden"} rounded-2xl border border-slate-200 bg-white p-3 md:static md:z-auto md:block md:w-64 md:shrink-0 md:shadow-sm`}>
          {listaAberta && (
            <button type="button" aria-label="Fechar conversas" onClick={() => setListaAberta(false)} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:text-slate-700 md:hidden">
              <X className="h-4 w-4" />
            </button>
          )}
          {listaConversas}
        </aside>

        <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
          {conversaAtual && ehConversaComPessoa(conversaAtual) && (
            <p className="flex items-center gap-2 border-b border-slate-200 px-4 py-2 text-sm text-slate-600">
              <Users className="h-4 w-4 text-slate-400" aria-hidden />
              {faixa
                ? <span>{faixa}</span>
                : <span>Conversa com <strong className="text-slate-800">{nomeDoOutro(conversaAtual, eu)}</strong>. As mensagens não passam por nenhuma IA.</span>}
            </p>
          )}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
            {carregandoConversa && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Abrindo conversa…</p>}
            {!carregandoConversa && mensagens.length === 0 && assistenteNovo && (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center animate-surgir">
                <div className="rounded-2xl p-4" style={{ backgroundColor: `${assistenteNovo.cor ?? "#334155"}1a` }}>
                  <Users className="h-8 w-8" style={{ color: assistenteNovo.cor ?? "#334155" }} />
                </div>
                <p className="text-lg font-bold text-slate-800">Falar com {assistenteNovo.nome}</p>
                <p className="max-w-md text-sm text-slate-500">
                  {assistenteNovo.cargo ? `${assistenteNovo.cargo}. ` : ""}A mensagem vai para {assistenteNovo.nome}, que responde aqui mesmo, nesta conversa. Nenhuma IA é chamada.
                </p>
              </div>
            )}
            {!carregandoConversa && mensagens.length === 0 && comPessoa && !assistenteNovo && (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center animate-surgir">
                <div className="rounded-2xl bg-blue-50 p-4"><Users className="h-8 w-8 text-blue-600" /></div>
                <p className="text-lg font-bold text-slate-800">Conversar com uma pessoa</p>
                <p className="max-w-md text-sm text-slate-500">Escolha a pessoa abaixo e escreva. A conversa fica aqui na Lugia, para você e para ela; ela vê quando abrir a Lugia, e você vê quando ela leu. Nenhuma IA responde nesta conversa.</p>
              </div>
            )}
            {!carregandoConversa && mensagens.length === 0 && !comPessoa && (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center animate-surgir">
                <div className="rounded-2xl bg-blue-50 p-4"><Bot className="h-8 w-8 text-blue-600" /></div>
                <p className="text-lg font-bold text-slate-800">Como posso ajudar?</p>
                <p className="max-w-md text-sm text-slate-500">Escolha o modelo abaixo e converse. No Automático, a Lugia troca sozinha entre as IAs gratuitas quando uma atinge o limite. Dá para anexar fotos e PDFs (termos, comprovantes, plantas) e trocar de IA no meio da conversa.</p>
              </div>
            )}
            {mensagens.map((m, i) => (
              <Balao key={i} mensagem={m} modelos={modelos} minha={ehMinha(m, eu)} autor={m.papel === "pessoa" ? autorDoBalao(m, assistentes) : undefined}
                cor={m.assistente ? assistentePorCodigo(assistentes, m.assistente)?.cor ?? undefined : undefined} digitando={enviando && i === mensagens.length - 1 && m.papel === "assistente"}
                leitura={i === ultimaMinha && m.criadaEm ? statusLeitura(m.criadaEm, conversaAtual?.lidaPeloOutroEm) : undefined} />
            ))}
            <div ref={fim} />
          </div>

          {erro && (
            <p role="alert" className="mx-4 mb-2 flex items-start justify-between gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              <span>{erro}</span>
              <button type="button" aria-label="Fechar aviso" onClick={() => setErro(null)}><X className="h-4 w-4" /></button>
            </p>
          )}

          <form onSubmit={e => void enviar(e)} className="border-t border-slate-200 p-3 sm:p-4">
            {anexos.length > 0 && (
              <ul className="mb-2 flex flex-wrap gap-2">
                {anexos.map(a => (
                  <li key={a.chave} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-1 pl-2 pr-1 text-xs text-slate-700">
                    {a.mime === "application/pdf"
                      ? <FileText className="h-3.5 w-3.5 text-red-600" />
                      : <img src={`data:${a.mime};base64,${a.base64}`} alt="" className="h-7 w-10 rounded object-cover object-left-top ring-1 ring-slate-200" />}
                    <span className="max-w-[10rem] truncate">{a.nome}</span>
                    <button type="button" aria-label={`Remover ${a.nome}`} onClick={() => setAnexos(l => l.filter(x => x.chave !== a.chave))} className="rounded p-0.5 hover:bg-slate-200">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {idConversa == null && opcoesFalar.length > 1 && (
              <div className="mb-2 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Falar com">
                <span className="text-xs font-semibold text-slate-500">Falar com</span>
                {opcoesFalar.map(o => (
                  <button key={o.codigo} type="button" role="radio" aria-checked={assistente === o.codigo} onClick={() => setAssistente(o.codigo)} disabled={enviando}
                    title={o.cargo ?? undefined}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      assistente === o.codigo ? "bg-blue-600 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                    {o.codigo === ASSISTENTE_LUGIA ? <Sparkles className="h-3.5 w-3.5" /> : <Users className="h-3.5 w-3.5" />} {o.nome}
                  </button>
                ))}
              </div>
            )}
            {assistenteNovo && !assistenteNovo.disponivel && (
              <div className="mb-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800" role="status">
                <p>{avisoSemLogin(assistenteNovo.nome, adminLugia)}</p>
                {adminLugia && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <select value={ligando ?? ""} onChange={e => setLigando(Number(e.target.value) || null)} onFocus={carregarPessoas}
                      aria-label={`Login que responde como ${assistenteNovo.nome}`} className="min-w-0 max-w-full rounded-lg border border-amber-200 bg-white px-2 py-1.5 text-xs text-slate-700">
                      <option value="">Escolha o login…</option>
                      {pessoas?.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                    </select>
                    <button type="button" onClick={() => void ligarAssistente(assistenteNovo.codigo)} disabled={ligando == null}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white hover:bg-amber-700 disabled:opacity-50">
                      Ligar login
                    </button>
                  </div>
                )}
              </div>
            )}
            {agenteDisponivel && !comPessoa && (
              <div className="mb-2 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Modo da Lugia">
                {([["chat", "Conversar", MessagesSquare], ["agente", "Executar no NordTool", Hammer]] as const).map(([valor, rotulo, Icone]) => (
                  <button key={valor} type="button" role="radio" aria-checked={modo === valor} onClick={() => setModo(valor)} disabled={enviando}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      modo === valor ? "bg-slate-800 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                    <Icone className="h-3.5 w-3.5" /> {rotulo}
                  </button>
                ))}
                {modo === "agente" && (
                  <span className="text-xs text-slate-500">O agente Claude muda o código, abre o PR para develop e faz o merge quando o CI passar. Pode levar alguns minutos.</span>
                )}
              </div>
            )}
            <textarea value={texto} onChange={e => setTexto(e.target.value)} onKeyDown={teclaNoTexto} rows={2} maxLength={100_000}
              placeholder={comPessoa
                ? "Escreva para a pessoa (Enter envia, Shift+Enter quebra linha)"
                : executando
                ? "Diga o que mudar no NordTool (dica: anexe um print da tela)"
                : modelos?.length === 0 ? "Nenhum modelo disponível." : "Escreva sua mensagem (Enter envia, Shift+Enter quebra linha)"}
              aria-label={comPessoa ? "Mensagem para a pessoa" : "Mensagem para a Lugia"} disabled={carregandoConversa || (!comPessoa && !executando && !modelo)}
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-blue-400 disabled:bg-slate-50" />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {!executando && !(conversaAtual && ehConversaComPessoa(conversaAtual)) && !assistenteNovo && <select value={modelo ?? ""} onChange={e => escolherModelo(e.target.value)} disabled={modelos === null || enviando || (modelos.length === 0 && idConversa != null)} aria-label="Modelo de IA"
                className="min-w-0 max-w-full flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:flex-none">
                {modelos === null && <option value="">Carregando modelos…</option>}
                {modelos?.length === 0 && <option value="">Nenhum modelo de IA</option>}
                {grupos.map(g => (
                  <optgroup key={g.provedor} label={rotuloProvedor(g.provedor, modelos)}>
                    {g.modelos.map(m => <option key={m.id} value={m.id}>{rotuloModelo(m)}</option>)}
                  </optgroup>
                ))}
                {/* Lugia v5: só numa conversa nova; numa conversa com IA, a pessoa não entra. */}
                {idConversa == null && modelos !== null && (
                  <optgroup label="Pessoas">
                    <option value={OPCAO_PESSOA}>Conversar com uma pessoa</option>
                  </optgroup>
                )}
              </select>}
              {escondidos > 0 && !executando && !comPessoa && (
                <p className="w-full text-xs text-slate-500">
                  {escondidos === 1 ? "1 modelo fica" : `${escondidos} modelos ficam`} de fora porque esta conversa tem anexo, e esses modelos não recebem dados pessoais.{" "}
                  {idConversa != null && <button type="button" onClick={novaConversa} disabled={enviando} className="font-semibold text-blue-600 hover:underline disabled:opacity-50">Abrir uma conversa nova</button>}
                </p>
              )}
              {comPessoa && idConversa == null && !assistenteNovo && (
                <select value={idPessoa ?? ""} onChange={e => setIdPessoa(Number(e.target.value) || null)} disabled={!pessoas?.length || enviando} aria-label="Pessoa"
                  className="min-w-0 max-w-full flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:flex-none">
                  {pessoas === null && <option value="">Carregando pessoas…</option>}
                  {pessoas?.length === 0 && <option value="">Ninguém disponível</option>}
                  {pessoas?.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select>
              )}
              <input ref={entradaArquivo} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" onChange={e => void anexar(e.target.files)} />
              <button type="button" onClick={() => entradaArquivo.current?.click()} disabled={enviando} aria-label="Anexar imagem ou PDF"
                className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                <Paperclip className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => captura.iniciar("escolher")} disabled={enviando || anexos.length >= MAX_ANEXOS}
                title="Vá até a tela do app, marque a área e o print volta para cá"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                <Crop className="h-4 w-4" /> Print do app
              </button>
              <div className="ml-auto">
                {enviando ? (
                  <button type="button" onClick={() => cancelar.current?.abort()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">
                    <Square className="h-4 w-4" /> Parar
                  </button>
                ) : (
                  <button type="submit" disabled={carregandoConversa || (comPessoa
                    ? idConversa == null && (assistenteNovo ? !assistenteNovo.disponivel : idPessoa == null)
                    : !executando && !modelo) || (!texto.trim() && anexos.length === 0)}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                    <Send className="h-4 w-4" /> Enviar
                  </button>
                )}
              </div>
            </div>
          </form>
        </section>
      </div>
      )}
    </div>
  );
}

function Balao({ mensagem: m, minha, digitando, leitura, autor, cor, modelos }: {
  mensagem: MensagemTela; minha: boolean; digitando: boolean; leitura?: "enviada" | "lida"; autor?: string; cor?: string;
  /** Para o rótulo de um provedor ligado só por configuração (SPEC-10 E02). */
  modelos: ModeloIa[] | null;
}) {
  const [copiado, setCopiado] = useState(false);
  const texto = textoDaMensagem(m);
  const doUsuario = minha;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1500);
    } catch {
      // Sem permissão de área de transferência: nada a fazer.
    }
  };
  return (
    <div className={`flex ${doUsuario ? "justify-end" : "justify-start"} animate-entrada`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${doUsuario ? "bg-blue-600 text-white" : "border border-slate-200 bg-slate-50 text-slate-800"}`}>
        {!doUsuario && m.papel === "pessoa" && (
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-500">
            {cor && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cor }} aria-hidden />}
            {autor ?? m.nmAutor ?? "Pessoa"}
          </p>
        )}
        {!doUsuario && m.provedor && (
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{rotuloProvedor(m.provedor, modelos)}</p>
        )}
        {m.partes.filter(p => p.tipo !== "texto").map((p, i) => (
          <p key={i} className={`mb-1 flex items-center gap-1.5 text-xs ${doUsuario ? "text-blue-100" : "text-slate-500"}`}>
            {p.tipo === "pdf" ? <FileText className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
            {"nome" in p && p.nome ? p.nome : p.tipo === "pdf" ? "PDF" : "Imagem"}
          </p>
        ))}
        {texto && <div className="whitespace-pre-wrap break-words leading-relaxed">{texto}</div>}
        {m.passos && m.passos.length > 0 && (
          <ul className="mt-2 space-y-0.5 border-l-2 border-slate-200 pl-2 font-mono text-[11px] text-slate-500" aria-label="Passos da resposta">
            {m.passos.map((passo, i) => <li key={i} className="truncate">{passo}</li>)}
          </ul>
        )}
        {digitando && !texto && (
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-label="Pensando" />
            {m.provedor === "agente" && "O agente está trabalhando. Se sair da tela, a resposta fica salva na conversa."}
          </p>
        )}
        {leitura && (
          <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-blue-100">
            {leitura === "lida" ? <><CheckCheck className="h-3.5 w-3.5" aria-hidden /> Lida</> : <><Check className="h-3.5 w-3.5" aria-hidden /> Enviada</>}
          </p>
        )}
        {!doUsuario && texto && !digitando && (
          <button type="button" onClick={() => void copiar()} aria-label="Copiar resposta" className="mt-2 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700">
            {copiado ? <><Check className="h-3.5 w-3.5" /> Copiado</> : <><Copy className="h-3.5 w-3.5" /> Copiar</>}
          </button>
        )}
      </div>
    </div>
  );
}

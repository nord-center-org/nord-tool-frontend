import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle, ArrowDown, ArrowUp, Ban, Check, ClipboardList, Download, ExternalLink, Loader2, Pencil, Plus, RotateCcw, Search, Settings2, Trash2, X,
} from "lucide-react";
import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { escadinhaService } from "@/react-app/services/EscadinhaService";
import { fvService as servico } from "@/react-app/services/FvService";
import { lerGrade, lerModeloEscadinha, type ModeloEscadinha } from "@/react-app/utils/escadinhaCury";
import type { Pavimento } from "@/react-app/utils/escadinha";
import {
  avisoInicios, ciclosIniciados, corDaCelula, dataHoraCurta, diasPendente, exportarFvs, FILTROS_VAZIOS, filtrar, lerListaFvs, linkValido, mesmaLista, mover,
  pendenciasDe, pendente, podeAbrirReinspecao, resumo, resumoLote, ROTULO_STATUS_FV, STATUS_FV, statusPermitidos, textoDaCelula, textoDiasPendente,
  textoEvento, visaoPorCiclo,
  type ConfigCiclo, type CorCelula, type EventoFv, type FiltrosFv, type FvRegistro, type InicioCiclo, type NomesFv, type StatusFv,
} from "@/react-app/utils/fvs";
import { podeAcessar } from "@/react-app/utils/sessao";

interface TorreFv { id: number; nome: string; pavimentos: Pavimento[] }

/** A partir de quantos dias uma FV pendente de criar fica em vermelho na lista. */
const DIAS_ALERTA_FV = 3;

const botao = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50";
const botaoPrimario = `${botao} bg-[#1A35E6] text-white hover:bg-blue-700`;
const botaoSecundario = `${botao} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`;
const botaoPerigo = `${botao} bg-red-600 text-white hover:bg-red-700`;
const botaoIcone = "rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30";
const mensagem = (e: unknown) => (e instanceof Error ? e.message : "Não deu certo. Tente de novo.");
const classeStatus = (s: StatusFv) => STATUS_FV.find(x => x.id === s)?.classe ?? "";
const CLASSE_CELULA: Record<CorCelula, string> = {
  vermelho: "bg-red-50 text-red-700 ring-1 ring-red-200",
  verde: "bg-teal-50 text-teal-700",
  azul: "bg-blue-50 text-[#1A35E6]",
};
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function Painel({ titulo, children, acoes }: { titulo: string; children: ReactNode; acoes?: ReactNode }) {
  return (
    <section aria-label={titulo} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-700">{titulo}</h3>
        {acoes}
      </div>
      {children}
    </section>
  );
}

/** Lista das FVs de um ciclo: uma linha editável por FV, com setas para mudar a ordem. */
function EditorListaFvs({ linhas, onMudar, nomeCiclo }: { linhas: string[]; onMudar: (l: string[]) => void; nomeCiclo: string }) {
  const [nova, setNova] = useState("");
  const adicionar = (texto: string) => {
    const novos = lerListaFvs(texto).filter(n => !linhas.some(l => l.trim().toLowerCase() === n.toLowerCase()));
    if (novos.length) onMudar([...linhas, ...novos]);
    setNova("");
  };
  return (
    <div>
      {linhas.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-3 py-4 text-center text-sm text-slate-500">Nenhuma FV neste ciclo ainda. Adicione abaixo ou copie de outro ciclo.</p>
      ) : (
        <ol aria-label={`FVs do ${nomeCiclo}`} className="space-y-1.5">
          {linhas.map((l, i) => {
            const nome = l.trim() || `FV ${i + 1}`;
            return (
              <li key={i} className="flex items-center gap-1">
                <span className="w-6 shrink-0 text-right text-xs font-bold tabular-nums text-slate-400" aria-hidden>{i + 1}.</span>
                <input value={l} maxLength={150} onChange={e => onMudar(linhas.map((x, j) => (j === i ? e.target.value : x)))}
                  aria-label={`FV ${i + 1} (posição na lista)`} className={`${classeInput} py-1.5`} />
                <button type="button" className={botaoIcone} disabled={i === 0} onClick={() => onMudar(mover(linhas, i, -1))} aria-label={`Subir ${nome}`}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" className={botaoIcone} disabled={i === linhas.length - 1} onClick={() => onMudar(mover(linhas, i, 1))} aria-label={`Descer ${nome}`}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" className={`${botaoIcone} hover:bg-red-50 hover:text-red-600`} onClick={() => onMudar(linhas.filter((_, j) => j !== i))} aria-label={`Remover ${nome}`}>
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <div className="mt-2 flex gap-2">
        <input value={nova} onChange={e => setNova(e.target.value)} aria-label="Nova FV" placeholder="Nova FV (ou cole uma lista, uma por linha)" className={classeInput}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); adicionar(nova); } }}
          onPaste={e => { const t = e.clipboardData.getData("text"); if (/\r?\n/.test(t)) { e.preventDefault(); adicionar(t); } }} />
        <button type="button" className={botaoSecundario} disabled={!nova.trim()} onClick={() => adicionar(nova)}><Plus className="h-4 w-4" />Adicionar</button>
      </div>
    </div>
  );
}

type PerguntaConfig =
  | { tipo: "trocar"; destino: string | null }
  | {
    tipo: "retroativo"; inicios: InicioCiclo[]; fvs: string[]; opcao: "proximos" | "todos";
    /** undefined = continua no ciclo; null = fecha o modal; texto = vai para esse ciclo. */
    destino: string | null | undefined;
    listaSalva: boolean; erro: string | null;
  };

/**
 * "Configurar": as FVs que cada ciclo exige, na ordem. Vale para os próximos inícios. Avisa antes de perder uma lista
 * não salva e, na primeira configuração de um ciclo que já começou em algum pavimento, pergunta se cria as FVs desses
 * pavimentos agora ou só nos próximos inícios.
 */
function ConfigurarModal({ modelo, config, iniciosEscadinha, onFechar, onSalvo }: {
  modelo: ModeloEscadinha; config: ConfigCiclo[]; iniciosEscadinha: InicioCiclo[]; onFechar: () => void; onSalvo: () => void;
}) {
  const [salvas, setSalvas] = useState<Record<string, string[]>>({});
  const baseDe = useCallback((c: string) => salvas[c] ?? config.find(x => x.cdCiclo === c)?.fvs ?? [], [config, salvas]);
  const primeiro = modelo.ciclos[0]?.id ?? "";
  const [ciclo, setCiclo] = useState(primeiro);
  const [linhas, setLinhas] = useState<string[]>(() => config.find(x => x.cdCiclo === primeiro)?.fvs ?? []);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [pergunta, setPergunta] = useState<PerguntaConfig | null>(null);
  const lista = lerListaFvs(linhas.join("\n"));
  const alterado = !mesmaLista(lista, baseDe(ciclo));
  const nomeDe = (c: string) => modelo.ciclos.find(x => x.id === c)?.nome ?? "ciclo";
  const outrosComLista = modelo.ciclos.filter(c => c.id !== ciclo && baseDe(c.id).length > 0);

  const irPara = (destino: string | null) => {
    setPergunta(null);
    setErro(null);
    if (destino === null) { onFechar(); return; }
    setCiclo(destino);
    setLinhas(baseDe(destino));
  };
  const pedirTroca = (destino: string | null) => {
    if (destino === ciclo) return;
    if (alterado) setPergunta({ tipo: "trocar", destino });
    else irPara(destino);
  };
  // Esc, X e clique fora: com uma pergunta aberta, só voltam dela; senão, conferem se há lista sem salvar.
  const fecharOuVoltar = () => (pergunta ? setPergunta(null) : pedirTroca(null));

  const gravar = async (fvs: string[], semPendencias: InicioCiclo[] | null, destino: string | null | undefined, listaJaSalva: boolean) => {
    setSalvando(true);
    setErro(null);
    let salvou = listaJaSalva;
    try {
      if (!listaJaSalva) {
        const r = await servico.configurar(ciclo, fvs);
        salvou = true;
        const final = r?.fvs ?? fvs;
        setSalvas(s => ({ ...s, [ciclo]: final }));
        setLinhas(final);
      }
      // "Só os próximos": grava os inícios já existentes sem pendências ANTES de a tela sincronizar com a Escadinha.
      if (semPendencias?.length) await servico.registrarInicios(semPendencias, false);
      onSalvo();
      if (destino !== undefined) irPara(destino);
      else setPergunta(null);
    } catch (e) {
      setPergunta(p => (p?.tipo === "retroativo" ? { ...p, listaSalva: salvou, erro: mensagem(e) } : p));
      setErro(mensagem(e));
    } finally {
      setSalvando(false);
    }
  };

  const salvar = async (destino?: string | null) => {
    const fvs = lista;
    if (baseDe(ciclo).length === 0 && fvs.length > 0) {
      setSalvando(true);
      setErro(null);
      try {
        const gravados = new Set((await servico.inicios()).map(i => `${i.idTorre}|${i.cdPavimento}|${i.cdCiclo}`));
        const faltam = iniciosEscadinha.filter(i => i.ciclo === ciclo && !gravados.has(`${i.idTorre}|${i.pavimento}|${i.ciclo}`));
        if (faltam.length) {
          setPergunta({ tipo: "retroativo", inicios: faltam, fvs, opcao: "proximos", destino, listaSalva: false, erro: null });
          return;
        }
      } catch (e) {
        setErro(mensagem(e));
        setPergunta(null);
        return;
      } finally {
        setSalvando(false);
      }
    }
    await gravar(fvs, null, destino, false);
  };

  const iconeSalvar = salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />;

  let conteudo: ReactNode;
  if (pergunta?.tipo === "trocar") {
    conteudo = (
      <div role="alertdialog" aria-labelledby="fv-pergunta-trocar" className="space-y-4">
        <p id="fv-pergunta-trocar" className="font-bold text-slate-800">Salvar as FVs do ciclo {nomeDe(ciclo)} antes de {pergunta.destino === null ? "fechar" : "trocar"}?</p>
        <p className="text-sm text-slate-500">A lista tem mudanças que ainda não foram salvas.</p>
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={botaoSecundario} onClick={() => setPergunta(null)} autoFocus>Voltar</button>
          <button type="button" className={botaoSecundario} onClick={() => irPara(pergunta.destino)}>Descartar</button>
          <button type="button" className={botaoPrimario} disabled={salvando} onClick={() => void salvar(pergunta.destino)}>{iconeSalvar}Salvar</button>
        </div>
      </div>
    );
  } else if (pergunta?.tipo === "retroativo") {
    const n = pergunta.inicios.length;
    const criaria = n * pergunta.fvs.length;
    conteudo = (
      <div role="alertdialog" aria-labelledby="fv-pergunta-retroativo" className="space-y-4">
        <p id="fv-pergunta-retroativo" className="font-bold text-slate-800">Salvar FVs do ciclo {nomeDe(ciclo)}?</p>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs text-slate-500">FVs do ciclo</dt><dd className="text-lg font-black text-slate-800">{pergunta.fvs.length}</dd></div>
          <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs text-slate-500">Já começaram</dt><dd className="text-lg font-black text-slate-800">{plural(n, "pavimento", "pavimentos")}</dd></div>
          <div className="rounded-xl bg-red-50 p-2"><dt className="text-xs text-red-700">Criaria agora</dt><dd className="text-lg font-black text-red-700">{plural(criaria, "pendência", "pendências")}</dd></div>
        </dl>
        <fieldset className="space-y-2">
          <legend className="sr-only">Para quais pavimentos criar estas FVs</legend>
          <label className="flex items-start gap-2 rounded-xl border border-slate-200 p-3 text-sm">
            <input type="radio" name="fv-retroativo" className="mt-1" checked={pergunta.opcao === "proximos"} onChange={() => setPergunta({ ...pergunta, opcao: "proximos" })} />
            <span><span className="font-bold text-slate-800">Só para os próximos inícios</span>
              <span className="block text-xs text-slate-500">{n === 1 ? "O pavimento que já começou fica" : `Os ${n} pavimentos que já começaram ficam`} sem estas FVs.</span></span>
          </label>
          <label className="flex items-start gap-2 rounded-xl border border-slate-200 p-3 text-sm">
            <input type="radio" name="fv-retroativo" className="mt-1" checked={pergunta.opcao === "todos"} onChange={() => setPergunta({ ...pergunta, opcao: "todos" })} />
            <span><span className="font-bold text-slate-800">Também para {n === 1 ? "o que já começou" : `os ${n} que já começaram`}</span>
              <span className="block text-xs text-slate-500">Cria {plural(criaria, "FV pendente", "FVs pendentes")} agora.</span></span>
          </label>
        </fieldset>
        {pergunta.listaSalva && <p className="text-xs text-slate-500">A lista já foi salva; falta só registrar a escolha acima.</p>}
        {pergunta.erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{pergunta.erro}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={botaoSecundario} onClick={() => setPergunta(null)}>Cancelar</button>
          <button type="button" className={botaoPrimario} disabled={salvando}
            onClick={() => void gravar(pergunta.fvs, pergunta.opcao === "proximos" ? pergunta.inicios : null, pergunta.destino, pergunta.listaSalva)}>
            {iconeSalvar}Salvar
          </button>
        </div>
      </div>
    );
  } else {
    conteudo = (
      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <ul className="flex gap-1 overflow-x-auto sm:flex-col" aria-label="Ciclos">
          {modelo.ciclos.map(c => {
            const n = baseDe(c.id).length;
            const comMudanca = c.id === ciclo && alterado;
            return (
              <li key={c.id}>
                <button type="button" onClick={() => pedirTroca(c.id)} aria-current={ciclo === c.id ? "true" : undefined}
                  className={`flex w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm ${ciclo === c.id ? "bg-blue-50 font-bold text-[#1A35E6]" : "text-slate-600 hover:bg-slate-50"}`}>
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.cor }} />{c.nome}
                  {comMudanca && <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" title="Mudança não salva"><span className="sr-only">(alterado, não salvo)</span></span>}
                  <span className="ml-auto text-xs text-slate-400">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-slate-700">FVs que o {nomeDe(ciclo)} exige, na ordem</p>
            <select aria-label="Copiar de outro ciclo" value="" disabled={!outrosComLista.length} className={`${classeInput} w-auto py-1.5 text-xs`}
              onChange={e => { const l = baseDe(e.target.value); if (l.length) setLinhas([...l]); }}>
              <option value="">{outrosComLista.length ? "Copiar de outro ciclo…" : "Copiar de outro ciclo (nenhum com FVs)"}</option>
              {outrosComLista.map(c => <option key={c.id} value={c.id}>{c.nome} ({baseDe(c.id).length})</option>)}
            </select>
          </div>
          <EditorListaFvs linhas={linhas} onMudar={setLinhas} nomeCiclo={nomeDe(ciclo)} />
          <p className="mt-2 text-xs text-slate-500">
            {plural(lista.length, "FV", "FVs")} · vale para os próximos inícios do ciclo; as FVs já criadas não mudam.
            {alterado ? " · alterado, não salvo" : salvas[ciclo] ? " · salvo" : ""}
          </p>
          {erro && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" className={botaoSecundario} onClick={() => pedirTroca(null)}>Fechar</button>
            <button type="button" className={botaoPrimario} disabled={salvando || !alterado} onClick={() => void salvar()}>{iconeSalvar}Salvar ciclo</button>
          </div>
        </div>
      </div>
    );
  }

  return <ModalBase titulo="Configurar FVs por ciclo" onFechar={fecharOuVoltar} largura="max-w-2xl">{conteudo}</ModalBase>;
}

/** Cadastro à mão ou edição de uma FV: nome, link do Snag e status (sem link, só Pendente criar ou Cancelada). */
function FvModal({ inicial, torres, modelo, onFechar, onSalvo }: {
  inicial: FvRegistro | null; torres: TorreFv[]; modelo: ModeloEscadinha; onFechar: () => void; onSalvo: () => void;
}) {
  const [idTorre, setIdTorre] = useState(inicial?.idTorre ?? torres[0]?.id ?? 0);
  const torre = torres.find(t => t.id === idTorre);
  const [pavimento, setPavimento] = useState(inicial?.cdPavimento ?? torre?.pavimentos[0]?.id ?? "");
  const [ciclo, setCiclo] = useState(inicial?.cdCiclo ?? modelo.ciclos[0]?.id ?? "");
  const [nome, setNome] = useState(inicial?.nmFv ?? "");
  const [link, setLink] = useState(inicial?.txLink ?? "");
  const [status, setStatus] = useState<StatusFv>(inicial?.cdStatus ?? "PENDENTE_CRIAR");
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const permitidos = statusPermitidos(link);
  // Sem link, um status que só vale com link volta para Pendente criar (o backend recusaria).
  const statusEfetivo: StatusFv = permitidos.includes(status) ? status : "PENDENTE_CRIAR";
  const pedeMotivo = inicial != null && statusEfetivo === "CANCELADA" && inicial.cdStatus !== "CANCELADA";
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) { setErro("Informe o nome da FV."); return; }
    if (!linkValido(link)) { setErro("O link do Snag precisa começar com http:// ou https://."); return; }
    if (pedeMotivo && !motivo.trim()) { setErro("Informe o motivo do cancelamento."); return; }
    setSalvando(true);
    setErro(null);
    try {
      const f = { nome, link: link.trim() || null, status: statusEfetivo, motivo: pedeMotivo ? motivo.trim() : null };
      if (inicial) await servico.alterar(inicial.id, f);
      else await servico.cadastrar({ ...f, idTorre, pavimento, ciclo });
      onSalvo();
    } catch (x) {
      setErro(mensagem(x));
    } finally {
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo={inicial ? "Atualizar FV" : "Cadastrar FV"} onFechar={onFechar} largura="max-w-lg">
      <form onSubmit={e => void enviar(e)} className="space-y-3" noValidate>
        {inicial ? (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {inicial.nmTorre} · {torres.find(t => t.id === inicial.idTorre)?.pavimentos.find(p => p.id === inicial.cdPavimento)?.nome ?? inicial.cdPavimento} · {modelo.ciclos.find(c => c.id === inicial.cdCiclo)?.nome ?? inicial.cdCiclo}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo rotulo="Torre">
              <select aria-label="Torre" value={idTorre} onChange={e => { const id = Number(e.target.value); setIdTorre(id); setPavimento(torres.find(t => t.id === id)?.pavimentos[0]?.id ?? ""); }} className={classeInput}>
                {torres.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Pavimento">
              <select aria-label="Pavimento" value={pavimento} onChange={e => setPavimento(e.target.value)} className={classeInput}>
                {[...(torre?.pavimentos ?? [])].reverse().map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Ciclo">
              <select aria-label="Ciclo" value={ciclo} onChange={e => setCiclo(e.target.value)} className={classeInput}>
                {modelo.ciclos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </Campo>
          </div>
        )}
        <Campo rotulo="Nome da FV"><input value={nome} onChange={e => setNome(e.target.value)} className={classeInput} aria-label="Nome da FV" /></Campo>
        <Campo rotulo="Link no Snag" dica="Com o link, uma FV pendente passa a Aberta.">
          <input value={link} onChange={e => setLink(e.target.value)} placeholder="https://…" inputMode="url" className={classeInput} aria-label="Link no Snag" />
        </Campo>
        <Campo rotulo="Status (manual)">
          <select aria-label="Status" aria-describedby={link.trim() ? undefined : "fv-status-sem-link"} value={statusEfetivo}
            onChange={e => setStatus(e.target.value as StatusFv)} className={classeInput}>
            {STATUS_FV.filter(s => permitidos.includes(s.id)).map(s => <option key={s.id} value={s.id}>{s.rotulo}</option>)}
          </select>
        </Campo>
        {!link.trim() && (
          <p id="fv-status-sem-link" className="text-xs text-slate-500">
            Aberta, Em andamento, Aprovada e Reprovada ficam liberadas depois de colar o link do Snag. Sem link, só Pendente criar ou Cancelada.
          </p>
        )}
        {pedeMotivo && (
          <Campo rotulo="Motivo do cancelamento">
            <textarea value={motivo} onChange={e => setMotivo(e.target.value)} rows={2} maxLength={300} className={classeInput} aria-label="Motivo do cancelamento" />
          </Campo>
        )}
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className={botaoSecundario} onClick={onFechar}>Voltar</button>
          <button type="submit" className={botaoPrimario} disabled={salvando}>{salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Salvar FV</button>
        </div>
      </form>
    </ModalBase>
  );
}

/** Cancelar uma FV (ou várias selecionadas) pedindo o motivo, que fica no histórico. */
function CancelarModal({ titulo, rotulo, onConfirmar, onFechar }: {
  titulo: string; rotulo: string; onConfirmar: (motivo: string) => Promise<void>; onFechar: () => void;
}) {
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!motivo.trim()) { setErro("Informe o motivo do cancelamento."); return; }
    setSalvando(true);
    setErro(null);
    try {
      await onConfirmar(motivo.trim());
    } catch (x) {
      setErro(mensagem(x));
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo={titulo} onFechar={onFechar}>
      <form onSubmit={e => void enviar(e)} className="space-y-3" noValidate>
        <p className="text-sm text-slate-600">A FV continua na lista como Cancelada, com o motivo no histórico.</p>
        <Campo rotulo="Motivo do cancelamento">
          <textarea value={motivo} onChange={e => setMotivo(e.target.value)} rows={3} maxLength={300} autoFocus className={classeInput} aria-label="Motivo do cancelamento" />
        </Campo>
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={botaoSecundario} onClick={onFechar}>Voltar</button>
          <button type="submit" className={botaoPerigo} disabled={salvando}>{salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}{rotulo}</button>
        </div>
      </form>
    </ModalBase>
  );
}

/** Confirmação de exclusão de verdade (FV manual, ou automática pelo ADMIN do módulo). */
function ExcluirModal({ fv, onConfirmar, onFechar }: { fv: FvRegistro; onConfirmar: () => Promise<void>; onFechar: () => void }) {
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const excluir = async () => {
    setSalvando(true);
    setErro(null);
    try {
      await onConfirmar();
    } catch (x) {
      setErro(mensagem(x));
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo="Excluir FV" onFechar={onFechar}>
      <p className="text-sm text-slate-600">
        A FV e o histórico dela saem de vez. {fv.automatica ? "Ela veio do início do ciclo e não volta a ser criada." : "Para guardar o rastro, use Cancelar."}
      </p>
      {erro && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className={botaoSecundario} onClick={onFechar} autoFocus>Voltar</button>
        <button type="button" className={botaoPerigo} disabled={salvando} onClick={() => void excluir()}>
          {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}Excluir {fv.nmFv}
        </button>
      </div>
    </ModalBase>
  );
}

/** Linha do tempo da FV: quem criou, colou o link, mudou o status e abriu reinspeção. */
function LinhaDoTempo({ fv }: { fv: FvRegistro }) {
  const [eventos, setEventos] = useState<EventoFv[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    servico.historico(fv.id).then(e => { if (vivo) setEventos(e); }).catch(x => { if (vivo) setErro(mensagem(x)); });
    return () => { vivo = false; };
  }, [fv.id]);
  if (erro) return <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{erro}</p>;
  if (!eventos) return <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-3.5 w-3.5 animate-spin" />Carregando o histórico…</p>;
  const semCriacao = !eventos.some(e => e.cdEvento === "CRIACAO");
  return (
    <ol aria-label={`Histórico de ${fv.nmFv}`} className="mt-2 space-y-1 border-l-2 border-slate-200 pl-3 text-xs text-slate-600">
      {semCriacao && (
        <li><span className="font-bold tabular-nums text-slate-500">{dataHoraCurta(fv.dhCriacao)}</span> {fv.automatica ? "Criada pelo início do ciclo" : "Cadastrada"}
          <span className="text-slate-400"> (antes do histórico)</span></li>
      )}
      {eventos.map((e, i) => (
        <li key={i}><span className="font-bold tabular-nums text-slate-500">{dataHoraCurta(e.dhEvento)}</span> {textoEvento(e, fv.automatica)}</li>
      ))}
    </ol>
  );
}

/** Tabela pavimento × ciclo de uma torre, com a cor e o texto de cada célula. */
function VisaoTorre({ torre, registros, modelo, filtros, onCelula }: {
  torre: TorreFv; registros: FvRegistro[]; modelo: ModeloEscadinha | null; filtros: FiltrosFv; onCelula: (pavimento: string, ciclo: string) => void;
}) {
  const visao = useMemo(() => visaoPorCiclo(registros, torre.id), [registros, torre.id]);
  const pavimentos = [...torre.pavimentos].reverse().filter(p => visao.has(p.id));
  const ciclos = modelo ? modelo.ciclos.filter(c => pavimentos.some(p => visao.get(p.id)?.has(c.id))) : [];
  if (!pavimentos.length) return null;
  return (
    <div className="overflow-x-auto">
      <table className="text-sm" data-visao={torre.id}>
        <thead><tr>
          <th className="sticky left-0 bg-white px-2 py-1 text-left text-xs uppercase text-slate-500">Pavimento</th>
          {ciclos.map(c => (
            <th key={c.id} className="px-1 py-1 text-xs font-bold text-slate-600"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: c.cor }} />{c.nome}</th>
          ))}
        </tr></thead>
        <tbody>
          {pavimentos.map(p => (
            <tr key={p.id}>
              <td className="sticky left-0 whitespace-nowrap bg-white px-2 py-1 font-semibold text-slate-700">{p.nome}</td>
              {ciclos.map(c => {
                const v = visao.get(p.id)?.get(c.id);
                if (!v) return <td key={c.id} className="px-1 py-1"><span className="block h-9 min-w-[72px] rounded-lg bg-slate-50" /></td>;
                const ativo = filtros.idTorre === torre.id && filtros.pavimento === p.id && filtros.ciclo === c.id;
                return (
                  <td key={c.id} className="px-1 py-1">
                    <button type="button" data-celula={`${p.id}|${c.id}`} aria-pressed={ativo}
                      title={`${p.nome} · ${c.nome}: ${v.pendentes} pendente(s) e ${v.reprovadas} reprovada(s) de ${v.total}`}
                      onClick={() => onCelula(p.id, c.id)}
                      className={`block h-9 w-full min-w-[72px] rounded-lg px-2 text-xs font-bold ${CLASSE_CELULA[corDaCelula(v)]} ${ativo ? "ring-2 ring-[#1A35E6]" : ""}`}>
                      {textoDaCelula(v)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Números de cobrança num botão de torre: pendentes de criar e reprovadas em aberto. */
function ContagemTorre({ lista, ativo }: { lista: FvRegistro[]; ativo: boolean }) {
  const { pendentes, reprovadas } = pendenciasDe(lista);
  if (!pendentes && !reprovadas) return null;
  const base = `rounded-full px-1.5 text-[11px] font-black ${ativo ? "bg-white/20 text-white" : ""}`;
  return (
    <span className="flex gap-1">
      {pendentes > 0 && <span className={`${base} ${ativo ? "" : "bg-red-50 text-red-700"}`} title={plural(pendentes, "pendente de criar", "pendentes de criar")}>
        {pendentes}<span className="sr-only"> {pendentes === 1 ? "pendente" : "pendentes"}</span></span>}
      {reprovadas > 0 && <span className={`${base} ${ativo ? "" : "bg-orange-50 text-orange-700"}`} title={plural(reprovadas, "reprovada", "reprovadas")}>
        {reprovadas}<span className="sr-only"> {reprovadas === 1 ? "reprovada" : "reprovadas"}</span></span>}
    </span>
  );
}

type Confirmacao = { tipo: "excluir"; fv: FvRegistro } | { tipo: "cancelar"; fv: FvRegistro } | { tipo: "cancelarLote"; ids: number[] };

/**
 * Controle de FVs por ciclo da Escadinha: cada ciclo exige uma lista de FVs; quando o ciclo começa num pavimento
 * (primeira atividade marcada na Escadinha), as FVs dele aparecem como "pendente criar" até receberem o link do Snag.
 */
export default function Fvs() {
  const { usuario } = useAuth();
  const { idObra, obra } = useObra();
  const podeEditar = podeAcessar(usuario?.permissoes, "FVS", "ESCRITA");
  const podeAdmin = podeAcessar(usuario?.permissoes, "FVS", "ADMIN");
  const [modelo, setModelo] = useState<ModeloEscadinha | null>(null);
  const [torres, setTorres] = useState<TorreFv[]>([]);
  const [config, setConfig] = useState<ConfigCiclo[]>([]);
  const [registros, setRegistros] = useState<FvRegistro[]>([]);
  const [iniciosEscadinha, setIniciosEscadinha] = useState<InicioCiclo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [f, setF] = useState<FiltrosFv>(FILTROS_VAZIOS);
  const [configurando, setConfigurando] = useState(false);
  const [editando, setEditando] = useState<FvRegistro | null | "nova">(null);
  const [confirmando, setConfirmando] = useState<Confirmacao | null>(null);
  const [historicoAberto, setHistoricoAberto] = useState<number | null>(null);
  const [selecionadas, setSelecionadas] = useState<Set<number>>(() => new Set());
  const [aplicando, setAplicando] = useState(false);
  const torreIniciada = useRef(false);
  const filtro = <K extends keyof FiltrosFv>(k: K, v: FiltrosFv[K]) => setF(a => ({ ...a, [k]: v }));

  const carregar = useCallback(async (sincronizar: boolean) => {
    if (idObra == null) return;
    setErro(null);
    try {
      const [esc, cfg] = await Promise.all([escadinhaService.carregar(), servico.config()]);
      const m = lerModeloEscadinha(esc.modelo);
      setModelo(m);
      setConfig(cfg);
      setTorres(esc.torres.map(t => ({ id: t.idTorre, nome: t.nmTorre, pavimentos: t.config?.pavimentos ?? [] })));
      const inicios = esc.torres.flatMap(t => ciclosIniciados(m, t.idTorre, lerGrade(t.grade)));
      setIniciosEscadinha(inicios);
      // Ciclos que começaram na Escadinha e ainda não viraram pendências (a marcação pode ter vindo de outra tela).
      if (sincronizar && inicios.length) {
        const r = await servico.registrarInicios(inicios);
        if (r.pendencias > 0) setAviso(avisoInicios(r.novos, r.pendencias));
      }
      setRegistros(await servico.registros());
    } catch (x) {
      setErro(mensagem(x));
    } finally {
      setCarregando(false);
    }
  }, [idObra]);
  useEffect(() => { setCarregando(true); void carregar(true); }, [carregar]);
  // Abre na primeira torre; se a torre escolhida sumiu (troca de obra), volta para a primeira. "Obra toda" fica como está.
  useEffect(() => {
    if (!torres.length) return;
    setF(a => {
      const ok = a.idTorre == null ? torreIniciada.current : torres.some(t => t.id === a.idTorre);
      return ok ? a : { ...a, idTorre: torres[0].id, pavimento: "", ciclo: "" };
    });
    torreIniciada.current = true;
  }, [torres]);

  const torre = torres.find(t => t.id === f.idTorre) ?? null;
  const nomeCiclo = (id: string) => modelo?.ciclos.find(c => c.id === id)?.nome ?? id;
  const corCiclo = (id: string) => modelo?.ciclos.find(c => c.id === id)?.cor ?? "#94a3b8";
  const nomePav = (t: number, id: string) => torres.find(x => x.id === t)?.pavimentos.find(p => p.id === id)?.nome ?? id;
  const visiveis = useMemo(() => filtrar(registros, f), [registros, f]);
  const daTorre = useMemo(() => (f.idTorre == null ? registros : registros.filter(r => r.idTorre === f.idTorre)), [registros, f.idTorre]);
  const totais = resumo(daTorre);
  const hoje = new Date();
  const torresDaVisao = torre ? [torre] : torres;
  const temVisao = torresDaVisao.some(t => visaoPorCiclo(registros, t.id).size > 0);
  const ciclosSemConfig = modelo ? modelo.ciclos.filter(c => !(config.find(x => x.cdCiclo === c.id)?.fvs.length)) : [];
  const idsSelecionados = visiveis.filter(x => selecionadas.has(x.id)).map(x => x.id);
  const todasSelecionadas = visiveis.length > 0 && idsSelecionados.length === visiveis.length;

  const escolherCelula = (idTorre: number, pavimento: string, ciclo: string) =>
    setF(a => (a.idTorre === idTorre && a.pavimento === pavimento && a.ciclo === ciclo ? { ...a, pavimento: "", ciclo: "" } : { ...a, idTorre, pavimento, ciclo }));
  const alternarSelecao = (id: number) => setSelecionadas(s => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });
  const recarregarDepois = async (texto?: string) => {
    setConfirmando(null);
    if (texto) setAviso(texto);
    await carregar(false);
  };
  const abrirReinspecao = async (x: FvRegistro) => {
    setErro(null);
    try {
      const nova = await servico.abrirReinspecao(x.id);
      await recarregarDepois(`Reinspeção aberta: ${nova?.nmFv ?? x.nmFv}. Ela aparece como pendente de criar.`);
    } catch (e) { setErro(mensagem(e)); }
  };
  const aplicarLote = async (status: StatusFv, motivo?: string) => {
    if (!idsSelecionados.length) return;
    setAplicando(true);
    setErro(null);
    try {
      const r = await servico.alterarStatus(idsSelecionados, status, motivo);
      setSelecionadas(new Set());
      await recarregarDepois(resumoLote(r));
    } catch (e) {
      if (motivo !== undefined) throw e;
      setErro(mensagem(e));
    } finally {
      setAplicando(false);
    }
  };
  const exportar = () => {
    try {
      const nomes: NomesFv = {
        pavimento: nomePav,
        pavimentos: t => [...(torres.find(x => x.id === t)?.pavimentos ?? [])].reverse(),
        ciclos: modelo?.ciclos.map(c => ({ id: c.id, nome: c.nome })) ?? [],
      };
      const dia = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
      exportarFvs(visiveis, nomes, hoje, `NordTool_FVs_${dia}.xlsx`);
    } catch (e) { setErro(mensagem(e)); }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <CabecalhoPagina icone={ClipboardList} titulo="Controle de FVs"
        subtitulo={`O que falta abrir no Snag em cada ciclo da Escadinha${obra ? ` · ${obra.nmObra}` : ""}`}
        acoes={podeEditar && modelo && (
          <>
            <button type="button" className={botaoSecundario} onClick={() => setConfigurando(true)}><Settings2 className="h-4 w-4" />Configurar</button>
            {torres.length > 0 && <button type="button" className={botaoPrimario} onClick={() => setEditando("nova")}><Plus className="h-4 w-4" />Cadastrar FV</button>}
          </>
        )} />

      {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {aviso && (
        <p role="status" className="mb-4 flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800">
          {aviso}<button type="button" aria-label="Fechar aviso" onClick={() => setAviso(null)}><X className="h-4 w-4" /></button>
        </p>
      )}

      {carregando ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
      ) : !torres.length ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Monte a torre na Escadinha para controlar as FVs dos ciclos.</p>
      ) : (
        <div className="space-y-4">
          {podeEditar && ciclosSemConfig.length > 0 && (
            <p className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              {ciclosSemConfig.length === modelo!.ciclos.length
                ? "Nenhum ciclo tem FVs configuradas ainda. Use Configurar para dizer quais FVs cada ciclo exige."
                : `Sem FVs configuradas: ${ciclosSemConfig.map(c => c.nome).join(", ")}.`}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {torres.map(t => {
              const ativo = f.idTorre === t.id;
              return (
                <button key={t.id} type="button" onClick={() => setF(a => ({ ...a, idTorre: t.id, pavimento: "", ciclo: "" }))} aria-current={ativo ? "true" : undefined}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${ativo ? "bg-[#1A35E6] text-white" : "border border-slate-200 bg-white text-slate-600"}`}>
                  {t.nome}<ContagemTorre lista={registros.filter(r => r.idTorre === t.id)} ativo={ativo} />
                </button>
              );
            })}
            {torres.length > 1 && (
              <button type="button" onClick={() => setF(a => ({ ...a, idTorre: null, pavimento: "", ciclo: "" }))} aria-current={f.idTorre == null ? "true" : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${f.idTorre == null ? "bg-[#1A35E6] text-white" : "border border-dashed border-slate-300 bg-white text-slate-600"}`}>
                Obra toda<ContagemTorre lista={registros} ativo={f.idTorre == null} />
              </button>
            )}
            <span className="ml-auto flex flex-wrap gap-2 text-xs" data-resumo>
              {STATUS_FV.filter(s => totais[s.id] > 0).map(s => <span key={s.id} className={`rounded-full px-2 py-0.5 font-bold ${s.classe}`}>{totais[s.id]} {s.rotulo.toLowerCase()}</span>)}
            </span>
          </div>

          <Painel titulo="Visão por ciclo">
            {!temVisao ? (
              <p className="py-4 text-center text-sm text-slate-500">
                {torre ? "Nenhum ciclo desta torre começou com FVs configuradas." : "Nenhum ciclo da obra começou com FVs configuradas."} As pendências aparecem quando o ciclo é iniciado na Escadinha.
              </p>
            ) : (
              <div className="space-y-4">
                {torresDaVisao.map(t => {
                  const tabela = <VisaoTorre key={t.id} torre={t} registros={registros} modelo={modelo} filtros={f} onCelula={(p, c) => escolherCelula(t.id, p, c)} />;
                  return torre ? tabela : (
                    <div key={t.id}>
                      {visaoPorCiclo(registros, t.id).size > 0 && <h4 className="mb-1 text-xs font-black uppercase tracking-wider text-slate-500">{t.nome}</h4>}
                      {tabela}
                    </div>
                  );
                })}
              </div>
            )}
          </Painel>

          <Painel titulo="FVs" acoes={
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={f.soPendentes} onChange={e => filtro("soPendentes", e.target.checked)} className="h-4 w-4 rounded" />Só pendentes de criar (mais antigas primeiro)
              </label>
              <button type="button" className={`${botaoSecundario} py-1.5`} disabled={!visiveis.length} onClick={exportar}><Download className="h-4 w-4" />Exportar</button>
            </div>
          }>
            <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input value={f.busca} onChange={e => filtro("busca", e.target.value)} placeholder="Buscar FV" aria-label="Buscar FV" className={`${classeInput} pl-9`} />
              </div>
              <select aria-label="Filtrar ciclo" value={f.ciclo} onChange={e => filtro("ciclo", e.target.value)} className={classeInput}>
                <option value="">Ciclo: todos</option>
                {modelo?.ciclos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <select aria-label="Filtrar pavimento" value={f.pavimento} onChange={e => filtro("pavimento", e.target.value)} className={classeInput} disabled={!torre}>
                <option value="">{torre ? "Pavimento: todos" : "Pavimento: escolha uma torre"}</option>
                {[...(torre?.pavimentos ?? [])].reverse().map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
              <select aria-label="Filtrar status" value={f.status} onChange={e => filtro("status", e.target.value as FiltrosFv["status"])} className={classeInput}>
                <option value="">Status: todos</option>
                {STATUS_FV.map(s => <option key={s.id} value={s.id}>{s.rotulo}</option>)}
              </select>
            </div>

            {podeEditar && visiveis.length > 0 && (
              <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm" aria-live="polite">
                <label className="flex items-center gap-2 text-slate-600">
                  <input type="checkbox" className="h-4 w-4 rounded" checked={todasSelecionadas}
                    onChange={() => setSelecionadas(todasSelecionadas ? new Set() : new Set(visiveis.map(x => x.id)))} />
                  {idsSelecionados.length ? plural(idsSelecionados.length, "selecionada", "selecionadas") : "Selecionar todas"}
                </label>
                {idsSelecionados.length > 0 && (
                  <>
                    <span className="text-slate-400">marcar</span>
                    <button type="button" className={`${botaoSecundario} py-1`} disabled={aplicando} onClick={() => void aplicarLote("APROVADA")}>Aprovada</button>
                    <button type="button" className={`${botaoSecundario} py-1`} disabled={aplicando} onClick={() => void aplicarLote("REPROVADA")}>Reprovada</button>
                    <button type="button" className={`${botaoSecundario} py-1`} disabled={aplicando} onClick={() => setConfirmando({ tipo: "cancelarLote", ids: idsSelecionados })}>Cancelada</button>
                    {aplicando && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
                    <span className="text-xs text-slate-500">As sem link do Snag ficam de fora de Aprovada e Reprovada.</span>
                  </>
                )}
              </div>
            )}

            {visiveis.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">{daTorre.length ? "Nenhuma FV com esses filtros." : f.idTorre == null ? "Nenhuma FV na obra ainda." : "Nenhuma FV nesta torre ainda."}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {visiveis.map(x => {
                  const dias = diasPendente(x, hoje);
                  const aberto = historicoAberto === x.id;
                  return (
                    <li key={x.id} data-fv={`${x.cdPavimento}|${x.cdCiclo}|${x.nmFv}`} data-status={x.cdStatus}
                      className={`flex flex-wrap items-center gap-3 py-2.5 ${pendente(x) ? "-mx-2 rounded-xl bg-red-50/50 px-2" : ""}`}>
                      {podeEditar && (
                        <input type="checkbox" className="h-4 w-4 shrink-0 rounded" checked={selecionadas.has(x.id)} onChange={() => alternarSelecao(x.id)} aria-label={`Selecionar ${x.nmFv}`} />
                      )}
                      <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: corCiclo(x.cdCiclo) }} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <button type="button" onClick={() => setHistoricoAberto(aberto ? null : x.id)} aria-expanded={aberto} aria-controls={`fv-historico-${x.id}`}
                          className="text-left font-semibold text-slate-800 hover:underline" title="Ver o histórico">
                          {x.nmFv}
                          {!x.automatica && x.idFvOrigem == null && <span className="ml-2 text-[10px] font-bold uppercase text-slate-400">manual</span>}
                          {x.idFvOrigem != null && <span className="ml-2 text-[10px] font-bold uppercase text-orange-500">reinspeção</span>}
                        </button>
                        <p className="text-xs text-slate-500">
                          {f.idTorre == null ? `${x.nmTorre} · ` : ""}{nomePav(x.idTorre, x.cdPavimento)} · {nomeCiclo(x.cdCiclo)}{x.nmUsuario ? ` · ${x.nmUsuario}` : ""}
                          {dias != null && <> · <span className={dias >= DIAS_ALERTA_FV ? "font-bold text-red-600" : ""}>{textoDiasPendente(dias)}</span></>}
                        </p>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${classeStatus(x.cdStatus)}`}>{ROTULO_STATUS_FV[x.cdStatus]}</span>
                      {x.txLink && (
                        <a href={x.txLink} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#1A35E6] hover:bg-blue-50">
                          <ExternalLink className="h-3.5 w-3.5" />Snag
                        </a>
                      )}
                      {podeEditar && podeAbrirReinspecao(x, registros) && (
                        <button type="button" onClick={() => void abrirReinspecao(x)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-orange-700 hover:bg-orange-50">
                          <RotateCcw className="h-3.5 w-3.5" />Abrir reinspeção
                        </button>
                      )}
                      {podeEditar && (
                        <span className="flex gap-1">
                          <button type="button" aria-label={`Atualizar ${x.nmFv}`} onClick={() => setEditando(x)} className={botaoIcone}><Pencil className="h-4 w-4" /></button>
                          {x.automatica && x.cdStatus !== "CANCELADA" && (
                            <button type="button" aria-label={`Cancelar ${x.nmFv}`} title="Cancelar (com motivo)" onClick={() => setConfirmando({ tipo: "cancelar", fv: x })}
                              className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-100 hover:text-slate-600"><Ban className="h-4 w-4" /></button>
                          )}
                          {(!x.automatica || podeAdmin) && (
                            <button type="button" aria-label={`Excluir ${x.nmFv}`} onClick={() => setConfirmando({ tipo: "excluir", fv: x })}
                              className="rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                          )}
                        </span>
                      )}
                      {aberto && <div id={`fv-historico-${x.id}`} className="basis-full pl-6"><LinhaDoTempo fv={x} /></div>}
                    </li>
                  );
                })}
              </ul>
            )}
          </Painel>
        </div>
      )}

      {configurando && modelo && (
        <ConfigurarModal modelo={modelo} config={config} iniciosEscadinha={iniciosEscadinha} onFechar={() => setConfigurando(false)} onSalvo={() => void carregar(true)} />
      )}
      {editando && modelo && (
        <FvModal inicial={editando === "nova" ? null : editando} torres={torres} modelo={modelo} onFechar={() => setEditando(null)}
          onSalvo={() => { setEditando(null); void carregar(false); }} />
      )}
      {confirmando?.tipo === "excluir" && (
        <ExcluirModal fv={confirmando.fv} onFechar={() => setConfirmando(null)}
          onConfirmar={async () => { await servico.excluir(confirmando.fv.id); await recarregarDepois(); }} />
      )}
      {confirmando?.tipo === "cancelar" && (
        <CancelarModal titulo="Cancelar FV" rotulo={`Cancelar ${confirmando.fv.nmFv}`} onFechar={() => setConfirmando(null)}
          onConfirmar={async motivo => {
            const x = confirmando.fv;
            await servico.alterar(x.id, { nome: x.nmFv, link: x.txLink, status: "CANCELADA", motivo });
            await recarregarDepois();
          }} />
      )}
      {confirmando?.tipo === "cancelarLote" && (
        <CancelarModal titulo="Cancelar FVs selecionadas" rotulo={`Cancelar ${plural(confirmando.ids.length, "FV", "FVs")}`} onFechar={() => setConfirmando(null)}
          onConfirmar={motivo => aplicarLote("CANCELADA", motivo)} />
      )}
    </div>
  );
}

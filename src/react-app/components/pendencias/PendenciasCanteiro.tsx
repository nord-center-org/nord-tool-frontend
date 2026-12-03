import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, ChevronDown, ClipboardCopy, FileText, History, Loader2, Plus, Share2, Trash2, XCircle } from "lucide-react";

import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import CampoFoto, { type FotoEscolhida } from "@/react-app/components/pendencias/CampoFoto";
import FotoPendencia from "@/react-app/components/pendencias/FotoPendencia";
import { pendenciaCanteiroService as servico } from "@/react-app/services/PendenciaCanteiroService";
import {
  diaMes, diasEmAberto, estado, fotosAntesDepois, hojeIso, ordenar, relatorioDoDia, rotuloSituacao, type PendenciaCanteiro,
} from "@/react-app/utils/pendenciasCanteiro";

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);

const ESTILO: Record<ReturnType<typeof estado>, string> = {
  nova: "bg-blue-50 text-blue-700",
  "a-revisar": "bg-amber-50 text-amber-800",
  "nao-corrigida": "bg-red-50 text-red-700",
  corrigida: "bg-emerald-50 text-emerald-700",
};

const SITUACAO: Record<string, string> = { ABERTA: "Aberta", NAO_CORRIGIDA: "Não corrigido", CORRIGIDA: "Corrigido" };

function NovaPendencia({ onFechar, onCriada }: { onFechar: () => void; onCriada: (p: PendenciaCanteiro) => void }) {
  const [local, setLocal] = useState("");
  const [descricao, setDescricao] = useState("");
  const [foto, setFoto] = useState<FotoEscolhida | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!local.trim()) return setErro("Informe o local da pendência.");
    if (!descricao.trim()) return setErro("Descreva a pendência.");
    if (!foto) return setErro("Tire ou escolha a foto da pendência.");
    setSalvando(true);
    try {
      onCriada(await servico.criar(local.trim(), descricao.trim(), foto.blob, foto.nome));
    } catch (e) {
      setErro(mensagem(e, "Não foi possível salvar a pendência."));
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo="Nova pendência" onFechar={onFechar} largura="max-w-lg">
      <form onSubmit={e => void enviar(e)} className="space-y-4">
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <CampoFoto rotulo="Foto da pendência" valor={foto} onMudar={setFoto} onErro={setErro} />
        <Campo rotulo="Local *"><input value={local} onChange={e => setLocal(e.target.value)} maxLength={120} placeholder="Torre A · 3º pavimento · escada" className={classeInput} /></Campo>
        <Campo rotulo="Descrição *"><textarea value={descricao} onChange={e => setDescricao(e.target.value)} maxLength={1000} rows={3} placeholder="O que precisa ser corrigido" className={classeInput} /></Campo>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onFechar} className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" disabled={salvando} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
            {salvando && <Loader2 className="h-4 w-4 animate-spin" />} Registrar pendência
          </button>
        </div>
      </form>
    </ModalBase>
  );
}

function Revisao({ pendencia, situacao, onFechar, onFeita }: {
  pendencia: PendenciaCanteiro; situacao: "CORRIGIDA" | "NAO_CORRIGIDA"; onFechar: () => void; onFeita: (p: PendenciaCanteiro) => void;
}) {
  const [foto, setFoto] = useState<FotoEscolhida | null>(null);
  const [observacao, setObservacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const corrigida = situacao === "CORRIGIDA";
  const { antes, depois } = fotosAntesDepois(pendencia);
  const ultima = depois ?? antes;
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (corrigida && !foto) return setErro("Tire a foto de como ficou depois de corrigido.");
    setSalvando(true);
    try {
      onFeita(await servico.revisar(pendencia.id, situacao, observacao, foto));
    } catch (e) {
      setErro(mensagem(e, "Não foi possível registrar a revisão."));
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo={corrigida ? "Marcar como corrigido" : "Marcar como não corrigido"} onFechar={onFechar} largura="max-w-2xl">
      <form onSubmit={e => void enviar(e)} className="space-y-4">
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <p className="text-sm text-slate-600"><b>{pendencia.nmLocal}</b> — {pendencia.txDescricao}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {ultima ? <FotoPendencia idRegistro={ultima.id} rotulo={`Antes · ${diaMes(ultima.dtRegistro)}`} className="aspect-[4/3]" /> : <div />}
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Foto de hoje {corrigida ? "*" : "(opcional)"}</p>
            <CampoFoto rotulo="Foto de hoje" valor={foto} onMudar={setFoto} onErro={setErro} />
          </div>
        </div>
        <Campo rotulo="Observação (opcional)"><input value={observacao} onChange={e => setObservacao(e.target.value)} maxLength={1000} className={classeInput} placeholder={corrigida ? "Como foi corrigido" : "Por que ainda não foi corrigido"} /></Campo>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onFechar} className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" disabled={salvando} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-60 ${corrigida ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"}`}>
            {salvando && <Loader2 className="h-4 w-4 animate-spin" />} {corrigida ? "Confirmar corrigido" : "Confirmar não corrigido"}
          </button>
        </div>
      </form>
    </ModalBase>
  );
}

function Relatorio({ texto, onFechar }: { texto: string; onFechar: () => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const copiar = async () => {
    try { await navigator.clipboard.writeText(texto); setAviso("Copiado. É só colar no grupo."); } catch { setAviso("Selecione o texto e copie."); }
  };
  const compartilhar = async () => {
    try { await navigator.share({ title: "Pendências do canteiro", text: texto }); } catch { /* cancelado */ }
  };
  return (
    <ModalBase titulo="Relatório do dia" onFechar={onFechar} largura="max-w-xl">
      <textarea readOnly value={texto} rows={14} aria-label="Texto do relatório" className={`${classeInput} font-mono text-xs`} />
      {aviso && <p role="status" className="mt-2 text-sm text-emerald-700">{aviso}</p>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {typeof navigator.share === "function" && (
          <button type="button" onClick={() => void compartilhar()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"><Share2 className="h-4 w-4" /> Compartilhar</button>
        )}
        <button type="button" onClick={() => void copiar()} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><ClipboardCopy className="h-4 w-4" /> Copiar texto</button>
      </div>
    </ModalBase>
  );
}

function Cartao({ p, hoje, podeEditar, onRevisar, onExcluir }: {
  p: PendenciaCanteiro; hoje: string; podeEditar: boolean;
  onRevisar: (s: "CORRIGIDA" | "NAO_CORRIGIDA") => void; onExcluir: () => void;
}) {
  const [historico, setHistorico] = useState(false);
  const e = estado(p, hoje);
  const { antes, depois } = fotosAntesDepois(p);
  const dias = diasEmAberto(p.dtOrigem, hoje);
  return (
    <article data-pendencia={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{p.nmLocal}</p>
          <p className="mt-0.5 font-semibold text-slate-800">{p.txDescricao}</p>
          <p className="mt-1 text-xs text-slate-500">Aberta em {diaMes(p.dtOrigem)}{p.nmUsuario ? ` por ${p.nmUsuario}` : ""}{!p.dtCorrigida && dias > 0 ? ` · ${dias} ${dias === 1 ? "dia" : "dias"} em aberto` : ""}</p>
        </div>
        <span data-situacao className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${ESTILO[e]}`}>{rotuloSituacao(p, hoje)}</span>
      </div>
      <div className={`mt-3 grid gap-2 ${depois ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
        {antes && <FotoPendencia idRegistro={antes.id} rotulo={`Antes · ${diaMes(antes.dtRegistro)}`} className="aspect-[4/3]" />}
        {depois && <FotoPendencia idRegistro={depois.id} rotulo={`${depois.cdSituacao === "CORRIGIDA" ? "Depois" : "Revisão"} · ${diaMes(depois.dtRegistro)}`} className="aspect-[4/3]" />}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {podeEditar && !p.dtCorrigida && (
          <>
            <button type="button" onClick={() => onRevisar("CORRIGIDA")} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-700"><CheckCircle2 className="h-4 w-4" /> Corrigido</button>
            {e !== "nova" && e !== "nao-corrigida" && (
              <button type="button" onClick={() => onRevisar("NAO_CORRIGIDA")} className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50"><XCircle className="h-4 w-4" /> Não corrigido</button>
            )}
          </>
        )}
        <button type="button" onClick={() => setHistorico(h => !h)} aria-expanded={historico} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">
          <History className="h-4 w-4" /> Histórico ({p.registros.length}) <ChevronDown className={`h-4 w-4 transition-transform ${historico ? "rotate-180" : ""}`} />
        </button>
        {podeEditar && (
          <button type="button" onClick={onExcluir} aria-label={`Excluir a pendência ${p.nmLocal}`} className="ml-auto rounded-xl p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
        )}
      </div>
      {historico && (
        <ol className="mt-3 space-y-3 border-t border-slate-100 pt-3" aria-label="Sequência de registros">
          {p.registros.map(r => (
            <li key={r.id} className="flex gap-3">
              {r.temFoto ? <FotoPendencia idRegistro={r.id} rotulo={diaMes(r.dtRegistro)} className="h-20 w-28 shrink-0" /> : <div className="h-20 w-28 shrink-0 rounded-xl bg-slate-50" />}
              <div className="min-w-0 text-sm">
                <p className="font-bold text-slate-700">{SITUACAO[r.cdSituacao] ?? r.cdSituacao} · {diaMes(r.dtRegistro)}</p>
                {r.nmUsuario && <p className="text-xs text-slate-500">por {r.nmUsuario}</p>}
                {r.txObservacao && <p className="mt-1 text-slate-600">{r.txObservacao}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

/** Subaba Canteiro: pendências pontuais do dia a dia, revisão diária com antes e depois e relatório para os grupos. */
export default function PendenciasCanteiro({ podeEditar, idObra, nomeObra }: { podeEditar: boolean; idObra: number | null; nomeObra: string | null }) {
  const [lista, setLista] = useState<PendenciaCanteiro[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [todas, setTodas] = useState(false);
  const [nova, setNova] = useState(false);
  const [revisao, setRevisao] = useState<{ p: PendenciaCanteiro; s: "CORRIGIDA" | "NAO_CORRIGIDA" } | null>(null);
  const [relatorio, setRelatorio] = useState(false);
  const hoje = hojeIso();

  // A lista é da obra escolhida no perfil: espera ela chegar e recarrega ao trocar.
  const carregar = useCallback(async () => {
    if (idObra === null) return;
    setErro(null);
    setLista(null);
    try { setLista(await servico.listar(todas)); } catch (e) { setErro(mensagem(e, "Não foi possível carregar as pendências.")); }
  }, [todas, idObra]);
  useEffect(() => { void carregar(); }, [carregar]);

  const ordenada = useMemo(() => ordenar(lista ?? []), [lista]);
  const contagem = useMemo(() => {
    const c = { aRevisar: 0, abertas: 0, novas: 0, corrigidas: 0 };
    for (const p of ordenada) {
      const e = estado(p, hoje);
      if (e === "a-revisar") c.aRevisar++;
      if (!p.dtCorrigida) c.abertas++;
      if (e === "nova") c.novas++;
      if (p.dtCorrigida === hoje) c.corrigidas++;
    }
    return c;
  }, [ordenada, hoje]);

  const trocar = (p: PendenciaCanteiro) => setLista(l => { const x = l ?? []; return x.some(y => y.id === p.id) ? x.map(y => (y.id === p.id ? p : y)) : [...x, p]; });
  const excluir = async (p: PendenciaCanteiro) => {
    if (!window.confirm(`Excluir a pendência "${p.nmLocal}" e todas as fotos dela?`)) return;
    try { await servico.excluir(p.id); setLista(l => (l ?? []).filter(x => x.id !== p.id)); } catch (e) { setErro(mensagem(e, "Não foi possível excluir a pendência.")); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <dl className="grid w-full grid-cols-4 gap-2 text-sm sm:flex sm:w-auto" aria-label="Resumo do dia">
          {[["Em aberto", contagem.abertas, "text-slate-800"], ["A revisar hoje", contagem.aRevisar, "text-amber-700"], ["Novas hoje", contagem.novas, "text-blue-700"], ["Corrigidas hoje", contagem.corrigidas, "text-emerald-700"]].map(([r, v, c]) => (
            <div key={String(r)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-2 py-2 sm:px-3">
              <dt className="text-[9px] font-bold uppercase leading-tight tracking-wider text-slate-400 sm:text-[10px]">{r}</dt>
              <dd className={`text-lg font-black tabular-nums ${c}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setTodas(t => !t)} aria-pressed={todas} className={`rounded-xl border px-3 py-2 text-sm font-bold ${todas ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
            {todas ? "Mostrando o histórico" : "Ver corrigidas antigas"}
          </button>
          <button type="button" onClick={() => setRelatorio(true)} disabled={!lista} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><FileText className="h-4 w-4" /> Relatório do dia</button>
          {podeEditar && <button type="button" onClick={() => setNova(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Plus className="h-4 w-4" /> Nova pendência</button>}
        </div>
      </div>

      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro} <button type="button" className="ml-2 font-bold underline" onClick={() => void carregar()}>Tentar de novo</button></p>}
      {lista === null && !erro && <p className="flex items-center gap-2 py-10 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Carregando pendências…</p>}
      {lista !== null && ordenada.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <p className="font-bold text-slate-700">Nenhuma pendência em aberto no canteiro.</p>
          <p className="mt-1 text-sm text-slate-500">Registre com foto, local e descrição o que precisa ser corrigido; no dia seguinte ela volta para revisão.</p>
          {podeEditar && <button type="button" onClick={() => setNova(true)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Plus className="h-4 w-4" /> Registrar a primeira</button>}
        </div>
      )}
      <section aria-label="Pendências do canteiro" className="grid gap-3 lg:grid-cols-2">
        {ordenada.map(p => (
          <Cartao key={p.id} p={p} hoje={hoje} podeEditar={podeEditar} onRevisar={s => setRevisao({ p, s })} onExcluir={() => void excluir(p)} />
        ))}
      </section>

      {nova && <NovaPendencia onFechar={() => setNova(false)} onCriada={p => { trocar(p); setNova(false); }} />}
      {revisao && <Revisao pendencia={revisao.p} situacao={revisao.s} onFechar={() => setRevisao(null)} onFeita={p => { trocar(p); setRevisao(null); }} />}
      {relatorio && <Relatorio texto={relatorioDoDia(ordenada, hoje, nomeObra)} onFechar={() => setRelatorio(false)} />}
    </div>
  );
}

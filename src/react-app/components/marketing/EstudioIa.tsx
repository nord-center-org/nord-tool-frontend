import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Wand2 } from "lucide-react";
import type { RascunhoPromo } from "./GerarPromocao";
import { ApiError, apiBlob, apiFetch } from "@/react-app/services/apiClient";
import {
  motivoParaNaoGerar, PROMPT_MAX, receitaInicial, ROTULO_ESTADO, SELO_USO, temGeracaoNaFila,
  type EstudioIa as Estudio, type GeracaoIa,
} from "@/react-app/utils/marketingIa";

const rota = "/marketing/ia";
const campo = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
const acao = "rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-100 disabled:opacity-50";

/**
 * Estúdio IA (Marketing v4): imagens e vídeos curtos gerados no servidor ComfyUI com os workflows do Open Higgsfield.
 * Cada modelo mostra a licença de uso comercial; o que não permite fica bloqueado. Gerar não publica nada.
 */
export default function EstudioIa({ preparar }: { preparar: (r: RascunhoPromo) => void }) {
  const [estudio, setEstudio] = useState<Estudio | null>(null);
  const [geracoes, setGeracoes] = useState<GeracaoIa[] | null>(null);
  const [receita, setReceita] = useState("");
  const [prompt, setPrompt] = useState("");
  const [formato, setFormato] = useState<"VERTICAL" | "QUADRADO">("VERTICAL");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [previa, setPrevia] = useState<{ url: string; tipo: "IMAGEM" | "VIDEO" } | null>(null);
  const trava = useRef(false);
  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa.url); }, [previa]);

  const atualizar = useCallback(async (signal?: AbortSignal) => {
    try {
      const v = await apiFetch<GeracaoIa[]>(rota + "/geracoes", { signal });
      if (!signal?.aborted) setGeracoes(v ?? []);
    } catch (e) {
      if (!signal?.aborted && !(e instanceof ApiError && [403, 404].includes(e.status))) setErro("Não foi possível consultar as gerações.");
    }
  }, []);
  useEffect(() => {
    const ctl = new AbortController();
    apiFetch<Estudio>(rota, { signal: ctl.signal }).then(e => {
      if (ctl.signal.aborted || !e) return;
      setEstudio(e);
      setReceita(r => r || receitaInicial(e.receitas)?.id || "");
      void atualizar(ctl.signal);
    }).catch(() => { /* sem acesso ao Marketing ou backend antigo: a seção não aparece */ });
    return () => ctl.abort();
  }, [atualizar]);
  const naFila = temGeracaoNaFila(geracoes);
  useEffect(() => {
    if (!naFila) return;
    const ctl = new AbortController();
    const t = window.setInterval(() => void atualizar(ctl.signal), 8000);
    return () => { ctl.abort(); window.clearInterval(t); };
  }, [naFila, atualizar]);

  if (!estudio) return null;
  const escolhida = estudio.receitas.find(r => r.id === receita);
  const bloqueio = motivoParaNaoGerar(estudio, escolhida, prompt);

  const gerar = async () => {
    if (trava.current || bloqueio) return;
    trava.current = true; setOcupado(true); setErro("");
    try {
      const g = await apiFetch<GeracaoIa>(rota + "/geracoes", {
        method: "POST", body: JSON.stringify({ receita, prompt: prompt.trim(), formato }),
      });
      setGeracoes(v => [g, ...(v ?? []).filter(x => x.id !== g.id)]);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível gerar.");
    } finally { trava.current = false; setOcupado(false); }
  };
  const obter = async (g: GeracaoIa, destino: "prever" | "baixar" | "publicar") => {
    if (trava.current) return;
    trava.current = true; setOcupado(true); setErro("");
    try {
      const arq = await apiBlob(`${rota}/geracoes/${encodeURIComponent(g.id)}/arquivos/0`);
      const nome = `NordTool-IA-${g.id.slice(0, 8)}.${arq.type.split("/")[1] || "bin"}`;
      if (destino === "prever") { setPrevia({ url: URL.createObjectURL(arq), tipo: g.tipo }); return; }
      if (destino === "publicar") {
        preparar({ arquivo: new File([arq], nome, { type: arq.type }), titulo: g.prompt.slice(0, 100), legenda: g.prompt.slice(0, 2200) });
        return;
      }
      const url = URL.createObjectURL(arq);
      const a = document.createElement("a");
      a.href = url; a.download = nome; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setErro("Não foi possível abrir o arquivo. Atualize e tente de novo.");
    } finally { trava.current = false; setOcupado(false); }
  };

  return (
    <section className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-4" aria-labelledby="estudio-ia-titulo">
      <h2 id="estudio-ia-titulo" className="flex items-center gap-2 font-bold text-slate-800"><Wand2 className="h-4 w-4" />Estúdio IA</h2>
      <p className="text-sm text-slate-600">Gere imagens e vídeos curtos com modelos abertos no servidor de IA do NordTool (Open Higgsfield). Confira a licença de cada modelo antes de usar a peça para divulgar. Nada é publicado sozinho.</p>
      {!estudio.habilitado && <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">O Estúdio IA ainda não está ligado neste servidor. Ele precisa de um ComfyUI com os modelos instalados.</p>}
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="mb-1 text-xs font-semibold text-slate-700">Modelo</legend>
        {estudio.receitas.map(r => (
          <label key={r.id} className={`flex gap-2 rounded-lg border p-3 text-sm ${r.bloqueada ? "border-slate-200 opacity-60" : receita === r.id ? "border-sky-600 bg-sky-50" : "border-slate-200"}`}>
            <input type="radio" name="receita-ia" value={r.id} checked={receita === r.id} disabled={r.bloqueada} onChange={() => setReceita(r.id)} />
            <span>
              <span className="block font-semibold text-slate-800">{r.nome}</span>
              <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-bold ${SELO_USO[r.usoComercial].classe}`}>{SELO_USO[r.usoComercial].texto}</span>
              <span className="mt-1 block text-xs text-slate-600">{r.aviso}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={e => { e.preventDefault(); void gerar(); }}>
        <label className="text-xs font-semibold text-slate-700">O que gerar
          <textarea className={campo} rows={3} maxLength={PROMPT_MAX} value={prompt} placeholder="Ex.: engenheira conferindo o cronograma no celular num canteiro de obras ao amanhecer, luz suave"
            onChange={e => setPrompt(e.target.value)} />
        </label>
        <div className="flex flex-col justify-end gap-2">
          <label className="text-xs font-semibold text-slate-700">Formato
            <select className={campo} value={formato} onChange={e => setFormato(e.target.value as "VERTICAL" | "QUADRADO")}>
              <option value="VERTICAL">Vertical 9:16</option>
              <option value="QUADRADO">Quadrado</option>
            </select>
          </label>
          <button type="submit" disabled={ocupado || !!bloqueio} title={bloqueio ?? undefined}
            className="flex items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {ocupado && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />} Gerar
          </button>
        </div>
      </form>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {previa && <div className="rounded-xl bg-slate-100 p-3">
        <div className="mb-2 flex justify-end"><button type="button" className={acao} onClick={() => setPrevia(null)}>Fechar prévia</button></div>
        {previa.tipo === "VIDEO"
          ? <video className="mx-auto max-h-[56vh] max-w-full rounded-xl bg-black" src={previa.url} controls playsInline aria-label="Prévia do vídeo gerado" />
          : <img className="mx-auto max-h-[56vh] max-w-full rounded-xl" src={previa.url} alt="Prévia da imagem gerada" />}
      </div>}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <h3 className="text-sm font-bold text-slate-800">Minhas gerações</h3>
        <button type="button" className={acao} onClick={() => { setErro(""); void atualizar(); }}>Atualizar</button>
      </div>
      {!geracoes?.length ? <p className="text-sm text-slate-500">Nenhuma geração ainda. Elas ficam aqui por 24 horas.</p> :
        <ul className="space-y-2">
          {geracoes.map(g => (
            <li key={g.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3">
              <div className="mr-auto min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{g.prompt}</p>
                <p className="text-xs text-slate-600">{ROTULO_ESTADO[g.estado] ?? "Estado indisponível"}{g.aviso ? ` · ${g.aviso}` : ""}</p></div>
              {g.estado === "NA_FILA" && <Loader2 aria-label="Gerando" className="h-4 w-4 animate-spin text-slate-500" />}
              {g.estado === "PRONTO" && <>
                <button type="button" className={acao} disabled={ocupado} onClick={() => void obter(g, "prever")}>Ver prévia</button>
                <button type="button" className={acao} disabled={ocupado} onClick={() => void obter(g, "baixar")}><Download aria-hidden="true" className="mr-1 inline h-3 w-3" />Baixar</button>
                {g.tipo === "VIDEO" && <button type="button" className={acao} disabled={ocupado} onClick={() => void obter(g, "publicar")}>Usar para publicar</button>}
              </>}
            </li>
          ))}
        </ul>}
    </section>
  );
}

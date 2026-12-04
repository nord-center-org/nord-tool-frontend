import { useCallback, useEffect, useRef, useState } from "react";
import { Clapperboard, Download, Loader2 } from "lucide-react";
import type { RascunhoPromo } from "./GerarPromocao";
import { ApiError, apiBlob, apiFetch } from "@/react-app/services/apiClient";

type Peca = {
  id: string;
  estado: "NA_FILA" | "PRONTO_PARA_REVISAO" | "FALHOU";
  gancho: string;
  criadoEm: string;
};
type TipoArquivo = "video.mp4" | "imagem.png";
const rota = "/marketing/renderizacoes";
const rotulo: Record<Peca["estado"], string> = {
  NA_FILA: "Aguardando produção", PRONTO_PARA_REVISAO: "Pronta para revisão", FALHOU: "Não foi possível gerar",
};
const CTA = "Solicite acesso ao NordTool";
const ROTEIRO = "Sua empresa já tem uma planilha de prestação de contas? No Nord Tool, carregue seu modelo, marque as colunas de descrição e valor e guarde. Depois exporte os lançamentos da Caixinha no modelo da empresa e os comprovantes em um PDF só.";
const campo = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
const acao = "rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-100 disabled:opacity-50";

export default function FilaRenderPromocional({ temTikTok, preparar }: {
  temTikTok: boolean;
  preparar: (r: RascunhoPromo) => void;
}) {
  const [pecas, setPecas] = useState<Peca[] | null>(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [gancho, setGancho] = useState("Ainda copia cada despesa?");
  const [cta, setCta] = useState(CTA);
  const [roteiro, setRoteiro] = useState(ROTEIRO);
  const [voz, setVoz] = useState("pf_dora");
  const [ocupado, setOcupado] = useState(false);
  const [previa, setPrevia] = useState<{ url: string; gancho: string } | null>(null);
  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa.url); }, [previa]);
  const trava = useRef(false);
  const atualizar = useCallback(async (signal?: AbortSignal) => {
    try {
      const v = await apiFetch<Peca[]>(rota, { signal });
      if (!signal?.aborted) setPecas(v ?? []);
    } catch (e) {
      if (!signal?.aborted && (!(e instanceof ApiError) || ![404, 403].includes(e.status))) {
        setErro("Não foi possível consultar a produção. Tente atualizar.");
      }
    }
  }, []);
  useEffect(() => {
    const ctl = new AbortController();
    void atualizar(ctl.signal);
    return () => ctl.abort();
  }, [atualizar]);
  const temPendentes = pecas?.some(p => p.estado === "NA_FILA") ?? false;
  useEffect(() => {
    if (!temPendentes) return;
    let timer: number;
    const ctl = new AbortController();
    const consultar = async () => {
      await atualizar(ctl.signal);
      if (!ctl.signal.aborted) timer = window.setTimeout(() => void consultar(), 8000);
    };
    timer = window.setTimeout(() => void consultar(), 8000);
    return () => { ctl.abort(); window.clearTimeout(timer); };
  }, [temPendentes, atualizar]);

  const criar = async () => {
    if (trava.current || !gancho.trim() || !cta.trim() || !roteiro.trim()) return;
    trava.current = true; setOcupado(true); setErro(""); setSucesso("");
    try {
      const p = await apiFetch<Peca>(rota, { method: "POST",
        body: JSON.stringify({ gancho: gancho.trim(), cta: cta.trim(), roteiro: roteiro.trim().replace(/\s+/g, " "), voz }),
      });
      setPecas(v => [p, ...(v ?? []).filter(x => x.id !== p.id)]);
      setSucesso("Peça adicionada à produção. Nada foi enviado ao TikTok.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível adicionar à fila.");
    } finally { trava.current = false; setOcupado(false); }
  };
  const obter = async (p: Peca, tipo: TipoArquivo, destino: "baixar" | "preparar" | "prever") => {
    if (trava.current) return;
    trava.current = true; setOcupado(true); setErro("");
    try {
      const arq = await apiBlob(rota + "/" + encodeURIComponent(p.id) + "/" + tipo);
      const nome = "NordTool-Caixinha-" + tipo;
      if (destino === "prever") {
        setPrevia({ url: URL.createObjectURL(arq), gancho: p.gancho });
        return;
      }
      if (destino === "preparar") {
        preparar({ arquivo: new File([arq], nome, { type: "video/mp4" }), titulo: p.gancho,
          legenda: `${p.gancho}\n\n${CTA}: ${new URL("/cadastro", window.location.origin).href}` });
        return;
      }
      const url = URL.createObjectURL(arq);
      const a = document.createElement("a");
      a.href = url; a.download = nome; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setErro("Não foi possível abrir o arquivo. Atualize a fila e tente novamente.");
    } finally { trava.current = false; setOcupado(false); }
  };

  if (!pecas) return null;
  return (
    <section className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-4" aria-labelledby="fila-render-titulo">
      <h2 id="fila-render-titulo" className="flex items-center gap-2 font-bold text-slate-800"><Clapperboard className="h-4 w-4" />Produção em segundo plano</h2>
      <p className="text-sm text-slate-600">Gere uma demonstração real da Caixinha com dados fictícios, narração local e capa. A peça fica aqui para revisão e não é publicada automaticamente.</p>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); void criar(); }}>
        <label className="text-xs font-semibold text-slate-700">Gancho
          <input className={campo} value={gancho} maxLength={72} required onChange={e => setGancho(e.target.value)} />
        </label>
        <label className="text-xs font-semibold text-slate-700">Chamada final
          <input className={campo} value={cta} maxLength={50} required onChange={e => setCta(e.target.value)} />
        </label>
        <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Roteiro da locução
          <textarea className={campo} rows={3} value={roteiro} maxLength={440} required onChange={e => setRoteiro(e.target.value)} />
        </label>
        <label className="text-xs font-semibold text-slate-700">Voz da locução
          <select className={campo} value={voz} onChange={e => setVoz(e.target.value)}>
            <option value="pf_dora">Dora · Português brasileiro</option>
            <option value="pm_alex">Alex · Português brasileiro</option>
          </select>
        </label>
        <div className="flex items-end">
          <button type="submit" disabled={ocupado} className="flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {ocupado && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />} Adicionar à produção
          </button>
        </div>
      </form>
      {sucesso && <p role="status" className="text-sm text-emerald-700">{sucesso}</p>}
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {previa && <div className="rounded-xl bg-slate-100 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-800">{previa.gancho}</h3>
          <button type="button" className={acao} onClick={() => setPrevia(null)}>Fechar prévia</button>
        </div>
        <video className="mx-auto max-h-[56vh] max-w-full rounded-xl bg-black" src={previa.url} controls playsInline aria-label="Prévia do vídeo gerado" />
      </div>}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <h3 className="text-sm font-bold text-slate-800">Minhas peças</h3>
        <button type="button" className={acao} onClick={() => { setErro(""); void atualizar(); }}>Atualizar produção</button>
      </div>
      {pecas.length === 0 ? <p className="text-sm text-slate-500">Nenhuma peça na produção.</p> :
        <ul className="space-y-2">
          {pecas.map(p => (
            <li key={p.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3">
              <div className="mr-auto"><p className="text-sm font-semibold text-slate-800">{p.gancho}</p>
                <p className="text-xs text-slate-600">{rotulo[p.estado] ?? "Estado indisponível"}</p></div>
              {p.estado === "PRONTO_PARA_REVISAO" && <>
                <button type="button" className={acao} disabled={ocupado} onClick={() => void obter(p, "video.mp4", "prever")}>Ver prévia</button>
                <button type="button" className={acao} disabled={ocupado} onClick={() => void obter(p, "video.mp4", "baixar")}>Baixar vídeo</button>
                <button type="button" className={acao} disabled={ocupado} onClick={() => void obter(p, "imagem.png", "baixar")}><Download aria-hidden="true" className="mr-1 inline h-3 w-3" />Capa PNG</button>
                {temTikTok && <button type="button" className={acao} disabled={ocupado} onClick={() => void obter(p, "video.mp4", "preparar")}>Preparar envio privado</button>}
              </>}
            </li>
          ))}
        </ul>}
    </section>
  );
}

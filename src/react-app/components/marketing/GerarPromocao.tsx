import { useEffect, useRef, useState } from "react";
import telaCaixinha from "./demo/caixinha-lista.jpg";
import telaMapeamento from "./demo/caixinha-mapeamento.jpg";
import telaExportacao from "./demo/caixinha-exportacao.jpg";
import { Download, Film, Image as IconeImagem, Loader2 } from "lucide-react";
import {
  ALTURA_PROMO, CTA_PROMO, DURACAO_PROMO, LARGURA_PROMO, LINK_PROMO, MODELOS_PROMO, desenharPromo, duracaoFinalizadaMp4, imagemPromo, videoPromo, type TelasDemoPromo,
} from "@/react-app/utils/marketingPromo";

export interface RascunhoPromo { arquivo: File; titulo: string; legenda: string }
type Peca = RascunhoPromo & { url: string; aceitaFila: boolean };

const campo = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-800";
const botao = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold disabled:opacity-50";

export default function GerarPromocao({ temTikTok, usarVideo }: { temTikTok: boolean; usarVideo: (r: RascunhoPromo) => void }) {
  const [modelo, setModelo] = useState<string>(MODELOS_PROMO[0].id);
  const [gancho, setGancho] = useState<string>(MODELOS_PROMO[0].gancho);
  const [cta, setCta] = useState(CTA_PROMO);
  const [legenda, setLegenda] = useState<string>(MODELOS_PROMO[0].legenda);
  const [voz, setVoz] = useState<File>();
  const [peca, setPeca] = useState<Peca>();
  const [telas, setTelas] = useState<TelasDemoPromo>({});
  useEffect(() => {
    let montado = true;
    const carregar = (src: string, i: number) => {
      const foto = new Image();
      foto.onload = () => { if (montado) setTelas(s => ({ ...s, [i]: foto })); };
      foto.src = src;
    };
    carregar(telaCaixinha, 0); carregar(telaMapeamento, 2); carregar(telaExportacao, 3);
    return () => { montado = false; };
  }, []);
  const [processo, setProcesso] = useState<number | "imagem" | null>(null);
  const [erro, setErro] = useState("");
  const tela = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<AbortController | null>(null);
  const url = useRef<string | null>(null);
  useEffect(() => () => { ctl.current?.abort(); if (url.current) URL.revokeObjectURL(url.current); }, []);
  useEffect(() => {
    const ctx = tela.current?.getContext("2d");
    if (ctx && typeof processo !== "number") desenharPromo(ctx, { gancho, cta }, null, telas);
  }, [gancho, cta, processo, telas]);

  const escolher = (id: string) => {
    const novo = MODELOS_PROMO.find(x => x.id === id);
    if (!novo) return;
    setModelo(id); setGancho(novo.gancho); setLegenda(novo.legenda);
  };
  const criar = async (video: boolean) => {
    if (ctl.current || !tela.current || !gancho.trim() || !cta.trim()) return;
    const ctrl = new AbortController();
    ctl.current = ctrl;
    setProcesso(video ? 0 : "imagem");
    setErro("");
    try {
      const arquivo = video ? await videoPromo(tela.current, { gancho, cta }, ctrl.signal, setProcesso, voz, telas)
        : new File([await imagemPromo(tela.current, { gancho, cta }, telas)], "nordtool-caixinha.png", { type: "image/png" });
      const duracaoMp4 = arquivo.type === "video/mp4" ? duracaoFinalizadaMp4(await arquivo.arrayBuffer()) : null;
      const aceitaFila = duracaoMp4 !== null && duracaoMp4 >= 3 && duracaoMp4 <= DURACAO_PROMO + 1;
      if (ctrl.signal.aborted) return;
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(arquivo);
      setPeca({ arquivo, aceitaFila, url: url.current, titulo: gancho.trim(), legenda: legenda.trim() + "\n\nSolicite acesso: " + LINK_PROMO });
    } catch (e) { if (!ctrl.signal.aborted) setErro(e instanceof Error ? e.message : "Não foi possível gerar a peça."); }
    finally {
      ctl.current = null;
      if (!ctrl.signal.aborted) setProcesso(null);
    }
  };
  const cancelar = () => { ctl.current?.abort(); setProcesso(null); };

  return (
    <section aria-label="Gerador promocional" className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Piloto · Caixinha</p>
          <h2 className="text-lg font-black text-slate-800">Crie uma peça para divulgar</h2>
          <p className="mt-1 text-sm text-slate-600">Gere uma capa PNG ou um vídeo vertical de {DURACAO_PROMO} segundos, sem enviar seus dados a serviços externos. O piloto usa capturas do NordTool com dados fictícios e trechos ilustrativos.</p>
        </div>
        <fieldset disabled={processo !== null} className="space-y-3 disabled:opacity-60">
          <legend className="sr-only">Editar a peça</legend>
          <label className="block text-xs font-bold text-slate-700">Modelo
            <select className={campo} aria-label="Modelo" value={modelo} onChange={e => escolher(e.target.value)}>
              {MODELOS_PROMO.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
            </select>
          </label>
          <label className="block text-xs font-bold text-slate-700">Abertura
            <input className={campo} maxLength={74} value={gancho} onChange={e => setGancho(e.target.value)} />
          </label>
          <label className="block text-xs font-bold text-slate-700">Chamada final
            <input className={campo} maxLength={74} value={cta} onChange={e => setCta(e.target.value)} />
          </label>
          <label className="block text-xs font-bold text-slate-700">Legenda do post
            <textarea className={campo} maxLength={700} rows={3} value={legenda} onChange={e => setLegenda(e.target.value)} />
          </label>
          <label className="block text-xs font-bold text-slate-700">Sua locução (opcional)
            <input type="file" accept="audio/*" className={campo} onChange={e => {
              const file = e.target.files?.[0];
              if (file && file.size > 15 * 1024 * 1024) { setVoz(undefined); e.target.value = ""; setErro("Escolha um áudio de até 15 MB."); }
              else { setVoz(file); setErro(""); }
            }} />
            <span className="mt-1 block font-normal text-slate-600">Importe até 16 segundos de áudio que você pode usar. Sem arquivo, o vídeo sai sem narração.</span>
          </label>
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={botao + " text-slate-700 hover:bg-slate-50"} disabled={processo !== null || !gancho.trim() || !cta.trim()} onClick={() => void criar(false)}>
            <IconeImagem className="h-4 w-4" aria-hidden /> Gerar imagem
          </button>
          <button type="button" className={botao + " bg-blue-700 text-white hover:bg-blue-800"} disabled={processo !== null || !gancho.trim() || !cta.trim()} onClick={() => void criar(true)}>
            <Film className="h-4 w-4" aria-hidden /> Gerar vídeo
          </button>
          {processo !== null && <button type="button" className={botao} onClick={cancelar}>Cancelar</button>}
        </div>
        {processo !== null && <div role="status" className="flex items-center gap-2 text-sm text-blue-700">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          {typeof processo === "number" ? `Gravando ${processo}% · mantenha a aba aberta` : "Gerando imagem…"}
        </div>}
        {erro && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{erro}</p>}
      </div>
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
        <h2 className="text-sm font-bold text-slate-800">Prévia vertical 9:16</h2>
        <canvas ref={tela} width={LARGURA_PROMO} height={ALTURA_PROMO} aria-label="Prévia da composição da Caixinha" className="mx-auto w-full max-w-64 rounded-xl bg-slate-900" />
        {peca && <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          <p role="status" className="text-sm font-bold text-slate-800">Última peça gerada</p>
          {peca.arquivo.type.startsWith("video/") && <video src={peca.url} aria-label="Vídeo gerado" controls playsInline className="mx-auto max-h-72 max-w-full rounded-lg" />}
          <div className="flex flex-wrap gap-2">
            <a href={peca.url} download={peca.arquivo.name} className={botao + " text-blue-700"}><Download className="h-4 w-4" aria-hidden /> Baixar {(peca.arquivo.name.split(".").pop() ?? "").toUpperCase()}</a>
            {temTikTok && peca.aceitaFila && <button type="button" className={botao + " text-blue-700"} onClick={() => usarVideo(peca)}>Preparar envio privado</button>}
          </div>
          {peca.arquivo.type === "video/mp4" && !peca.aceitaFila && <p className="text-xs text-slate-600">Este MP4 pode ser baixado, mas o navegador não finalizou a duração exigida pela fila privada.</p>}
          {peca.arquivo.type === "video/webm" && <p className="text-xs text-slate-600">Seu navegador gerou WebM. A fila privada do TikTok aceita MP4.</p>}
          {!temTikTok && peca.aceitaFila && <p className="text-xs text-slate-600">Conecte o TikTok no Marketing para preparar um envio privado.</p>}
        </div>}
      </div>
    </section>
  );
}

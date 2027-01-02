import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as EventoPonteiro } from "react";
import { ArrowDownToLine, ArrowUpRight, ClipboardPaste, Copy, Crop, Download, FolderOpen, Hash, Highlighter, ImagePlus, Monitor, MousePointer2, Redo2, Square, Type, Undo2 } from "lucide-react";
import { useNavigate } from "react-router";

import PainelCapturas from "@/react-app/components/captura/PainelCapturas";
import { enviarCapturaAoDiario } from "@/react-app/components/captura/enviarCapturaAoDiario";
import { abrirPendenciaComCaptura } from "@/react-app/components/captura/enviarCapturaPendencia";
import { juntarEmbaixo } from "@/react-app/components/captura/juntarCaptura";
import { guardarCaptura } from "@/react-app/components/captura/guardarCaptura";
import { rolarECapturar } from "@/react-app/components/captura/rolagemAutomatica";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { invocadorExe } from "@/react-app/utils/appExe";
import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import { fraseDoFim } from "@/react-app/utils/capturaRolagem";
import { historicoCapturasLocais } from "@/react-app/utils/historicoCapturas";
import { podeAcessar } from "@/react-app/utils/sessao";
import {
  CORES, Historico, anotacaoValida, caixaEntre, espessura, nomeDaCaptura, pontaDaSeta, pontoNaImagem, proximoNumero, recorteValido,
  type Anotacao, type Ponto, type TipoAnotacao,
} from "@/react-app/utils/capturaAnotada";
import { ROTAS_EDICAO, passarArquivoAoEditor } from "@/react-app/utils/soltarNoEditor";

type Modo = TipoAnotacao | "recortar";
const FERRAMENTAS: { id: Modo; rotulo: string; icone: typeof Crop }[] = [
  { id: "recortar", rotulo: "Recortar", icone: Crop }, { id: "seta", rotulo: "Seta", icone: ArrowUpRight },
  { id: "retangulo", rotulo: "Retângulo", icone: Square }, { id: "destaque", rotulo: "Destaque", icone: Highlighter },
  { id: "texto", rotulo: "Texto", icone: Type }, { id: "numero", rotulo: "Número", icone: Hash },
];

function desenhar(ctx: CanvasRenderingContext2D, a: Anotacao, traco: number) {
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = a.cor; ctx.lineWidth = traco; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const x = Math.min(a.de.x, a.ate.x), y = Math.min(a.de.y, a.ate.y), w = Math.abs(a.ate.x - a.de.x), h = Math.abs(a.ate.y - a.de.y);
  if (a.tipo === "seta") {
    ctx.beginPath(); ctx.moveTo(a.de.x, a.de.y); ctx.lineTo(a.ate.x, a.ate.y); ctx.stroke();
    const [p1, p2] = pontaDaSeta(a.de, a.ate, traco * 5);
    ctx.beginPath(); ctx.moveTo(a.ate.x, a.ate.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.closePath(); ctx.fill();
  } else if (a.tipo === "retangulo") ctx.strokeRect(x, y, w, h);
  else if (a.tipo === "destaque") { ctx.globalAlpha = 0.35; ctx.fillRect(x, y, w, h); }
  else if (a.tipo === "texto" && a.texto) {
    ctx.font = `bold ${traco * 9}px sans-serif`; ctx.textBaseline = "top";
    ctx.lineWidth = traco * 1.5; ctx.strokeStyle = "#ffffff"; ctx.strokeText(a.texto, a.de.x, a.de.y); ctx.fillText(a.texto, a.de.x, a.de.y);
  } else if (a.tipo === "numero") {
    const r = traco * 6;
    ctx.beginPath(); ctx.arc(a.de.x, a.de.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = `bold ${r * 1.2}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(a.numero ?? 1), a.de.x, a.de.y + r * 0.05);
  }
  ctx.restore();
}

/** Captura de região ou janela com anotação (SPEC-40 E039), com histórico local e envio ao diário de obra (E040). */
export default function FerramentaCapturaAnotada() {
  const navegar = useNavigate();
  const tela = useRef<HTMLCanvasElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const [base, setBase] = useState<HTMLCanvasElement | null>(null);
  const [anotacoes, setAnotacoes] = useState<Anotacao[]>([]);
  const historico = useRef(new Historico<Anotacao[]>());
  const [modo, setModo] = useState<Modo>("seta");
  const [cor, setCor] = useState<string>(CORES[0]);
  const [texto, setTexto] = useState("");
  const [arraste, setArraste] = useState<{ de: Ponto; ate: Ponto } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [criadoEm, setCriadoEm] = useState(() => Date.now());
  const [versao, setVersao] = useState(0);
  const { usuario } = useAuth();
  const { obra } = useObra();
  const conta = usuario?.id ?? 0;
  const banco = useMemo(() => (conta > 0 ? historicoCapturasLocais(conta) : null), [conta]);
  const podeDiario = !!obra && podeAcessar(usuario?.permissoes, "DIARIO_OBRA", "ESCRITA");
  const podePendencia = !!obra && podeAcessar(usuario?.permissoes, "MAPEAMENTOS", "ESCRITA");
  const [juntar, setJuntar] = useState(false);
  const juntarAgora = useRef(false);
  useEffect(() => { juntarAgora.current = juntar; }, [juntar]);

  const usarImagem = useCallback((fonte: CanvasImageSource, w: number, h: number) => {
    const atual = tela.current;
    if (juntarAgora.current && atual && atual.width > 0) {
      const r = juntarEmbaixo(atual, fonte, w, h);
      if (!r) { setAviso("A imagem juntada ficaria alta demais. Baixe esta parte e comece outra captura."); return; }
      setBase(r.canvas); setAnotacoes([]); historico.current = new Historico();
      setAviso(r.repetidas ? `Juntei embaixo, sem repetir ${r.repetidas} linhas que apareciam nas duas.` : "Não achei trecho igual nas duas, então a captura entrou inteira embaixo.");
      return;
    }
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    c.getContext("2d")?.drawImage(fonte, 0, 0, w, h);
    setBase(c); setAnotacoes([]); historico.current = new Historico(); setAviso(null); setCriadoEm(Date.now());
  }, []);

  const abrirArquivo = useCallback(async (f: Blob) => {
    if (!f.type.startsWith("image/")) { setAviso("Isso não é uma imagem."); return; }
    try { const b = await createImageBitmap(f); usarImagem(b, b.width, b.height); b.close(); }
    catch { setAviso("Não consegui abrir essa imagem."); }
  }, [usarImagem]);

  const capturar = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) { setAviso("Este aparelho não deixa capturar a tela daqui. No Windows, use Win+Shift+S e depois Colar imagem."); return; }
    let fluxo: MediaStream | null = null;
    try {
      fluxo = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const v = document.createElement("video");
      v.srcObject = fluxo; v.muted = true;
      await v.play();
      await new Promise(r => setTimeout(r, 300));
      usarImagem(v, v.videoWidth, v.videoHeight);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "NotAllowedError")) setAviso("A captura não funcionou. Tente de novo ou use Colar imagem.");
    } finally { fluxo?.getTracks().forEach(t => t.stop()); }
  };

  // Parte 3: no Exe, a roda do mouse desce na janela sob o cursor entre uma captura e outra. Mexer o mouse, Parar ou Esc
  // interrompe (a janela do NordTool pode ficar por trás da que rola, então mexer o mouse é o Parar que sempre funciona).
  const exe = useMemo(() => invocadorExe(), []);
  const [rolando, setRolando] = useState(false);
  const pararRolagem = useRef(false);
  useEffect(() => {
    if (!rolando) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") pararRolagem.current = true; };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [rolando]);
  const capturarRolando = async () => {
    if (!exe || !navigator.mediaDevices?.getDisplayMedia) return;
    let fluxo: MediaStream | null = null;
    pararRolagem.current = false;
    try {
      fluxo = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const v = document.createElement("video");
      v.srcObject = fluxo; v.muted = true;
      await v.play();
      setRolando(true);
      setAviso("Ponha o mouse sobre a parte da janela que rola e solte. Começa em 3 segundos; mexer o mouse, Parar ou Esc interrompe.");
      await new Promise(r => setTimeout(r, 3000));
      const r = await rolarECapturar(v, primeiro => exe("rolagem_rolar", { primeiro }), () => pararRolagem.current);
      setBase(r.canvas); setAnotacoes([]); historico.current = new Historico(); setCriadoEm(Date.now());
      setAviso(fraseDoFim(r.fim, r.passos));
      void exe("rolagem_registrar", { passos: r.passos }).catch(() => undefined);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "NotAllowedError")) setAviso("A captura com rolagem não funcionou. Tente de novo ou use Juntar a próxima embaixo.");
    } finally { setRolando(false); fluxo?.getTracks().forEach(t => t.stop()); }
  };

  const colar = async () => {
    try {
      for (const item of await navigator.clipboard.read()) {
        const tipo = item.types.find(t => t.startsWith("image/"));
        if (tipo) { await abrirArquivo(await item.getType(tipo)); return; }
      }
      setAviso("Não há imagem copiada agora. No Windows, Win+Shift+S copia um pedaço da tela.");
    } catch { setAviso("O navegador não deixou ler a área de transferência. Aperte Ctrl+V aqui na página."); }
  };

  useEffect(() => {
    const aoColar = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find(x => x.type.startsWith("image/"));
      if (f && !(e.target as HTMLElement | null)?.closest("input, textarea")) { e.preventDefault(); void abrirArquivo(f); }
    };
    window.addEventListener("paste", aoColar);
    return () => window.removeEventListener("paste", aoColar);
  }, [abrirArquivo]);

  const traco = base ? espessura(base.width, base.height) : 2;
  useEffect(() => {
    const c = tela.current, ctx = c?.getContext("2d");
    if (!c || !ctx || !base) return;
    c.width = base.width; c.height = base.height;
    ctx.drawImage(base, 0, 0);
    for (const a of anotacoes) desenhar(ctx, a, traco);
    if (arraste && modo !== "recortar" && modo !== "texto" && modo !== "numero") desenhar(ctx, { tipo: modo, de: arraste.de, ate: arraste.ate, cor }, traco);
    if (arraste && modo === "recortar") {
      const k = caixaEntre(arraste.de, arraste.ate, base.width, base.height);
      ctx.save(); ctx.fillStyle = "rgba(15,23,42,0.45)";
      ctx.fillRect(0, 0, base.width, k.y); ctx.fillRect(0, k.y + k.h, base.width, base.height - k.y - k.h);
      ctx.fillRect(0, k.y, k.x, k.h); ctx.fillRect(k.x + k.w, k.y, base.width - k.x - k.w, k.h);
      ctx.strokeStyle = "#ffffff"; ctx.setLineDash([traco * 3, traco * 2]); ctx.lineWidth = traco; ctx.strokeRect(k.x, k.y, k.w, k.h); ctx.restore();
    }
  }, [base, anotacoes, arraste, modo, cor, traco]);

  const mudar = (nova: Anotacao[]) => { historico.current.guardar(anotacoes); setAnotacoes(nova); };
  const ponto = (e: EventoPonteiro<HTMLCanvasElement>) => pontoNaImagem({ x: e.clientX, y: e.clientY }, e.currentTarget.getBoundingClientRect(), base?.width ?? 1, base?.height ?? 1);

  const soltar = (e: EventoPonteiro<HTMLCanvasElement>) => {
    if (!arraste || !base) return;
    const fim = ponto(e);
    setArraste(null);
    if (modo === "recortar") {
      const k = caixaEntre(arraste.de, fim, base.width, base.height);
      if (!recorteValido(k)) return;
      const novo = document.createElement("canvas");
      novo.width = k.w; novo.height = k.h;
      const ctx = novo.getContext("2d");
      if (!ctx) return;
      ctx.translate(-k.x, -k.y); ctx.drawImage(base, 0, 0);
      for (const a of anotacoes) desenhar(ctx, a, traco);
      setBase(novo); setAnotacoes([]); historico.current = new Historico(); setModo("seta");
      return;
    }
    if (modo === "texto") { if (!texto.trim()) { setAviso("Escreva o texto acima antes de clicar na imagem."); return; } mudar([...anotacoes, { tipo: "texto", de: fim, ate: fim, cor, texto: texto.trim() }]); return; }
    if (modo === "numero") { mudar([...anotacoes, { tipo: "numero", de: fim, ate: fim, cor, numero: proximoNumero(anotacoes) }]); return; }
    const a: Anotacao = { tipo: modo, de: arraste.de, ate: fim, cor };
    if (anotacaoValida(a)) mudar([...anotacoes, a]);
  };

  const desfazer = useCallback(() => { const v = historico.current.desfazer(anotacoes); if (v) setAnotacoes(v); }, [anotacoes]);
  const refazer = useCallback(() => { const v = historico.current.refazer(anotacoes); if (v) setAnotacoes(v); }, [anotacoes]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement | null)?.closest("input, textarea")) return;
      if (e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) refazer(); else desfazer(); }
      else if (e.key.toLowerCase() === "y") { e.preventDefault(); refazer(); }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [desfazer, refazer]);

  const emArquivo = (tipo = "image/png") => new Promise<File | null>(r => {
    if (!tela.current) { r(null); return; }
    const nome = nomeDaCaptura(new Date()).replace(/\.png$/, tipo === "image/jpeg" ? ".jpg" : ".png");
    tela.current.toBlob(b => r(b && new File([b], nome, { type: tipo })), tipo, 0.9);
  });
  /** Cada captura que sai da tela (baixar, copiar, editor ou diário) entra no histórico deste aparelho. */
  const noHistorico = (f: Blob | null) => {
    const c = tela.current;
    if (!f || !banco || !c) return;
    guardarCaptura(banco, f, c.width, c.height).then(() => setVersao(v => v + 1), () => setAviso("Não consegui guardar no histórico deste aparelho."));
  };
  const diario = podeDiario && obra ? {
    obra: obra.nmObra,
    enviar: async (legenda: string) => {
      const jpeg = await emArquivo("image/jpeg");
      if (!jpeg) throw new Error("Sem imagem.");
      await enviarCapturaAoDiario(jpeg, jpeg.name, legenda);
      noHistorico(await emArquivo());
    },
  } : null;
  const pendencia = podePendencia && obra ? {
    obra: obra.nmObra,
    enviar: async (local: string, descricao: string) => {
      const jpeg = await emArquivo("image/jpeg");
      if (!jpeg) throw new Error("Sem imagem.");
      await abrirPendenciaComCaptura(jpeg, jpeg.name, local, descricao);
      noHistorico(await emArquivo());
    },
  } : null;
  const copiar = async () => {
    const f = await emArquivo();
    try { if (!f) throw new Error(); await navigator.clipboard.write([new ClipboardItem({ "image/png": f })]); setAviso("Imagem copiada. Cole onde quiser com Ctrl+V."); noHistorico(f); }
    catch { setAviso("O navegador não deixou copiar a imagem. Use Baixar PNG."); }
  };
  const abrirNoEditor = async () => { const f = await emArquivo(); noHistorico(f); if (f) navegar(ROTAS_EDICAO.imagem, { state: { arquivoSoltoEditor: passarArquivoAoEditor(ROTAS_EDICAO.imagem, f) } }); };

  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Monitor className="h-5 w-5 text-blue-600" />Captura anotada</h1>
        <input ref={entrada} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrirArquivo(f); }} />
        <button type="button" className={botao} onClick={() => entrada.current?.click()}><FolderOpen className="h-4 w-4" />Abrir imagem</button>
        <button type="button" className={botao} onClick={() => void colar()}><ClipboardPaste className="h-4 w-4" />Colar imagem</button>
        <button type="button" onClick={() => void capturar()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
          <Monitor className="h-4 w-4" />Capturar tela ou janela
        </button>
        {exe && (rolando
          ? <button type="button" onClick={() => { pararRolagem.current = true; }} className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white"><Square className="h-4 w-4" />Parar a rolagem</button>
          : <button type="button" onClick={() => void capturarRolando()} title="Escolha a janela; o NordTool rola sozinho e junta as partes" className={botao}><MousePointer2 className="h-4 w-4" />Capturar com rolagem</button>)}
      </div>
      <p className="text-xs text-slate-500">Escolha a tela ou a janela, recorte a região e anote. A imagem fica no aparelho até você baixar, copiar ou enviar ao diário. Ctrl+V cola um print, Ctrl+Z desfaz.</p>
      {aviso && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      {base && (
        <>
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            {FERRAMENTAS.map(f => (
              <button key={f.id} type="button" aria-pressed={modo === f.id} onClick={() => setModo(f.id)} className={`${botao} ${modo === f.id ? "border-blue-600 bg-blue-600 text-white" : ""}`}>
                <f.icone className="h-4 w-4" />{f.rotulo}
              </button>
            ))}
            <span className="mx-1 flex gap-1">
              {CORES.map(c => <button key={c} type="button" aria-label={`Cor ${c}`} aria-pressed={cor === c} onClick={() => setCor(c)} className={`h-6 w-6 rounded-full border-2 ${cor === c ? "border-slate-800" : "border-white"}`} style={{ background: c }} />)}
            </span>
            {modo === "texto" && <input value={texto} onChange={e => setTexto(e.target.value.slice(0, 120))} placeholder="Texto, depois clique na imagem" className="rounded-lg border border-slate-200 px-2 py-1 text-xs" />}
            <button type="button" aria-pressed={juntar} onClick={() => setJuntar(j => !j)} title="Role a página, capture de novo e a próxima entra embaixo, sem repetir o trecho igual" className={`${botao} ${juntar ? "border-blue-600 bg-blue-600 text-white" : ""}`}><ArrowDownToLine className="h-4 w-4" />Juntar a próxima embaixo</button>
            <button type="button" className={botao} disabled={!historico.current.podeDesfazer} onClick={desfazer} aria-label="Desfazer"><Undo2 className="h-4 w-4" /></button>
            <button type="button" className={botao} disabled={!historico.current.podeRefazer} onClick={refazer} aria-label="Refazer"><Redo2 className="h-4 w-4" /></button>
          </div>
          <canvas ref={tela} className="max-h-[70vh] max-w-full touch-none self-start rounded-xl border border-slate-200 bg-slate-50 object-contain" style={{ cursor: "crosshair" }}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); const p = ponto(e); setArraste({ de: p, ate: p }); }}
            onPointerMove={e => { if (arraste) setArraste({ de: arraste.de, ate: ponto(e) }); }}
            onPointerUp={soltar} onPointerCancel={() => setArraste(null)} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={botao} onClick={() => void emArquivo().then(f => { if (f) { baixarArquivo(f); noHistorico(f); } })}><Download className="h-4 w-4" />Baixar PNG</button>
            <button type="button" className={botao} onClick={() => void copiar()}><Copy className="h-4 w-4" />Copiar imagem</button>
            <button type="button" className={botao} onClick={() => void abrirNoEditor()}><ImagePlus className="h-4 w-4" />Abrir no editor de imagem</button>
            <span className="self-center text-xs text-slate-400">{base.width} × {base.height} px</span>
          </div>
        </>
      )}
      <PainelCapturas banco={banco} versao={versao} aoReabrir={b => void abrirArquivo(b)} diario={diario} pendencia={pendencia} temImagem={!!base} criadoEm={criadoEm} />
    </div>
  );
}

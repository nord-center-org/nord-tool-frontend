import { formatoDeGravacao } from "@/react-app/utils/drumcamAoVivo";
import { dataBr, type QuadroVideo } from "@/react-app/utils/diarioObra";

export interface OpcoesVideo {
  /** Segundos de cada foto na tela. */
  porFoto: number;
  /** Segundos da transição (dissolve) entre fotos. */
  transicao: number;
  titulo: string;
  largura?: number;
  altura?: number;
}

export interface VideoPronto { blob: Blob; ext: "mp4" | "webm" }

const FPS = 30;

/** Desenha a foto cobrindo o quadro, com um zoom lento (efeito "Ken Burns") de `t` 0 a 1. */
function desenharFoto(ctx: CanvasRenderingContext2D, img: ImageBitmap, w: number, h: number, t: number, alpha: number) {
  const escala = Math.max(w / img.width, h / img.height) * (1.04 + 0.06 * t);
  const dw = img.width * escala, dh = img.height * escala;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.globalAlpha = 1;
}

function desenharLegenda(ctx: CanvasRenderingContext2D, q: QuadroVideo, w: number, h: number, titulo: string) {
  const faixa = Math.round(h * 0.16);
  const grad = ctx.createLinearGradient(0, h - faixa * 1.6, 0, h);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.75)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, h - faixa * 1.6, w, faixa * 1.6);
  const m = Math.round(w * 0.035);
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "alphabetic";
  ctx.font = `800 ${Math.round(h * 0.07)}px Inter, system-ui, sans-serif`;
  ctx.fillText(dataBr(q.data), m, h - m - Math.round(h * 0.045));
  ctx.font = `500 ${Math.round(h * 0.035)}px Inter, system-ui, sans-serif`;
  const legenda = q.legenda ?? "";
  let texto = legenda;
  while (texto && ctx.measureText(texto).width > w - m * 2) texto = texto.slice(0, -2);
  ctx.fillText(texto === legenda ? texto : `${texto}…`, m, h - m);
  ctx.font = `700 ${Math.round(h * 0.03)}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText(titulo, w - m, m + Math.round(h * 0.03));
  ctx.textAlign = "left";
}

/**
 * Vídeo de evolução gerado no aparelho: as fotos em ordem cronológica, com a data e a legenda na tela e dissolve
 * entre elas. Usa o canvas + MediaRecorder (MP4 onde o navegador grava MP4, senão WebM), num ritmo de relógio
 * (setInterval), sem travar a tela; as fotos são baixadas uma à frente. Cancela com o `sinal`.
 */
export async function gerarVideoEvolucao(
  quadros: QuadroVideo[],
  carregar: (idFoto: number) => Promise<Blob>,
  opcoes: OpcoesVideo,
  onProgresso: (feito: number) => void,
  sinal: AbortSignal,
): Promise<VideoPronto> {
  if (!quadros.length) throw new Error("Escolha dias com fotos.");
  if (typeof MediaRecorder === "undefined") throw new Error("Este navegador não grava vídeo. Use o Chrome, o Edge ou o app.");
  const w = opcoes.largura ?? 1280, h = opcoes.altura ?? 720;
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);

  const imagens = new Map<number, Promise<ImageBitmap>>();
  const imagem = (i: number) => {
    if (i < 0 || i >= quadros.length) return null;
    let p = imagens.get(i);
    if (!p) { p = carregar(quadros[i].idFoto).then(b => createImageBitmap(b, { imageOrientation: "from-image" })); imagens.set(i, p); }
    return p;
  };
  const liberar = async (i: number) => { const p = imagens.get(i); imagens.delete(i); try { (await p)?.close(); } catch { /* já fechada */ } };

  const { mime, ext } = formatoDeGravacao(m => MediaRecorder.isTypeSupported(m));
  const stream = canvas.captureStream(FPS);
  const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 5_000_000 });
  const partes: Blob[] = [];
  rec.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
  const fim = new Promise<void>(ok => { rec.onstop = () => ok(); });

  let atual = await imagem(0)!;
  void imagem(1);
  rec.start(1000);
  const porFoto = Math.max(0.6, opcoes.porFoto), trans = Math.min(opcoes.transicao, porFoto / 2);
  const quadrosPorFoto = Math.round(porFoto * FPS), quadrosTrans = Math.round(trans * FPS);

  try {
    for (let i = 0; i < quadros.length; i++) {
      if (sinal.aborted) throw new DOMException("Cancelado", "AbortError");
      const proxima = i + 1 < quadros.length ? await imagem(i + 1) : null;
      void imagem(i + 2);
      for (let f = 0; f < quadrosPorFoto; f++) {
        if (sinal.aborted) throw new DOMException("Cancelado", "AbortError");
        const t = f / quadrosPorFoto;
        ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
        desenharFoto(ctx, atual, w, h, t, 1);
        const emTransicao = proxima && f >= quadrosPorFoto - quadrosTrans;
        if (emTransicao) desenharFoto(ctx, proxima, w, h, 0, (f - (quadrosPorFoto - quadrosTrans)) / quadrosTrans);
        desenharLegenda(ctx, emTransicao && f > quadrosPorFoto - quadrosTrans / 2 ? quadros[i + 1] : quadros[i], w, h, opcoes.titulo);
        await new Promise(r => setTimeout(r, 1000 / FPS));
      }
      void liberar(i);
      if (proxima) atual = proxima;
      onProgresso(i + 1);
    }
  } finally {
    if (rec.state !== "inactive") rec.stop();
    stream.getTracks().forEach(t => t.stop());
    await fim;
    for (const i of [...imagens.keys()]) await liberar(i);
  }
  return { blob: new Blob(partes, { type: rec.mimeType || mime || `video/${ext}` }), ext };
}

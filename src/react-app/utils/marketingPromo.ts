/** Motor local do protótipo Caixinha. Não lê dados da conta nem faz requisições. */
export const LARGURA_PROMO = 720;
export const ALTURA_PROMO = 1280;
export const DURACAO_PROMO = 16;

export const MODELOS_PROMO = [
  { id: "direto", nome: "Demonstração", gancho: "Chega de copia e cola na Caixinha?", legenda: "Veja como usar a planilha da empresa e reunir os comprovantes em um PDF com o NordTool." },
  { id: "resultado", nome: "Antes e depois", gancho: "Da planilha vazia à prestação de contas.", legenda: "A Caixinha do NordTool preenche o seu modelo e reúne os comprovantes em um PDF." },
  { id: "tutorial", nome: "Tutorial rápido", gancho: "Feche a Caixinha em três etapas.", legenda: "Carregue seu modelo, mapeie as colunas e exporte a planilha preenchida com os comprovantes." },
] as const;
export const CTA_PROMO = "Solicite acesso ao NordTool";
export const LINK_PROMO = "https://nordtoolfrontend-develop.up.railway.app/cadastro";

export interface TextoPromo { gancho: string; cta: string; }
export type TelasDemoPromo = Partial<Record<number, HTMLImageElement>>;
interface Cena { etiqueta: string; titulo: string; destaque: string; aux: string; }
const cenas: readonly Cena[] = [
  { etiqueta: "CAIXINHA  /  PRESTAÇÃO DE CONTAS", titulo: "", destaque: "Prestação de contas", aux: "Planilha e comprovantes" },
  { etiqueta: "01  /  MODELO", titulo: "Use a planilha da sua empresa", destaque: "Modelo-Demo.xlsx", aux: "Arquivo de exemplo" },
  { etiqueta: "02  /  CONFIGURE UMA VEZ", titulo: "Mapeie as colunas", destaque: "Descrição   →   Coluna B", aux: "Valor   →   Coluna C" },
  { etiqueta: "03  /  EXPORTE", titulo: "Planilha pronta + um PDF", destaque: "Planilha preenchida", aux: "Comprovantes num PDF único" },
  { etiqueta: "NORDTOOL  /  MARKETING", titulo: "", destaque: "Solicite acesso", aux: "Link na legenda" },
];
const marcas = [0, 3.2, 6.6, 10, 13.4] as const;

export function indiceCenaPromo(tempo: number): number {
  return marcas.reduce<number>((i, inicio, atual) => Number.isFinite(tempo) && tempo >= inicio ? atual : i, 0);
}

function caixas(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, cor: string) {
  ctx.fillStyle = cor;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

function texto(ctx: CanvasRenderingContext2D, valor: string, x: number, y: number, tamanho: number, cor: string, negrito = true) {
  ctx.font = `${negrito ? 750 : 500} ${tamanho}px system-ui, sans-serif`;
  ctx.textBaseline = "top";
  ctx.fillStyle = cor;
  ctx.fillText(valor, x, y);
}

export function quebrarTexto(frase: string, largura: number, medir: (s: string) => number): string[] {
  const linhas: string[] = [];
  let atual = "";
  for (const palavra of frase.trim().split(/\s+/u).filter(Boolean)) {
    if (medir(palavra) > largura) {
      if (atual) linhas.push(atual);
      atual = "";
      for (const letra of palavra) {
        if (atual && medir(atual + letra) > largura) { linhas.push(atual); atual = ""; }
        atual += letra;
      }
    } else {
      const candidato = atual ? atual + " " + palavra : palavra;
      if (atual && medir(candidato) > largura) { linhas.push(atual); atual = palavra; }
      else atual = candidato;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function titulo(ctx: CanvasRenderingContext2D, valor: string, y: number, maxLinhas = 3) {
  const medirLinhas = (t: number) => {
    ctx.font = `750 ${t}px system-ui, sans-serif`;
    return quebrarTexto(valor, 590, s => ctx.measureText(s).width);
  };
  let tamanho = 56;
  let linhas = medirLinhas(tamanho);
  while (linhas.length > maxLinhas && tamanho > 36) {
    tamanho -= 4;
    linhas = medirLinhas(tamanho);
  }
  linhas.slice(0, maxLinhas).forEach((l, i) => texto(ctx, l, 64, y + i * (tamanho + 9), tamanho, "#ffffff"));
}

const suavizar = (v: number) => {
  const limitado = Math.max(0, Math.min(1, v));
  return limitado * limitado * (3 - 2 * limitado);
};

/** Cada quadro é independente. A mesma composição rende capa, prévia e vídeo. */
export function desenharPromo(ctx: CanvasRenderingContext2D, dados: TextoPromo, tempo: number | null, telas: TelasDemoPromo = {}) {
  const t = tempo ?? 0;
  const i = indiceCenaPromo(t);
  const cena = cenas[i];
  const tela = telas[i];
  const f = tempo === null || i === 0 ? 1 : suavizar((t - marcas[i]) / .66);
  const fundo = ctx.createRadialGradient(620, 430, 85, 252, 610, 780);
  fundo.addColorStop(0, "#153972"); fundo.addColorStop(1, "#061327");
  ctx.fillStyle = fundo; ctx.fillRect(0, 0, LARGURA_PROMO, ALTURA_PROMO);
  for (let x = 32; x < 720; x += 32) {
    for (let y = 360; y < 1100; y += 32) { ctx.fillStyle = "#a8d6ff24"; ctx.fillRect(x, y, 2, 2); }
  }
  caixas(ctx, 64, 65, 52, 49, 13, "#6de5ff");
  texto(ctx, "N", 82, 74, 29, "#0b2050");
  texto(ctx, "NordTool", 130, 74, 31, "#ffffff");
  caixas(ctx, 417, 72, 239, 34, 14, "#1f3c6b");
  texto(ctx, tela ? "TELA REAL · DADOS FICTÍCIOS" : "DEMONSTRAÇÃO ILUSTRADA", 430, 82, 13, "#dbedff");
  ctx.fillStyle = "#5986bd"; ctx.fillRect(64, 142, 592, 2);
  texto(ctx, cena.etiqueta, 64, 164, 19, "#85e7ff");
  titulo(ctx, i === 0 ? dados.gancho : i === 4 ? dados.cta : cena.titulo, 225);
  ctx.save();
  ctx.translate(0, 24 * (1 - f));
  ctx.globalAlpha = .40 + .60 * f;
  caixas(ctx, 70, 468, 586, 435, 31, "#05102b");
  caixas(ctx, 64, 454, 586, 435, 31, "#edf6ff");
  if (tela) {
    // Amplia suavemente a captura real, sem esconder o trecho principal.
    const w = 544, h = 360, x = 86, y = 508;
    caixas(ctx, x, y, w, h, 15, "#dceafb");
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 15); ctx.clip();
    const escala = Math.min(w / tela.naturalWidth, h / tela.naturalHeight) * (1 + .06 * f);
    const imgW = tela.naturalWidth * escala, imgH = tela.naturalHeight * escala;
    ctx.drawImage(tela, x + (w - imgW) / 2, y + (h - imgH) / 2, imgW, imgH);
    ctx.restore();
    texto(ctx, cena.destaque, 91, 473, 23, "#173861");
  } else {
  caixas(ctx, 88, 486, 534, 59, 13, "#1956a9");
  texto(ctx, i === 4 ? "Tudo no NordTool" : "Caixinha", 110, 502, 25, "#ffffff");
  texto(ctx, cena.destaque, 108, 590, 35, "#163157");
  texto(ctx, cena.aux, 108, 655, 26, "#4a5975", false);
  const slots = i === 3
    ? [["Fita crepe (demo)", "R$ 36,90"], ["Discos de corte (demo)", "R$ 72,10"]]
    : i === 2 ? [["Descrição", "Coluna B"], ["Valor", "Coluna C"]]
      : i === 1 ? [["Modelo XLSX", "Selecionado"], ["Dados", "Fictícios"]]
        : i === 4 ? [["Arquivo", "Planilha + PDF"], ["NordTool", "Link na legenda"]]
          : [["Despesas", "3 itens demo"], ["Comprovantes", "PDF"]];
  slots.forEach(([rotulo, valor], j) => {
    const y = 725 + j * 58;
    caixas(ctx, 102, y, 505, 45, 10, j === 0 ? "#d9eaff" : "#e5eef9");
    texto(ctx, rotulo, 116, y + 11, 18, "#173861");
    ctx.font = "750 18px system-ui, sans-serif";
    const largura = ctx.measureText(valor).width;
    texto(ctx, valor, 590 - largura, y + 11, 18, "#1a58a2");
  });
  }
  ctx.restore();
  caixas(ctx, 64, 972, 592, 73, 18, "#112955");
  texto(ctx, i === 4 ? "Solicite acesso pelo link na legenda" : "DADOS FICTÍCIOS  /  EXEMPLO DE FLUXO", 86, 998, 19, "#a0e9ff");
  ctx.fillStyle = "#365782"; ctx.fillRect(64, 1121, 592, 3);
  ctx.fillStyle = "#6de5ff"; ctx.fillRect(64, 1121, 592 * (tempo === null ? 1 : Math.max(0, Math.min(1, t / DURACAO_PROMO))), 3);
}

export function formatoPromo(suporta: (tipo: string) => boolean): string | null {
  return ["video/mp4;codecs=avc1.42001f,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(suporta) ?? null;
}

/** Mesmo contrato do upload privado: requer duração final no cabeçalho da caixa de filme. */
export function duracaoFinalizadaMp4(buffer: ArrayBuffer): number | null {
  const dados = new DataView(buffer);
  const moov = 0x6d6f6f76, mvhd = 0x6d766864;
  function buscar(tipo: number, inicio: number, fim: number) {
    for (let p = inicio; p + 8 <= fim;) {
      let n = dados.getUint32(p);
      let cabecalho = 8;
      if (n === 1) {
        if (p + 16 > fim) return null;
        n = Number(dados.getBigUint64(p + 8)); cabecalho = 16;
      } else if (n === 0) n = fim - p;
      if (n < cabecalho || p + n > fim) return null;
      if (dados.getUint32(p + 4) === tipo) return { inicio: p + cabecalho, fim: p + n };
      p += n;
    }
    return null;
  }
  const filme = buscar(moov, 0, dados.byteLength);
  const cab = filme && buscar(mvhd, filme.inicio, filme.fim);
  if (!cab || cab.inicio >= cab.fim) return null;
  const v = dados.getUint8(cab.inicio);
  if (v !== 0 && v !== 1) return null;
  const escalaPos = cab.inicio + (v === 1 ? 20 : 12);
  if (escalaPos + (v === 1 ? 12 : 8) > cab.fim) return null;
  const escala = dados.getUint32(escalaPos);
  const bruto = v === 1 ? Number(dados.getBigUint64(escalaPos + 4)) : dados.getUint32(escalaPos + 4);
  return escala > 0 && bruto > 0 ? bruto / escala : null;
}

export function imagemPromo(elemento: HTMLCanvasElement, dados: TextoPromo, telas: TelasDemoPromo = {}): Promise<Blob> {
  const ctx = elemento.getContext("2d");
  if (!ctx) return Promise.reject(new Error("A imagem não está disponível neste navegador."));
  desenharPromo(ctx, dados, null, telas);
  return new Promise((resolver, falhar) => elemento.toBlob(x => x ? resolver(x) : falhar(new Error("Não foi possível criar a imagem.")), "image/png"));
}

/** Grava no próprio aparelho. Áudio opcional importado pelo usuário; não usa voz remota. */
export async function videoPromo(elemento: HTMLCanvasElement, dados: TextoPromo, signal: AbortSignal, atualizar: (progresso: number) => void, voz?: File, telas: TelasDemoPromo = {}): Promise<File> {
  if (typeof MediaRecorder === "undefined" || typeof elemento.captureStream !== "function") {
    throw new Error("Este navegador não grava vídeo aqui. Use a imagem ou abra em outro navegador.");
  }
  const tipo = formatoPromo(t => MediaRecorder.isTypeSupported(t));
  const ctx = elemento.getContext("2d");
  if (!tipo || !ctx) throw new Error("Nenhum formato de vídeo compatível neste navegador.");
  if (document.hidden || signal.aborted) throw new Error("Abra esta aba para gerar o vídeo.");
  const stream = elemento.captureStream(30);
  let audio: AudioContext | undefined;
  let fonte: AudioBufferSourceNode | undefined;
  try {
    if (voz) {
      audio = new AudioContext();
      await audio.resume();
      const buffer = await audio.decodeAudioData(await voz.arrayBuffer());
      if (buffer.duration > DURACAO_PROMO + 0.1) throw new Error("Escolha uma locução de até 16 segundos.");
      const destino = audio.createMediaStreamDestination();
      fonte = audio.createBufferSource();
      fonte.buffer = buffer;
      fonte.connect(destino);
      destino.stream.getTracks().forEach(t => stream.addTrack(t));
    }
    if (document.hidden || signal.aborted) throw new Error("Gravação cancelada. Volte para esta aba e tente de novo.");
    desenharPromo(ctx, dados, 0, telas);
    const recorder = new MediaRecorder(stream, { mimeType: tipo, videoBitsPerSecond: 3_500_000 });
    return await new Promise<File>((resolver, falhar) => {
      const partes: Blob[] = [];
      let quadro = 0;
      let terminou = false;
      const limpar = () => {
        cancelAnimationFrame(quadro);
        signal.removeEventListener("abort", cancelar);
        document.removeEventListener("visibilitychange", visibilidade);
      };
      const erro = (mensagem: string) => {
        if (terminou) return;
        terminou = true;
        limpar();
        if (recorder.state !== "inactive") recorder.stop();
        falhar(new Error(mensagem));
      };
      const cancelar = () => erro("Gravação cancelada.");
      const visibilidade = () => { if (document.hidden) erro("A aba saiu de foco. Mantenha esta aba aberta enquanto gera o vídeo."); };
      recorder.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
      recorder.onerror = () => erro("O navegador não conseguiu gravar. Tente de novo ou exporte a imagem.");
      recorder.onstop = () => {
        if (terminou) return;
        terminou = true;
        limpar();
        const mime = (recorder.mimeType || partes[0]?.type || tipo).split(";")[0];
        const file = new File(partes, `nordtool-caixinha.${mime === "video/mp4" ? "mp4" : "webm"}`, { type: mime });
        if (file.size) resolver(file); else falhar(new Error("O vídeo ficou vazio. Tente novamente."));
      };
      signal.addEventListener("abort", cancelar, { once: true });
      document.addEventListener("visibilitychange", visibilidade);
      try { recorder.start(); fonte?.start(); } catch { erro("Não foi possível iniciar a captura de vídeo."); return; }
      const inicio = performance.now();
      let anterior = -1;
      const render = (agora: number) => {
        const t = Math.min(DURACAO_PROMO, (agora - inicio) / 1000);
        try { desenharPromo(ctx, dados, t, telas); } catch { erro("Não foi possível desenhar o vídeo."); return; }
        const progresso = Math.floor(100 * t / DURACAO_PROMO);
        if (anterior !== progresso) { anterior = progresso; atualizar(progresso); }
        if (t < DURACAO_PROMO) quadro = requestAnimationFrame(render);
        else if (recorder.state !== "inactive") recorder.stop();
      };
      quadro = requestAnimationFrame(render);
    });
  } finally {
    stream.getTracks().forEach(t => t.stop());
    if (audio) void audio.close().catch(() => undefined);
  }
}

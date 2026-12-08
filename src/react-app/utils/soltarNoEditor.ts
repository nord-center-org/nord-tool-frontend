export const ROTAS_EDICAO = {
  pdf: "/ferramentas/editor-pdf",
  imagem: "/ferramentas/editor-imagem",
  video: "/ferramentas/editor-video",
  audio: "/ferramentas/editor-audio",
} as const;

export type RotaEdicao = typeof ROTAS_EDICAO[keyof typeof ROTAS_EDICAO];

const extensoes: Record<string, keyof typeof ROTAS_EDICAO> = {
  pdf: "pdf",
  png: "imagem", jpg: "imagem", jpeg: "imagem", jfif: "imagem", webp: "imagem", gif: "imagem", bmp: "imagem", avif: "imagem",
  mp4: "video", webm: "video", mov: "video", m4v: "video", ogv: "video", mpeg: "video", mpg: "video",
  wav: "audio", mp3: "audio", m4a: "audio", mp4a: "audio", aac: "audio", ogg: "audio", oga: "audio", flac: "audio", opus: "audio",
};
const imagemSegura = /^image\/(?:png|jpeg|jpg|webp|gif|bmp|x-ms-bmp|avif)$/i;

/** Sem extensão, o MIME pode identificar arquivos recebidos de outro app. O editor valida o conteúdo. */
export function rotaDoArquivo(arquivo: Pick<File, "name" | "type">): RotaEdicao | null {
  const ext = /\.([a-z0-9]+)$/i.exec(arquivo.name)?.[1].toLowerCase();
  const porExtensao = ext && Object.prototype.hasOwnProperty.call(extensoes, ext) ? extensoes[ext] : null;
  const mime = arquivo.type.toLowerCase();
  if (mime === "application/pdf") return ROTAS_EDICAO.pdf;
  if (imagemSegura.test(mime)) return ROTAS_EDICAO.imagem;
  if (mime.startsWith("video/")) return ROTAS_EDICAO.video;
  if (mime.startsWith("audio/")) return ROTAS_EDICAO.audio;
  if (mime && !["application/octet-stream", "application/ogg"].includes(mime)) return null;
  return porExtensao ? ROTAS_EDICAO[porExtensao] : null;
}

export function arrasteTemArquivos(transferencia: Pick<DataTransfer, "types" | "files">): boolean {
  return transferencia.types.includes("Files") || transferencia.files.length > 0;
}

let entrega: { id: number; rota: RotaEdicao; arquivo: File } | null = null;
let sequencia = 0;
let expiracao: ReturnType<typeof setTimeout> | undefined;

/** Somente o identificador passa pelo histórico. O arquivo nunca sai da memória desta aba. */
export function passarArquivoAoEditor(rota: RotaEdicao, arquivo: File): number {
  const id = ++sequencia;
  entrega = { id, rota, arquivo };
  clearTimeout(expiracao);
  expiracao = setTimeout(() => { entrega = null; }, 60_000);
  return id;
}

export function receberArquivoDoEditor(rota: RotaEdicao, id: unknown): File | null {
  if (!entrega || entrega.rota !== rota || entrega.id !== id) return null;
  const { arquivo } = entrega;
  clearTimeout(expiracao);
  entrega = null;
  return arquivo;
}
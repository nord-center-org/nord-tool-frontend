/** Player de mídia (SPEC-40 E072, parte 1): lista, legendas SRT e VTT, continuar de onde parou. Tudo no aparelho. */
export const VELOCIDADES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4];
export const CHAVE_POSICAO = "nordtool:player-midia:posicoes";
export const POSICOES_GUARDADAS = 100;
const MARGEM = 5;

export interface Legenda { ini: number; fim: number; texto: string }
export type Tipo = "video" | "audio" | "legenda" | "outro";

const VIDEO = ["mp4", "m4v", "webm", "mov", "ogv", "mkv", "avi", "wmv", "flv", "mpg", "mpeg", "ts", "3gp"];
const AUDIO = ["mp3", "m4a", "aac", "ogg", "oga", "opus", "wav", "flac", "wma"];
/** Formatos que os navegadores não tocam: ficam para o motor da parte 2. */
export const SO_COM_MOTOR = ["mkv", "avi", "wmv", "flv", "mpg", "mpeg", "ts", "wma"];

export const extensao = (nome: string) => (/\.([^.]+)$/.exec(nome)?.[1] ?? "").toLowerCase();
export const semExtensao = (nome: string) => nome.replace(/\.[^.]+$/, "");

export function tipoDoArquivo(nome: string, mime = ""): Tipo {
  const e = extensao(nome);
  if (e === "srt" || e === "vtt") return "legenda";
  if (VIDEO.includes(e) || mime.startsWith("video/")) return "video";
  if (AUDIO.includes(e) || mime.startsWith("audio/")) return "audio";
  return "outro";
}

/** "nao" quando o navegador com certeza não toca; "talvez" quando só tentando se sabe. */
export function tocaNoNavegador(nome: string, mime: string, podeTocar: (m: string) => string): "sim" | "talvez" | "nao" {
  if (SO_COM_MOTOR.includes(extensao(nome))) return "nao";
  if (!mime) return "talvez";
  const r = podeTocar(mime);
  return r === "probably" ? "sim" : r === "maybe" ? "talvez" : "nao";
}

function tempo(s: string): number | null {
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?$/.exec(s.trim());
  if (!m) return null;
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number((m[4] ?? "0").padEnd(3, "0")) / 1000;
}

/** Lê SRT ou VTT. Blocos sem tempo válido são pulados; as marcas de estilo viram texto simples. */
export function lerLegenda(texto: string): Legenda[] {
  const blocos = texto.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split(/\n{2,}/);
  const saida: Legenda[] = [];
  for (const b of blocos) {
    const linhas = b.split("\n");
    const i = linhas.findIndex(l => l.includes("-->"));
    if (i < 0) continue;
    const [a, z] = linhas[i].split("-->");
    const ini = tempo(a), fim = tempo((z ?? "").trim().split(/\s+/)[0] ?? "");
    const corpo = linhas.slice(i + 1).join("\n").replace(/<[^>]+>/g, "").replace(/\{\\[^}]*\}/g, "").trim();
    if (ini === null || fim === null || fim <= ini || !corpo) continue;
    saida.push({ ini, fim, texto: corpo });
  }
  return saida.sort((x, y) => x.ini - y.ini);
}

/** As falas que aparecem no instante t, já com o atraso aplicado (positivo atrasa a legenda). */
export function falasEm(legendas: Legenda[], t: number, atraso = 0): string[] {
  const x = t - atraso;
  return legendas.filter(l => l.ini <= x && x < l.fim).map(l => l.texto);
}

/** Ordem natural ("aula 2" antes de "aula 10") e cada mídia pega a legenda de mesmo nome. */
export function montarLista<T extends { name: string; type?: string }>(arquivos: T[]): { midia: T; legenda: T | null }[] {
  const legendas = new Map(arquivos.filter(a => tipoDoArquivo(a.name) === "legenda").map(a => [semExtensao(a.name).toLowerCase().replace(/\.(pt|pt-br|por|en|eng)$/, ""), a]));
  return arquivos
    .filter(a => { const t = tipoDoArquivo(a.name, a.type); return t === "video" || t === "audio"; })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { numeric: true, sensitivity: "base" }))
    .map(midia => ({ midia, legenda: legendas.get(semExtensao(midia.name).toLowerCase()) ?? null }));
}

export function proximo(total: number, atual: number, repetirLista: boolean): number | null {
  if (atual + 1 < total) return atual + 1;
  return repetirLista && total > 0 ? 0 : null;
}

type Posicoes = Record<string, { t: number; em: number }>;
function ler(armazenamento: Pick<Storage, "getItem">): Posicoes {
  try { const v = JSON.parse(armazenamento.getItem(CHAVE_POSICAO) ?? "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
}

/** Onde continuar; null quando mal começou ou já estava no fim. */
export function lerPosicao(armazenamento: Pick<Storage, "getItem">, chave: string, duracao: number): number | null {
  const t = ler(armazenamento)[chave]?.t;
  if (typeof t !== "number" || !Number.isFinite(t) || t < MARGEM) return null;
  return Number.isFinite(duracao) && duracao > 0 && t > duracao - MARGEM ? null : t;
}

export function guardarPosicao(armazenamento: Pick<Storage, "getItem" | "setItem">, chave: string, t: number, duracao: number, agora = Date.now()) {
  const todas = ler(armazenamento);
  if (t < MARGEM || (Number.isFinite(duracao) && duracao > 0 && t > duracao - MARGEM)) delete todas[chave];
  else todas[chave] = { t: Math.round(t), em: agora };
  const mantidas = Object.entries(todas).sort((a, b) => b[1].em - a[1].em).slice(0, POSICOES_GUARDADAS);
  try { armazenamento.setItem(CHAVE_POSICAO, JSON.stringify(Object.fromEntries(mantidas))); } catch { /* cheio: só não guarda */ }
}

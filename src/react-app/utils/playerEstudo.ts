/**
 * Player de estudo (SPEC-40 E074): as contas do player ficam aqui, puras e testadas — tempo escrito, velocidade
 * fina, o trecho de A até B e os marcadores (guardados só neste aparelho, por arquivo, e exportados em CSV).
 * A tela fica em pages/FerramentaPlayerEstudo.tsx.
 */
export const VELOCIDADE_MIN = 0.25;
export const VELOCIDADE_MAX = 3;
export const PASSO_VELOCIDADE = 0.05;
export const CHAVE = "nordtool:player-estudo:marcadores";
/** Quantos arquivos guardam marcadores; o mais antigo sai primeiro. */
export const ARQUIVOS_GUARDADOS = 50;

export interface Marcador { tempo: number; nome: string }
export interface Trecho { a: number; b: number; vezes: number | null }

/** 75.4 → "1:15", 3725 → "1:02:05". */
export function formatarTempo(s: number): string {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const t = Math.floor(s), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), seg = t % 60;
  const ss = String(seg).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Soma `delta` e arredonda ao passo, dentro dos limites. */
export function ajustarVelocidade(atual: number, delta: number): number {
  const v = Math.round((atual + delta) / PASSO_VELOCIDADE) * PASSO_VELOCIDADE;
  return Math.min(VELOCIDADE_MAX, Math.max(VELOCIDADE_MIN, Number(v.toFixed(2))));
}

/** O trecho com A antes de B, ou null se os dois pontos estão colados. */
export function montarTrecho(a: number, b: number, vezes: number | null): Trecho | null {
  const [x, y] = a <= b ? [a, b] : [b, a];
  return y - x < 0.2 ? null : { a: x, b: y, vezes: vezes && vezes > 0 ? Math.floor(vezes) : null };
}

/**
 * O que fazer ao chegar num tempo: voltar para A (e quantas voltas faltam) ou seguir.
 * `feitas` conta as voltas já dadas; com `vezes` null, repete sem fim.
 */
export function passoDoTrecho(t: number, trecho: Trecho | null, feitas: number): { voltarPara: number | null; feitas: number } {
  if (!trecho || t < trecho.b) return { voltarPara: null, feitas };
  if (trecho.vezes !== null && feitas + 1 >= trecho.vezes) return { voltarPara: null, feitas: feitas + 1 };
  return { voltarPara: trecho.a, feitas: feitas + 1 };
}

export function adicionarMarcador(lista: Marcador[], tempo: number, nome: string): Marcador[] {
  const m = { tempo: Math.max(0, Math.round(tempo * 10) / 10), nome: nome.trim() || `Marcador ${lista.length + 1}` };
  return [...lista.filter(x => Math.abs(x.tempo - m.tempo) >= 0.1), m].sort((a, b) => a.tempo - b.tempo);
}

/** Um arquivo é reconhecido pelo nome, tamanho e data, sem ler o conteúdo. */
export const chaveDoArquivo = (f: { name: string; size: number; lastModified: number }) => `${f.name}|${f.size}|${f.lastModified}`;

type Guardado = Record<string, { usado: number; marcadores: Marcador[] }>;

function ler(armazenamento: Pick<Storage, "getItem">): Guardado {
  try { const v = JSON.parse(armazenamento.getItem(CHAVE) ?? "{}"); return v && typeof v === "object" ? v as Guardado : {}; } catch { return {}; }
}

export function lerMarcadores(armazenamento: Pick<Storage, "getItem">, chave: string): Marcador[] {
  const m = ler(armazenamento)[chave]?.marcadores;
  return Array.isArray(m) ? m.filter(x => typeof x?.tempo === "number" && typeof x?.nome === "string") : [];
}

export function guardarMarcadores(armazenamento: Pick<Storage, "getItem" | "setItem">, chave: string, marcadores: Marcador[], agora = Date.now()) {
  const tudo = ler(armazenamento);
  if (marcadores.length) tudo[chave] = { usado: agora, marcadores }; else delete tudo[chave];
  const mantidos = Object.entries(tudo).sort((a, b) => b[1].usado - a[1].usado).slice(0, ARQUIVOS_GUARDADOS);
  try { armazenamento.setItem(CHAVE, JSON.stringify(Object.fromEntries(mantidos))); } catch { /* sem espaço: segue só na tela */ }
}

/** CSV com tempo, segundos e nome; aspas dobradas e fórmula neutralizada para a planilha não executar nada. */
export function marcadoresEmCsv(lista: Marcador[]): string {
  const celula = (s: string) => { const t = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; return `"${t.replace(/"/g, '""')}"`; };
  return ["tempo;segundos;nome", ...lista.map(m => `${formatarTempo(m.tempo)};${m.tempo.toString().replace(".", ",")};${celula(m.nome)}`)].join("\r\n") + "\r\n";
}

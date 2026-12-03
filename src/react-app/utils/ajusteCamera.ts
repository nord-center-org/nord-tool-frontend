/**
 * FUNC-16 (Drumcam v6): ajustes de cada câmera que valem na prévia e no arquivo gravado.
 * Girar (0/90/180/270°) e espelhar ficam guardados por nome da câmera neste aparelho; o deslocamento depois do zoom
 * (arrastar a imagem) vale enquanto a câmera estiver aberta.
 */
export type Rotacao = 0 | 90 | 180 | 270;
export interface AjusteCamera { rotacao: Rotacao; espelho: boolean }
/** Deslocamento do recorte, em fração da largura/altura do quadro (0 = centro). */
export interface Deslocamento { x: number; y: number }

export const AJUSTE_PADRAO: AjusteCamera = { rotacao: 0, espelho: false };
export const CHAVE_AJUSTES = "drumcam-ajustes-camera";

export const proximaRotacao = (r: Rotacao): Rotacao => ((r + 90) % 360) as Rotacao;
export const deitada = (r: Rotacao) => r === 90 || r === 270;

/** Largura e altura do quadro depois de girar. */
export function dimensoesGiradas(w: number, h: number, r: Rotacao): { w: number; h: number } {
  return deitada(r) ? { w: h, h: w } : { w, h };
}

/** Com zoom S, o recorte só pode andar até a borda: |d| ≤ (1 − 1/S) / 2. Sem zoom, volta ao centro. */
export function limitarDeslocamento(d: Deslocamento, zoom: number): Deslocamento {
  if (!(zoom > 1)) return { x: 0, y: 0 };
  const m = (1 - 1 / zoom) / 2;
  const lim = (v: number) => Math.max(-m, Math.min(m, Number.isFinite(v) ? v : 0));
  return { x: lim(d.x), y: lim(d.y) };
}

/** Arrastar dx/dy pixels numa área de largura/altura w/h com zoom S: a imagem acompanha o dedo. */
export function arrastar(d: Deslocamento, dx: number, dy: number, w: number, h: number, zoom: number): Deslocamento {
  if (!(zoom > 1) || w <= 0 || h <= 0) return { x: 0, y: 0 };
  return limitarDeslocamento({ x: d.x + dx / (w * zoom), y: d.y + dy / (h * zoom) }, zoom);
}

/**
 * Transformação CSS da prévia: zoom e deslocamento, depois girar (encolhendo para caber quando deita numa área
 * com proporção `proporcaoArea` = largura/altura) e espelhar.
 */
export function transformacaoCss(a: AjusteCamera, zoom = 1, d: Deslocamento = { x: 0, y: 0 }, proporcaoArea = 16 / 9): string | undefined {
  const partes: string[] = [];
  if (zoom > 1) partes.push(`scale(${zoom})`, `translate(${(d.x * 100).toFixed(3)}%, ${(d.y * 100).toFixed(3)}%)`);
  if (a.rotacao) {
    partes.push(`rotate(${a.rotacao}deg)`);
    if (deitada(a.rotacao)) partes.push(`scale(${Math.min(proporcaoArea, 1 / proporcaoArea).toFixed(4)})`);
  }
  if (a.espelho) partes.push("scaleX(-1)");
  return partes.length ? partes.join(" ") : undefined;
}

/** Recorte da origem (largura W, altura H) com zoom S centrado no deslocamento d. */
export function recorteComZoom(W: number, H: number, zoom: number, d: Deslocamento): { sx: number; sy: number; sw: number; sh: number } {
  const z = Math.max(1, zoom);
  const sw = W / z, sh = H / z;
  const lim = limitarDeslocamento(d, z);
  return { sx: (W - sw) / 2 - lim.x * W, sy: (H - sh) / 2 - lim.y * H, sw, sh };
}

type Armazenamento = Pick<Storage, "getItem" | "setItem">;
const armazem = (): Armazenamento | null => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };

export function lerAjustes(a: Armazenamento | null = armazem()): Record<string, AjusteCamera> {
  try {
    const v = JSON.parse(a?.getItem(CHAVE_AJUSTES) ?? "{}") as Record<string, Partial<AjusteCamera>>;
    const r: Record<string, AjusteCamera> = {};
    for (const [nome, x] of Object.entries(v ?? {})) {
      const rot = [0, 90, 180, 270].includes(Number(x?.rotacao)) ? (Number(x?.rotacao) as Rotacao) : 0;
      r[nome] = { rotacao: rot, espelho: x?.espelho === true };
    }
    return r;
  } catch { return {}; }
}

const ouvintes = new Set<() => void>();
const deslocamentos = new Map<string, Deslocamento>();

export function ajusteDe(nome: string, a: Armazenamento | null = armazem()): AjusteCamera {
  return lerAjustes(a)[nome] ?? AJUSTE_PADRAO;
}

export function gravarAjuste(nome: string, ajuste: AjusteCamera, a: Armazenamento | null = armazem()) {
  const todos = lerAjustes(a);
  if (ajuste.rotacao === 0 && !ajuste.espelho) delete todos[nome]; else todos[nome] = ajuste;
  try { a?.setItem(CHAVE_AJUSTES, JSON.stringify(todos)); } catch { /* sem armazenamento: vale só agora */ }
  ouvintes.forEach(f => f());
}

export const deslocamentoDe = (id: string): Deslocamento => deslocamentos.get(id) ?? { x: 0, y: 0 };
export function mudarDeslocamento(id: string, d: Deslocamento) { deslocamentos.set(id, d); ouvintes.forEach(f => f()); }

/** Avisa quem mostra ou grava a câmera (Mesa, Monitoramento) quando um ajuste muda. */
export function aoMudarAjustes(f: () => void): () => void { ouvintes.add(f); return () => { ouvintes.delete(f); }; }

import type { MinaMineracao } from "./motorMineracao.ts";
import type { NivelQualidade } from "../../render/qualidadeNordRender.ts";

type RGB = readonly [number, number, number];
interface ClimaMina {
  nome: string; chave: string; recorte: string; ambiente: string; terra: string;
  lanterna: RGB; bruma: RGB; intensidade: number; preenchimento: number; hemisferio: number;
  cor: "quente" | "frio" | "neutro"; exposicao: number;
}
export const LUZ_MINA: Readonly<Record<MinaMineracao, ClimaMina>> = {
  classica: { nome: "Galeria de cobre", chave: "#ffe1af", recorte: "#81a3c0", ambiente: "#d4d8c8", terra: "#47362c", lanterna: [255, 214, 127], bruma: [117, 92, 64], intensidade: 1.72, preenchimento: .72, hemisferio: 1.18, cor: "quente", exposicao: 1.04 },
  cristal: { nome: "Luz entre os cristais", chave: "#d5d7ff", recorte: "#65dbeb", ambiente: "#b8c9f4", terra: "#45356f", lanterna: [190, 245, 255], bruma: [95, 90, 163], intensidade: 1.65, preenchimento: .95, hemisferio: 1.27, cor: "frio", exposicao: 1.06 },
  deserto: { nome: "Galeria de âmbar e poeira", chave: "#ffcc91", recorte: "#c6aa92", ambiente: "#f2d6a8", terra: "#684023", lanterna: [255, 223, 139], bruma: [174, 117, 67], intensidade: 1.84, preenchimento: .65, hemisferio: 1.26, cor: "quente", exposicao: 1.04 },
};
export const FEIXE_MINA = [96, 48] as const;
export const HALO_MINA = 48;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };

/** Textura original: cone longitudinal, borda macia, transparência limitada. */
export function pixelsFeixeMina(mina: MinaMineracao): Uint8Array {
  const [w, h] = FEIXE_MINA, out = new Uint8Array(w * h * 4), c = LUZ_MINA[mina].lanterna;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / (w - 1), v = Math.abs(y / (h - 1) * 2 - 1);
    const borda = .12 + u * .84;
    const a = suave((borda - v) / Math.max(.05, borda * .46)) * (1 - suave(u)) * suave(u * 15);
    const i = (y * w + x) * 4;
    out.set(c, i); out[i + 3] = Math.round(a * 104);
  }
  return out;
}
export function pixelsHaloMina(mina: MinaMineracao): Uint8Array {
  const n = HALO_MINA, out = new Uint8Array(n * n * 4), c = LUZ_MINA[mina].lanterna;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = clamp(1 - Math.hypot(x / (n - 1) * 2 - 1, y / (n - 1) * 2 - 1)), i = (y * n + x) * 4;
    out.set(c, i); out[i + 3] = Math.round(r * r * 105);
  }
  return out;
}
export type LampadaMina = { x: number; y: number; lado: -1 | 1 };
/** Lamparinas decorativas só em células de ar adjacentes a uma parede; distância evita repetição. */
export function lampadasGaleria(blocos: readonly number[], lw: number, lh: number, chao: number): LampadaMina[] {
  const out: LampadaMina[] = [];
  for (let y = chao + 1; y < lh - 1; y++) for (let x = 1; x < lw - 1; x++) {
    if (out.length >= 6) return out;
    if (blocos[y * lw + x] !== 0 || (x + y * 3) % 5 !== 0) continue;
    const paredeEsq = blocos[y * lw + x - 1] > 0, paredeDir = blocos[y * lw + x + 1] > 0;
    if (!paredeEsq && !paredeDir) continue;
    const lado = paredeEsq ? -1 : 1, lx = x + (lado === -1 ? .14 : .86), ly = y + .36;
    if (out.some(l => Math.hypot(l.x - lx, l.y - ly) < 3.2)) continue;
    out.push({ x: lx, y: ly, lado });
  }
  return out;
}
export function limiteLuzesMina(nivel: NivelQualidade): number { return nivel === "baixa" ? 0 : nivel === "media" ? 2 : 4; }
export function clarãoMina(restante: number, reduzido: boolean): number {
  return Math.max(0, Math.min(1, Number.isFinite(restante) ? restante / .35 : 0)) * (reduzido ? .055 : .22);
}

/** Preferência exclusivamente visual, no aparelho, sem interferir no save ou em regras de rede. */
const CHAVE_CLARA = "@NordGames:mineracao:mina-clara";
const EVENTO_CLARA = "nordgames:mina-clara";
let claraSessao = false;
export function lerMinaClara(): boolean {
  try { const v=window.localStorage.getItem(CHAVE_CLARA);return v===null?claraSessao:v==="true"; }
  catch { return claraSessao; }
}
export function gravarMinaClara(valor: boolean): void {
  claraSessao=valor;
  try { window.localStorage.setItem(CHAVE_CLARA,String(valor)); } catch { /* preferência da sessão */ }
  if(typeof window!=="undefined")window.dispatchEvent(new Event(EVENTO_CLARA));
}
export function observarMinaClara(fn: (valor:boolean)=>void): ()=>void {
  const atualizar=()=>fn(lerMinaClara());
  window.addEventListener(EVENTO_CLARA,atualizar);
  return ()=>window.removeEventListener(EVENTO_CLARA,atualizar);
}

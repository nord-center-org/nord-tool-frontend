import type { ModoKart } from "../../../../utils/games/kartNatalEstado.ts";
import { PISTAS_KART_IDS, type PistaKart } from "../../../../utils/games/kartNatalPistas.ts";

export const VERSAO_QUADRO_KART = "natal-v2";

/** Geometria e estado legados nao podem ser reinterpretados como a corrida atual. */
export function quadroKartCompativel(valor: unknown, modo: ModoKart, vagas: number): boolean {
  if (!valor || typeof valor !== "object") return false;
  const e = valor as Record<string, unknown>;
  if (e.versaoKart !== VERSAO_QUADRO_KART || e.modo !== modo || !PISTAS_KART_IDS.includes(e.pista as PistaKart)) return false;
  if (!["karts","caixas","oleos","misseis","bombas","falsas","alvos"].every(ch => Array.isArray(e[ch]))) return false;
  const karts = e.karts as unknown[];
  return karts.length === vagas && karts.every((k,i) => {
    if (!k || typeof k !== "object") return false;
    const a = k as Record<string,unknown>;
    return a.id===i && ["x","y","z","ang","vel","trilho"].every(ch=>typeof a[ch]==="number"&&Number.isFinite(a[ch]));
  });
}

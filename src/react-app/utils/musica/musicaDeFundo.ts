/**
 * Drumcam v6 — música de fundo na Mesa do Estúdio: os acordes que acompanham a música enquanto ela toca (os da cifra
 * sincronizada, como no player, ou os reconhecidos no áudio quando não há cifra) e onde a música estava quando a
 * gravação começou. Puro, testável em node.
 */
import type { SegmentoAcorde } from "./analise.ts";
import { lerCifra } from "./cifra.ts";
import { acordesEmOrdem } from "./linhaDoTempo.ts";
import type { Musica } from "./repertorioDb.ts";
import { segmentosDaCifra } from "./seguirCifra.ts";
import { sincronizar } from "./sincronia.ts";

/** Acordes no tempo do áudio original: da cifra (com os tempos da música) ou, sem cifra com tempo, da análise. */
export function acordesDaMusica(m: Pick<Musica, "cifra" | "analise" | "tempos" | "temposAcordes" | "duracao" | "ajustes">): SegmentoAcorde[] {
  const analise = m.analise;
  const duracao = analise?.duracao || m.duracao || 0;
  if (m.cifra.trim()) {
    const cifra = lerCifra(m.cifra);
    if (acordesEmOrdem(cifra).length) {
      const tempos = m.tempos && m.tempos.length === cifra.blocos.length
        ? m.tempos
        : analise ? sincronizar(cifra, analise.acordes, analise.duracao).tempos : cifra.blocos.map(() => null);
      const seg = segmentosDaCifra(cifra, tempos, duracao, m.ajustes?.semitonsCifra ?? 0, m.temposAcordes);
      if (seg.length) return seg;
    }
  }
  return (analise?.acordes ?? []).filter(a => a.acorde !== "N");
}

/** O acorde que soa agora e o próximo (diferente), no segundo `t` da música. */
export function acordeAgora(seg: SegmentoAcorde[], t: number): { agora: SegmentoAcorde | null; depois: SegmentoAcorde | null } {
  let i = -1;
  for (let k = 0; k < seg.length; k++) {
    if (seg[k].inicio <= t + 1e-6) i = k;
    else break;
  }
  const agora = i >= 0 && t < seg[i].fim ? seg[i] : null;
  let depois: SegmentoAcorde | null = null;
  for (let k = i + 1; k < seg.length; k++) if (!agora || seg[k].acorde !== agora.acorde) { depois = seg[k]; break; }
  return { agora, depois };
}

/**
 * Onde a música estava no segundo 0 da gravação (o "deslocamento" do áudio externo no editor), pela hora em que ela
 * começou a tocar: posição da música naquela hora menos o tempo de gravação que já tinha passado. Negativo quando a
 * música começou depois da gravação.
 */
export const deslocamentoDaMusica = (posicaoAoTocar: number, msDesdeOInicioDaGravacao: number) =>
  Math.round((posicaoAoTocar - msDesdeOInicioDaGravacao / 1000) * 1000) / 1000;

/** 75 → "1:15". */
export function relogioMusica(s: number): string {
  const t = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

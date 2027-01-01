/**
 * Analisador de Wi-Fi (SPEC-40 E091): ler o que o Exe devolve (src-tauri/src/wifi.rs), medir quanto cada canal está
 * disputado e recomendar o melhor de cada faixa. A tela fica em pages/FerramentaWifi.tsx. Só lê.
 */

export interface Rede { nome: string; bssid: string; dbm: number; sinal: number; canal: number; faixa: string; seguranca: string; conectada: boolean }
export interface Recomendacao { faixa: string; canal: number; atual: number | null; frase: string }

/** Os canais que não se sobrepõem na 2,4 GHz e os de 5 GHz que todo roteador aceita (sem radar). */
export const CANDIDATOS: Record<string, number[]> = { "2,4 GHz": [1, 6, 11], "5 GHz": [36, 40, 44, 48, 149, 153, 157, 161] };

/** Confere o que o Exe mandou; item estranho sai da lista, e formato estranho devolve null. */
export function lerRedes(v: unknown): Rede[] | null {
  if (!Array.isArray(v)) return null;
  return v.filter((r): r is Record<string, unknown> => !!r && typeof r === "object" && typeof r.canal === "number" && typeof r.faixa === "string").map(r => ({
    nome: typeof r.nome === "string" && r.nome ? r.nome : "(rede oculta)",
    bssid: typeof r.bssid === "string" ? r.bssid : "",
    dbm: typeof r.dbm === "number" ? r.dbm : 0,
    sinal: typeof r.sinal === "number" ? Math.max(0, Math.min(100, r.sinal)) : 0,
    canal: r.canal as number,
    faixa: r.faixa as string,
    seguranca: typeof r.seguranca === "string" ? r.seguranca : "",
    conectada: r.conectada === true,
  }));
}

/** A busca inteira: as redes e, quando o Windows negou uma busca nova, o aviso de que a lista é a última que ele tinha. */
export function lerLeitura(v: unknown): { redes: Rede[]; aviso: string | null } | null {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const redes = lerRedes(o.redes);
  return redes && { redes, aviso: typeof o.aviso === "string" && o.aviso ? o.aviso : null };
}

/** Na 2,4 GHz um canal invade os vizinhos até 4 de distância; nas outras faixas, só o mesmo canal conta. */
const encosta = (faixa: string, a: number, b: number) => (faixa === "2,4 GHz" ? Math.abs(a - b) <= 4 : a === b);

/** Quanto cada canal da faixa está disputado pelas outras redes (cada rede pesa pelo sinal, de 0 a 1). */
export function disputa(redes: Rede[], faixa: string, canal: number): number {
  const minha = redes.find(r => r.conectada)?.nome;
  return redes.filter(r => r.faixa === faixa && r.nome !== minha && encosta(faixa, r.canal, canal)).reduce((s, r) => s + r.sinal / 100, 0);
}

/** O canal menos disputado de cada faixa em que há redes, com uma frase simples. */
export function recomendar(redes: Rede[]): Recomendacao[] {
  const minha = redes.find(r => r.conectada);
  return Object.entries(CANDIDATOS).filter(([f]) => redes.some(r => r.faixa === f)).map(([faixa, candidatos]) => {
    const melhor = candidatos.map(c => ({ c, d: disputa(redes, faixa, c) })).reduce((a, b) => (b.d < a.d ? b : a));
    const atual = minha?.faixa === faixa ? minha.canal : null;
    let frase = `Na ${faixa}, o canal ${melhor.c} é o menos disputado.`;
    if (atual !== null) {
      // Só sugere trocar quando a diferença é clara (mais de meia rede forte de disputa a menos).
      frase = atual === melhor.c || disputa(redes, faixa, atual) - melhor.d <= 0.5
        ? `Sua rede já está num bom canal da ${faixa} (${atual}).`
        : `Sua rede está no canal ${atual} da ${faixa}. Trocar para o ${melhor.c} nas configurações do roteador deve dar menos interferência.`;
    }
    return { faixa, canal: melhor.c, atual, frase };
  });
}

/**
 * Teste de rede, parte 2 (SPEC-40 E092): velocidade de download e upload. Pela decisão registrada no plano, usa um
 * serviço público e gratuito, sem conta (o teste de velocidade da Cloudflare), e nunca o servidor do NordTool, para não
 * gerar custo de tráfego. Só roda quando a pessoa aperta o botão, e a tela diz qual serviço recebe o teste.
 */

export const SERVICO = "speed.cloudflare.com";
const BASE = `https://${SERVICO}`;
/** Tamanhos baixados e enviados, do menor ao maior: o menor aquece a conexão e não conta. Cerca de 17 MB no total. */
export const BAIXAR = [100_000, 1_000_000, 10_000_000];
export const SUBIR = [100_000, 1_000_000, 5_000_000];
const ESPERA_MS = 20_000;

export interface Velocidade { baixarMbps: number | null; subirMbps: number | null }

/** Megabits por segundo a partir dos bytes e do tempo em ms; tempo zero ou negativo não dá medida. */
export function mbps(bytes: number, ms: number): number | null {
  return ms > 0 && bytes > 0 ? Math.round((bytes * 8) / (ms / 1000) / 1e4) / 100 : null;
}

/** A maior medida entre as que contam (o aquecimento fica de fora): a conexão mostra o que aguenta na transferência maior. */
export function melhor(medidas: (number | null)[]): number | null {
  const v = medidas.slice(1).filter((m): m is number => m !== null);
  return v.length ? Math.max(...v) : null;
}

type Buscar = (url: string, init?: RequestInit) => Promise<Response>;

async function cronometrar(buscar: Buscar, agora: () => number, url: string, init: RequestInit, bytes: number): Promise<number | null> {
  const parar = new AbortController();
  const t = setTimeout(() => parar.abort(), ESPERA_MS);
  try {
    const inicio = agora();
    const r = await buscar(url, { ...init, signal: parar.signal, cache: "no-store" });
    if (!r.ok) return null;
    await r.arrayBuffer();
    return mbps(bytes, agora() - inicio);
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Mede download e upload, um tamanho por vez. `buscar` e `agora` entram por parâmetro para os testes. */
export async function medirVelocidade(buscar: Buscar = fetch, agora: () => number = () => performance.now()): Promise<Velocidade> {
  const baixou: (number | null)[] = [];
  for (const b of BAIXAR) baixou.push(await cronometrar(buscar, agora, `${BASE}/__down?bytes=${b}`, { method: "GET" }, b));
  const subiu: (number | null)[] = [];
  for (const b of SUBIR) subiu.push(await cronometrar(buscar, agora, `${BASE}/__up`, { method: "POST", body: new Uint8Array(b) }, b));
  return { baixarMbps: melhor(baixou), subirMbps: melhor(subiu) };
}

/** O que a velocidade de download dá para fazer, em uma frase. */
export function fraseVelocidade(v: Velocidade): string {
  const d = v.baixarMbps, u = v.subirMbps;
  if (d === null) return `Não deu para medir a velocidade: o ${SERVICO} não respondeu. Confira a internet no teste acima e tente de novo.`;
  const uso = d >= 100 ? "dá para tudo, até baixar arquivos grandes rápido" : d >= 25 ? "dá para vídeo em 4K e várias chamadas ao mesmo tempo"
    : d >= 10 ? "dá para chamadas de vídeo e vídeo em HD" : "vídeos e chamadas podem travar";
  return `Download de ${d} Mbps${u === null ? "" : ` e upload de ${u} Mbps`}: ${uso}.`;
}

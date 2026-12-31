/**
 * NordTool para Windows (Exe, SPEC-40 E001): a tela é a mesma do Web, dentro do Tauri. O login volta sozinho pelo
 * token do aparelho, como no app Android, mas o token fica no cofre do Windows (comandos cofre_* do src-tauri).
 */

export type Invocar = (comando: string, argumentos?: Record<string, unknown>) => Promise<unknown>;
type Buscar = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{ status: number; ok: boolean; json(): Promise<unknown> }>;

type JanelaTauri = { __TAURI_INTERNALS__?: { invoke?: Invocar } };

/** O invoke do Tauri, se este NordTool está aberto dentro do Exe; null no navegador e no app Android. */
export function invocadorExe(janela: unknown = typeof window === "undefined" ? undefined : window): Invocar | null {
  const invoke = (janela as JanelaTauri | undefined)?.__TAURI_INTERNALS__?.invoke;
  return typeof invoke === "function" ? invoke : null;
}

export function noExe(janela?: unknown): boolean {
  return invocadorExe(janela) !== null;
}

export interface AparelhoExe {
  token: string;
  api: string;
}

/** O que está no cofre, se for um aparelho válido (token e URL https ou localhost); null se vazio ou estranho. */
export function lerAparelho(texto: unknown): AparelhoExe | null {
  if (typeof texto !== "string" || !texto) return null;
  try {
    const v = JSON.parse(texto) as Partial<AparelhoExe>;
    if (typeof v.token !== "string" || !v.token || typeof v.api !== "string") return null;
    const url = new URL(v.api);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return null;
    return { token: v.token, api: v.api.replace(/\/+$/, "") };
  } catch {
    return null;
  }
}

export async function aparelhoNoCofre(invocar: Invocar): Promise<AparelhoExe | null> {
  try {
    return lerAparelho(await invocar("cofre_ler"));
  } catch {
    return null;
  }
}

export async function guardarAparelho(invocar: Invocar, token: string, api: string): Promise<boolean> {
  if (!lerAparelho(JSON.stringify({ token, api }))) return false;
  try {
    await invocar("cofre_gravar", { valor: JSON.stringify({ token, api }) });
    return true;
  } catch {
    return false;
  }
}

export async function apagarAparelho(invocar: Invocar): Promise<void> {
  try { await invocar("cofre_apagar"); } catch { /* o token para de valer sozinho depois de 60 dias sem uso */ }
}

function postar(buscar: Buscar, url: string, token: string) {
  return buscar(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ txToken: token }) });
}

/**
 * Sessão nova pelo token do cofre (o mesmo corpo de /auth/login). Aparelho desconectado (400 ou 401): apaga o cofre
 * e devolve null, para a pessoa entrar com a senha. Sem rede ou erro do servidor: null, e o cofre fica.
 */
export async function entrarPeloCofre(invocar: Invocar, buscar: Buscar): Promise<unknown | null> {
  const aparelho = await aparelhoNoCofre(invocar);
  if (!aparelho) return null;
  try {
    const r = await postar(buscar, `${aparelho.api}/auth/aparelho/entrar`, aparelho.token);
    if (r.status === 400 || r.status === 401) {
      await apagarAparelho(invocar);
      return null;
    }
    if (!r.ok) return null;
    const json = (await r.json()) as { body?: unknown } | null;
    return json && typeof json === "object" && "body" in json ? json.body ?? null : json;
  } catch {
    return null;
  }
}

/** Saiu da conta no Exe: desconecta o aparelho no servidor e limpa o cofre. */
export async function sairDoCofre(invocar: Invocar, buscar: Buscar): Promise<void> {
  const aparelho = await aparelhoNoCofre(invocar);
  if (aparelho) {
    try { await postar(buscar, `${aparelho.api}/auth/aparelho/sair`, aparelho.token); } catch { /* sem rede */ }
  }
  await apagarAparelho(invocar);
}

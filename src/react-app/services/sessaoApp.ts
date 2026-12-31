import { authService } from "./AuthService";
import { API_BASE } from "../config/api";
import { apiAbsoluta, pedirSessaoAoApp, ponteAndroid } from "../utils/appAndroid";
import { entrarPeloCofre, guardarAparelho, invocadorExe, sairDoCofre } from "../utils/appExe";
import { nomeDoAparelho } from "../utils/notificacoes";
import { gravarSessao, lerSessao, sessaoValida, type Sessao } from "../utils/sessao";

function armazenamento(): Storage | undefined {
  try {
    return sessionStorage;
  } catch {
    return undefined;
  }
}

/** No app Android v2+ ou no Exe: a sessão volta pelo token do aparelho, sem pedir a senha de novo. */
export function temAparelho(): boolean {
  return ponteAndroid() !== null || invocadorExe() !== null;
}

/** Sessão nova pelo token do aparelho (app Android v2+ ou Exe); null fora deles ou se o aparelho foi desconectado. */
export async function sessaoDoApp(): Promise<Sessao | null> {
  const exe = ponteAndroid() ? null : invocadorExe();
  const nova = exe ? await entrarPeloCofre(exe, (url, init) => fetch(url, init)) : await pedirSessaoAoApp();
  return sessaoValida(nova as Sessao | null, Date.now()) ? (nova as Sessao) : null;
}

/** Depois de entrar com a senha no app: registra o aparelho, para a sessão não cair mais. */
export function registrarNoApp(): void {
  const ponte = ponteAndroid();
  const exe = ponte ? null : invocadorExe();
  if (!ponte && !exe) return;
  const api = apiAbsoluta(API_BASE, window.location.href);
  authService.registrarAparelho(exe ? "NordTool para Windows" : nomeDoAparelho(navigator.userAgent, navigator.maxTouchPoints))
    .then(async r => {
      if (ponte) ponte.registrar(r.txToken, api);
      else if (exe) await guardarAparelho(exe, r.txToken, api);
    })
    .catch(() => { /* sem o aparelho a sessão só volta a cair como no navegador */ });
}

/** Antes de mostrar a tela: no app, sem sessão nesta aba (o Android fechou o app), entra pelo aparelho. */
export async function prepararSessaoDoApp(): Promise<void> {
  if (!temAparelho() || sessaoValida(lerSessao(armazenamento()), Date.now())) return;
  const nova = await sessaoDoApp().catch(() => null);
  if (nova) gravarSessao(armazenamento(), nova);
}

/** Saiu da conta: desconecta o aparelho (app Android ou Exe), para a sessão não voltar sozinha. */
export function sairDoAparelho(): void {
  const ponte = ponteAndroid();
  if (ponte) {
    try { ponte.sair(); } catch { /* app sem ponte */ }
    return;
  }
  const exe = invocadorExe();
  if (exe) void sairDoCofre(exe, (url, init) => fetch(url, init));
}

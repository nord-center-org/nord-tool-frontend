/**
 * Configurações → NordTool para Windows (SPEC-40 E006): iniciar com o Windows e o atalho global que mostra e esconde
 * a janela. Os comandos exe_* ficam em src-tauri/src/bandeja.rs; aqui só o que a tela precisa, sem depender do Tauri.
 */
import type { Invocar } from "./appExe";

export interface PreferenciasExe {
  inicio: boolean;
  /** null: atalho desligado. */
  atalho: string | null;
  padrao: string;
}

export function lerPreferencias(v: unknown): PreferenciasExe | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Record<string, unknown>;
  if (typeof p.inicio !== "boolean" || typeof p.padrao !== "string") return null;
  if (p.atalho !== null && p.atalho !== undefined && typeof p.atalho !== "string") return null;
  return { inicio: p.inicio, atalho: typeof p.atalho === "string" ? p.atalho : null, padrao: p.padrao };
}

type Tecla = Pick<KeyboardEvent, "code" | "ctrlKey" | "altKey" | "shiftKey" | "metaKey">;

/** A tecla principal no nome que o Tauri entende; null para teclas que sozinhas são modificadoras ou não servem. */
function nomeDaTecla(code: string): string | null {
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  if (/^F([1-9]|1[0-2])$/.test(code)) return code;
  if (code === "Space") return "Space";
  return null;
}

/**
 * O atalho que a pessoa apertou, no formato do Tauri ("Ctrl+Alt+N"). null enquanto só tem modificador ou falta
 * Ctrl, Alt, Shift ou Win: sem eles, o atalho global roubaria a tecla de todos os programas.
 */
export function atalhoDoTeclado(e: Tecla): string | null {
  const tecla = nomeDaTecla(e.code);
  if (!tecla) return null;
  const mods = [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Super"].filter(Boolean);
  if (!mods.length) return null;
  return [...mods, tecla].join("+");
}

/** Como mostrar o atalho para quem usa: "Super" é a tecla Windows, "Space" é Espaço. */
export function mostrarAtalho(atalho: string | null): string {
  if (!atalho) return "Desligado";
  return atalho.split("+").map(p => (p === "Super" ? "Win" : p === "Space" ? "Espaço" : p)).join(" + ");
}

/** Mensagem do comando que falhou, como o Rust devolveu; texto genérico se não veio nada. */
export function motivoDoErro(e: unknown): string {
  if (typeof e === "string" && e) return e;
  if (e instanceof Error && e.message) return e.message;
  return "não deu para salvar agora";
}

export async function buscarPreferencias(invocar: Invocar): Promise<PreferenciasExe | null> {
  try {
    return lerPreferencias(await invocar("exe_preferencias"));
  } catch {
    return null;
  }
}

export async function definirInicio(invocar: Invocar, ligado: boolean): Promise<boolean> {
  return (await invocar("exe_inicio", { ligado })) === true;
}

export async function definirAtalho(invocar: Invocar, atalho: string | null): Promise<string | null> {
  const r = await invocar("exe_atalho", { atalho });
  return typeof r === "string" ? r : null;
}

/**
 * Ponto de restauração do Windows pelo auxiliar de administrador (E008): o Windows pede a confirmação (UAC) e só
 * então cria. A descrição vai conferida dos dois lados: até 60 letras, números e pontuação simples.
 */
export async function criarPontoRestauracao(invocar: Invocar, descricao = "Feito pelo NordTool"): Promise<void> {
  await invocar("admin_executar", { acao: { acao: "ponto-restauracao", descricao } });
}

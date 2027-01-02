/**
 * Preferências de controle dos Games, guardadas neste aparelho: teclas do teclado (remapeáveis), controle na tela
 * (quando aparece, estilo, lado, tamanho), vibração e o controle de videogame (gamepad).
 */
import type { Direcao } from "./bombas.ts";
import { lerSessao } from "../sessao.ts";
import { LAYOUT_TOQUE_PADRAO, validarLayoutsToque, type LayoutsToque, type BaseAnalogicoToque } from "./layoutToque.ts";

export type AcaoControle = Direcao | "a" | "b" | "pausa";
/**
 * Como esta pessoa joga neste aparelho. "auto" segue a última entrada usada (comportamento anterior);
 * os demais fixam o modo: a tela não troca sozinha e cada modo usa os próprios ajustes.
 * "toque" = joga direto na tela (analógico nasce onde o dedo encosta, metade da tela para A/B);
 * "virtual" = o gamepad desenhado na tela.
 */
export type ModoControle = "auto" | "teclado" | "gamepad" | "toque" | "virtual";
export const MODOS_CONTROLE: readonly ModoControle[] = ["auto", "teclado", "gamepad", "toque", "virtual"];
export const ACOES: AcaoControle[] = ["cima", "baixo", "esquerda", "direita", "a", "b", "pausa"];
export const NOME_ACAO: Record<AcaoControle, string> = {
  cima: "Cima", baixo: "Baixo", esquerda: "Esquerda", direita: "Direita", a: "Botão A", b: "Botão B", pausa: "Pausa",
};

export interface ConfigControles {
  modo: ModoControle;
  /** Teclas de cada ação (códigos do teclado, ex.: "ArrowUp", "KeyW"). */
  teclas: Record<AcaoControle, string[]>;
  /** Controle na tela: automático (só em tela de toque), sempre ou nunca. */
  naTela: "auto" | "sempre" | "nunca";
  /** Analógico (arrasta o polegar, o pino segue o dedo) ou setas fixas (toca em cada seta). */
  estilo: "analogico" | "setas";
  baseAnalogico: BaseAnalogicoToque;
  versaoToque: 2;
  layoutPersonalizado: boolean;
  layoutsToque: LayoutsToque;
  zonaMortaToque: number;
  sensibilidadeToque: number;
  /** Canhoto: direcional à direita e botões à esquerda. */
  canhoto: boolean;
  tamanho: "p" | "m" | "g";
  /** Opacidade dos controles sobrepostos (20–100%). */
  opacidade: number;
  vibrar: boolean;
  /** Gamepad: troca A e B (para controles com o layout invertido). */
  gamepadTrocarAB: boolean;
  /** Zona morta do analógico do gamepad (0,2 a 0,8). */
  zonaMorta: number;
  /** Vibra o próprio gamepad (quando ele tem motor) nos mesmos momentos em que o celular vibraria. */
  vibrarGamepad: boolean;
}

export const TECLAS_PADRAO: Record<AcaoControle, string[]> = {
  cima: ["ArrowUp", "KeyW"],
  baixo: ["ArrowDown", "KeyS"],
  esquerda: ["ArrowLeft", "KeyA"],
  direita: ["ArrowRight", "KeyD"],
  a: ["Space", "Enter", "KeyZ", "KeyJ"],
  b: ["KeyX", "KeyK", "ShiftLeft", "ShiftRight"],
  pausa: ["Escape", "KeyP"],
};

export const CONFIG_PADRAO: ConfigControles = {
  modo: "auto", teclas: TECLAS_PADRAO, naTela: "auto", estilo: "analogico", baseAnalogico: "fixa", versaoToque: 2, layoutPersonalizado: false, layoutsToque: LAYOUT_TOQUE_PADRAO, zonaMortaToque: .12, sensibilidadeToque: 1, canhoto: false, tamanho: "m", opacidade: 55, vibrar: true, gamepadTrocarAB: false, zonaMorta: 0.25, vibrarGamepad: true,
};

const CHAVE = "nord-games-controles";
const CODIGO_VALIDO = /^[A-Za-z0-9]{2,24}$/;

/** Confere e completa o que veio do armazenamento (nada estranho entra). */
export function validarConfig(bruto: unknown): ConfigControles {
  const o = (bruto && typeof bruto === "object" ? bruto : {}) as Partial<Record<keyof ConfigControles, unknown>>;
  const teclas = { ...TECLAS_PADRAO };
  if (o.teclas && typeof o.teclas === "object") {
    for (const a of ACOES) {
      const lista = (o.teclas as Record<string, unknown>)[a];
      if (Array.isArray(lista)) {
        const ok = lista.filter((t): t is string => typeof t === "string" && CODIGO_VALIDO.test(t)).slice(0, 4);
        if (ok.length) teclas[a] = ok;
      }
    }
  }
  const um = <T extends string>(v: unknown, opcoes: readonly T[], padrao: T): T => (opcoes.includes(v as T) ? (v as T) : padrao);
  const zona = typeof o.zonaMorta === "number" && Number.isFinite(o.zonaMorta) ? Math.min(0.8, Math.max(0.2, o.zonaMorta)) : CONFIG_PADRAO.zonaMorta;
  const limitar = (v: unknown, min: number, max: number, padrao: number) => typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : padrao;
  return {
    modo: um(o.modo, MODOS_CONTROLE, CONFIG_PADRAO.modo),
    teclas,
    naTela: um(o.naTela, ["auto", "sempre", "nunca"] as const, CONFIG_PADRAO.naTela),
    estilo: um(o.estilo, ["analogico", "setas"] as const, CONFIG_PADRAO.estilo),
    // O antigo "dinamico (infinito)" acompanha o dedo; preservamos esse comportamento.
    baseAnalogico: o.versaoToque !== 2 && o.baseAnalogico === "dinamica" ? "infinita" : um(o.baseAnalogico, ["fixa", "dinamica", "infinita"] as const, CONFIG_PADRAO.baseAnalogico),
    versaoToque: 2,
    layoutPersonalizado: o.layoutPersonalizado === true,
    layoutsToque: validarLayoutsToque(o.layoutsToque),
    zonaMortaToque: limitar(o.zonaMortaToque, .02, .45, CONFIG_PADRAO.zonaMortaToque),
    sensibilidadeToque: limitar(o.sensibilidadeToque, .5, 2, CONFIG_PADRAO.sensibilidadeToque),
    canhoto: o.canhoto === true,
    tamanho: um(o.tamanho, ["p", "m", "g"] as const, CONFIG_PADRAO.tamanho),
    opacidade: typeof o.opacidade === "number" && Number.isFinite(o.opacidade) ? Math.max(20, Math.min(100, Math.round(o.opacidade))) : CONFIG_PADRAO.opacidade,
    vibrar: o.vibrar !== false,
    gamepadTrocarAB: o.gamepadTrocarAB === true,
    zonaMorta: zona,
    vibrarGamepad: o.vibrarGamepad !== false,
  };
}

export function chaveConfigControles(idUsuario?: number): string {
  let id=idUsuario;
  if(id===undefined)try{id=lerSessao(globalThis.sessionStorage)?.usuario?.id;}catch{/* visitante */}
  return Number.isSafeInteger(id)&&id!>0 ? CHAVE+":"+id : CHAVE;
}

export function carregarConfig(idUsuario?: number): ConfigControles {
  try {
    const chave=chaveConfigControles(idUsuario);
    const t = globalThis.localStorage?.getItem(chave) ?? globalThis.localStorage?.getItem(CHAVE);
    return validarConfig(t ? JSON.parse(t) : null);
  } catch {
    return validarConfig(null);
  }
}

const ouvintes = new Set<(c: ConfigControles) => void>();
globalThis.addEventListener?.("storage", (e: StorageEvent) => {
  if(e.key === null || e.key === chaveConfigControles() || e.key === CHAVE)ouvintes.forEach(f=>f(carregarConfig()));
});

export function salvarConfig(c: ConfigControles, idUsuario?: number) {
  const valida = validarConfig(c);
  try {
    globalThis.localStorage?.setItem(chaveConfigControles(idUsuario), JSON.stringify(valida));
  } catch {
    // Sem armazenamento (aba anônima): vale só até fechar.
  }
  if(chaveConfigControles(idUsuario)===chaveConfigControles())ouvintes.forEach(f => f(valida));
}

/** Avisa quando a configuração muda (para o controle já em uso atualizar na hora). */
export function aoMudarConfig(f: (c: ConfigControles) => void): () => void {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

/** Tecla → ação. Se a mesma tecla estiver em duas ações, vale a primeira da lista de ações. */
export function mapaDeTeclas(c: ConfigControles): Map<string, AcaoControle> {
  const m = new Map<string, AcaoControle>();
  for (const a of ACOES) for (const t of c.teclas[a]) if (!m.has(t)) m.set(t, a);
  return m;
}

/** Troca a tecla de uma ação: a nova vira a principal e sai de qualquer outra ação. */
export function trocarTecla(c: ConfigControles, acao: AcaoControle, codigo: string): ConfigControles {
  if (!CODIGO_VALIDO.test(codigo)) return c;
  const teclas = Object.fromEntries(ACOES.map(a => [a, c.teclas[a].filter(t => t !== codigo)])) as Record<AcaoControle, string[]>;
  teclas[acao] = [codigo, ...teclas[acao]].slice(0, 4);
  for (const a of ACOES) if (!teclas[a].length) teclas[a] = TECLAS_PADRAO[a].filter(t => t !== codigo).slice(0, 1);
  return { ...c, teclas };
}

const NOMES_TECLA: Record<string, string> = {
  ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Space: "Espaço", Enter: "Enter", Escape: "Esc",
  ShiftLeft: "Shift esq.", ShiftRight: "Shift dir.", ControlLeft: "Ctrl esq.", ControlRight: "Ctrl dir.", AltLeft: "Alt", Tab: "Tab",
  Backspace: "Apagar",
};

export function nomeDaTecla(codigo: string): string {
  if (NOMES_TECLA[codigo]) return NOMES_TECLA[codigo];
  if (/^Key[A-Z]$/.test(codigo)) return codigo.slice(3);
  if (/^Digit\d$/.test(codigo)) return codigo.slice(5);
  if (/^Numpad\d$/.test(codigo)) return `Num ${codigo.slice(6)}`;
  return codigo;
}

/** O estado de um gamepad no formato do jogo (mapeamento padrão: cruz 12–15, analógico 0/1, A 0, B 1, Start 9). */
export interface LeituraGamepad { direcao: Direcao | null; a: boolean; b: boolean; pausa: boolean; eixoX?: number; eixoY?: number }

/** Oito setores com zona morta circular: o dedo pode apontar para duas direções ao mesmo tempo. */
export function lerAnalogico(x: number, y: number, zonaMorta = 0.18): { eixoX: number; eixoY: number } {
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x, y) < zonaMorta) return { eixoX: 0, eixoY: 0 };
  const angulo = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4;
  return { eixoX: Math.round(Math.cos(angulo)) || 0, eixoY: Math.round(Math.sin(angulo)) || 0 };
}

/** Analógico de toque: conserva ângulo e intensidade, com zona morta radial. */
export function eixoAnalogicoToque(x: number, y: number, zonaMorta = 0.12, sensibilidade = 1) {
  const dist = Math.hypot(x, y);
  if (!Number.isFinite(dist) || dist <= zonaMorta) return { eixoX: 0, eixoY: 0 };
  const fator = Math.min(1, (dist - zonaMorta) / (1 - zonaMorta) * Math.max(.5, Math.min(2, sensibilidade))) / dist;
  const quantizar = (v: number) => Math.round(v * 100) / 100 || 0;
  return { eixoX: quantizar(x * fator), eixoY: quantizar(y * fator) };
}

export function lerPad(p: { buttons: readonly { pressed: boolean }[]; axes: readonly number[] }, c: Pick<ConfigControles, "gamepadTrocarAB" | "zonaMorta">): LeituraGamepad {
  const b = (i: number) => !!p.buttons[i]?.pressed;
  const [x = 0, y = 0] = p.axes;
  let direcao: Direcao | null = null;
  if (b(12)) direcao = "cima";
  else if (b(13)) direcao = "baixo";
  else if (b(14)) direcao = "esquerda";
  else if (b(15)) direcao = "direita";
  else if (Math.hypot(x, y) > c.zonaMorta) direcao = Math.abs(x) > Math.abs(y) ? (x > 0 ? "direita" : "esquerda") : (y > 0 ? "baixo" : "cima");
  // Botões de baixo e da esquerda (A/X) fazem A; os de cima e da direita (B/Y) fazem B.
  const a = b(0) || b(2), bb = b(1) || b(3);
  const cruzX = Number(b(15)) - Number(b(14)), cruzY = Number(b(13)) - Number(b(12));
  const eixos = cruzX || cruzY ? { eixoX: cruzX, eixoY: cruzY } : eixoAnalogicoToque(x, y, c.zonaMorta);
  return { direcao, a: c.gamepadTrocarAB ? bb : a, b: c.gamepadTrocarAB ? a : bb, pausa: b(9), ...(direcao ? eixos : {}) };
}

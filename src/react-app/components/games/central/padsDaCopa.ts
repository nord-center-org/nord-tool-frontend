import { useEffect, useRef } from "react";
import { carregarConfigCache, lerGamepad, gamepadDoP1, gamepadsConectados, indicesGamepadsDosTokens } from "@/react-app/components/games/entrada/entrada";

/** O que o diálogo da Copa oferece aos gamepads enquanto está aberto. */
export interface PadsDaCopa {
  aberto: boolean;
  raiz: () => HTMLElement | null;
  /** Gamepads que já entraram como jogadores próprios (o 1º livre joga com você). */
  jogando: number[];
  tokensJogando?: readonly string[];
  entrar: (indice: number) => void;
  sair: (indice: number) => void;
  iniciar: () => void;
  fechar: () => void;
}

// Botões no mapeamento padrão: A, B, Start; os quatro do direcional; e o analógico esquerdo como direcional.
const A = 0, B = 1, START = 9, CIMA = 12, BAIXO = 13, ESQ = 14, DIR = 15;

function focaveis(raiz: HTMLElement): HTMLElement[] {
  return Array.from(raiz.querySelectorAll<HTMLElement>("button:not([disabled]), select, input:not([disabled])"))
    .filter(el => el.offsetParent !== null);
}

function moverFoco(raiz: HTMLElement, passo: number) {
  const lista = focaveis(raiz);
  if (!lista.length) return;
  const i = lista.indexOf(document.activeElement as HTMLElement);
  lista[i < 0 ? 0 : (i + passo + lista.length) % lista.length].focus();
}

function ajustarSelect(el: Element | null, passo: number) {
  if (!(el instanceof HTMLSelectElement)) return;
  const n = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + passo));
  if (n === el.selectedIndex) return;
  // Muda pelo setter nativo para o React receber o evento de mudança.
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set?.call(el, el.options[n].value);
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

/**
 * Gamepads no diálogo da Copa: quem ainda não joga aperta A para entrar e B para sair;
 * o controle que joga com você navega (direcional), muda valores (← →), confirma (A), fecha (B) e sorteia (Start).
 */
export function usePadsDaCopa(opcoes: PadsDaCopa) {
  const atual = useRef(opcoes);
  useEffect(() => { atual.current = opcoes; });
  useEffect(() => {
    if (!opcoes.aberto) return;
    const antes = new Map<string, boolean[]>();
    let quadro = 0;
    const passo = () => {
      quadro = requestAnimationFrame(passo);
      const o = atual.current;
      const raiz = o.raiz();
      let lista: Gamepad[];
      try { lista = Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad => !!p?.connected); } catch { return; }
      const vistos=gamepadsConectados();
      const tokens=new Map(vistos.map(p=>[p.indice,p.token]));
      for(const token of antes.keys())if(!vistos.some(p=>p.token===token))antes.delete(token);
      const jogando=o.tokensJogando?indicesGamepadsDosTokens(o.tokensJogando):o.jogando;
      const seu=gamepadDoP1(jogando);
      for (const p of lista) {
        // Leitura normalizada: vale para controles Bluetooth/USB fora do mapeamento padrão.
        const l = lerGamepad(p.index, carregarConfigCache());
        if (!l) continue;
        const agora: boolean[] = [];
        agora[A] = l.a; agora[B] = l.b; agora[START] = l.pausa;
        agora[CIMA] = l.direcao === "cima"; agora[BAIXO] = l.direcao === "baixo"; agora[ESQ] = l.direcao === "esquerda"; agora[DIR] = l.direcao === "direita";
        const token=tokens.get(p.index);if(!token)continue;
        const ant=antes.get(token);
        antes.set(token,agora);
        // A primeira leitura só guarda o estado: um botão já apertado ao abrir não conta.
        if (!ant) continue;
        const borda = (b: number) => !!agora[b] && !ant[b];
        if (p.index === seu) {
          if (borda(START)) o.iniciar();
          else if (borda(B)) o.fechar();
          else if (borda(A) && raiz?.contains(document.activeElement) && document.activeElement instanceof HTMLElement && !(document.activeElement instanceof HTMLSelectElement)) document.activeElement.click();
          else if (raiz && (borda(CIMA) || borda(BAIXO))) moverFoco(raiz, borda(CIMA) ? -1 : 1);
          else if (raiz?.contains(document.activeElement) && (borda(ESQ) || borda(DIR))) ajustarSelect(document.activeElement, borda(ESQ) ? -1 : 1);
        } else if (borda(A) && !jogando.includes(p.index)) o.entrar(p.index);
        else if (borda(B) && jogando.includes(p.index)) o.sair(p.index);
      }
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [opcoes.aberto]);
}

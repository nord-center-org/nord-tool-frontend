import { useEffect, useRef, useState } from "react";
import { Gamepad2 } from "lucide-react";
import { carregarConfigCache, gamepadDoP1, lerGamepad, gamepadsConectados, indicesGamepadsDosTokens } from "./entrada";
import { disparoMenu, notaFoco, type DirecaoMenu, type SegurandoMenu } from "@/react-app/utils/games/navegacaoGamepadCentral";

const FOCAVEIS = "a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex='-1'])";
const DIRECOES: readonly DirecaoMenu[] = ["cima", "baixo", "esquerda", "direita"];
type Acao = "a" | "b" | DirecaoMenu;
const ACOES: readonly Acao[] = [...DIRECOES, "a", "b"];

function visivel(el: HTMLElement) {
  if (el.closest("[inert],[aria-hidden='true'],[aria-disabled='true'],dialog:not([open])")) return false;
  const r = el.getBoundingClientRect();
  const c = getComputedStyle(el);
  return r.width > 2 && r.height > 2 && c.visibility !== "hidden" && c.display !== "none";
}
function escopo(): HTMLElement | null {
  const central = document.querySelector<HTMLElement>(".ng-central-fixa");
  if (!central || document.querySelector("[data-gamepad-proprio]")) return null;
  const modal = Array.from(document.querySelectorAll<HTMLElement>("dialog[open],[aria-modal='true']")).filter(visivel).at(-1);
  // Não captura diálogos de outros módulos, nem os próprios de uma partida.
  return modal ? central.contains(modal) ? modal : null : central;
}
function focar(el: HTMLElement) {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}
function mover(raiz: HTMLElement, direcao: DirecaoMenu) {
  const lista = Array.from(raiz.querySelectorAll<HTMLElement>(FOCAVEIS)).filter(visivel);
  const atual = document.activeElement instanceof HTMLElement && lista.includes(document.activeElement) ? document.activeElement : null;
  if (!atual) {
    const primeiro = lista.find(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
    if (primeiro) focar(primeiro);
    return;
  }
  let melhor: HTMLElement | null = null, menor = Infinity;
  for (const el of lista) {
    if (el === atual || el.contains(atual) || atual.contains(el)) continue;
    const nota = notaFoco(atual.getBoundingClientRect(), el.getBoundingClientRect(), direcao);
    if (nota < menor) { menor = nota; melhor = el; }
  }
  if (melhor) focar(melhor);
}
function confirmar(raiz: HTMLElement) {
  const el = document.activeElement;
  if (!(el instanceof HTMLElement) || !raiz.contains(el) || !visivel(el)) { mover(raiz, "baixo"); return; }
  if (el instanceof HTMLSelectElement && el.options.length) {
    const n = (el.selectedIndex + 1) % el.options.length;
    if (el.options[n].disabled) return;
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set?.call(el, el.options[n].value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (el.matches("button,a[href],summary,input[type=checkbox],input[type=radio]") && !el.matches(":disabled")) el.click();
}
function voltar(raiz: HTMLElement, onVoltar: () => void) {
  if (raiz instanceof HTMLDialogElement && raiz.open) {
    // Preserva onCancel dos componentes controlados por React.
    const comRequestClose = raiz as HTMLDialogElement & { requestClose?: () => void };
    if (typeof comRequestClose.requestClose === "function") comRequestClose.requestClose();
    else if (raiz.dispatchEvent(new Event("cancel", { cancelable: true }))) raiz.close();
  }
  else if (raiz.matches("[aria-modal='true']")) raiz.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
  else onVoltar();
}
/** Apenas na biblioteca/central, sem disputar gamepad de menu próprio ou de partida. */
export default function NavegacaoGamepadCentral({ outros, tokensOutros, onVoltar }: { outros: number[]; tokensOutros?:readonly string[]; onVoltar: () => void }) {
  const atual = useRef({ outros, tokensOutros, onVoltar });
  useEffect(() => { atual.current = { outros, tokensOutros, onVoltar }; }, [outros, tokensOutros, onVoltar]);
  const [aviso, setAviso] = useState("");
  useEffect(() => {
    let avisoTimer = 0, padAnterior: string | null = null, raizAnterior: HTMLElement | null = null;
    const segurando = new Map<Acao, SegurandoMenu>();
    const mudou = (e: GamepadEvent) => {
      setAviso(e.type === "gamepadconnected" ? `Controle ${e.gamepad.index + 1} conectado` : `Controle ${e.gamepad.index + 1} desconectado`);
      window.clearTimeout(avisoTimer);
      avisoTimer = window.setTimeout(() => setAviso(""), 3000);
    };
    window.addEventListener("gamepadconnected", mudou);
    window.addEventListener("gamepaddisconnected", mudou);
    const t = window.setInterval(() => {
      if (document.hidden) { padAnterior = null; segurando.clear(); return; }
      const {tokensOutros,outros}=atual.current;
      const id=gamepadDoP1(tokensOutros?indicesGamepadsDosTokens(tokensOutros):outros),raiz=escopo();
      const estado = id === null ? null : lerGamepad(id, carregarConfigCache());
      if (!estado || !raiz) { padAnterior = null; raizAnterior = null; segurando.clear(); return; }
      const agora = performance.now();
      const token=gamepadsConectados().find(p=>p.indice===id)?.token??null;
      const novo=padAnterior!==token||raizAnterior!==raiz;
      padAnterior=token;raizAnterior=raiz;
      if (novo) segurando.clear();
      let primeira: Acao | undefined;
      for (const acao of ACOES) {
        const apertado = acao === "a" ? estado.a : acao === "b" ? estado.b : estado.direcao === acao;
        if (!apertado) { segurando.delete(acao); continue; }
        if (novo) { segurando.set(acao, { desde: agora, ultimo: agora }); continue; }
        const repetivel = acao !== "a" && acao !== "b";
        const resultado = disparoMenu(segurando.get(acao), agora, repetivel);
        segurando.set(acao, resultado.estado);
        if (resultado.disparar && primeira === undefined) primeira = acao;
      }
      // Consome todas as bordas desta amostra, inclusive botões simultâneos.
      // Uma direção + A não confirma no foco novo no próximo tick.
      if (primeira === "a") confirmar(raiz);
      else if (primeira === "b") voltar(raiz, atual.current.onVoltar);
      else if (primeira) mover(raiz, primeira);
      // Apenas leitura semântica do direcional esquerdo; o analógico direito não rola nem move a câmera aqui.
    }, 50);
    return () => { clearInterval(t); window.clearTimeout(avisoTimer); window.removeEventListener("gamepadconnected", mudou); window.removeEventListener("gamepaddisconnected", mudou); };
  }, []);
  return aviso ? <p role="status" aria-live="polite" className="pointer-events-none fixed bottom-20 right-3 z-[100] flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm text-white shadow-xl"><Gamepad2 size={16} aria-hidden className="text-cyan-300" />{aviso}</p> : null;
}

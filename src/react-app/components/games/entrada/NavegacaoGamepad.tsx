import { useEffect, useRef, useState } from "react";
import { Gamepad2 } from "lucide-react";
import { carregarConfigCache, lerGamepad } from "./entrada";

/*
 * Navegação do NordTool inteiro pelo gamepad, como num console:
 * direcional ou analógico esquerdo movem o foco para o item mais próximo naquela direção, A confirma,
 * B fecha o diálogo aberto ou volta a página, analógico direito rola. Ao conectar, um aviso pequeno no canto.
 * Fica de fora quando a tela tem controle próprio ([data-gamepad-proprio], como a moldura das partidas)
 * ou quando um canvas ocupa quase toda a tela (jogo rodando).
 */

const A = 0, B = 1, CIMA = 12, BAIXO = 13, ESQ = 14, DIR = 15;
const FOCAVEIS = "a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])";
const ESTILO = `.modo-gamepad :focus-visible, .modo-gamepad :focus { outline: 3px solid #fbbf24 !important; outline-offset: 3px !important; border-radius: 10px }`;

type Aviso = { id: number; texto: string };

function visivel(el: HTMLElement) {
  if (el.closest("[inert], [aria-hidden='true']")) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const s = getComputedStyle(el);
  return s.visibility !== "hidden" && s.display !== "none";
}

function escopo(): ParentNode {
  return dialogosNavegaveis().at(-1) ?? document;
}

/** Diálogos abertos que não tratam o gamepad sozinhos (ex.: configurações por cima de uma partida). */
function dialogosNavegaveis() {
  return Array.from(document.querySelectorAll<HTMLElement>("dialog[open], [aria-modal='true']"))
    .filter(el => !el.hasAttribute("data-gamepad-proprio") && visivel(el));
}

function telaComControleProprio() {
  // Um painel aberto por cima do jogo volta a ser navegável pelo gamepad.
  if (dialogosNavegaveis().length) return false;
  if (document.querySelector("[data-gamepad-proprio]")) return true;
  const area = window.innerWidth * window.innerHeight;
  return Array.from(document.querySelectorAll("canvas")).some(c => {
    const r = c.getBoundingClientRect();
    return r.width * r.height > area * 0.6 && visivel(c);
  });
}

function mover(direcao: "cima" | "baixo" | "esq" | "dir") {
  const raiz = escopo();
  const lista = Array.from(raiz.querySelectorAll<HTMLElement>(FOCAVEIS)).filter(visivel);
  if (!lista.length) return;
  const atual = document.activeElement instanceof HTMLElement && lista.includes(document.activeElement) ? document.activeElement : null;
  if (!atual) {
    // Sem foco: começa pelo primeiro item visível na tela.
    const naTela = lista.find(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; }) ?? lista[0];
    focar(naTela);
    return;
  }
  const a = atual.getBoundingClientRect();
  const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let melhor: HTMLElement | null = null, menor = Infinity;
  for (const el of lista) {
    if (el === atual || el.contains(atual) || atual.contains(el)) continue;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const dx = x - ax, dy = y - ay;
    const [frente, lado] = direcao === "dir" ? [dx, dy] : direcao === "esq" ? [-dx, dy] : direcao === "baixo" ? [dy, dx] : [-dy, dx];
    if (frente <= 4) continue;
    // Quem está alinhado ganha: o desvio lateral pesa mais que a distância à frente.
    const nota = frente + Math.abs(lado) * 2.5;
    if (nota < menor) { menor = nota; melhor = el; }
  }
  if (melhor) focar(melhor);
}

function focar(el: HTMLElement) {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
}

function confirmar() {
  const el = document.activeElement;
  if (el instanceof HTMLSelectElement) {
    const n = (el.selectedIndex + 1) % Math.max(1, el.options.length);
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set?.call(el, el.options[n]?.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (el instanceof HTMLInputElement && !["checkbox", "radio", "button", "submit", "reset"].includes(el.type)) {
    el.focus();
  } else if (el instanceof HTMLElement && el !== document.body) el.click();
  else mover("baixo");
}

function voltar() {
  const dialogo = Array.from(document.querySelectorAll<HTMLDialogElement>("dialog[open]")).at(-1);
  if (dialogo) { dialogo.close(); return; }
  const alvo = document.activeElement instanceof HTMLElement ? document.activeElement : document.body;
  const esc = new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true });
  // Sobreposições próprias (menus, painéis) fecham com Esc; se ninguém tratar, volta a página.
  if (document.querySelector("[aria-modal='true']")) { alvo.dispatchEvent(esc); return; }
  if (window.history.length > 1) window.history.back();
}

function rolar(dy: number) {
  let el: HTMLElement | null = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  while (el && el !== document.body) {
    const s = getComputedStyle(el);
    if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 2) { el.scrollBy(0, dy); return; }
    el = el.parentElement;
  }
  window.scrollBy(0, dy);
}

export default function NavegacaoGamepad() {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const proximo = useRef(1);
  useEffect(() => {
    const avisar = (texto: string) => {
      const id = proximo.current++;
      setAvisos(a => [...a.slice(-2), { id, texto }]);
      window.setTimeout(() => setAvisos(a => a.filter(x => x.id !== id)), 4000);
    };
    const nome = (p: Gamepad) => p.id.replace(/\s*\(.*\)\s*$/, "").slice(0, 40) || "gamepad";
    const conectou = (e: GamepadEvent) => avisar(`Controle ${e.gamepad.index + 1} conectado · ${nome(e.gamepad)}`);
    const saiu = (e: GamepadEvent) => avisar(`Controle ${e.gamepad.index + 1} desconectado`);
    const mouse = () => document.documentElement.classList.remove("modo-gamepad");
    window.addEventListener("gamepadconnected", conectou);
    window.addEventListener("gamepaddisconnected", saiu);
    window.addEventListener("mousemove", mouse);

    // Por botão: desde quando está apertado e quando repetiu (segurar o direcional repete).
    const segurando = new Map<string, { desde: number; ultimo: number }>();
    let quadro = 0;
    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo);
      const pads = Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad => !!p?.connected);
      if (!pads.length) return;
      const livre = !telaComControleProprio();
      for (const p of pads) {
        // Leitura normalizada: vale para controles Bluetooth/USB fora do mapeamento padrão (perfil do adaptador).
        const l = lerGamepad(p.index, carregarConfigCache());
        if (!l) continue;
        const ry = p.axes[3] ?? 0;
        const apertado = (b: number) => b === A ? l.a : b === B ? l.b
          : l.direcao === (b === CIMA ? "cima" : b === BAIXO ? "baixo" : b === ESQ ? "esquerda" : "direita");
        for (const b of [A, B, CIMA, BAIXO, ESQ, DIR]) {
          const chave = p.index + ":" + b;
          if (!apertado(b)) { segurando.delete(chave); continue; }
          const s = segurando.get(chave);
          const repete = b >= CIMA;
          let disparar = false;
          if (!s) { segurando.set(chave, { desde: agora, ultimo: agora }); disparar = true; }
          else if (repete && agora - s.desde > 380 && agora - s.ultimo > 110) { s.ultimo = agora; disparar = true; }
          if (!disparar || !livre) continue;
          document.documentElement.classList.add("modo-gamepad");
          if (b === A) confirmar();
          else if (b === B) voltar();
          else mover(b === CIMA ? "cima" : b === BAIXO ? "baixo" : b === ESQ ? "esq" : "dir");
        }
        if (livre && Math.abs(ry) > 0.25) rolar(ry * 22);
      }
    };
    quadro = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("gamepadconnected", conectou);
      window.removeEventListener("gamepaddisconnected", saiu);
      window.removeEventListener("mousemove", mouse);
    };
  }, []);
  return <>
    <style>{ESTILO}</style>
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex flex-col items-end gap-2" role="status" aria-live="polite">
      {avisos.map(a => <p key={a.id} className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/95 px-3 py-2 text-sm font-semibold text-white shadow-lg">
        <Gamepad2 size={16} aria-hidden className="text-amber-300" /> {a.texto}
      </p>)}
    </div>
  </>;
}

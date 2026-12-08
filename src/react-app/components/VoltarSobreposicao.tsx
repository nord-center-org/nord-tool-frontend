import { useEffect } from "react";
import { useLocation } from "react-router";
import { decidirVoltarSobreposicao } from "@/react-app/utils/voltarSobreposicao";

/** A entrada extra usa a mesma URL e a mesma chave do React Router. */
const MARCADOR = "__nordVoltarSobreposicao";
const SELETOR = "dialog[open],[role='dialog'],[role='alertdialog'],[data-voltar-painel]";
const BOTOES = "button[data-voltar-fechar],button[aria-label],button[title]";

function visivel(el: HTMLElement) {
  if (el.closest("[hidden],[inert],[aria-hidden='true']") || !el.getClientRects().length) return false;
  return getComputedStyle(el).visibility === "visible";
}

function controleDeFechar(painel: HTMLElement) {
  const controles = Array.from(painel.querySelectorAll<HTMLButtonElement>(BOTOES))
    .filter(b => b.closest(SELETOR) === painel && visivel(b) && !b.disabled
      && !(b.form && b.type === "submit"));
  return controles.find(b => b.hasAttribute("data-voltar-fechar"))
    ?? controles.find(b => /^fechar(?:\s+(?:menu|painel|controles|(?:o |a )?(?:modal|janela|editor)|pr[ée]via))?(?: \(Esc\))?$/i
      .test((b.getAttribute("aria-label") ?? b.title).trim()));
}

function paineisAbertos() {
  const itens = Array.from(document.querySelectorAll<HTMLElement>(SELETOR))
    .filter(el => visivel(el) && (el.dataset.voltarPainel !== "mobile" || matchMedia("(max-width: 767px)").matches))
    .map(el => {
      const botao = controleDeFechar(el);
      if (botao) return { el, fechar: () => botao.click() };
      if (el instanceof HTMLDialogElement && el.open) return {
        el,
        fechar: () => {
          const dialogo = el as HTMLDialogElement & { requestClose?: () => void };
          if (typeof dialogo.requestClose === "function") dialogo.requestClose();
          else if (el.dispatchEvent(new Event("cancel", { cancelable: true }))) el.close();
        },
      };
      return { el, fechar: undefined };
    });

  // Um diálogo modal nativo fica no top layer, à frente de qualquer z-index.
  return itens.filter(item => {
    try { return item.el.matches(":modal"); }
    catch { return false; }
  }).at(-1) ?? itens.at(-1);
}

function estadoSemMarcador(): Record<string, unknown> {
  const estado = { ...history.state } as Record<string, unknown>;
  delete estado[MARCADOR];
  return estado;
}

/** Armado apenas para sobreposições dispensáveis; fora delas, Voltar continua normal. */
export default function VoltarSobreposicao() {
  const { key, pathname, search, hash } = useLocation();
  useEffect(() => {
    const endereco = window.location.href;
    const entrada = key + ":" + endereco;
    let armada = history.state?.[MARCADOR] === entrada;
    let limpando = false;
    let frame = 0;

    const sincronizar = () => {
      if (limpando || window.location.href !== endereco) return;
      const aberta = paineisAbertos();
      if (aberta && !armada) {
        history.pushState({ ...estadoSemMarcador(), [MARCADOR]: entrada }, "", endereco);
        armada = true;
      } else if (!aberta && armada && history.state?.[MARCADOR] === entrada) {
        limpando = true;
        history.back();
      }
    };
    const agendar = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        sincronizar();
      });
    };

    const voltar = (e: PopStateEvent) => {
      // Só intercepta o par criado aqui, nunca o movimento entre páginas.
      const acao = decidirVoltarSobreposicao({
        armada, mesmoEndereco: window.location.href === endereco,
        chaveAtual: key, chaveDestino: e.state?.key ?? "default",
        marcadorDestino: e.state?.[MARCADOR], marcadorDaEntrada: entrada, limpando,
      });
      if (acao === "rota") return;
      e.stopImmediatePropagation();
      armada = false;
      if (acao === "fechar") paineisAbertos()?.fechar?.();
      limpando = false;
      agendar();
    };

    const tocaCamada = (no: Node) => no instanceof Element && (no.matches(SELETOR) || no.querySelector(SELETOR));
    const observer = new MutationObserver(registros => {
      if (registros.some(registro => registro.type === "attributes"
        ? tocaCamada(registro.target) || ["open", "role", "data-voltar-painel"].includes(registro.attributeName ?? "")
        : (registro.target instanceof Element && registro.target.closest(SELETOR))
          || Array.from(registro.addedNodes).some(tocaCamada) || Array.from(registro.removedNodes).some(tocaCamada))) agendar();
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-hidden", "aria-label", "class", "data-voltar-painel", "data-voltar-fechar", "disabled", "hidden", "inert", "open", "role", "style", "title"],
    });
    window.addEventListener("popstate", voltar, true);
    window.addEventListener("resize", agendar);
    agendar();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", voltar, true);
      window.removeEventListener("resize", agendar);
    };
  }, [key, pathname, search, hash]);

  return null;
}

import { useEffect, useRef } from "react";
import { alvoDoToque, moverToqueDireto, RAIO_TOQUE_DIRETO, type AlvoToqueDireto } from "@/react-app/utils/games/toqueDireto";
import type { PosicaoToque } from "@/react-app/utils/games/layoutToque";
import { useConfigControles } from "./useConfigControles";
import { vibrar, type Controles } from "./entrada";

/**
 * Modo "Toque": joga direto na tela, sem gamepad desenhado. Uma metade move (o analógico nasce onde o dedo encosta),
 * a outra tem A embaixo e B em cima. Cada dedo é seguido pelo próprio identificador, então mover e apertar ao mesmo
 * tempo funciona. A faixa de cima fica livre para o placar e a engrenagem.
 */
export default function ControleToqueDireto({ controles, rotuloA = "Bomba", rotuloB = "Ação" }: { controles: Controles; rotuloA?: string; rotuloB?: string }) {
  const cfg = useConfigControles();
  const area = useRef<HTMLDivElement>(null);
  const anel = useRef<HTMLSpanElement>(null), pino = useRef<HTMLSpanElement>(null);
  const zonaA = useRef<HTMLSpanElement>(null), zonaB = useRef<HTMLSpanElement>(null);
  const raio = RAIO_TOQUE_DIRETO[cfg.tamanho];

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    let dedoMovimento: number | null = null;
    let origem: PosicaoToque | null = null;
    const dedosBotao = new Map<number, "a" | "b">();

    const mostrarAnel = (o: PosicaoToque | null, px = 0, py = 0) => {
      if (!anel.current || !pino.current) return;
      if (!o) { anel.current.style.opacity = "0"; return; }
      const r = el.getBoundingClientRect();
      anel.current.style.opacity = "1";
      anel.current.style.transform = `translate(${o.x - r.left - raio}px, ${o.y - r.top - raio}px)`;
      pino.current.style.transform = `translate(${px}px, ${py}px)`;
    };
    const sincronizarBotoes = () => {
      for (const k of ["a", "b"] as const) {
        const ativo = [...dedosBotao.values()].includes(k);
        if (ativo && !controles.virtual[k]) { controles.usarToque(); controles.tocar(k); vibrar(15); }
        controles.virtual[k] = ativo;
        const zona = (k === "a" ? zonaA : zonaB).current;
        if (zona) { if (ativo) zona.dataset.ativo = ""; else delete zona.dataset.ativo; }
      }
    };
    const mover = (x: number, y: number) => {
      if (!origem) origem = { x, y };
      const m = moverToqueDireto(origem, { x, y }, raio, cfg.baseAnalogico, cfg.zonaMortaToque, cfg.sensibilidadeToque);
      origem = m.origem;
      if (m.direcao && m.direcao !== controles.virtual.direcao) { vibrar(8); controles.tocarDirecao(m.direcao); }
      if (m.direcao) controles.tocarVetor(m.eixoX, m.eixoY);
      controles.virtual.direcao = m.direcao;
      controles.virtual.eixoX = m.eixoX;
      controles.virtual.eixoY = m.eixoY;
      mostrarAnel(origem, m.pinoX, m.pinoY);
    };
    const soltarMovimento = () => {
      dedoMovimento = null; origem = null;
      controles.virtual.direcao = null; controles.virtual.eixoX = controles.virtual.eixoY = 0;
      mostrarAnel(null);
    };
    const comecar = (id: number, x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const alvo: AlvoToqueDireto = alvoDoToque(x - r.left, y - r.top, r.width, r.height, cfg.canhoto);
      controles.usarToque();
      if (alvo === "movimento") {
        if (dedoMovimento !== null) return;
        dedoMovimento = id; origem = null; mover(x, y);
      } else {
        dedosBotao.set(id, alvo); sincronizarBotoes();
      }
    };
    const terminar = (id: number) => {
      if (id === dedoMovimento) soltarMovimento();
      if (dedosBotao.delete(id)) sincronizarBotoes();
    };
    const largarTudo = () => { soltarMovimento(); dedosBotao.clear(); sincronizarBotoes(); };

    const tInicio = (e: TouchEvent) => { e.preventDefault(); for (const t of Array.from(e.changedTouches)) comecar(t.identifier, t.clientX, t.clientY); };
    const tMover = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) if (t.identifier === dedoMovimento) { e.preventDefault(); mover(t.clientX, t.clientY); }
    };
    const tFim = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) terminar(t.identifier); };
    // Mouse/caneta (teste no computador): mesmo comportamento, um ponteiro por vez.
    const pDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch { /* webview */ }
      comecar(-1 - e.pointerId, e.clientX, e.clientY);
    };
    const pMove = (e: PointerEvent) => { if (e.pointerType !== "touch" && dedoMovimento === -1 - e.pointerId) mover(e.clientX, e.clientY); };
    const pUp = (e: PointerEvent) => { if (e.pointerType !== "touch") terminar(-1 - e.pointerId); };
    const visibilidade = () => { if (document.hidden) largarTudo(); };

    const opc = { passive: false } as AddEventListenerOptions;
    el.addEventListener("touchstart", tInicio, opc); el.addEventListener("touchmove", tMover, opc);
    el.addEventListener("touchend", tFim); el.addEventListener("touchcancel", tFim);
    el.addEventListener("pointerdown", pDown); el.addEventListener("pointermove", pMove);
    el.addEventListener("pointerup", pUp); el.addEventListener("pointercancel", pUp); el.addEventListener("lostpointercapture", pUp);
    window.addEventListener("blur", largarTudo); document.addEventListener("visibilitychange", visibilidade);
    return () => {
      el.removeEventListener("touchstart", tInicio); el.removeEventListener("touchmove", tMover);
      el.removeEventListener("touchend", tFim); el.removeEventListener("touchcancel", tFim);
      el.removeEventListener("pointerdown", pDown); el.removeEventListener("pointermove", pMove);
      el.removeEventListener("pointerup", pUp); el.removeEventListener("pointercancel", pUp); el.removeEventListener("lostpointercapture", pUp);
      window.removeEventListener("blur", largarTudo); document.removeEventListener("visibilitychange", visibilidade);
      largarTudo();
    };
  }, [controles, raio, cfg.baseAnalogico, cfg.zonaMortaToque, cfg.sensibilidadeToque, cfg.canhoto]);

  const opacidade = cfg.opacidade / 100;
  const ladoAcao = cfg.canhoto ? "left-0" : "right-0";
  return (
    <div ref={area} role="group" aria-label={`Toque na tela: um lado move, o outro tem ${rotuloA} (embaixo) e ${rotuloB} (em cima)`}
      data-controle-toque-direto
      className="pointer-events-auto absolute inset-x-0 bottom-0 top-14 z-[9] select-none"
      style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}>
      <span ref={zonaB} aria-hidden className={`absolute top-0 ${ladoAcao} grid h-[38%] w-1/2 place-items-center rounded-3xl transition-colors duration-75 data-[ativo]:bg-white/10`}>
        <span className="rounded-full border border-white/40 px-3 py-1 text-xs font-black tracking-wide text-white" style={{ opacity: opacidade }}>B · {rotuloB}</span>
      </span>
      <span ref={zonaA} aria-hidden className={`absolute bottom-0 ${ladoAcao} grid h-[62%] w-1/2 place-items-center rounded-3xl transition-colors duration-75 data-[ativo]:bg-white/10`}>
        <span className="rounded-full border border-white/40 px-4 py-1.5 text-sm font-black tracking-wide text-white" style={{ opacity: opacidade }}>A · {rotuloA}</span>
      </span>
      <span aria-hidden className={`pointer-events-none absolute bottom-3 ${cfg.canhoto ? "right-3" : "left-3"} text-[11px] font-bold text-white`} style={{ opacity: opacidade * 0.8 }}>
        Arraste deste lado para andar
      </span>
      <span ref={anel} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-full border-2 border-white/60 bg-white/5"
        style={{ width: raio * 2, height: raio * 2, opacity: 0, transition: "opacity 80ms" }}>
        <span ref={pino} className="absolute rounded-full bg-white/70 shadow" style={{ width: raio * 0.8, height: raio * 0.8, left: raio * 0.6, top: raio * 0.6 }} />
      </span>
    </div>
  );
}

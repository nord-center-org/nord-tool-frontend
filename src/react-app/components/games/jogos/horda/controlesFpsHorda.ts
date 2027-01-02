import {indiceVinculado,atualizarHubLocal} from "../../entrada/distribuicaoLocal";
import type { GanchosMotor, VagaJogo } from "../../comum/MolduraPartida";

export function controlesFpsHorda(el: HTMLElement, g: GanchosMotor, vagas: VagaJogo[]) {
  const local = vagas.findIndex(v => !v.bot && v.controle === undefined && v.gamepad === undefined);
  const primeiroPad = vagas.findIndex(v => !v.bot && v.gamepad !== undefined);
  const humana = local >= 0 ? local : primeiroPad;
  const ativa = () => humana >= 0 && (g.entradaAtiva?.() ?? true);
  let rumo = 0, elevação = -.065, atirar = false, ponteiro: number | null = null;
  let toqueCorre = false;
  let px = 0, py = 0, travadoUmaVez = false, recarregar = false, mapa = false, virtual = false;
  const teclas = new Set<string>();
  const ctrl = new AbortController();
  const opts = { signal: ctrl.signal };
  const focou = () => { mapa = false; };
  function limpar() { atirar = false; teclas.clear(); ponteiro = null; recarregar = false; toqueCorre = false; }
  function alternarMapa() {
    mapa = !mapa; limpar();
    if (mapa && document.pointerLockElement === el) document.exitPointerLock();
  }
  function arrastar(x: number, y: number, fator: number) {
    rumo = Math.atan2(Math.sin(rumo + x * fator), Math.cos(rumo + x * fator));
    elevação = Math.max(-.66, Math.min(.46, elevação - y * fator * .70));
  }
  el.addEventListener("contextmenu", e => { if (ativa()) e.preventDefault(); }, opts);
  el.addEventListener("pointerdown", e => {
    if ((e.target instanceof HTMLElement && e.target.closest("button")) || !ativa() || mapa || ponteiro !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (e.pointerType === "mouse" && !travadoUmaVez && el.requestPointerLock && document.pointerLockElement !== el) {
      try {
        const r = el.requestPointerLock();
        if (r) void r.catch(() => { /* arraste continua disponível */ });
      } catch { /* permissão/compatibilidade */ }
    }
    if (e.pointerType === "mouse" && document.pointerLockElement === el) atirar = true;
    if (document.pointerLockElement !== el) {
      ponteiro = e.pointerId; px = e.clientX; py = e.clientY;
      try { el.setPointerCapture(e.pointerId); } catch { /* ponteiro encerrou */ }
      if (e.pointerType === "mouse" && (travadoUmaVez || !el.requestPointerLock)) atirar = true;
    }
    e.preventDefault();
  }, opts);
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement === el) { travadoUmaVez = true; ponteiro = null; }
    else limpar();
  }, opts);
  document.addEventListener("mousedown", e => {
    if (ativa() && !mapa && e.button === 0 && document.pointerLockElement === el) atirar = true;
  }, opts);
  document.addEventListener("pointermove", e => {
    if (!ativa() || mapa) return;
    if (document.pointerLockElement === el) {
      if (Math.abs(e.movementX) < 310 && Math.abs(e.movementY) < 310) arrastar(e.movementX, e.movementY, .0032);
    } else if (ponteiro === e.pointerId) {
      arrastar(e.clientX - px, e.clientY - py, e.pointerType === "mouse" ? .0048 : .0068);
      px = e.clientX; py = e.clientY;
    }
  }, opts);
  const soltar = (e: PointerEvent) => {
    if (e.pointerType === "mouse") atirar = false;
    if (e.pointerId === ponteiro) ponteiro = null;
  };
  window.addEventListener("pointerup", soltar, opts);
  window.addEventListener("pointercancel", soltar, opts);
  window.addEventListener("blur", limpar, opts);
  window.addEventListener("keydown", e => {
    if (!ativa() || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (e.target instanceof HTMLElement && e.target.isContentEditable)) return;
    if (e.code === "KeyM" && !e.repeat) {
      alternarMapa(); return;
    }
    if (e.code === "KeyR") { if (!e.repeat) recarregar = true; return; }
    if (["KeyQ", "KeyE", "KeyI", "KeyK", "ShiftLeft", "ShiftRight"].includes(e.code)) teclas.add(e.code);
  }, opts);
  window.addEventListener("keyup", e => teclas.delete(e.code), opts);
  document.addEventListener("visibilitychange", () => { if (document.hidden) limpar(); }, opts);
  el.addEventListener("focus", focou, opts);
  function pad() {
    if (humana < 0) return null;
    try {
      const lista = navigator.getGamepads?.();
      if (!lista) return null;
      const v=vagas[humana];atualizarHubLocal();
      const id=indiceVinculado(v.gamepadToken??v.gamepadPrincipal,v.gamepad);
      return id===null?null:lista[id]?.connected?lista[id]:null;
    } catch { return null; }
  }
  const eixo = (v = 0) => Math.abs(v) > .17 ? Math.sign(v) * ((Math.abs(v) - .17) / .83) ** 1.5 : 0;
  function passos(tático = false) {
    if (!ativa()) return null;
    const p = pad(); virtual = !!p;
    let dx = (teclas.has("KeyE") ? 1 : 0) - (teclas.has("KeyQ") ? 1 : 0);
    let dy = (teclas.has("KeyK") ? 1 : 0) - (teclas.has("KeyI") ? 1 : 0);
    if (!tático) {
      if (p?.mapping==="standard") { dx += eixo(p.axes[2]); dy += eixo(p.axes[3]); }
      arrastar(dx, dy, .044);
    }
    const carregar = recarregar || !!p?.buttons[2]?.pressed;
    recarregar = false;
    return {
      rumo, elevação, recarregar: carregar, tatico: tático,
      correr: toqueCorre || teclas.has("ShiftLeft") || teclas.has("ShiftRight") || !!p?.buttons[10]?.pressed,
      atirar: atirar || !!p?.buttons[7]?.pressed,
    };
  }
  return {
    humana, passos, limpar, alternarMapa, solicitarRecarga() { recarregar = true; }, definirCorrida(v: boolean) { toqueCorre = v; }, get mapa() { return mapa; }, get virtual() { return virtual; },
    get foco() { return document.pointerLockElement === el; },
    olharInicial(x: number, y: number, z = -.065) { rumo = Math.atan2(x, -y); elevação = z; },
    soltarSePausado() {
      if (!ativa()) {
        limpar();
        if (document.pointerLockElement === el) document.exitPointerLock();
      }
    },
    destruir() { if (document.pointerLockElement === el) document.exitPointerLock(); ctrl.abort(); },
  };
}


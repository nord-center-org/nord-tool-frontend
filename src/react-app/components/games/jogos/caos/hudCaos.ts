import { hudCaos, rotaHudCaos, PASSO_QUADRA, QUADRAS, RUA, TAMANHO, type EstadoCaos } from "@/react-app/utils/games/caos";

/** HUD não interativo: lê a mesma simulação local ou espelhada; nenhuma entrada/efeito de jogo. */
export function criarHudCaos(caixa: HTMLDivElement, vaga: number) {
  const painel = document.createElement("div");
  painel.className = "pointer-events-none absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] items-start gap-1.5";
  painel.setAttribute("data-caos-hud", "");
  painel.style.display = "none";
  const placa = document.createElement("div");
  placa.className = "min-w-0 rounded-lg border border-white/20 bg-slate-950/85 px-2 py-1 text-[11px] tabular-nums text-white shadow";
  const velocidade = document.createElement("div");
  velocidade.className = "text-base font-black leading-tight text-white";
  const recursos = document.createElement("div");
  recursos.className = "font-semibold text-cyan-200";
  const objetivo = document.createElement("div");
  objetivo.className = "mt-0.5 flex items-center gap-1 font-semibold text-amber-200";
  const seta = document.createElement("span");
  seta.setAttribute("aria-hidden", "true");
  seta.className = "inline-block text-base leading-none";
  seta.textContent = "↑";
  const textoAlvo = document.createElement("span");
  objetivo.append(seta, textoAlvo);
  placa.append(velocidade, recursos, objetivo);
  const mapa = document.createElement("canvas");
  mapa.width = 144; mapa.height = 144;
  mapa.className = "h-[clamp(60px,12vw,96px)] w-[clamp(60px,12vw,96px)] shrink-0 rounded-lg border border-white/20 bg-slate-950/85";
  mapa.setAttribute("aria-label", "Mapa da cidade: carro branco, rota azul, alvo amarelo e perseguidores vermelhos.");
  painel.append(placa, mapa);
  caixa.appendChild(painel);
  // A Moldura e o espelho podem sobrepor um placar com altura variável (até oito vagas).
  const arena = caixa.closest("[data-games-arena]");
  const placar = arena?.querySelector("[data-games-placar]");
  const posicionar = () => {
    const ret = caixa.getBoundingClientRect(), pl = placar?.getBoundingClientRect();
    const top = pl && pl.bottom > ret.top && pl.top < ret.bottom ? Math.max(8, pl.bottom - ret.top + 6) : 8;
    painel.style.top = top + "px";
    mapa.style.display = ret.height - top < 110 ? "none" : "";
    painel.style.maxHeight = Math.max(0, ret.height - top - 8) + "px";
    painel.style.overflow = "hidden";
  };
  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(posicionar);
  observer?.observe(caixa);
  if (placar) observer?.observe(placar);
  posicionar();
  let ultimoPasso = -100;
  const ctx = mapa.getContext("2d");
  const tam = mapa.width, margem = RUA / 2, escala = tam / (TAMANHO + RUA);
  const px = (x: number) => (x + margem) * escala;
  function desenhar(e: EstadoCaos, ativo: boolean) {
    const info = ativo ? hudCaos(e, vaga) : null;
    painel.style.display = info ? "" : "none";
    if (!info || (e.passo >= ultimoPasso && e.passo - ultimoPasso < 8)) return;
    ultimoPasso = e.passo; posicionar();
    velocidade.textContent = (info.reverso ? "R · " : "") + info.velocidade + " km/h";
    recursos.textContent = "Nitro " + info.nitro + "% · Lataria " + info.lataria + "%";
    const rota=info.alvo?rotaHudCaos(e,vaga,info.alvo):null;
    seta.style.display = rota ? "" : "none";
    if(rota)seta.style.transform="rotate("+rota.angulo+"rad)";
    textoAlvo.textContent=info.alvo?info.alvo.rotulo+(rota?" · "+rota.distancia+" m pelas ruas":" · alcance a rua") :
      info.estrelas !== null ? "Procurado " + info.estrelas + "/5" : "";
    objetivo.style.display = textoAlvo.textContent ? "" : "none";
    if (!ctx) return;
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, tam, tam);
    ctx.fillStyle = "#475569";
    for (let i = 0; i <= QUADRAS; i++) {
      ctx.fillRect(px(i * PASSO_QUADRA - margem), 0, RUA * escala, tam);
      ctx.fillRect(0, px(i * PASSO_QUADRA - margem), tam, RUA * escala);
    }
    ctx.fillStyle = "#1e293b";
    for (const p of e.predios) ctx.fillRect(px(p.x0), px(p.z0), (p.x1 - p.x0) * escala, (p.z1 - p.z0) * escala);
    const ponto = (x: number, z: number, cor: string, r = 3) => {
      ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(px(x), px(z), r, 0, Math.PI * 2); ctx.fill();
    };
    if(rota&&rota.pontos.length>1){
      ctx.strokeStyle="#22d3ee";ctx.lineWidth=2;ctx.lineJoin="round";ctx.lineCap="round";ctx.beginPath();
      rota.pontos.forEach((p,i)=>i?ctx.lineTo(px(p.x),px(p.z)):ctx.moveTo(px(p.x),px(p.z)));ctx.stroke();
    }
    for (const c of e.carros) if (!c.fora && c.id !== vaga) ponto(c.x, c.z, "#94a3b8");
    for (const c of e.cidadaos) if (!c.fora) ponto(c.x, c.z, c.papel === "policia" ? "#f87171" : "#fb923c");
    if (info.alvo) ponto(info.alvo.x, info.alvo.z, "#facc15", 4);
    const c = e.carros[vaga];
    ponto(c.x, c.z, "#ffffff", 4);
  }
  return { desenhar, destruir() { observer?.disconnect(); painel.remove(); } };
}

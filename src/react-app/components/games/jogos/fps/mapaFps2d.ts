import { ALTURA_NIVEL, ARMAS, CELULA, GRADE, TAMANHO, TEMPO, altura, enxerga, type EstadoFps } from "../../../../utils/games/fps.ts";
import { nomeCompactoVagaJogo } from "../../../../utils/games/nomesPartida.ts";

/** Fallback de apresentação: enquadra toda a mesma arena, sem recalcular a simulação. */
export function encaixeMapaFps(w: number, h: number) {
  const margem = Math.max(4, Math.min(20, Math.min(w, h) * .035));
  const topo = Math.min(40, h * .12);
  const lado = Math.max(1, Math.min(w - margem * 2, h - topo - margem * 2));
  return { x: (w - lado) / 2, y: topo + (h - topo - lado) / 2, lado, escala: lado / TAMANHO };
}

type Rotulo = { x: number; y: number; largura: number };
/** Posiciona nomes sem cobrir os anteriores, especialmente em grupos no mapa reduzido. */
export function encaixarRotuloFps(x: number, y: number, largura: number, w: number, h: number, ocupados: readonly Rotulo[]): Rotulo {
  const limitar = (a: number, b: number, c: number) => Math.max(b,Math.min(c,a));
  const cabe = (r: Rotulo) => ocupados.every(o => Math.abs(r.x-o.x) >= (r.largura+o.largura)/2+3 || Math.abs(r.y-o.y)>=14);
  let ultimo: Rotulo = {x,y,largura};
  for(const [dx,dy] of [[0,0],[0,-15],[0,15],[-(largura+4),0],[largura+4,0],[0,-30],[0,30],[-(largura+4),-15],[largura+4,-15],[-(largura+4),15],[largura+4,15],[0,-45],[0,45]]) {
    ultimo={x:limitar(x+dx,largura/2+2,w-largura/2-2),y:limitar(y+dy,40,h-8),largura};
    if(cabe(ultimo))return ultimo;
  }
  return ultimo;
}
/** Vaga em visão privada: não denuncia personagem escondido por parede ou fora da direção da câmera.
 * Tela coletiva/observador derrotado conserva a visão geral existente. Não é validação de servidor. */
export function vagasVisiveisMapaFps(e: EstadoFps, seguir: number) {
  const foco=e.soldados[seguir];
  return new Set(e.soldados.filter(s=>{
    if(!s.vivo)return false;
    if(!foco?.vivo || s.id===foco.id)return true;
    const dx=s.x-foco.x,dz=s.z-foco.z, d=Math.hypot(dx,dz);
    if(d>.1 && (dx*Math.cos(foco.ang)+dz*Math.sin(foco.ang))/d<Math.cos(Math.PI/6))return false;
    return enxerga(e,{x:foco.x,y:foco.y+(foco.deslizaAte>e.passo?.8:1.5),z:foco.z},{x:s.x,y:s.y+1.1,z:s.z});
  }).map(s=>s.id));
}

type Tema = { nome: string; chao: string; bloco: string; topo: string };
type Vaga = { nome?: string | null; bot?: unknown; reserva?: boolean };
export function desenharMapaFps(ctx: CanvasRenderingContext2D, e: EstadoFps, w: number, h: number, tema: Tema, vagas: readonly Vaga[], cores: readonly string[], times: readonly string[], seguir: number) {
  const m = encaixeMapaFps(w, h), t = CELULA * m.escala;
  const X = (x: number) => m.x + x * m.escala, Y = (z: number) => m.y + z * m.escala;
  const texto = (s: string, x: number, y: number, largura: number, cor = "#f8fafc") => {
    ctx.strokeStyle = "#0b1521"; ctx.lineWidth = 2; ctx.strokeText(s, x, y, largura);
    ctx.fillStyle = cor; ctx.fillText(s, x, y, largura);
  };
  ctx.save(); ctx.fillStyle = "#101b2c"; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = tema.chao; ctx.fillRect(m.x, m.y, m.lado, m.lado);
  for (let z = 0; z < GRADE; z++) for (let x = 0; x < GRADE; x++) {
    const a = altura(e, x, z);
    if (!a) continue;
    ctx.fillStyle = a * ALTURA_NIVEL > 2 ? tema.bloco : tema.topo;
    ctx.fillRect(X(x * CELULA), Y(z * CELULA), t + .3, t + .3);
    ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = Math.max(.4, t * .06);
    ctx.strokeRect(X(x * CELULA), Y(z * CELULA), t, t);
  }
  if (e.modo === "colina") {
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = Math.max(2, t * .16); ctx.beginPath();
    ctx.arc(X(TAMANHO / 2), Y(TAMANHO / 2), 2.7 * m.escala, 0, Math.PI * 2); ctx.stroke();
  }
  const letras = { pistola: "P", rifle: "R", escopeta: "E", sniper: "S" };
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "700 " + Math.max(8, Math.min(13, t * .73)) + "px system-ui";
  for (const p of e.pedestais) if (p.voltaEm <= e.passo) {
    const x = X(p.x), y = Y(p.z), r = Math.max(4, t * .4);
    ctx.fillStyle = "#1e293b"; ctx.fillRect(x-r, y-r, r*2, r*2); texto(letras[p.arma],x,y,r*2+1);
  }
  const visiveis=vagasVisiveisMapaFps(e,seguir);
  for (const b of e.bandeiras) {
    if(b.com!==null&&!visiveis.has(b.com))continue;
    const x = X(b.x), y = Y(b.z), r = Math.max(5,t*.42);
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x,y+r);ctx.lineTo(x,y-r);ctx.stroke();
    ctx.fillStyle = times[b.time] ?? "#f8fafc"; ctx.fillRect(x,y-r,r*1.6,r);ctx.strokeRect(x,y-r,r*1.6,r);
  }
  for (const ev of e.eventos) if (ev.tipo === "tiro" && visiveis.has(ev.jogador)) {
    ctx.strokeStyle = "rgba(255,248,190,.8)";ctx.lineWidth = 1;ctx.beginPath();ctx.moveTo(X(ev.x),Y(ev.z));ctx.lineTo(X(ev.ax),Y(ev.az));ctx.stroke();
  }
  const rotulos: { nome: string; meta: Rotulo; x: number; y: number }[] = [];
  // Personagens do estado, inclusive bots extras; tênue marca de direção e vida.
  for(const s of e.soldados) if(visiveis.has(s.id)) {
    const x=X(s.x),y=Y(s.z),r=Math.max(3.5,t*.37);
    const cor=s.extra?"#64748b":e.times?(times[s.time]??"#fff"):(cores[s.id%cores.length]??"#fff");
    ctx.fillStyle=cor;ctx.strokeStyle=s.id===seguir?"#fef3c7":"#0b1521";ctx.lineWidth=s.id===seguir?2.5:1.5;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(s.ang)*(r+3),y+Math.sin(s.ang)*(r+3));ctx.stroke();
    const largura=Math.max(10,t*.85);ctx.fillStyle="#111827";ctx.fillRect(x-largura/2,y-r-4,largura,3);
    ctx.fillStyle="#86efac";ctx.fillRect(x-largura/2,y-r-4,Math.max(0,Math.min(1,s.vida/100))*largura,3);
    if(!s.extra) {
      const n=nomeCompactoVagaJogo(vagas,s.id), max=Math.min(w-4,Math.max(38,t*3.2));
      const limite=Math.min(max,Math.ceil(ctx.measureText(n).width)+2), meta=encaixarRotuloFps(x,y-r-11,limite,w,h,rotulos.map(a=>a.meta));
      rotulos.push({nome:n,meta,x,y:y-r});
    }
  }
  for (const {nome,meta,x,y} of rotulos) {
    if (Math.abs(meta.x-x)>2 || Math.abs(meta.y-y)>18) {
      ctx.strokeStyle="rgba(248,250,252,.68)";ctx.lineWidth=1;ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(meta.x,meta.y);ctx.stroke();
    }
    texto(nome,meta.x,meta.y,meta.largura);
  }
  ctx.font="700 12px system-ui";
  const nome=seguir>=0?nomeCompactoVagaJogo(vagas,seguir):"Arena", s=e.soldados[seguir];
  const tempo=Math.max(0,Math.ceil((TEMPO-e.passo)/60));
  texto(`Visão 2D · ${tema.nome} · ${tempo}s`,w/2,12,Math.max(1,w-12));
  const info=s ? `${nome} · ${s.vivo?`${ARMAS[s.arma].nome} ${s.pente} · Vida ${Math.ceil(s.vida)}`:"Aguardando retorno"}` : "Modo tático · controles preservados";
  texto(info,w/2,Math.min(h-6,28),Math.max(1,w-12),"#dbeafe");ctx.restore();
}

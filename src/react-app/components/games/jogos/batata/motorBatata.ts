import { faíscaPavio, luzDoPavio } from "./luzBatata";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { BATATA_DASH_RECARGA, BATATA_TPS, direcaoBotBatata, passoBatata, criarEstadoBatata, type EstadoBatata, type EntradaBatata } from "@/react-app/utils/games/batataQuente";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";
import { criarArenaBatata, medidaArena } from "./arenaBatata3d";
import { escalaPorOrcamento } from "../../render/nordRender";
import { desenharRotulosBatata, sobreposicoesBatata, type MarcaBatata } from "./visualBatata";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";

function vetor(e: Entrada | undefined): EntradaBatata {
  if (!e) return { x: 0, y: 0, dash: false };
  const d = e.direcao;
  const x = e.eixoX ?? (d === "direita" ? 1 : d === "esquerda" ? -1 : 0);
  const y = e.eixoY ?? (d === "baixo" ? 1 : d === "cima" ? -1 : 0);
  return { x, y, dash: e.a };
}

export function criarMotorBatata(caixa: HTMLDivElement, vagas: VagaJogo[], ganchos: GanchosMotor): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Arena da Hot Potato");
  canvas.className = "rounded-lg";
  canvas.style.cssText = "position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:8px";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const reduzMovimento=window.matchMedia("(prefers-reduced-motion: reduce)");
  const palco = criarArenaBatata(caixa, vagas, canvas);
  let folhas: HTMLCanvasElement[] | undefined;
  let w = 1, h = 1, tempo = 0, estado: EstadoBatata | null = null;
  let antes: { x: number; y: number }[] = [];
  let mortos = new Set<number>();
  function redimensionar() {
    const largura = caixa.clientWidth - 8, altura = caixa.clientHeight - 8;
    // Em retrato a arena pode ficar quase quadrada; no desktop não deforma em telas ultrawide.
    w = Math.max(1, Math.round(Math.min(largura, altura * 1.67)));
    h = Math.max(1, Math.round(Math.min(altura, w * 1.11)));
    const dpr = escalaPorOrcamento(w,h,window.devicePixelRatio||1,2_000_000,1.75);
    canvas.width = Math.max(1,Math.round(w * dpr)); canvas.height = Math.max(1,Math.round(h * dpr));
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    palco?.redimensionar(w, h);
  }
  redimensionar();
  const resize = new ResizeObserver(redimensionar);
  resize.observe(caixa);
  return {
    // Mesmos campos, configuração e identificador das versões anteriores; visual é transitório.
    slot: criarSlotNativo("batata", [], vagas, () => ({ estado, antes, tempo, mortos }), novo => {
      estado = novo.estado; antes = novo.antes; tempo = novo.tempo; mortos = novo.mortos;
      palco?.zerar(estado);
    }),
    iniciarRodada() {
      estado = criarEstadoBatata({ semente: (Math.random() * 0xffffffff) >>> 0, bots: vagas.slice(1).map(v => v.bot) });
      antes = estado.jogadores.map(p => ({ x: p.x, y: p.y })); mortos.clear(); tempo = 0;
      palco?.zerar(estado);
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      if (e.terminou) return { vencedor: e.vencedor, pontos: e.jogadores.map(j => j.pontos) };
      antes = e.jogadores.map(p => ({ x: p.x, y: p.y }));
      const input = e.jogadores.map((p,i) => p.bot ? direcaoBotBatata(e,i,e.passo) : vetor(entradas[i]));
      const { estado: proximo, eventos } = passoBatata(e,input);
      estado = proximo;
      for (const ev of eventos) if (ev.tipo === "explosao" && ev.jogador !== undefined && !mortos.has(ev.jogador)) {
        mortos.add(ev.jogador); ganchos.morte(ev.jogador);
      }
      return proximo.terminou ? { vencedor: proximo.vencedor, pontos: proximo.jogadores.map(j => j.pontos) } : null;
    },
    placar() {
      return {
        tempo: estado ? Math.ceil(estado.restante/BATATA_TPS) : 90,
        alerta: !!estado && estado.portador !== null && estado.pavio < 5*BATATA_TPS,
        jogadores: vagas.map((_,i) => ({
          vivo: estado?.jogadores[i]?.vivo ?? true,
          texto: estado ? (estado.jogadores[i]?.vivo ? (estado.portador===i?"◆ "+(Math.max(0,estado.pavio)/BATATA_TPS).toFixed(1)+" s · ":"")+estado.jogadores[i].pontos+" pts" : "fora") : "—",
        })),
      };
    },
    redimensionar,
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      tempo += dt;
      const visual = palco?.desenhar(e,antes,alfa,dt,tempo) ?? false;
      canvas.dataset.visual = visual ? "3d" : "2d";
      const { escala, margemX, margemY } = medidaArena(w,h);
      const aw = w-2*margemX, ah = h-2*margemY;
      ctx.clearRect(0,0,w,h);
      if (!visual) {
        folhas ??= vagas.map(v => folhaDoCorpo(v.avatar, "batata-" + JSON.stringify(v.avatar)));
        ctx.fillStyle = "#071620"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle = "#173848"; ctx.fillRect(margemX,margemY,aw,ah);
        ctx.strokeStyle = "#51d5e5"; ctx.lineWidth = 2; ctx.strokeRect(margemX,margemY,aw,ah);
        ctx.fillStyle = "#234658";
        for (let i=0;i<8;i++) for(let k=0;k<6;k++) if ((i+k)%2) ctx.fillRect(margemX+i*aw/8,margemY+k*ah/6,aw/8,ah/6);
        const luz=ctx.createRadialGradient(w/2,h/2,aw*.1,w/2,h/2,Math.hypot(aw,ah)*.52);
        luz.addColorStop(0,"rgba(42,163,192,.17)");luz.addColorStop(1,"rgba(3,10,24,.38)");ctx.fillStyle=luz;ctx.fillRect(margemX+1,margemY+1,aw-2,ah-2);
      }

      const fonte = w < 460 ? 11 : 13;
      const pill = (str: string, x: number, y: number, cor: string, tam = fonte) => {
        ctx.font = "700 " + tam + "px system-ui";
        const limite = y<32 ? w*.32 : w-4;
        const largura = Math.max(8,Math.min(w-4,limite,ctx.measureText(str).width+16));
        const centro = Math.max(largura/2+2,Math.min(w-largura/2-2,x));
        ctx.beginPath(); if (typeof ctx.roundRect === "function") ctx.roundRect(centro-largura/2,y-tam*.84,largura,tam+8,7); else ctx.rect(centro-largura/2,y-tam*.84,largura,tam+8);
        ctx.fillStyle = "#07141ef2"; ctx.fill();
        ctx.fillStyle = cor; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(str,centro,y+2,Math.max(1,largura-8));
      };
      const cronometro = Math.ceil(e.restante/BATATA_TPS) + " s";
      const eliminados = e.explosoes === 1 ? "1 FORA" : e.explosoes + " FORA";
      pill(cronometro,w/6,19,"#f5fafc");
      pill(eliminados,w*5/6,19,"#a9d4e5");
      const status=e.terminou?"FIM":e.portador===null?"NOVA "+(Math.max(0,e.esperaNova)/BATATA_TPS).toFixed(1)+" s":"PAVIO "+(Math.max(0,e.pavio)/BATATA_TPS).toFixed(1)+" s";
      pill(status,w/2,19,e.portador!==null&&e.pavio<3*BATATA_TPS?"#ff8980":"#ffd885",12);

      const marcas:MarcaBatata[]=[];
      e.jogadores.forEach((j,i) => {
        if (!j.vivo) return;
        const a = antes[i] ?? j;
        const x = margemX+(a.x+(j.x-a.x)*alfa)*aw;
        const y = margemY+(a.y+(j.y-a.y)*alfa)*ah;
        const cor = CORES_JOGADORES[i%8];
        if (!visual && folhas) {
          const dx = j.x-a.x, dy = j.y-a.y;
          const movendo = Math.abs(dx)+Math.abs(dy) > .0004;
          const face = Math.abs(dx)>Math.abs(dy) ? (dx>0?"direita":"esquerda") : (dy<0?"cima":"baixo");
          ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(x,y,escala*.54,escala*.29,0,0,Math.PI*2); ctx.fill();
          desenharCorpo(ctx,folhas[i],face,movendo?"andando":"parado",tempo,x,y,Math.max(26,escala*2.2));
          if (e.portador === i) {
            const pav=luzDoPavio(e.pavio,tempo,reduzMovimento.matches),bx=x+pav.tremor*escala,by=y-escala*2.4;
            ctx.fillStyle="#f5a94c";ctx.beginPath();ctx.ellipse(bx,by,7,4.5,-.38,0,Math.PI*2);ctx.fill();
            ctx.strokeStyle="#99602b";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(bx+2,by-3);ctx.lineTo(bx+4,by-9);ctx.stroke();
            ctx.fillStyle=pav.cor;ctx.beginPath();ctx.arc(bx+4,by-9,2.1+pav.urgencia,0,Math.PI*2);ctx.fill();
            if(pav.spark&&!reduzMovimento.matches)for(let k=0;k<4;k++){const s=faíscaPavio(k,tempo,pav.urgencia);ctx.beginPath();ctx.arc(bx+4+s.x*11,by-9-s.y*12,Math.max(.65,s.tamanho*22),0,Math.PI*2);ctx.fill();}
          }
        }
        const carga = 1 - Math.max(0,j.dashAte-e.passo) / BATATA_DASH_RECARGA;
        const largura = Math.max(18,escala*.95);
        const py = y + Math.max(8,escala*.58);
        ctx.fillStyle = "#081420"; ctx.fillRect(x-largura/2, py, largura, 4);
        ctx.fillStyle = carga === 1 ? "#9adbe8" : cor;
        ctx.fillRect(x-largura/2, py, largura*carga, 4);
        marcas.push({id:i,x,y:py+15,alvoY:y,portador:e.portador===i,protegido:j.protegidoAte>e.passo});
      });
      const caixas=desenharRotulosBatata(ctx,marcas,w,h,vagas,CORES_JOGADORES,{x:w/2,y:17,largura:w,altura:32});
      canvas.dataset.rotulos=String(caixas.length);
      canvas.dataset.sobreposicoes=String(sobreposicoesBatata(caixas));
      canvas.dataset.fora=String(caixas.filter(r=>r.x-r.largura/2<0||r.x+r.largura/2>w||r.y-r.altura/2<0||r.y+r.altura/2>h).length);
      if (fase === "fimRodada" || fase === "fimPartida") {
        ctx.fillStyle = "#061019ac"; ctx.fillRect(0,0,w,h);
        const nome = vencedor === null ? "Fim da partida" : nomeDaVagaJogo(vagas,vencedor)+" venceu!";
        pill(nome,w/2,h/2,"#fff3d3", w < 450 ? 17 : 24);
      }
    },
    destruir() { resize.disconnect(); palco?.destruir(); canvas.remove(); },
  };
}

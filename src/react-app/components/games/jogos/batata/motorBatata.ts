import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { BATATA_DASH_RECARGA, BATATA_TPS, direcaoBotBatata, passoBatata, criarEstadoBatata, type EstadoBatata, type EntradaBatata } from "@/react-app/utils/games/batataQuente";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";
import { criarArenaBatata, medidaArena } from "./arenaBatata3d";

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
  const palco = criarArenaBatata(caixa, vagas, canvas);
  let folhas: HTMLCanvasElement[] | undefined;
  let w = 1, h = 1, tempo = 0, estado: EstadoBatata | null = null;
  let antes: { x: number; y: number }[] = [];
  let mortos = new Set<number>();
  function redimensionar() {
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    const largura = caixa.clientWidth - 8, altura = caixa.clientHeight - 8;
    // Em retrato a arena pode ficar quase quadrada; no desktop não deforma em telas ultrawide.
    w = Math.max(1, Math.round(Math.min(largura, altura * 1.67)));
    h = Math.max(1, Math.round(Math.min(altura, w * 1.11)));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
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
          texto: estado ? (estado.jogadores[i]?.vivo ? estado.jogadores[i].pontos + " pts" : "fora") : "—",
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
      }

      const fonte = w < 460 ? 11 : 13;
      const pill = (str: string, x: number, y: number, cor: string, tam = fonte) => {
        ctx.font = "700 " + tam + "px system-ui";
        const largura = ctx.measureText(str).width + 16;
        const centro = Math.max(largura/2,Math.min(w-largura/2,x));
        ctx.beginPath(); if (typeof ctx.roundRect === "function") ctx.roundRect(centro-largura/2,y-tam*.84,largura,tam+8,7); else ctx.rect(centro-largura/2,y-tam*.84,largura,tam+8);
        ctx.fillStyle = "#07141ef2"; ctx.fill();
        ctx.fillStyle = cor; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(str,centro,y+2);
      };
      const cronometro = Math.ceil(e.restante/BATATA_TPS) + " s";
      const eliminados = e.explosoes === 1 ? "1 FORA" : e.explosoes + " FORA";
      pill(cronometro,margemX+24,19,"#f5fafc");
      pill(eliminados,w-margemX-25,19,"#a9d4e5");
      if (w >= 480) pill("ARENA 01  /  HOT POTATO",w/2,18,"#8ee7ee",12);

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
            ctx.fillStyle = "#f5a94c"; ctx.beginPath(); ctx.ellipse(x,y-escala*2.4,7,4.5,-.38,0,Math.PI*2); ctx.fill();
          }
        }
        const carga = 1 - Math.max(0,j.dashAte-e.passo) / BATATA_DASH_RECARGA;
        const largura = Math.max(18,escala*.95);
        const py = y + Math.max(8,escala*.58);
        ctx.fillStyle = "#081420"; ctx.fillRect(x-largura/2, py, largura, 4);
        ctx.fillStyle = carga === 1 ? "#9adbe8" : cor;
        ctx.fillRect(x-largura/2, py, largura*carga, 4);
        const rotulo = e.portador === i ? nomeDaVagaJogo(vagas,i)+"  •  "+(e.pavio/BATATA_TPS).toFixed(1)+" s" : nomeDaVagaJogo(vagas,i);
        const aviso = e.portador === i ? (e.pavio < 3*BATATA_TPS ? "#ff8980" : "#ffd885") : "#ecf8fc";
        pill(rotulo,x,py+12,aviso);
      });
      if (e.portador === null && !e.terminou) pill("Nova batata em "+(e.esperaNova/BATATA_TPS).toFixed(1)+" s",w/2,h*.46,"#ffda8b",15);
      if (fase === "fimRodada" || fase === "fimPartida") {
        ctx.fillStyle = "#061019ac"; ctx.fillRect(0,0,w,h);
        const nome = vencedor === null ? "Fim da partida" : (vagas[vencedor]?.nome || "Jogador")+" venceu!";
        pill(nome,w/2,h/2,"#fff3d3", w < 450 ? 17 : 24);
      }
    },
    destruir() { resize.disconnect(); palco?.destruir(); canvas.remove(); },
  };
}

import { DIRECOES, type Entrada } from "../../../../utils/games/bombas.ts";
import { criarLimiar, aplicarCartaLimiar, passoLimiar, type EstadoLimiar, type BiomaLimiar } from "../../../../utils/games/limiar.ts";

export type QuadroEvento = [ticks: number, x: number, y: number, botoes: number, carta: string | null];
export type RegrasReplay = { modo: "surto" | "selo"; bioma: BiomaLimiar; semente: number; limite: number };
export const LIMITE_TICKS_EVENTO = 60000;
const eixo = (n:number) => Number.isFinite(n) ? Math.round(Math.max(-1, Math.min(1,n))*127) : 0;

export function registrarQuadro(quadros: QuadroEvento[], entrada: Entrada | undefined, carta: string | null): QuadroEvento {
  const [dx,dy]=entrada?.direcao ? DIRECOES[entrada.direcao] : [0,0];
  const x=eixo(entrada?.eixoX??dx), y=eixo(entrada?.eixoY??dy);
  const botoes=Number(!!entrada?.a)+2*Number(!!entrada?.b);
  const ultimo=quadros.at(-1);
  if(!carta && ultimo && !ultimo[4] && ultimo[1]===x && ultimo[2]===y && ultimo[3]===botoes) {
    ultimo[0]++; return ultimo;
  }
  const quadro:QuadroEvento=[1,x,y,botoes,carta];
  quadros.push(quadro); return quadro;
}

export function simularQuadroEvento(estado:EstadoLimiar, [,x,y,botoes,carta]:QuadroEvento) {
  if(carta!==null) {
    const j=estado.jogadores[0];
    if(!j || !estado.ofertas[0]?.cartas.includes(carta)) throw new Error("Carta não disponível.");
    aplicarCartaLimiar(estado,j,carta);
  }
  passoLimiar(estado,[{direcao:null,eixoX:x/127,eixoY:y/127,a:!!(botoes&1),b:!!(botoes&2)}]);
}

const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isInteger(v)&&v>=min&&v<=max;
export function verificarReplayEvento(regras:RegrasReplay, quadros:unknown) {
  if(!["selo","surto"].includes(regras.modo) || !["jardim","geada","eclipse"].includes(regras.bioma) ||
    !inteiro(regras.semente,0,0xffffffff) || !inteiro(regras.limite,1,10) ||
    !Array.isArray(quadros) || !quadros.length || quadros.length>LIMITE_TICKS_EVENTO) throw new Error("Regras ou quadros inválidos.");
  const e=criarLimiar({...regras,terrenoProcedural:true,campoNovo:true,fluxoV2:true,bots:[null],evento:{id:"ranking",nome:"Ranking",limite:regras.limite}});
  let ticks=0;
  for(const q of quadros) {
    if(!Array.isArray(q) || q.length!==5) throw new Error("Quadro inválido.");
    const [n,x,y,b,c]=q;
    if(!inteiro(n,1,LIMITE_TICKS_EVENTO-ticks)||!inteiro(x,-127,127)||!inteiro(y,-127,127)||
       !inteiro(b,0,3)||!(c===null||(typeof c==="string"&&n===1&&c.length>0&&c.length<=96))) throw new Error("Quadro inválido.");
    ticks+=n;
    for(let i=0;i<n;i++) {
      if((e.fase as string)==="fim") throw new Error("Quadros após o final.");
      simularQuadroEvento(e,[n,x,y,b,c]);
    }
  }
  return {concluido:e.fase==="fim",pontuacao:e.jogadores[0].pontos};
}

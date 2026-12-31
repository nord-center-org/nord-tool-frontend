import { SistemaParticulas, FLOATS_POR_PARTICULA, LIMITE_POR_NIVEL, type NivelQualidade, type Preset } from "../../../../utils/games/mundo/particulas.ts";

export type EfeitoEspacial = "tiro" | "explodiu" | "atordoou" | "anel" | "rocha" | "cristal";
type Estilo = { preset: Preset; halo: string; raio: number; duracao: number };
const padrao=(quantidade:number,cor:[number,number,number],velocidade:[number,number],vida:[number,number],tamanho:[number,number]):Preset=>({
  quantidade,cor,velocidade,vida,tamanho,abertura:Math.PI,direcao:[0,1,0],gravidade:0,arrasto:1.1,descartavel:.7,
});
const ESTILOS:Record<EfeitoEspacial,Estilo>={
  tiro:{preset:padrao(7,[1,.34,.55],[.45,1.8],[.12,.22],[.025,.07]),halo:"#ff84bb",raio:.38,duracao:.15},
  explodiu:{preset:padrao(44,[1,.56,.20],[1.5,5],[.30,.72],[.045,.13]),halo:"#ffb363",raio:1.2,duracao:.42},
  atordoou:{preset:padrao(16,[.30,.85,1],[.4,2.8],[.16,.36],[.03,.08]),halo:"#7dd3fc",raio:.75,duracao:.32},
  anel:{preset:padrao(13,[1,.85,.35],[.5,1.8],[.15,.44],[.025,.065]),halo:"#fde68a",raio:1.05,duracao:.35},
  rocha:{preset:padrao(20,[.88,.70,.57],[.8,3.2],[.18,.42],[.04,.09]),halo:"#d9b8ae",raio:.8,duracao:.25},
  cristal:{preset:padrao(17,[.35,1,.92],[.4,2.2],[.20,.45],[.03,.075]),halo:"#6efcef",raio:.65,duracao:.34},
};
const LIMITE_HALOS=24;
export const nivelEfeitosEspaciais=(valor:string|undefined):NivelQualidade=>valor==="ultra"?3:valor==="alta"?2:valor==="media"?1:0;
export class EfeitosSpaceRun {
  private pool=new SistemaParticulas(0,208);
  private dados=new Float32Array(LIMITE_POR_NIVEL[3]*FLOATS_POR_PARTICULA);
  private halos:{x:number;y:number;idade:number;estilo:Estilo}[]=[];
  private nivel:NivelQualidade=0;
  private somPorTipo=new Map<string,number>();
  get quantidade(){return this.pool.quantidade;}
  get quantidadeHalos(){return this.halos.length;}
  definirNivel(nivel:NivelQualidade){if(nivel!==this.nivel){this.nivel=nivel;this.pool.mudarNivel(nivel);}}
  emitir(tipo:EfeitoEspacial,x:number,y:number){
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    const estilo=ESTILOS[tipo];
    this.pool.disparar(estilo.preset,[x,y,0],this.nivel);
    if(this.halos.length>=LIMITE_HALOS)this.halos.shift();
    this.halos.push({x,y,idade:0,estilo});
  }
  /** Limita repetições simultâneas do mesmo efeito, sem tocar na lógica/evento de origem. */
  somPermitido(tipo:string,tick:number,intervalo=4){
    const ultimo=this.somPorTipo.get(tipo);
    if(ultimo!==undefined&&tick>=ultimo&&tick-ultimo<intervalo)return false;
    this.somPorTipo.set(tipo,tick);return true;
  }
  limpar(){this.pool=new SistemaParticulas(this.nivel,208);this.halos.length=0;this.somPorTipo.clear();}
  desenhar(ctx:CanvasRenderingContext2D,escala:number,dt:number){
    const delta=Number.isFinite(dt)?Math.max(0,Math.min(.10,dt)):0;
    this.pool.passo(delta);
    const n=this.pool.escrever(this.dados);
    ctx.save();ctx.lineWidth=Math.max(1,escala*.035);
    for(let i=this.halos.length-1;i>=0;i--){
      const h=this.halos[i];h.idade+=delta;const p=h.idade/h.estilo.duracao;
      if(p>=1){this.halos.splice(i,1);continue;}
      ctx.globalAlpha=.62*(1-p);ctx.strokeStyle=h.estilo.halo;ctx.beginPath();
      ctx.arc(h.x*escala,h.y*escala,Math.max(1,h.estilo.raio*escala*(.16+.84*p)),0,Math.PI*2);ctx.stroke();
    }
    for(let i=0;i<n;i++){
      const k=i*FLOATS_POR_PARTICULA,a=this.dados[k+4];const x=this.dados[k]*escala,y=this.dados[k+1]*escala;
      const r=Math.max(.75,this.dados[k+3]*escala*(.3+.7*a));
      ctx.globalAlpha=.77*a;ctx.fillStyle="rgb("+Math.round(this.dados[k+5]*255)+","+Math.round(this.dados[k+6]*255)+","+Math.round(this.dados[k+7]*255)+")";
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      if(this.nivel>0&&r>1.4){ctx.globalAlpha=.42*a;ctx.fillStyle="#fff5cf";ctx.beginPath();ctx.arc(x,y,r*.35,0,Math.PI*2);ctx.fill();}
    }
    ctx.restore();
  }
}

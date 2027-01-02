import * as T from "three";
import { fatorSuave } from "../../render/rigCamera.ts";
import { VEL_MAX } from "../../../../utils/games/caos.ts";

export const PONTOS_RODAS_CAOS = [[-.76,.31,-.75],[-.76,.31,.75],[.76,.31,-.75],[.76,.31,.75]] as const;
export class MovimentoCarroCaos {
  giro=0;direcao=0;inclinacao=0;arfagem=0;altura=0;
  private ultimoAng:number|null=null;
  private ultVel:number|null=null;
  private readonly objeto=new T.Object3D();
  private readonly rotacao=new T.Quaternion();
  private readonly eixoY=new T.Vector3(0,1,0);
  private readonly eixoZ=new T.Vector3(0,0,1);
  reiniciar(){this.giro=this.direcao=this.inclinacao=this.arfagem=this.altura=0;this.ultimoAng=this.ultVel=null;}
  atualizar(ang:number,vel:number,dt:number,derrapa:boolean,ativo:boolean,menosMovimento=false){
    const tempo=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;
    const da=this.ultimoAng===null?0:Math.atan2(Math.sin(ang-this.ultimoAng),Math.cos(ang-this.ultimoAng));
    const dv=this.ultVel===null?0:vel-this.ultVel;
    this.ultimoAng=ang;this.ultVel=vel;
    const k=fatorSuave(tempo,.08),v=ativo?Math.max(-1.5,Math.min(1.5,vel/VEL_MAX)):0;
    if(ativo)this.giro=(this.giro-vel*60*tempo/.325)%(Math.PI*2);
    const vira=tempo>1e-5&&ativo?Math.max(-.5,Math.min(.5,da/tempo*.18)):0;
    this.direcao+=(vira-this.direcao)*k;
    const peso=menosMovimento?0:(derrapa?1.25:1);
    this.inclinacao+=(-vira*Math.abs(v)*.22*peso-this.inclinacao)*k;
    const acel=tempo>1e-5&&ativo?Math.max(-.06,Math.min(.06,dv/tempo*.045)):0;
    this.arfagem+=(acel*peso-this.arfagem)*k;
    this.altura+=(Math.abs(acel)*.25*peso-this.altura)*k;
  }
  matrizRodas(pneus:T.InstancedMesh,aros:T.InstancedMesh){
    const o=this.objeto,giro=this.rotacao.setFromAxisAngle(this.eixoZ,this.giro);
    PONTOS_RODAS_CAOS.forEach(([x,y,z],i)=>{
      o.position.set(x,y,z);
      o.quaternion.setFromAxisAngle(this.eixoY,x>0?-this.direcao:0).multiply(giro);
      o.updateMatrix();pneus.setMatrixAt(i,o.matrix);aros.setMatrixAt(i,o.matrix);
    });
    pneus.instanceMatrix.needsUpdate=aros.instanceMatrix.needsUpdate=true;
  }
}
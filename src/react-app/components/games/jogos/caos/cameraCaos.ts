import * as T from "three";
import { fatorSuave, suavizar } from "../../render/rigCamera.ts";
import { VEL_MAX, type Predio, type EstadoCaos } from "../../../../utils/games/caos.ts";

const MARGEM=.35;
const girar=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const dtSeguro=(dt:number)=>Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;

/** Interseção do segmento com caixas de prédio, incluindo margem da câmera. */
export function limiteVisaoCaos(foco:T.Vector3, alvo:T.Vector3, predios:readonly Predio[], margem=MARGEM) {
  const d=alvo.clone().sub(foco);let menor=1;
  for(const p of predios){
    // Caixa inflada para o plano próximo não atravessar a parede durante a curva.
    const min=[p.x0-margem,-margem,p.z0-margem],max=[p.x1+margem,p.altura+margem,p.z1+margem];
    const a=[foco.x,foco.y,foco.z],v=[d.x,d.y,d.z];let ini=0,fim=menor;
    for(let i=0;i<3;i++){
      if(Math.abs(v[i])<1e-8){if(a[i]<min[i]||a[i]>max[i]){ini=2;break;}continue;}
      const t0=(min[i]-a[i])/v[i],t1=(max[i]-a[i])/v[i];
      ini=Math.max(ini,Math.min(t0,t1));fim=Math.min(fim,Math.max(t0,t1));
      if(ini>fim)break;
    }
    if(ini<=fim&&ini>=0&&ini<menor)menor=ini;
  }
  return menor;
}

/** Distância conservadora e contínua do segmento horizontal às fachadas.
 * O desconto de meia amostra cobre até uma quina entre duas amostras.
 * Usar apenas XZ garante que qualquer mistura vertical preserve a visibilidade.
 */
export function folgaCameraCaos(foco:T.Vector3, alvo:T.Vector3, predios:readonly Predio[], alcance=6) {
  const dx=alvo.x-foco.x,dz=alvo.z-foco.z,passos=24;
  const desconto=Math.hypot(dx,dz)/(2*passos);
  const raio=alcance+MARGEM+desconto;
  let menor=alcance+desconto;
  for(const p of predios){
    if(p.x0>Math.max(foco.x,alvo.x)+raio||p.x1<Math.min(foco.x,alvo.x)-raio||
      p.z0>Math.max(foco.z,alvo.z)+raio||p.z1<Math.min(foco.z,alvo.z)-raio)continue;
    for(let i=0;i<=passos;i++){
      const t=i/passos,x=foco.x+t*dx,z=foco.z+t*dz;
      const ex=Math.max(0,p.x0-MARGEM-x,x-p.x1-MARGEM);
      const ez=Math.max(0,p.z0-MARGEM-z,z-p.z1-MARGEM);
      menor=Math.min(menor,Math.hypot(ex,ez));
    }
  }
  return Math.max(0,menor-desconto);
}

/** Eleva antes da oclusão real, inclusive ao tangenciar uma quina. */
export function protegerCameraCaos(foco:T.Vector3, desejada:T.Vector3, predios:readonly Predio[]) {
  const blend=suavizar(1-folgaCameraCaos(foco,desejada,predios)/6);
  const dx=desejada.x-foco.x,dz=desejada.z-foco.z,r=Math.hypot(dx,dz);
  let raio=Math.min(r,3);
  for(const p of predios){
    const x=Math.max(0,p.x0-MARGEM-foco.x,foco.x-p.x1-MARGEM);
    const z=Math.max(0,p.z0-MARGEM-foco.z,foco.z-p.z1-MARGEM);
    raio=Math.min(raio,Math.max(0,Math.hypot(x,z)-.1));
  }
  const alta=new T.Vector3(foco.x+(r>0?dx/r*raio:0),foco.y+8,foco.z+(r>0?dz/r*raio:0));
  const candidata=desejada.clone().lerp(alta,blend);
  // Defesa para estados inválidos/importados; o caminho normal nunca cruza a caixa.
  const t=limiteVisaoCaos(foco,candidata,predios),dist=candidata.distanceTo(foco);
  return t>=1?candidata:foco.clone().lerp(candidata,Math.max(0,t-(dist>1e-6?.29/dist:0)));
}
export class CameraPersegueCaos {
  private angulo:number|null=null;
  private distancia=8.6;
  private fov=55;
  private altura=4.8;
  reiniciar(){this.angulo=null;this.distancia=8.6;this.altura=4.8;this.fov=55;}
  atualizar(x:number,z:number,ang:number,vel:number,dt:number,predios:readonly Predio[],menosMovimento=false){
    const tempo=dtSeguro(dt),k=fatorSuave(tempo,.17);
    const inicial=this.angulo===null;
    this.angulo=inicial?ang:this.angulo!+girar(this.angulo!,ang)*k;
    const velocidade=Math.min(1.5,Math.abs(vel)/VEL_MAX);
    this.distancia+=(8.6+velocidade*.8-this.distancia)*k;
    this.altura+=(4.8+velocidade*.55-this.altura)*k;
    // A abertura é proporcional à velocidade real acima da marcha normal, nunca ao botão sozinho.
    const meta=menosMovimento?55:55+8*Math.min(1,Math.max(0,(velocidade-1)*2));
    this.fov=menosMovimento?55:this.fov+(meta-this.fov)*fatorSuave(tempo,.12);
    const a=this.angulo!,frente=new T.Vector3(Math.cos(a),0,Math.sin(a));
    const foco=new T.Vector3(x,.9,z);
    const desejada=foco.clone().addScaledVector(frente,-this.distancia).add(new T.Vector3(0,this.altura,0));
    const pos=protegerCameraCaos(foco,desejada,predios);
    // Se estiver junto da parede, manter o foco no carro em vez de olhar para além da esquina.
    const antecipacao=Math.min(2.1,pos.distanceTo(foco)*.19);
    const alvoOlhar=foco.clone().addScaledVector(frente,antecipacao);
    const pesoOlhar=suavizar(folgaCameraCaos(foco,alvoOlhar,predios,1.5)/1.5);
    const olhar=foco.clone().lerp(alvoOlhar,pesoOlhar);
    if(limiteVisaoCaos(foco,olhar,predios)<1)olhar.copy(foco);
    return{pos,olhar,fov:this.fov};
  }
}

/** Enquadramento da mesa: cidade inteira (inclusive no retrato), sem neblina ocultar carros. */
export function enquadrarMesaCaos(camera:T.PerspectiveCamera, x:number,z:number,ext:number,alturaMaxima:number) {
  const foco=new T.Vector3(x,0,z);
  let d=ext/(2*Math.tan(camera.fov*Math.PI/360)*Math.min(1,Math.max(.1,camera.aspect)));
  // Valida os oito cantos em espaço projetado; não depende de objetos dentro da cena.
  const cantos=[];
  for(const dx of [-ext/2,ext/2])for(const dz of [-ext/2,ext/2])for(const y of [0,alturaMaxima])cantos.push(new T.Vector3(x+dx,y,z+dz));
  for(let i=0;i<16;i++){
    camera.position.set(x,d*.92,z+d*.42);camera.lookAt(foco);// A mesa está longe: o plano próximo proporcional elimina a perda de precisão do
    // depth buffer entre calçadas, pista e marcas, sem recortar os oito cantos.
    camera.near=Math.max(.1,d*.15);camera.far=Math.max(600,d*2.2);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(cantos.every(c=>{const p=c.clone().project(camera);return Math.abs(p.x)<=.94&&Math.abs(p.y)<=.94&&p.z>=-1&&p.z<=1;}))break;
    d*=1.13;
  }
  return{perto:Math.max(60,d*.72),longe:Math.max(260,d*1.65+ext)};
}

/** Mesma geometria em slot/espelho, sem confiar apenas no número de prédios. */
export function mesmaCidadeCaos(a:EstadoCaos|null,b:EstadoCaos) {
  if(!a||a.cidade!==b.cidade||a.predios.length!==b.predios.length||a.pracas.length!==b.pracas.length)return false;
  return a.predios.every((p,i)=>{const q=b.predios[i];return q&&p.x0===q.x0&&p.x1===q.x1&&p.z0===q.z0&&p.z1===q.z1&&p.altura===q.altura;})&&a.pracas.every((v,i)=>v===b.pracas[i]);
}
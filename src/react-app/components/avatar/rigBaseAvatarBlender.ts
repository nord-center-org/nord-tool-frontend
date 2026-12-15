import { Matrix4, Quaternion, Vector3 } from "three";
import {PESOS_RIG_BASE_AVATAR,RIG_BASE_AVATAR} from "./dadosRigBaseAvatar.ts";

const dados=Uint8Array.from(atob(PESOS_RIG_BASE_AVATAR),c=>c.charCodeAt(0));
const dv=new DataView(dados.buffer);
const palette=RIG_BASE_AVATAR.palette;
export const TOTAL_VERTICES_RIG_BASE=dados.length/12;
export const ORIGEM_RIG_BASE=RIG_BASE_AVATAR.source;
const membro=new Uint8Array(palette.length);
const segmentos=RIG_BASE_AVATAR.segments;
RIG_BASE_AVATAR.bones.forEach((n,i)=>{if(n.startsWith("upperarm.")||n.startsWith("forearm."))membro[i]=1;});

// A matriz de cada osso é rígida. A média linear das matrizes, porém,
// achata a seção do braço quando duas rotações divergem na dobra.
const rigDual = palette.map(m=>{
  const rot=new Matrix4().set(
    m[0][0],m[1][0],m[2][0],0,
    m[0][1],m[1][1],m[2][1],0,
    m[0][2],m[1][2],m[2][2],0,
    0,0,0,1,
  );
  const q=new Quaternion().setFromRotationMatrix(rot).normalize();
  const d=new Quaternion(m[3][0]*.5,m[3][1]*.5,m[3][2]*.5,0).multiply(q);
  return {q,d};
});
const suavizar=(t:number)=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u);};

export function aplicarMusculaturaRigBase(pos:Float32Array,ajuste:number){
  if(!ajuste||pos.length!==TOTAL_VERTICES_RIG_BASE*3)return;
  for(let i=0;i<TOTAL_VERTICES_RIG_BASE;i++){
    const p=3*i,x=pos[p],y=pos[p+1],z=pos[p+2];
    let soma=0,cx=0,cz=0;
    // Só a parte média do braço recebe musculatura, sem afetar peito, punho e mão.
    if(y<1.053||y>1.357||Math.abs(x)<.172)continue;
    const borda=Math.min(1,(y-1.053)/.043,(1.357-y)/.041);
    for(let j=0;j<4;j++){
      const jp=i*12+j*3,k=dv.getUint8(jp);
      if(!membro[k])continue;
      const w=dv.getUint16(jp+1,true);
      if(!w)continue;
      const [a,b]=segmentos[k],d=b[1]-a[1],t=Math.min(1,Math.max(0,(y-a[1])/d));
      cx+=w*(a[0]+(b[0]-a[0])*t);cz+=w*(a[2]+(b[2]-a[2])*t);soma+=w;
    }
    if(soma===0)continue;
    const fator=.18*ajuste*soma/65535*borda;
    pos[p]=x+(x-cx/soma)*fator;pos[p+2]=z+(z-cz/soma)*fator;
  }
}

/**
 * As posições continuam no layout do objeto BASE | 3/4 do Blender;
 * o armature não depende de faces, renumeração, nomes de roupa ou material.
 */
export function aplicarPoseRigBase(pos:Float32Array,altura:number,largura:number,pernas:number){
  if(pos.length!==TOTAL_VERTICES_RIG_BASE*3)throw Error("A malha não bate com o rig de Blender");
  const sx=1+.14*largura, sy=1+.15*altura, leg=.12*pernas;
  const qPose=new Quaternion(), trans=new Quaternion(), corrigido=new Vector3();
  for(let i=0;i<TOTAL_VERTICES_RIG_BASE;i++){
    const p=i*3,x=pos[p]/sx,y=(pos[p+1]/sy)-leg,z=pos[p+2];
    let dx=0,dy=0,dz=0,wSum=0,wArm=0;
    const dentro=suavizar((Math.abs(x)-.146)/.067)*suavizar((y-1.055)/.105)*(1-suavizar((y-1.345)/.080));
    const ref=rigDual[dv.getUint8(i*12)].q;
    let qx=0,qy=0,qz=0,qw=0,tx=0,ty=0,tz=0,tw=0;
    for(let j=0;j<4;j++){
      const ix=i*12+j*3,w=dv.getUint16(ix+1,true);
      if(!w)continue;
      const jOsso=dv.getUint8(ix),m=palette[jOsso];
      dx+=(x*m[0][0]+y*m[1][0]+z*m[2][0]+m[3][0])*w;
      dy+=(x*m[0][1]+y*m[1][1]+z*m[2][1]+m[3][1])*w;
      dz+=(x*m[0][2]+y*m[1][2]+z*m[2][2]+m[3][2])*w;
      wSum+=w;
      if(dentro){
        const {q,d}=rigDual[jOsso], k=q.dot(ref)<0?-w:w;
        if(membro[jOsso])wArm+=w;
        qx+=k*q.x;qy+=k*q.y;qz+=k*q.z;qw+=k*q.w;
        tx+=k*d.x;ty+=k*d.y;tz+=k*d.z;tw+=k*d.w;
      }
    }
    if(!wSum)continue;
    dx/=wSum;dy/=wSum;dz/=wSum;
    const blend=.74*dentro*suavizar((wArm/wSum-.19)/.48);
    if(blend>0){
      const len=Math.hypot(qx,qy,qz,qw);
      if(len>1e-8){
        qPose.set(qx/len,qy/len,qz/len,qw/len);
        corrigido.set(x,y,z).applyQuaternion(qPose);
        trans.set(tx/len,ty/len,tz/len,tw/len).multiply(qPose.conjugate());
        dx+=(corrigido.x+2*trans.x-dx)*blend;
        dy+=(corrigido.y+2*trans.y-dy)*blend;
        dz+=(corrigido.z+2*trans.z-dz)*blend;
      }
    }
    pos[p]=dx*sx;pos[p+1]=(dy+leg)*sy;pos[p+2]=dz;
  }
}

import {PESOS_RIG_BASE_AVATAR,RIG_BASE_AVATAR} from "./dadosRigBaseAvatar.ts";

const dados=Uint8Array.from(atob(PESOS_RIG_BASE_AVATAR),c=>c.charCodeAt(0));
const dv=new DataView(dados.buffer);
const palette=RIG_BASE_AVATAR.palette;
export const TOTAL_VERTICES_RIG_BASE=dados.length/12;
export const ORIGEM_RIG_BASE=RIG_BASE_AVATAR.source;
const membro=new Uint8Array(palette.length);
const segmentos=RIG_BASE_AVATAR.segments;
RIG_BASE_AVATAR.bones.forEach((n,i)=>{if(n.startsWith("upperarm.")||n.startsWith("forearm."))membro[i]=1;});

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
  for(let i=0;i<TOTAL_VERTICES_RIG_BASE;i++){
    const p=i*3,x=pos[p]/sx,y=(pos[p+1]/sy)-leg,z=pos[p+2];
    let dx=0,dy=0,dz=0,wSum=0;
    for(let j=0;j<4;j++){
      const ix=i*12+j*3,w=dv.getUint16(ix+1,true);
      if(!w)continue;
      const m=palette[dv.getUint8(ix)];
      dx+=(x*m[0][0]+y*m[1][0]+z*m[2][0]+m[3][0])*w;
      dy+=(x*m[0][1]+y*m[1][1]+z*m[2][1]+m[3][1])*w;
      dz+=(x*m[0][2]+y*m[1][2]+z*m[2][2]+m[3][2])*w;
      wSum+=w;
    }
    if(!wSum)continue;
    pos[p]=dx/wSum*sx;pos[p+1]=(dy/wSum+leg)*sy;pos[p+2]=dz/wSum;
  }
}

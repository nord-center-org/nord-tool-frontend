export const CORES_TY = ["#4dabff","#ff6c89","#f8c95b","#47dca0","#c6a3ff","#fb8758","#54e3e3","#f293ce"];
export const BAIRROS_TY = ["#87b2b7","#9cc57c","#8eb4e5","#e4b987","#d997aa","#a3a8dd","#76c6b9","#d6ac63","#a3a9bb","#b4c384"];
export type PontoTy = { x:number;y:number };
export interface PlantaTy {x:number;y:number;s:number;w:number;h:number;cx:number;cy:number}

export function celulaTy(id:number):PontoTy{
  const i=((id%40)+40)%40,k=i%10;
  if(i<10)return{x:10-k,y:10};
  if(i<20)return{x:0,y:10-k};
  if(i<30)return{x:k,y:0};
  return{x:10,y:k};
}

export function plantaTy(w:number,h:number):PlantaTy{
  const lado=Math.max(1,Math.min(w-20,h-(h<350?66:94),690));
  return{x:(w-lado)/2,y:(h-lado)/2+(h<350?6:7),s:lado/11,w,h,cx:w/2,cy:h/2+(h<350?6:7)};
}

export function centroTy(i:number,p:PlantaTy){
  const c=celulaTy(i);return{x:p.x+(c.x+.5)*p.s,y:p.y+(c.y+.5)*p.s};
}

export function animarTrajetoTy(de:number,para:number,t:number,p:PlantaTy):PontoTy{
  const distancia=(para-de+40)%40;
  if(!distancia||distancia>12||t>=1)return centroTy(para,p);
  const q=Math.max(0,t)*distancia,k=Math.floor(q),f=q-k;
  const a=centroTy(de+k,p),b=centroTy(de+k+1,p);
  return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
}

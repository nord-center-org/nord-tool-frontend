/** Reação cosmética ao dano recebido. Não altera posição, HP, velocidade, imunidade ou colisão. */
export type ReacaoAvatarWilddraw={pesoX:number;pesoY:number;inclinacaoFrente:number;inclinacaoLado:number;torcao:number;altura:number;forca:number};
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const suave=(x:number)=>{const u=clamp(x,0,1);return u*u*(3-2*u);};
const finito=(n:number|undefined,base:number)=>Number.isFinite(n)?n!:base;
export const SEM_REACAO_AVATAR:ReacaoAvatarWilddraw={pesoX:0,pesoY:0,inclinacaoFrente:0,inclinacaoLado:0,torcao:0,altura:0,forca:0};
/** Breve compressão, recuo, acomodação; direção é local ao personagem (X frente, Y esquerda). */
export function poseReacaoAvatarWilddraw(idade:number,forca:number,dirX=-1,dirY=0):ReacaoAvatarWilddraw{
 const t=clamp(finito(idade,1),0,1),f=clamp(finito(forca,0),0,1);if(t===0||t>=.42||f===0)return SEM_REACAO_AVATAR;
 const n=Math.max(.001,Math.hypot(dirX,dirY)),x=dirX/n,y=dirY/n;
 const pulso=suave(t/.055)*(1-suave((t-.075)/.28)),retorno=Math.sin(clamp((t-.15)/.22,0,1)*Math.PI)*.13*f;
 const k=f*pulso-retorno;
 return {pesoX:x*.035*k,pesoY:y*.027*k,inclinacaoFrente:x*.105*k,inclinacaoLado:-y*.105*k,torcao:y*.085*k,altura:-.021*f*pulso,forca:f*pulso};
}
/** Inferência visual segura dos quadros de HP já disponíveis. Cura não dispara reação. */
export function criarReacaoAvatarWilddraw(){
 let hpAnterior:number|undefined,idade=1,forca=0,x=-1,y=0;
 function atualizar(e:{dt:number;hp:number;maxHp:number;dirX?:number;dirY?:number}){
  const hp=finito(e.hp,hpAnterior??0),max=Math.max(1,finito(e.maxHp,1));
  if(hpAnterior!==undefined&&hp<hpAnterior&&hp>0){
   const delta=(hpAnterior-hp)/max;forca=clamp(delta*3.8,.10,1);idade=0;x=finito(e.dirX,-1);y=finito(e.dirY,0);
  }else idade+=clamp(finito(e.dt,0),0,.12);
  if(hp<=0){idade=1;forca=0;}
  hpAnterior=hp;return poseReacaoAvatarWilddraw(idade,forca,x,y);
 }
 return {atualizar};
}

/** Mob continua no ponto autoritativo; a silhueta absorve o golpe e recupera. */
export function formaReacaoMobWilddraw(forca:number,classe:string){
 const f=clamp(finito(forca,0),0,1),peso=classe==="chefe"?.30:classe==="subchefe"?.43:classe==="forte"||classe==="elite"?.68:1,k=f*peso;
 return {x:1+.045*k,y:1+.045*k,z:1-.085*k};
}

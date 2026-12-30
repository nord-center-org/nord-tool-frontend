/** Feedback de contato real. Nenhum sorteio extra, paralisia ou dano adicional. */
export type ImpactoFlechaWilddraw={inicio:number;dx:number;dy:number;forca:number;critico:boolean};
export function criarImpactoFlechaWilddraw(passo:number,vx:number,vy:number,dano:number,max:number,critico:boolean):ImpactoFlechaWilddraw|undefined{
 const d=Math.hypot(vx,vy);
 if(!Number.isFinite(d)||d<.0001||!Number.isFinite(dano)||dano<=0||!Number.isFinite(max)||max<=0)return;
 return {inicio:passo,dx:vx/d,dy:vy/d,forca:Math.min(1,Math.max(.16,Math.sqrt(dano/max)*.85+(critico?.24:0))),critico};
}
export function validarImpactoFlechaWilddraw(v:unknown,passo:number):v is ImpactoFlechaWilddraw{
 if(!v||typeof v!=="object")return false;
 const a=v as ImpactoFlechaWilddraw;
 return Number.isInteger(a.inicio)&&a.inicio>=0&&a.inicio<=passo&&Number.isFinite(a.dx)&&Number.isFinite(a.dy)&&Math.abs(Math.hypot(a.dx,a.dy)-1)<.015&&Number.isFinite(a.forca)&&a.forca>=.16&&a.forca<=1&&typeof a.critico==="boolean";
}
/** Guardioes e subchefes conservam sua posicao durante fases/ataques. */
export function recuoFlechaWilddraw(v:ImpactoFlechaWilddraw,classe:string|undefined,tipo:string){
 const massa=tipo==="colosso"||classe==="chefe"||classe==="subchefe"?0:classe==="elite"?.28:classe==="forte"?.48:1;
 return (.045+.23*v.forca)*massa;
}
export function poseReacaoFlechaWilddraw(v:ImpactoFlechaWilddraw|undefined,passo:number){
 if(!v||!validarImpactoFlechaWilddraw(v,passo))return {pulso:0,x:0,y:0,escala:1};
 const f=Math.min(1,(passo-v.inicio)/22),pulso=v.forca*(1-f)**2;
 return {pulso,x:v.dx*pulso*.21,y:v.dy*pulso*.21,escala:1-pulso*.12};
}
/** Pequeno leque direcional, compartilhado entre WebGL e Canvas. */
export function faiscasFlechaWilddraw(v:ImpactoFlechaWilddraw,t:number){
 const f=Math.max(0,Math.min(1,t/.28)),op=(1-f)**2,n=v.critico?7:4,ang=Math.atan2(v.dy,v.dx);
 return Array.from({length:n},(_,i)=>{
  const a=ang+(i/(n-1)-.5)*1.8,r=(.14+.78*(1-(1-f)**2))*(.75+v.forca)*(.8+(i%3)*.13);
  return {x:Math.cos(a)*r,y:Math.sin(a)*r,z:.34+.48*Math.sin(f*Math.PI),tam:op*(.047+.055*v.forca),giro:a,op};
 });
}

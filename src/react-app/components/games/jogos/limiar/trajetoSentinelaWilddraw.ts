type P={x:number;y:number};
type Disparo=P&{id:number;sx:number;sy:number;vx:number;vy:number;dono:number};
type Alvo=P&{vida:number};
type Trajeto={x:number;y:number;ux:number;uy:number;dist:number;z0:number;z1:number};
/** Projeta um segmento reto da mão até o primeiro alvo alinhado. A decisão é visual, local e não toca a colisão. */
export function trajetoSentinelaWilddraw(p:Disparo,centro:P,jogadores:readonly P[],alvos:readonly Alvo[],solo:(x:number,y:number)=>number,altura:number,inicio?:{x:number;y:number;z:number}):Trajeto{
 const vel=Math.hypot(p.vx,p.vy)||1,ux=p.vx/vel,uy=p.vy/vel;
 let x=p.sx,y=p.sy;
 if(p.dono<0&&x===0&&y===0){
   // O quadro compacto remoto omite origem/dono. Reconstrói somente apresentação
   // pela reta observada e jogador mais alinhado; nunca interfere na simulação.
   const candidatos=[centro,...jogadores].map(j=>({j,d:(p.x-j.x)*ux+(p.y-j.y)*uy,l:Math.abs((p.x-j.x)*uy-(p.y-j.y)*ux)})).filter(j=>j.d>=-.2).sort((a,b)=>a.l-b.l||a.d-b.d);
   const j=candidatos[0]?.j??centro;x=j.x;y=j.y;
 }
 if(inicio){x=inicio.x;y=inicio.y;}
 const sx=x,sy=y,
   candidatos=alvos.filter(m=>m.vida>0).map(m=>({d:(m.x-sx)*ux+(m.y-sy)*uy,l:Math.abs((m.x-sx)*uy-(m.y-sy)*ux)})).filter(m=>m.d>.22&&m.l<.85).sort((a,b)=>a.d-b.d);
 const dist=Math.max(.32,candidatos[0]?.d??7.5);
 const z0=inicio?.z??(Math.hypot(x-centro.x,y-centro.y)<=2.4?solo(centro.x,centro.y)+altura:solo(x,y));
 return {x,y,ux,uy,dist,z0,z1:solo(x+ux*dist,y+uy*dist)};
}
export function amostraTrajetoSentinelaWilddraw(t:Trajeto,x:number,y:number){
 const d=Math.max(0,(x-t.x)*t.ux+(y-t.y)*t.uy),f=Math.min(1,d/t.dist);
 const z=t.z0+(t.z1-t.z0)*f;
 return {z,pitch:f<1?Math.atan2(t.z1-t.z0,t.dist):0};
}
/** Mantém a mesma reta durante toda a vida do disparo; ricochetes iniciam novo segmento sem saltar altura. */
export function cacheTrajetosSentinelaWilddraw(){
 const linhas=new Map<number,Trajeto>();
 return {ler:(id:number)=>linhas.get(id),amostrar(id:number,p:Disparo,centro:P,jogadores:readonly P[],alvos:readonly Alvo[],solo:(x:number,y:number)=>number,altura:number){
  const vel=Math.hypot(p.vx,p.vy)||1,ant=linhas.get(id);
  if(ant&&ant.ux*p.vx/vel+ant.uy*p.vy/vel>.985)return ant;
  const inicio=ant?{x:p.x,y:p.y,z:amostraTrajetoSentinelaWilddraw(ant,p.x,p.y).z}:undefined;
  const t=trajetoSentinelaWilddraw(p,centro,jogadores,alvos,solo,altura,inicio);linhas.set(id,t);return t;
 },limpar(ids?:ReadonlySet<number>){if(!ids)linhas.clear();else for(const id of linhas.keys())if(!ids.has(id))linhas.delete(id);}};
}

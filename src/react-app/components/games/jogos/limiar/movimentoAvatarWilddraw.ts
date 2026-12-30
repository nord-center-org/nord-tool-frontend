/** Locomoção visual do avatar, desacoplada de posição, velocidade e colisão autoritativas. */
export type PeEmMovimentoWilddraw={dx:number;dy:number;elevacao:number;rolagem:number;contato:boolean};
export type AmostraMovimentoAvatarWilddraw={
 intensidade:number;fase:number;f:number;altura:number;pesoX:number;pesoY:number;
 inclinacaoFrente:number;inclinacaoLado:number;torcao:number;capaFrente:number;capaLado:number;
 pes:readonly[PeEmMovimentoWilddraw,PeEmMovimentoWilddraw];
};
export type EntradaMovimentoAvatarWilddraw={dt:number;andando:boolean;correndo?:boolean;magnitude?:number;movX?:number;movY?:number;miraX?:number;miraY?:number};
const tau=Math.PI*2;
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x));
const modulo=(x:number)=>((x%1)+1)%1;
const suave=(x:number)=>{const u=clamp(x,0,1);return u*u*(3-2*u);};
const mistura=(a:number,b:number,t:number)=>a+(b-a)*t;
const seguir=(a:number,b:number,dt:number,tempo:number)=>mistura(a,b,1-Math.exp(-dt/tempo));
const numero=(v:number|undefined,f:number)=>Number.isFinite(v)?v!:f;
/** Perfil contínuo do passo. Fase de apoio (~60%) e balanço (~40%); pé nunca entra no chão. */
export function passoPeWilddraw(fase:number,intensidade:number,corrida:number,dx=1,dy=0):PeEmMovimentoWilddraw{
 const p=modulo(fase),v=clamp(intensidade,0,1),r=clamp(corrida,0,1),apoio=mistura(.63,.54,r);
 const alcance=mistura(.133,.198,r)*v;
 let along:number,elevacao=0,rolagem=0,contato=p<apoio;
 if(contato){
  const k=p/apoio;along=mistura(alcance,-alcance,k);
  // Calcanhar toca primeiro, apoio plano e impulso final na ponta.
  rolagem=(-.18*(1-suave(k/.20))+.24*suave((k-.79)/.21))*v;
 }else{
  const k=(p-apoio)/(1-apoio);along=mistura(-alcance,alcance,suave(k));
  elevacao=Math.sin(k*Math.PI)**1.35*mistura(.074,.135,r)*v;
  rolagem=mistura(.24,-.18,suave(k))*v;
 }
 if(v<.002){contato=true;elevacao=0;rolagem=0;}
 return {dx:along*dx,dy:along*dy,elevacao,rolagem,contato};
}
/** Amostra determinística do ciclo para poses estáticas, testes e visores sem estado. */
export function amostrarMovimentoWilddraw(fase:number,intensidade:number,corrida:number,dx=1,dy=0,aceleracao=0,curva=0,capa=0,capaLado=0):AmostraMovimentoAvatarWilddraw{
 const n=Math.max(1,Math.hypot(dx,dy)),x=dx/n,y=dy/n,v=clamp(intensidade,0,1),r=clamp(corrida,0,1);
 const f=Math.sin(fase*tau),transferencia=Math.sin(fase*tau)*v;
 const altura=(.008+.028*r)*v*Math.pow(Math.sin(fase*tau),2);
 const inclinacao=(.045+.115*r)*v+.06*clamp(aceleracao,-1,1);
 return {intensidade:v,fase,f,altura,pesoX:clamp(.012*v*x+.010*aceleracao*x,-.024,.024),pesoY:clamp(transferencia*.020+.01*y*v,-.028,.028),
 inclinacaoFrente:clamp(inclinacao*x,-.12,.22),inclinacaoLado:clamp(-inclinacao*y+.025*transferencia,-.15,.15),
 torcao:clamp(curva*.105+transferencia*.05,-.16,.16),capaFrente:capa,capaLado,
 pes:[passoPeWilddraw(fase,v,r,x,y),passoPeWilddraw(fase+.5,v,r,x,y)]};
}
/** Suaviza magnitude e direção separadamente. Preserva fase ao mudar comandos; independente da taxa de quadros. */
export function criarMovimentoAvatarWilddraw(ritmoVisual=1){
 let intensidade=0,corrida=0,fase=0,x=1,y=0,aceleracao=0,curva=0,capa=0,capaLado=0,ultimoX=1,ultimoY=0;
 function atualizar(e:EntradaMovimentoAvatarWilddraw):AmostraMovimentoAvatarWilddraw{
  const dt=clamp(numero(e.dt,0),0,.12),alvo=e.andando?clamp(numero(e.magnitude,1),.16,1):0,r=e.correndo&&e.andando?1:0;
  const mx=numero(e.movX,1),my=numero(e.movY,0),ax=numero(e.miraX,1),ay=numero(e.miraY,0);
  const nm=Math.hypot(mx,my),na=Math.max(.0001,Math.hypot(ax,ay));
  const localX=nm>.001?(mx*ax+my*ay)/(nm*na):ultimoX;
  const localY=nm>.001?(mx*ay-my*ax)/(nm*na):ultimoY;
  if(e.andando&&nm>.001){ultimoX=localX;ultimoY=localY;}
  const antes=intensidade,antesR=corrida;intensidade=seguir(intensidade,alvo,dt,e.andando?.15:.24);corrida=seguir(corrida,r,dt,.22);
  const velhoX=x,velhoY=y;x=seguir(x,ultimoX,dt,.16);y=seguir(y,ultimoY,dt,.16);
  const giro=clamp((velhoX*ultimoY-velhoY*ultimoX)*intensidade,-1,1);
  curva=seguir(curva,giro,dt,.13);
  const impulso=dt>0?clamp((intensidade-antes)/dt*.23,-1,1):0;
  aceleracao=seguir(aceleracao,impulso,dt,.10);
  fase=modulo(fase+dt*ritmoVisual*(.9+.85*(antesR+corrida)*.5)*((antes+intensidade)*.5));
  capa=seguir(capa,(.05+.16*corrida)*intensidade+.028*aceleracao,dt,.24);
  capaLado=seguir(capaLado,-.105*y*intensidade-.075*curva,dt,.28);
  if(!e.andando&&intensidade<.0009){intensidade=0;corrida=0;}
  return amostrarMovimentoWilddraw(fase,intensidade,corrida,x,y,aceleracao,curva,capa,capaLado);
 }
 return {atualizar};
}

export type ControleMovimentoAvatarWilddraw=ReturnType<typeof criarMovimentoAvatarWilddraw>;

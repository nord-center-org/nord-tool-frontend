import type {AmostraMovimentoAvatarWilddraw,PeEmMovimentoWilddraw} from "./movimentoAvatarWilddraw.ts";
/** Ciclo de corrida dedicado à abertura da partida, sem interferir no motor. */
const TAU=Math.PI*2,APOIO=.445,CICLOS_POR_SEGUNDO=1.47;
const clamp=(u:number)=>Math.max(0,Math.min(1,u));
const mod=(x:number)=>((x%1)+1)%1;
const suave=(x:number)=>{const k=clamp(x);return k*k*(3-2*k);};
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
function pe(p:number):PeEmMovimentoWilddraw{
 const f=mod(p);
 if(f<APOIO){
  const t=f/APOIO;
  // Durante apoio, o pé percorre o chão a velocidade constante em relação ao tronco.
  const dx=lerp(.182,-.226,t);
  const rolagem=-.32*(1-suave(t/.19))+.72*suave((t-.63)/.37);
  return {dx,dy:0,elevacao:0,rolagem,contato:true};
 }
 const t=(f-APOIO)/(1-APOIO);
 // Ponta descola, calcanhar sobe atrás, joelho passa à frente, perna prepara aterrissagem.
 const dx=t<.13?lerp(-.226,-.257,suave(t/.13)):t<.79?lerp(-.257,.197,suave((t-.13)/.66)):lerp(.197,.182,suave((t-.79)/.21));
 const elevacao=t<.40?.240*suave(t/.40):.240*(1-suave((t-.40)/.60));
 const rolagem=t<.20?.72+.09*Math.sin(Math.PI*t/.20):lerp(.72,-.32,suave((t-.20)/.62));
 return {dx,dy:0,elevacao,rolagem,contato:false};
}
export function amostrarCorridaEntradaWilddraw(fase:number):AmostraMovimentoAvatarWilddraw{
 const p=mod(Number.isFinite(fase)?fase:0),a=p*TAU;
 // Transferência do peso ocorre no apoio. O quadril baixa com o impacto
 // e sobe no impulso (duas oscilações por passada completa).
 const apoio=mod(p*2),altura=-.034*Math.cos((apoio-.25)*TAU)+.013;
 return {intensidade:1,fase:p,f:Math.cos(a),altura,pesoX:.012+.012*Math.sin(2*a-.5),pesoY:.018*Math.cos(a+.45),
  inclinacaoFrente:.18+.023*Math.sin(2*a+.4),inclinacaoLado:.027*Math.cos(a+.4),torcao:-.056*Math.cos(a-.25),
  capaFrente:.19+.06*Math.sin(2*a-.75),capaLado:.07*Math.sin(a-.70),pes:[pe(p),pe(p+.5)]};
}
export function criarCorridaEntradaWilddraw(){
 let fase=.12;
 return {atualizar(dt:number){fase=mod(fase+Math.max(0,Math.min(.10,Number.isFinite(dt)?dt:0))*CICLOS_POR_SEGUNDO);return amostrarCorridaEntradaWilddraw(fase);}};
}

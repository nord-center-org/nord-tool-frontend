export interface Lote { id:number; grupo:number; preco:number; aluguel:number; dono:number|null; casas:number; hipotecado:boolean }
export interface EstadoTycoon {
  jogadores:{id:number;pos:number;saldo:number;falido:boolean;preso?:boolean;equipe?:number}[];
  lotes:Lote[];turno:number;seed:number;modo:"tabuleiro"|"speed"|"alianca";restante:number;terminou:boolean;vencedor:number|null;
}
export const MAPA_TYCOON:Lote[]=Array.from({length:40},(_,id)=>({id,grupo:Math.floor(id/4),preco:80+(id%5)*30,aluguel:10+(id%5)*8,dono:null,casas:0,hipotecado:false}));
export function criarTycoon(n:number,modo:EstadoTycoon["modo"],seed:number):EstadoTycoon {
  const quantidade=Math.min(8,Math.max(2,Number.isFinite(n)?Math.floor(n):2));
  // Aliança precisa de dois pares adversários. Vagas que faltam são preenchidas pelo motor com CPU.
  const total=modo==="alianca"?Math.max(4,Math.min(8,Math.ceil(quantidade/2)*2)):quantidade;
  const jogadores=Array.from({length:total},(_,id)=>({id,pos:0,saldo:modo==="speed"?700:1500,falido:false,equipe:modo==="alianca"?Math.floor(id/2):id}));
  const lotes=MAPA_TYCOON.map(x=>({...x}));let s=seed>>>0;
  if(modo==="speed"){
    const livres=lotes.map((_,i)=>i);
    for(const p of jogadores)for(let k=0;k<3;k++){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%livres.length;const id=livres.splice(j,1)[0];lotes[id].dono=p.id;p.saldo-=lotes[id].preco;}
  }
  return{jogadores,lotes,turno:0,seed:s,modo,restante:modo==="speed"?10800:0,terminou:false,vencedor:null};
}
const copiar=(e:EstadoTycoon):EstadoTycoon=>({...e,jogadores:e.jogadores.map(p=>({...p})),lotes:e.lotes.map(x=>({...x}))});
const mesmaEquipe=(e:EstadoTycoon,a:number,b:number)=>e.modo==="alianca"&&Math.floor(a/2)===Math.floor(b/2);
const donoValido=(e:EstadoTycoon,id:number,l:Lote)=>l.dono===id||(l.dono!==null&&mesmaEquipe(e,id,l.dono));
function sincronizarSaldo(e:EstadoTycoon,id:number){
  const p=e.jogadores[id];if(!p)return;
  if(p.saldo<0)p.falido=true;
  if(e.modo==="alianca")for(const x of e.jogadores)if(mesmaEquipe(e,id,x.id)){x.saldo=p.saldo;if(p.falido||p.saldo<0)x.falido=true;}
}
function finalizarSeRestar(e:EstadoTycoon){
  if(e.terminou)return;
  const vivos=e.jogadores.filter(x=>!x.falido);
  const lados=new Set(vivos.map(p=>e.modo==="alianca"?p.equipe??Math.floor(p.id/2):p.id));
  if(lados.size<=1){e.terminou=true;e.vencedor=vivos[0]?.id??null;}
}
/** Dados por turno, seed persistida no slot. Rejeição evita viés pequeno de módulo. */
export function rolarDadosTycoon(e:EstadoTycoon):{d1:number;d2:number;seed:number}{
  let seed=e.seed>>>0;const dado=()=>{do{seed=(Math.imul(seed,1664525)+1013904223)>>>0;}while((seed>>>8)>=16777212);return 1+(seed>>>8)%6;};
  return {d1:dado(),d2:dado(),seed};
}
export function jogarDados(e0:EstadoTycoon,id:number,d1:number,d2:number,comprar:boolean):EstadoTycoon {
  if(e0.terminou||!Number.isInteger(id)||!e0.jogadores[id]||e0.jogadores[e0.turno%e0.jogadores.length]?.id!==id||![d1,d2].every(d=>Number.isInteger(d)&&d>=1&&d<=6))return e0;
  const e=copiar(e0),p=e.jogadores[id];
  if(p.falido){e.turno=(e.turno+1)%e.jogadores.length;return e;}
  if(p.preso){if(d1!==d2){e.turno=(e.turno+1)%e.jogadores.length;return e;}p.preso=false;}
  const anterior=p.pos;p.pos=(p.pos+d1+d2)%40;if(p.pos<anterior)p.saldo+=200;
  const l=e.lotes[p.pos];
  if(l.dono===null&&comprar&&p.saldo>=l.preco){p.saldo-=l.preco;l.dono=id;}
  else if(l.dono!==null&&l.dono!==id&&!mesmaEquipe(e,l.dono,id)&&!l.hipotecado){
    const grupo=e.lotes.filter(x=>x.grupo===l.grupo);
    const monopolio=grupo.length===4&&grupo.every(x=>x.dono!==null&&donoValido(e,l.dono!,x));
    const taxa=l.aluguel*(l.casas?1+l.casas*2:1)*(monopolio?2:1);
    p.saldo-=taxa;e.jogadores[l.dono].saldo+=taxa;
  }
  sincronizarSaldo(e,id);if(l.dono!==null)sincronizarSaldo(e,l.dono);
  e.turno=(e.turno+1)%e.jogadores.length;finalizarSeRestar(e);return e;
}
export function construir(e0:EstadoTycoon,id:number,lote:number):EstadoTycoon {
  if(e0.terminou)return e0;
  const e=copiar(e0),l=e.lotes[lote],p=e.jogadores[id];
  if(!l||!p||p.falido||!donoValido(e,id,l)||l.hipotecado||l.casas>=5||p.saldo<100)return e;
  const grupo=e.lotes.filter(x=>x.grupo===l.grupo);
  if(grupo.length<2||grupo.some(x=>!donoValido(e,id,x)||x.hipotecado))return e;
  const menor=Math.min(...grupo.map(x=>x.casas));if(l.casas>menor)return e;
  p.saldo-=100;sincronizarSaldo(e,id);l.casas++;return e;
}
export function patrimonio(e:EstadoTycoon,id:number){
  const p=e.jogadores[id];if(!p)return 0;
  return p.saldo+e.lotes.filter(l=>donoValido(e,id,l)).reduce((s,l)=>s+l.preco+l.casas*100,0);
}
export function leiloar(e0:EstadoTycoon,lote:number,lances:number[]):EstadoTycoon{
  if(e0.terminou)return e0;
  const e=copiar(e0),l=e.lotes[lote];if(!l||l.dono!==null)return e;
  const valido=e.jogadores.filter(p=>!p.falido&&p.saldo>=l.preco&&Number.isFinite(lances[p.id])&&lances[p.id]>=l.preco&&p.saldo>=lances[p.id]).sort((a,b)=>lances[b.id]-lances[a.id]||a.id-b.id)[0];
  if(valido){valido.saldo-=lances[valido.id];sincronizarSaldo(e,valido.id);l.dono=valido.id;}return e;
}
export function hipotecar(e0:EstadoTycoon,id:number,lote:number,resgatar=false):EstadoTycoon{
  if(e0.terminou)return e0;
  const e=copiar(e0),l=e.lotes[lote],p=e.jogadores[id];if(!l||!p||p.falido||!donoValido(e,id,l))return e;
  if(resgatar&&l.hipotecado&&p.saldo>=Math.ceil(l.preco*.6)){p.saldo-=Math.ceil(l.preco*.6);l.hipotecado=false;sincronizarSaldo(e,id);}
  else if(!resgatar&&!l.hipotecado&&l.casas===0){p.saldo+=Math.floor(l.preco*.5);l.hipotecado=true;sincronizarSaldo(e,id);}return e;
}
export function negociar(e0:EstadoTycoon,oferta:{de:number;para:number;terrenosDe:number[];terrenosPara:number[];dinheiroDe:number;dinheiroPara:number}):EstadoTycoon{
  if(e0.terminou||![oferta.dinheiroDe,oferta.dinheiroPara].every(v=>Number.isFinite(v)&&v>=0))return e0;
  const e=copiar(e0),a=e.jogadores[oferta.de],b=e.jogadores[oferta.para];
  if(!a||!b||a===b||a.falido||b.falido||mesmaEquipe(e,a.id,b.id)||a.saldo<oferta.dinheiroDe||b.saldo<oferta.dinheiroPara)return e;
  const ids=[...oferta.terrenosDe,...oferta.terrenosPara];if(new Set(ids).size!==ids.length||ids.some(id=>!Number.isInteger(id)))return e;
  const ta=oferta.terrenosDe.map(i=>e.lotes[i]),tb=oferta.terrenosPara.map(i=>e.lotes[i]);
  if(ta.some(l=>!l||l.dono!==a.id||l.casas>0)||tb.some(l=>!l||l.dono!==b.id||l.casas>0))return e;
  a.saldo+=oferta.dinheiroPara-oferta.dinheiroDe;b.saldo+=oferta.dinheiroDe-oferta.dinheiroPara;ta.forEach(l=>l.dono=b.id);tb.forEach(l=>l.dono=a.id);sincronizarSaldo(e,a.id);sincronizarSaldo(e,b.id);return e;
}
export type CartaTycoon="bonus"|"taxa"|"prisao"|"fiança";
export function aplicarCarta(e0:EstadoTycoon,id:number,carta:CartaTycoon,valor=100):EstadoTycoon{
  if(e0.terminou||!Number.isFinite(valor)||!["bonus","taxa","prisao","fiança"].includes(carta))return e0;
  const e=copiar(e0),p=e.jogadores[id];if(!p||p.falido)return e;
  if(carta==="bonus")p.saldo+=Math.abs(valor);
  if(carta==="taxa")p.saldo-=Math.abs(valor);
  if(carta==="prisao"){p.preso=true;p.pos=10;}
  if(carta==="fiança"&&p.preso&&p.saldo>=Math.abs(valor)){p.saldo-=Math.abs(valor);p.preso=false;}
  sincronizarSaldo(e,id);finalizarSeRestar(e);return e;
}

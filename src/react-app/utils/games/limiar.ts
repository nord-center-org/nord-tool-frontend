import { serializar } from "./espelho.ts";
import { DIRECOES, rng, type Dificuldade, type Entrada } from "./bombas.ts";
import { CARTAS_LIMIAR, CARTA_LIMIAR, ELEMENTOS, type Atributos, type Elemento } from "./cartasLimiar.ts";

export const LARGURA_LIMIAR = 28, ALTURA_LIMIAR = 18;
export type ModoLimiar = "expedicao" | "surto" | "selo" | "arena";
export type BiomaLimiar = "jardim" | "geada" | "eclipse";
export type FonteLimiar = "abertura" | "nível" | "roleta" | "vigia" | "ônus" | "orvalho" | "arena";
export type Ponto = { x:number;y:number };
type Tom = Elemento | "cura" | "prisma";
export type MonstroLimiar = Ponto & { id:number; tipo:"muda"|"vesper"|"vigia"|"colosso"; vida:number; max:number; fase:number; frio:number; marca:number; proximo:number; dot:Ponto; últimoFrio:number };
export type JogadorLimiar = Ponto & {
  id:number; bot:Dificuldade|null; hp:number; teto:number; cartas:string[]; a:Atributos;
  infusões:Elemento[]; aumentos:Elemento[]; familiares:("eco"|Tom)[]; órbitas:Tom[]; elixires:Elemento[];
  nível:number; xp:number; pontos:number; abates:number; aAntes:boolean; bAntes:boolean; índice:number; fila:number;
  ritmo:number; passoParado:number; estáAndando:boolean; cdPulso:number; invulnerável:number; escudo:number; revives:number;
  quedouEm:number; resgate:number; bônusAbate:number; bônusAté:number; golpeAté:number; frenesi:number; sinal:number; dashAte:number; dashX:number; dashY:number; dashCd:number; cargasEsquiva?:number; miraX?:number; miraY?:number;
};
type Pulso = Ponto & { id:number; sx:number; sy:number; vx:number; vy:number; dono:number; dano:number; t:number; inimigo:boolean; fura:number; paredes:number; saltos:number; dividir:boolean; quer:boolean; acertou:number[]; elementos:Elemento[]; r:number };
export type Oferta = { id:number; fonte:FonteLimiar; cartas:string[] };
type Evento = { tipo:"pulso"|"impacto"|"abate"|"nota"|"queda"|"cura"; x:number;y:number; dono?:number; texto?:string; el?:Elemento; r?:number };
export type EstadoLimiar = {
  passo:number; fase:"preparo"|"batalha"|"ofertas"|"fim"; modo:ModoLimiar; bioma:BiomaLimiar; andar:number; limite:number; fimEm:number; relógio:number; chefes:number;
  jogadores:JogadorLimiar[]; monstros:MonstroLimiar[]; pulsos:Pulso[]; itens:(Ponto&{id:number; tipo:"coração"|"elixir"; até:number})[];
  barreiras:(Ponto&{r:number; tipo:"pedra"|"lago"})[]; ofertas:Record<number,Oferta>; eventos:Evento[];
  stageTimer:number; timeLimit:number; sequência:number; rng:()=>number; resultado:number|null; vitória:boolean; favor:number; golpesNoAndar:number;
};
const perto=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x));
const soma=(p:JogadorLimiar,k:keyof Atributos)=>p.a[k]??0;
const viva=(j:JogadorLimiar)=>j.hp>0;
const fonteCor:Record<FonteLimiar,string>={abertura:"#96eed8","nível":"#95d9fb",roleta:"#ffd283",vigia:"#dfa7fb","ônus":"#ff969b",orvalho:"#a1f5ad",arena:"#f0b9ff"};
export const COR_FONTE_LIMIAR=fonteCor;
export const TÍTULO_FONTE:Record<FonteLimiar,string>={abertura:"Talismã de partida","nível":"Novo nível",roleta:"Roda dos Ecos",vigia:"Vigia do Véu","ônus":"Guia do Ônus",orvalho:"Fonte do Orvalho",arena:"Sorteio da Arena"};

function jogador(i:number, bot:Dificuldade|null):JogadorLimiar {
  return {id:i,bot,x:14+Math.cos(i*Math.PI/4)*2.3,y:12+Math.sin(i*Math.PI/4)*1.6,hp:100,teto:100,cargasEsquiva:2,cartas:[],a:{},infusões:[],aumentos:[],familiares:[],órbitas:[],elixires:[],
    nível:1,xp:0,pontos:0,abates:0,aAntes:false,bAntes:false,índice:0,fila:0,ritmo:0,passoParado:0,estáAndando:false,cdPulso:0,invulnerável:0,escudo:0,revives:0,quedouEm:0,resgate:0,
    bônusAbate:0,bônusAté:0,golpeAté:0,frenesi:0,sinal:0,dashAte:0,dashX:0,dashY:0,dashCd:0};
}
export function criarLimiar(op:{modo:ModoLimiar;bioma:BiomaLimiar;semente:number;bots:(Dificuldade|null)[]}):EstadoLimiar {
  const n=clamp(op.bots.length,1,8), modo=op.modo==="arena"&&n===1?"expedicao":op.modo;
  const e:EstadoLimiar={passo:0,fase:"preparo",modo,bioma:op.bioma,andar:0,limite:modo==="expedicao"?0:modo==="selo"?10:modo==="surto"?8:3,fimEm:0,relógio:0,chefes:0,
    jogadores:Array.from({length:n},(_,i)=>jogador(i,op.bots[i]??null)),monstros:[],pulsos:[],itens:[],barreiras:[],ofertas:{},eventos:[],
    stageTimer:0,timeLimit:0,sequência:0,rng:rng(op.semente),resultado:null,vitória:false,favor:0,golpesNoAndar:0};
  iniciarAndar(e);
  return e;
}
export const próximoNível=(j:JogadorLimiar)=>4+Math.min(10,j.nível*2);
export function potênciaLimiar(p:JogadorLimiar,passo:number,daArma:boolean,alvo:"comum"|"colosso"="comum",dist=0) {
  const força=1+soma(p,"força")+(p.hp<p.teto*.5?soma(p,"ferido"):0)+(p.golpeAté>passo?soma(p,"breve")*.10:0)+(p.bônusAté>passo?p.bônusAbate:0)+Math.min(.42,p.passoParado/320*soma(p,"firme"));
  const arma=daArma?Math.max(.24,1+soma(p,"arma")):1;
  const situação=1+(alvo==="colosso"?soma(p,"chefe"):0)+soma(p,"longe")*clamp(dist/13,0,1)+(dist<4?soma(p,"perto"):0);
  return Math.max(1,12*força*arma*situação);
}
export function cadênciaLimiar(p:JogadorLimiar,step:number){
  const nível=Math.floor((soma(p,"cadência")+(p.frenesi>step?.42:0)+Math.min(.9,p.passoParado/220*soma(p,"firme")))/.12);
  return Math.max(8,Math.round(32/Math.max(.38,1+nível*.12)));
}
function nota(e:EstadoLimiar,p:Ponto,texto:string,dono?:number){ e.eventos.push({tipo:"nota",x:p.x,y:p.y,texto,dono}); }
function curar(e:EstadoLimiar,j:JogadorLimiar,n:number){ if(!viva(j)||n<=0)return;const delta=Math.min(j.teto-j.hp,n);j.hp+=delta;if(delta>=1)e.eventos.push({tipo:"cura",x:j.x,y:j.y,dono:j.id}); }
function sorteio(e:EstadoLimiar,p:JogadorLimiar,fonte:FonteLimiar){
  const mínimo=fonte==="vigia"?1:0;
  const max=fonte==="orvalho"?1:3;
  const possíveis=CARTAS_LIMIAR.filter(c=>c.raro>=mínimo&&c.raro<=max&&(!p.cartas.includes(c.id)||[0,1].includes(c.raro)&&p.cartas.filter(k=>k===c.id).length<2));
  const pool=possíveis.length<3?CARTAS_LIMIAR.filter(c=>c.raro<=max):possíveis;
  const resultado:string[]=[];
  for(let i=0;i<3;i++){
    const tabela=pool.filter(c=>!resultado.includes(c.id));
    const pesos=tabela.map(c=> Math.max(.02,[9,4,1.6,.6][c.raro]*(1+(c.raro>0?soma(p,"sorte")*c.raro:0))*(fonte==="ônus"||fonte==="vigia"||fonte==="roleta"?1+c.raro*.7:1)));
    let n=e.rng()*pesos.reduce((s,x)=>s+x,0);
    let k=0;while(k<pesos.length-1&&n>=pesos[k])n-=pesos[k++];
    resultado.push(tabela[k].id);
  }
  return resultado;
}
function oferecer(e:EstadoLimiar,j:JogadorLimiar,f:FonteLimiar){
  if(!viva(j)||e.ofertas[j.id])return;
  e.ofertas[j.id]={id:e.sequência++,fonte:f,cartas:sorteio(e,j,f)};j.índice=0;
}
export function aplicarCartaLimiar(e:EstadoLimiar,j:JogadorLimiar,id:string){
  const c=CARTA_LIMIAR[id];if(!c)return false;
  const f=e.ofertas[j.id]?.fonte;
  if(f==="ônus"){
    const taxa=[6,10,16,23][c.raro];
    j.teto=Math.max(32,j.teto-taxa);j.hp=Math.max(1,Math.min(j.teto,j.hp-taxa));
  }
  const a=c.efeito.a??{};
  for(const [k,v] of Object.entries(a)) { const chave=k as keyof Atributos; j.a[chave]=soma(j,chave)+v; }
  if(a.vida){const qt=Math.round(100*a.vida);j.teto+=qt;j.hp+=qt;}
  if(a.cura)curar(e,j,Math.round(j.teto*a.cura));
  if(a.segunda)j.revives=Math.min(2,j.revives+1);
  if(a.guarda)j.escudo=Math.min(3,j.escudo+1);
  if(c.efeito.infunde&&!j.infusões.includes(c.efeito.infunde))j.infusões.push(c.efeito.infunde);
  if(c.efeito.aprimora){if(!j.aumentos.includes(c.efeito.aprimora))j.aumentos.push(c.efeito.aprimora);if(!j.infusões.includes(c.efeito.aprimora))j.infusões.push(c.efeito.aprimora);}
  if(c.efeito.familiar&&j.familiares.length<7)j.familiares.push(c.efeito.familiar);
  if(c.efeito.órbita&&j.órbitas.length<12)j.órbitas.push(c.efeito.órbita,c.efeito.órbita);
  if(c.efeito.poção&&!j.elixires.includes(c.efeito.poção))j.elixires.push(c.efeito.poção);
  if(a.lua)for(let i=0;i<a.lua&&j.órbitas.length<12;i++)j.órbitas.push("prisma");
  if(a.familiarRei&&j.familiares.length<7)j.familiares.push("prisma");
  j.cartas.push(c.id); delete e.ofertas[j.id];
  if(j.nível<100&&j.fila>0){j.fila--;oferecer(e,j,"nível");}
  return true;
}
function prepararOfertas(e:EstadoLimiar,f:FonteLimiar,por=480){
  e.fase="ofertas";e.fimEm=e.passo+por;e.ofertas={};
  for(const j of e.jogadores) {
    oferecer(e,j,f);
    if(f==="arena"&&viva(j))for(let i=0;i<3;i++)aplicarCartaLimiar(e,j,sorteio(e,j,f)[0]);
  }
}
function iniciarAndar(e:EstadoLimiar){
  const terminouGuardião=e.andar>0&&seráChefe(e);
  const limpo=e.golpesNoAndar===0;
  e.golpesNoAndar=0;
  e.andar++;e.pulsos=[];e.itens=[];e.monstros=[];e.ofertas={};e.favor=0;
  e.relógio=e.modo==="surto"?26*60:e.modo==="selo"?19*60:e.modo==="arena"?35*60:0;
  e.timeLimit=e.relógio; e.stageTimer=0;
  e.barreiras=e.andar%3===1?[{x:9,y:6,r:1.18,tipo:"pedra"},{x:19,y:11,r:1.18,tipo:"pedra"}]
    :e.andar%3===2?[{x:19,y:6,r:1.34,tipo:"lago"},{x:9,y:11,r:1.34,tipo:"lago"}]
    :[{x:10,y:7,r:.92,tipo:"pedra"},{x:18,y:7,r:.92,tipo:"pedra"},{x:14,y:12,r:1.18,tipo:"lago"}];
  for(const j of e.jogadores) {
    j.x=14+Math.cos(j.id*Math.PI/4)*3;j.y=12+Math.sin(j.id*Math.PI/4)*1.8;
    if(j.hp<=0)j.hp=Math.round(j.teto*.46);
    j.escudo=Math.min(3,soma(j,"guarda"));j.invulnerável=e.passo+75;j.bônusAbate=0;
    j.resgate=0;j.quedouEm=0;j.passoParado=0;j.fila=0;j.estáAndando=false;
    if(seráChefe(e)&&soma(j,"curaChefe"))curar(e,j,j.teto);
  }
  if(e.modo==="expedicao"&&e.limite===0&&e.andar>1) {
    // Varia as duas metades da arena sem bloquear as posições iniciais.
    e.barreiras=e.barreiras.map(b=>({...b,x:b.x+(e.rng()-.5)*3,y:clamp(b.y+(e.rng()-.5)*1.4,4,11)}));
  }
  if(e.bioma==="geada") e.barreiras.push({x:14,y:5.5,r:1,tipo:"lago"});
  if(e.bioma==="eclipse") e.barreiras.push({x:5.4,y:7.2,r:1,tipo:"pedra"},{x:22.6,y:7.2,r:1,tipo:"pedra"});
  if(e.modo==="arena"){prepararOfertas(e,"arena",55);return;}
  const f:FonteLimiar=e.andar===1?"abertura":terminouGuardião&&(limpo||e.jogadores.some(j=>soma(j,"chamaGuia")))?"ônus":e.andar%4===1?"vigia":e.andar%4===0?"orvalho":"roleta";
  prepararOfertas(e,f, e.andar===1?690:470);
}
const seráChefe=(e:EstadoLimiar)=>e.modo==="expedicao"?e.andar%5===0:e.andar===e.limite||(e.modo!=="arena"&&e.andar%4===0);
const raioM=(m:MonstroLimiar)=>m.tipo==="colosso"?.83:m.tipo==="vigia"?.48:.31;
function nascer(e:EstadoLimiar,tipo:MonstroLimiar["tipo"]){
  if(e.monstros.length>=38)return;
  const k=e.rng()*Math.PI*2,x=clamp(14+Math.cos(k)*12,.8,27.2),y=clamp(8.6+Math.sin(k)*7.8,.8,17.2);
  const n=e.jogadores.length, escala=1+(.15*n-.15)+.12*e.andar;
  const vida=Math.round((tipo==="colosso"?150:tipo==="vigia"?61:tipo==="vesper"?26:34)*escala);
  e.monstros.push({x,y,tipo,id:e.sequência++,vida,max:vida,fase:0,frio:0,marca:0,proximo:e.passo+30+(24*e.rng()|0),dot:{x:0,y:0},últimoFrio:-999});
}
function entrar(e:EstadoLimiar){
  e.fase="batalha";e.stageTimer=0;
  if(seráChefe(e))nascer(e,"colosso");
  const n=Math.min(28,2+e.jogadores.length*2+e.andar);
  for(let i=0;i<n;i++)nascer(e,i%5===0?"vigia":i%3===0?"vesper":"muda");
  for(const j of e.jogadores)if(soma(j,"lâminaInicial"))campo(e,j,2.25,.73,[]);
}
function mover(e:EstadoLimiar,p:Ponto,dx:number,dy:number,r=.31){
  const x=clamp(p.x+dx,r,LARGURA_LIMIAR-r),y=clamp(p.y+dy,r,ALTURA_LIMIAR-r);
  const toca=(a:number,b:number)=>e.barreiras.some(o=>o.tipo==="pedra"&&perto(o,{x:a,y:b})<o.r+r);
  if(!toca(x,p.y))p.x=x;
  if(!toca(p.x,y))p.y=y;
}
function campo(e:EstadoLimiar,j:JogadorLimiar,r:number,f:number,el:Elemento[],p:Ponto=j){
  for(const m of e.monstros)if(m.vida>0&&perto(m,p)<=r) atingir(e,j,m,potênciaLimiar(j,e.passo,false)*f,el,false);
  e.eventos.push({tipo:"impacto",x:p.x,y:p.y,el:el[0],r});
}
function ferir(e:EstadoLimiar,j:JogadorLimiar,valor:number,dono?:JogadorLimiar){
  if(!viva(j)||j.invulnerável>e.passo||e.rng()<Math.min(.4,soma(j,"esquiva")))return;
  if(j.escudo>0){j.escudo--;j.invulnerável=e.passo+22;nota(e,j,"Escudo",j.id);return;}
  e.golpesNoAndar++;j.hp=Math.max(0,j.hp-valor);j.golpeAté=e.passo+250;
  j.invulnerável=e.passo+Math.min(130,37+soma(j,"breve")*39);
  if(viva(j)&&soma(j,"lâminaResposta"))campo(e,j,2.7,1.7,[]);
  if(j.hp===0&&j.revives>0){j.revives--;j.hp=j.teto;j.invulnerável=e.passo+150;nota(e,j,"De volta ao Limiar",j.id);}
  else if(j.hp===0){j.quedouEm=e.passo;j.resgate=0;e.eventos.push({tipo:"queda",x:j.x,y:j.y,dono:j.id});if(dono){dono.pontos+=175;dono.abates++;}}
}
function atingir(e:EstadoLimiar,j:JogadorLimiar,m:MonstroLimiar,quantia:number,els:Elemento[],crit:boolean){
  if(m.vida<=0)return;
  const n=quantia*(m.marca>e.passo?1.23:1)*(crit?1.65:1);m.vida-=n;
  if(e.eventos.length<18)nota(e,m,String(Math.max(1,Math.round(n))),j.id);
  for(const el of els){
    const forte=j.aumentos.includes(el);
    if(el==="gelo"&&e.passo-m.últimoFrio>=150){m.últimoFrio=e.passo;m.frio=e.passo+(m.tipo==="colosso"?25:forte?108:64);m.vida-=n*(forte?.31:.14);}
    if(el==="brasa"||el==="névoa"){m.dot.x=Math.max(m.dot.x,n*(forte?.48:.25));m.dot.y=Math.max(m.dot.y,e.passo+(el==="brasa"?170:280));}
    if(el==="faísca")for(const o of e.monstros.filter(o=>o!==m&&o.vida>0&&perto(o,m)<(forte?4.4:2.7)).slice(0,forte?6:2)){
      // Mantém crédito de abate e impede recursão de corrente.
      atingir(e,j,o,n*(forte?.31:.18),[],false);
    }
  }
  m.fase=j.id;
  if(m.vida>0)return;
  j.abates++;j.pontos+=m.tipo==="colosso"?410:40;
  e.favor+=m.tipo==="colosso"?6:1;
  for(const a of e.jogadores)if(viva(a)){
    a.xp+=m.tipo==="colosso"?5:1;
    if(a.xp>=próximoNível(a)){
      a.xp-=próximoNível(a);a.nível++;
      if(e.modo!=="arena") {if(e.ofertas[a.id])a.fila=Math.min(3,a.fila+1);else oferecer(e,a,"nível");}
    }
  }
  if(m.tipo==="colosso")e.chefes++;
  if(j.bônusAté<e.passo)j.bônusAbate=0;
  j.bônusAbate=Math.min(.49,j.bônusAbate+soma(j,"abateDano"));j.bônusAté=e.passo+190;
  if(soma(j,"abateCura")>e.rng())curar(e,j,j.teto*.065);
  if(e.itens.length<13&&e.rng()<.15+soma(j,"potênciaPoção")*.10){
    e.itens.push({id:e.sequência++,x:m.x,y:m.y,tipo:e.rng()<.52?"coração":"elixir",até:e.passo+780});
  }
  e.eventos.push({tipo:"abate",x:m.x,y:m.y,dono:j.id,el:els[0],r:raioM(m)});
  // Guarda a animação sem disparar cascatas de habilidade por abates de área.
  if(els.length&&soma(j,"lâminaAbate")>e.rng())e.eventos.push({tipo:"impacto",x:m.x,y:m.y,el:els[0],r:1.05});
}
function pulso(e:EstadoLimiar,p:Ponto,dono:number,ang:number,dano:number,í=false,opt:Partial<Pulso>={}){
  if(e.pulsos.length>=315)return;
  const v=í?.115:.33;
  e.pulsos.push({id:e.sequência++,x:p.x,y:p.y,sx:p.x,sy:p.y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,dono,dano,t:í?150:95,inimigo:í,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:í?.14:.105,...opt});
}
function ataque(e:EstadoLimiar,j:JogadorLimiar,alvo:Ponto){
  const dx=alvo.x-j.x,dy=alvo.y-j.y,d=Math.hypot(dx,dy);
  const alcance=9.5+soma(j,"alcance");
  if(d>alcance)return;
  const opções=[0];
  const n=Math.min(3,soma(j,"frente"));
  for(let k=1;k<=n;k++) opções.push(-k*.12,k*.12);
  if(soma(j,"diagonal"))opções.push(-.54,.54);
  if(soma(j,"costas"))opções.push(Math.PI);
  if(soma(j,"rajada"))opções.push(.078,-.078);
  const ângulo=Math.atan2(dy,dx);
  j.miraX=Math.cos(ângulo);j.miraY=Math.sin(ângulo);
  const base=potênciaLimiar(j,e.passo,true,"tipo" in alvo&&alvo.tipo==="colosso"?"colosso":"comum",d);
  const carregou=soma(j,"carregar")||soma(j,"feixe")||soma(j,"anel");
  if(soma(j,"anel"))campo(e,j,2.7+soma(j,"feixe")*.36,.42,j.infusões);
  for(const o of opções) pulso(e,j,j.id,ângulo+o,base*(carregou?1.45:1),false,{
    fura:Math.min(9,soma(j,"perfurar")+soma(j,"feixe")),paredes:Math.min(50,soma(j,"parede")),saltos:Math.min(5,soma(j,"ricochete")),dividir:!!soma(j,"dividir"),quer:!!soma(j,"guiada"),elementos:[...j.infusões],r:carregou?.19:.11,
  });
  if(soma(j,"meteoroAcerto")>e.rng())campo(e,j,soma(j,"meteoroDuplo")?2.2:1.72,.69,[ELEMENTOS[e.rng()*4|0]],alvo);
  if(soma(j,"lâminaAcerto")>e.rng())campo(e,j,1.85,.42,soma(j,"lâminaElemento")?j.infusões:[],alvo);
  j.cdPulso=e.passo+cadênciaLimiar(j,e.passo)+(carregou?9:0)+(j.estáAndando&&!soma(j,"autônomo")?6:0);j.sinal=e.passo;
  e.eventos.push({tipo:"pulso",x:j.x,y:j.y,dono:j.id});
}
function simularPulsos(e:EstadoLimiar){
  for(const b of e.pulsos){
    if(b.t<=0)continue;
    if(b.quer&&!b.inimigo){
      const próximo=e.monstros.filter(m=>m.vida>0&&!b.acertou.includes(m.id)).sort((x,y)=>perto(x,b)-perto(y,b))[0];
      if(próximo){const d=Math.max(.01,perto(próximo,b));b.vx=b.vx*.91+(próximo.x-b.x)/d*.028;b.vy=b.vy*.91+(próximo.y-b.y)/d*.028;}
    }
    b.x+=b.vx;b.y+=b.vy;b.t--;
    const fx=b.x<0||b.x>LARGURA_LIMIAR,fy=b.y<0||b.y>ALTURA_LIMIAR;
    if(fx||fy){
      if(b.paredes>0&&b.paredes<50){b.paredes--;if(fx)b.vx*=-1;if(fy)b.vy*=-1;b.x=clamp(b.x,.07,LARGURA_LIMIAR-.07);b.y=clamp(b.y,.07,ALTURA_LIMIAR-.07);}
      else {b.t=0;continue;}
    }
    if(b.paredes<50&&e.barreiras.some(o=>o.tipo==="pedra"&&perto(o,b)<o.r-.08)){b.t=0;continue;}
    if(b.inimigo){
      const h=e.jogadores.find(o=>viva(o)&&perto(o,b)<b.r+.28);
      if(h){ferir(e,h,b.dano);b.t=0;}
    }
    if(b.inimigo)continue;
    const m=e.monstros.find(x=>x.vida>0&&!b.acertou.includes(x.id)&&perto(x,b)<raioM(x)+b.r);
    if(!m)continue;
    b.acertou.push(m.id);
    const j=e.jogadores[b.dono];
    if(j){const antes=m.vida;atingir(e,j,m,b.dano,b.elementos,e.rng()<.05+soma(j,"crítico")+(j.frenesi>e.passo?.18:0));
      if(antes>0&&m.vida<=0){
        if(soma(j,"meteoroAbate")>e.rng())campo(e,j,1.85,.80,[ELEMENTOS[e.rng()*4|0]],m);
        if(soma(j,"lâminaAbate")>e.rng())campo(e,j,1.35,.55,soma(j,"lâminaElemento")?j.infusões:[],m);
      }
    }
    e.eventos.push({tipo:"impacto",x:m.x,y:m.y,el:b.elementos[0],r:.40});
    if(b.dividir){b.dividir=false;const a=Math.atan2(b.vy,b.vx);for(const q of [-.52,.52])pulso(e,b,b.dono,a+q,b.dano*.33,false,{acertou:[...b.acertou],elementos:[...b.elementos],t:21});}
    const s=b.saltos>0?e.monstros.find(q=>q.vida>0&&!b.acertou.includes(q.id)&&perto(q,m)<4):undefined;
    if(s){b.saltos--;const d=Math.max(.01,perto(s,b));b.vx=(s.x-b.x)/d*.34;b.vy=(s.y-b.y)/d*.34;b.dano*=.7;}
    else if(b.fura>0)b.fura--;
    else b.t=0;
  }
  e.pulsos=e.pulsos.filter(b=>b.t>0);
}
function consome(e:EstadoLimiar,j:JogadorLimiar,item:"coração"|"elixir"){
  if(item==="coração"){
    curar(e,j,j.teto*(.22+soma(j,"coraçãoCura")));
    if(soma(j,"coraçãoVida")){const n=Math.round(100*soma(j,"coraçãoVida"));j.teto=Math.min(850,j.teto+n);curar(e,j,n);}
    if(soma(j,"coraçãoDano"))j.a.força=Math.min(3,soma(j,"força")+soma(j,"coraçãoDano"));
    return;
  }
  curar(e,j,j.teto*.08);
  if(soma(j,"poçãoEscudo"))j.invulnerável=e.passo+120;
  if(soma(j,"poçãoFrenesi"))j.frenesi=e.passo+360;
  if(soma(j,"poçãoLimpa")){e.pulsos=e.pulsos.filter(p=>!p.inimigo);campo(e,j,4,1.2,[]);}
  if(soma(j,"poçãoLâmina"))campo(e,j,3.2,1.25,soma(j,"lâminaElemento")?j.infusões:[]);
  for(const el of j.elixires)campo(e,j,2.45,1.15,[el]);
}
export function passoLimiar(e:EstadoLimiar,entradas:Entrada[]){
  e.eventos=[];if(e.fase==="fim")return;
  e.passo++;
  if(e.fase==="ofertas"){
    for(const j of e.jogadores){
      const o=e.ofertas[j.id];if(!o)continue;
      const n=entradas[j.id];const a=!!n?.a,b=!!n?.b;
      if(b&&!j.bAntes)j.índice=(j.índice+1)%3;
      if((a&&!j.aAntes)||j.bot&&e.passo>=e.fimEm-410||e.passo>=e.fimEm)aplicarCartaLimiar(e,j,o.cartas[j.bot?e.rng()*3|0:j.índice]);
      j.aAntes=a;j.bAntes=b;
    }
    if((!Object.keys(e.ofertas).length && e.modo!=="arena") || e.passo>=e.fimEm)entrar(e);
    return;
  }
  if(e.fase!=="batalha")return;
  e.stageTimer++;
  if(e.relógio>0)e.relógio--;
  for(const j of e.jogadores){
    if(!viva(j)){
      if(e.modo!=="arena"&&e.jogadores.some(k=>viva(k)&&perto(k,j)<1.16)){
        j.resgate++;if(j.resgate>=110){j.hp=Math.round(j.teto*.36);j.invulnerável=e.passo+135;nota(e,j,"De pé!",j.id);}
      }else j.resgate=Math.max(0,j.resgate-2);
      continue;
    }
    const t=entradas[j.id],a=!!t?.a,b=!!t?.b;
    const próximo=e.monstros.reduce<MonstroLimiar|undefined>((melhor,m)=>
      m.vida>0&&(!melhor||perto(j,m)<perto(j,melhor))?m:melhor,undefined);
    if(e.ofertas[j.id]){
      const o=e.ofertas[j.id];
      if(b&&!j.bAntes)j.índice=(j.índice+1)%3;
      if((a&&!j.aAntes)||j.bot)aplicarCartaLimiar(e,j,o.cartas[j.bot?e.rng()*3|0:j.índice]);
    }
    const d=t?.direcao?DIRECOES[t.direcao]:[0,0];
    let dx=clamp(t?.eixoX??d[0],-1,1),dy=clamp(t?.eixoY??d[1],-1,1);
    if(j.bot&&próximo){
      const dist=perto(j,próximo);
      const aliado=e.modo==="arena"?undefined:e.jogadores.find(o=>!viva(o)&&perto(j,o)<4.5);
      const alvo=aliado??próximo,d0=Math.max(.01,perto(j,alvo));
      const avança=aliado?(d0>1?.82:0):dist<2.65?-.87:dist>5.6?.78:0;
      const desvio=aliado?0:Math.sin((e.passo+j.id*31)/25)*.43;
      dx=(alvo.x-j.x)*avança/d0-(alvo.y-j.y)*desvio/d0;
      dy=(alvo.y-j.y)*avança/d0+(alvo.x-j.x)*desvio/d0;
    }
    const den=Math.max(1,Math.hypot(dx,dy));dx/=den;dy/=den;
    j.estáAndando=Math.abs(dx)+Math.abs(dy)>.11;
    j.cargasEsquiva??=2;
    if(j.cargasEsquiva<2&&e.passo>=j.dashCd){j.cargasEsquiva++;j.dashCd=e.passo+150;}
    if(b&&!j.bAntes&&!e.ofertas[j.id]&&j.estáAndando&&j.cargasEsquiva>0&&e.passo>=j.dashAte){
      if(j.cargasEsquiva===2)j.dashCd=e.passo+150;
      j.cargasEsquiva--;j.dashAte=e.passo+8;j.dashX=dx;j.dashY=dy;j.invulnerável=Math.max(j.invulnerável,e.passo+11);
    }
    if(j.dashAte>e.passo){dx=j.dashX*2.6;dy=j.dashY*2.6;j.estáAndando=true;}
    const lento=e.barreiras.some(o=>o.tipo==="lago"&&perto(o,j)<o.r)&&soma(j,"passo")<.2?.61:1;
    const v=.089*Math.max(.4,lento*(1+Math.min(1,soma(j,"passo"))));
    mover(e,j,dx*v,dy*v,clamp(.29+soma(j,"gigante")*.04-soma(j,"pequeno")*.11,.19,.46));
    j.passoParado=j.estáAndando?0:Math.min(400,j.passoParado+1);
    j.aAntes=a;j.bAntes=b;
    if(próximo&&e.passo>=j.cdPulso)ataque(e,j,próximo);
    if(j.estáAndando&&soma(j,"trilha")&&(e.passo+j.id*3)%19===0)campo(e,j,.95,.22,["brasa"]);
    if(soma(j,"vento")&&(e.passo+j.id*9)%142===0)campo(e,j,2.5,.56,[]);
    if(soma(j,"meteoro")&&próximo&&(e.passo+j.id*17)%171===0)campo(e,j,soma(j,"meteoroChoque")?2.72:1.8,1.78,[ELEMENTOS[e.rng()*4|0]],próximo);
    if(soma(j,"lâmina")&&próximo&&(e.passo+j.id*9)%95===0)campo(e,j,1.2,.71*(1+soma(j,"lâminaForte"))*(1+soma(j,"lâminaDobro")),soma(j,"lâminaElemento")?j.infusões:[],próximo);
    if(soma(j,"recupera")&&j.hp<j.teto*.33&&e.passo%98===0)curar(e,j,j.teto*.053);
    j.familiares.forEach((f,i)=>{
      if(!próximo||(e.passo+j.id*27+i*21)%Math.max(25,56-Math.round(soma(j,"familiarRápido")*30))!==0)return;
      const el=ELEMENTOS.includes(f as Elemento)?[f as Elemento]:[];
      campo(e,j,.9+(f==="prisma"?.47:0),.54*(1+soma(j,"familiarForte"))*(f==="eco"?1+.20*soma(j,"familiarMulti"):1),el,próximo);
    });
    j.órbitas.forEach((f,i)=>{
      if((e.passo+i*2+j.id)%14!==0)return;
      const angle=e.passo*.047+i*Math.PI*2/Math.max(1,j.órbitas.length),p={x:j.x+Math.cos(angle)*1.32,y:j.y+Math.sin(angle)*1.32};
      const el=ELEMENTOS.includes(f as Elemento)?[f as Elemento]:[];
      if(f==="cura"&&e.monstros.some(m=>m.vida>0&&perto(p,m)<.6))curar(e,j,j.teto*.018);
      campo(e,j,soma(j,"teia")?.74:.57,.43*(1+soma(j,"luaForte")),el,p);
    });
  }
  for(const m of e.monstros)if(m.vida>0){
    const alvo=e.jogadores.filter(viva).sort((a,b)=>perto(a,m)-perto(b,m))[0];if(!alvo)break;
    if(m.dot.y>e.passo&&e.passo%24===0)atingir(e,e.jogadores[m.fase]??alvo,m,m.dot.x,[],false);
    if(m.vida<=0||m.frio>e.passo)continue;
    const dist=Math.max(.02,perto(alvo,m));let v=(m.tipo==="vesper"?.069:m.tipo==="colosso"?.039:.044)*(1+Math.min(.28,e.andar*.022));
    if(soma(alvo,"lentidão")&&dist<3.2)v*=.58;
    if(soma(alvo,"aura")&&dist<2.2){m.marca=e.passo+23;if(e.passo%22===0)atingir(e,alvo,m,potênciaLimiar(alvo,e.passo,false)*.37,[],false);}
    if(dist>(m.tipo==="vigia"?4.7:.34)){
      const heading=Math.atan2(alvo.y-m.y,alvo.x-m.x);
      let andou=false;
      for(const giro of [0,.63,-.63,1.32,-1.32,2.23,-2.23]) {
        const x=m.x,y=m.y;mover(e,m,Math.cos(heading+giro)*v,Math.sin(heading+giro)*v,raioM(m)*.7);
        if(Math.hypot(m.x-x,m.y-y)>v*.25){andou=true;break;}
      }
      if(!andou&&e.passo%100===0)m.proximo=e.passo;
    }
    if(e.passo>=m.proximo){
      const fúria=m.tipo==="colosso"&&m.vida<m.max*.5;
      m.proximo=e.passo+(m.tipo==="colosso"?(fúria?66:95):m.tipo==="vigia"?125:45);
      if(dist<raioM(m)+.42)ferir(e,alvo,m.tipo==="colosso"?25:12);
      if((m.tipo==="vigia"||m.tipo==="colosso")&&dist<12){
        const ângulo=Math.atan2(alvo.y-m.y,alvo.x-m.x);
        const espalha=fúria?[-.94,-.67,-.33,0,.33,.67,.94]:m.tipo==="colosso"?[-.67,-.33,0,.33,.67]:[0];
        for(const o of espalha)pulso(e,m,-1,ângulo+o,m.tipo==="colosso"?19:12,true);
      }
    }
  }
  simularPulsos(e);
  e.monstros=e.monstros.filter(x=>x.vida>0);
  e.itens=e.itens.filter(item=>{if(item.até<=e.passo)return false;const j=e.jogadores.find(p=>viva(p)&&perto(item,p)<.67);if(!j)return true;consome(e,j,item.tipo);return false;});
  if(e.modo==="arena"){
    if(!e.jogadores.some(viva)||e.relógio<=0||!e.monstros.length) {
      if(e.andar>=e.limite||!e.jogadores.some(viva)){terminar(e,true);return;}
      iniciarAndar(e);
    }
    return;
  }
  if(!e.jogadores.some(viva)){terminar(e,false);return;}
  if((e.modo==="surto"||e.modo==="selo")&&e.relógio>0&&e.stageTimer%130===0&&e.monstros.length<20)nascer(e,e.andar%3===0?"vigia":"vesper");
  const fim=e.modo==="surto"?e.relógio<=0&&(!seráChefe(e)||!e.monstros.some(m=>m.tipo==="colosso")):
    e.modo==="selo"?e.favor>=2+e.jogadores.length*2&&(!seráChefe(e)||!e.monstros.some(m=>m.tipo==="colosso")):!e.monstros.length;
  if(fim||e.modo==="selo"&&!e.monstros.length&&e.relógio<=0){if(e.limite>0&&e.andar>=e.limite)terminar(e,true);else iniciarAndar(e);}
}
function terminar(e:EstadoLimiar,v:boolean){
  e.fase="fim";e.vitória=v;
  e.resultado=v?e.jogadores.reduce((a,b)=>b.pontos>a.pontos?b:a).id:null;
}


export function quadroLimiar(e:EstadoLimiar,para:number){
  return serializar({
    ...e,rng:undefined,
    jogadores:e.jogadores.map(j=>({id:j.id,x:j.x,y:j.y,hp:j.hp,teto:j.teto,nível:j.nível,xp:j.xp,pontos:j.pontos,abates:j.abates,escudo:j.escudo,estáAndando:j.estáAndando,sinal:j.sinal,miraX:j.miraX,miraY:j.miraY,dashAte:j.dashAte,cargasEsquiva:j.cargasEsquiva,órbitas:j.órbitas,cartas:j.id===para?j.cartas:[],índice:j.id===para?j.índice:0,resgate:j.resgate,quedouEm:j.quedouEm})),
    monstros:e.monstros.map(m=>({id:m.id,tipo:m.tipo,x:m.x,y:m.y,vida:m.vida,max:m.max,frio:m.frio})),
    ofertas:e.ofertas[para]?{[para]:e.ofertas[para]}:{},
    pulsos:undefined,
    pulsosCompactos:e.pulsos.map(p=>[Math.round(p.x*100),Math.round(p.y*100),Math.round(p.vx*100),Math.round(p.vy*100),Math.round(p.r*100),p.inimigo?1:0,p.elementos[0]?ELEMENTOS.indexOf(p.elementos[0])+1:0]),
    eventos:[],
  });
}

type QuadroParcial = EstadoLimiar & { pulsosCompactos?: unknown };
export function expandirQuadroLimiar(d:unknown):EstadoLimiar|null{
  const s=d as QuadroParcial|null;
  if(!s||!Array.isArray(s.jogadores)||s.jogadores.length>8||!s.ofertas||!Array.isArray(s.pulsosCompactos)||s.pulsosCompactos.length>315)return null;
  const compactos=s.pulsosCompactos;
  if(compactos.some(a=>!Array.isArray(a)||a.length!==7||!a.every(v=>Number.isInteger(v)&&Math.abs(v)<10000)))return null;
  const pulsos=compactos.map((a,id)=>({
    id, x:a[0]/100,y:a[1]/100,vx:a[2]/100,vy:a[3]/100,r:a[4]/100,inimigo:a[5]===1,elementos:a[6]>=1&&a[6]<=4?[ELEMENTOS[a[6]-1]]:[],
    sx:0,sy:0,dono:-1,dano:0,t:0,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],
  }));
  return {...s,pulsos};
}

import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { CARTA_LIMIAR, COR_EL, COR_RARIDADE, RARIDADE_LIMIAR } from "@/react-app/utils/games/cartasLimiar";
import { ALTURA_LIMIAR as H,LARGURA_LIMIAR as W,criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,próximoNível,COR_FONTE_LIMIAR,TÍTULO_FONTE,type BiomaLimiar,type EstadoLimiar,type ModoLimiar,type JogadorLimiar } from "@/react-app/utils/games/limiar";
import { CORES_JOGADORES } from "../../central/sprites";
import { som } from "../../audio/sintetizador";
import { criarCenaLimiar,PALETA_LIMIAR } from "./CenaLimiar";
import {pintarAvatarPintado2d} from "./avatarPintado2d";
import {PELES} from "@/react-app/utils/avatar";

function cartão(texto:string){
  const d=document.createElement("div");d.textContent=texto;return d;
}
export function criarMotorLimiar(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoLimiar,bioma:BiomaLimiar,g:GanchosMotor):MotorJogo {
  const palco=document.createElement("div");palco.style.cssText="position:relative;overflow:hidden;border-radius:12px;background:#101f23;flex:none;box-shadow:0 7px 34px #030b19";
  const cv=document.createElement("canvas");cv.setAttribute("aria-label","Arena de Arqueiros");cv.style.cssText="position:relative;display:block";
  const fundo = document.createElement("div");
  fundo.setAttribute("aria-hidden","true");
  fundo.style.cssText="position:absolute;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse at 50% 36%,#32525caa 0%,#09182733 62%,transparent 90%)";
  const faixaMobile=document.createElement("div");
  faixaMobile.style.cssText="position:absolute;inset:58px 20px auto;pointer-events:none;display:none;text-align:center;color:#c8e2dd;font:12px system-ui;text-shadow:0 4px 12px #031c27";
  const tag=cartão("RECOMP 01 · NORD GAMES");tag.style.cssText="color:#ffd59b;letter-spacing:.22em;font-size:9px;font-weight:800";
  const nome=cartão(nomeJogo("limiar"));nome.style.cssText="font:900 clamp(21px,7.8vw,38px)/1.05 system-ui;color:#effaf4;margin:5px 0 7px;text-wrap:balance";
  const dados=cartão("");dados.style.cssText="color:#9fd9ca;font-size:10px;letter-spacing:.065em";
  faixaMobile.append(tag,nome,dados);
  palco.append(cv);caixa.append(fundo,faixaMobile,palco);
  const ctx=cv.getContext("2d")!;
  const cena=criarCenaLimiar(palco,cv,bioma,CORES_JOGADORES,undefined,1,vagas.map(v=>v.avatar)),tema=PALETA_LIMIAR[bioma];
  const dock=document.createElement("section");dock.setAttribute("aria-label","Escolha de evolução");
  dock.style.cssText="position:absolute;inset:auto 12px 8px;z-index:2;padding:8px 9px;border-radius:12px;background:#0b1929f3;border:1px solid #6c9faaa0;display:none;color:white;font:12px system-ui;box-shadow:0 8px 22px #0008";
  const barra=cartão("");barra.style.cssText="font-weight:850;color:#d4f7ee;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center";
  const opções=document.createElement("div");opções.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px";
  dock.append(barra,opções);palco.append(dock);
  const privada=vagas.findIndex(v=>v.privada),local=vagas.findIndex(v=>!v.bot&&v.controle===undefined&&v.gamepad===undefined);
  const próprio=privada>=0?privada:local>=0?local:0;
  let e:EstadoLimiar|null=null,tempo=0,w=0,h=0,u=1,dpr=1,visual=false,recebendo=false;
  let pendentes:EstadoLimiar["eventos"]=[], escolha:string|null=null, chave="", últimosTitulos="";
  const correções:{x:number;y:number;r:number;c:string;t:number}[]=[];
  const textos:{x:number;y:number;texto:string;t:number}[]=[];
  function redimensionar(){
    u=Math.max(.1,Math.min((caixa.clientWidth-8)/W,(caixa.clientHeight-8)/H));
    w=W*u;h=H*u;
    const retrato=caixa.clientHeight>caixa.clientWidth*1.38 && caixa.clientHeight-h>185;
    fundo.style.display=faixaMobile.style.display=retrato?"block":"none";
    dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+"px";cv.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  redimensionar();
  function mostrarOferta(s:EstadoLimiar) {
    const o=s.ofertas[próprio], j=s.jogadores[próprio];
    if(!o||!j||s.fase==="fim"){if(chave){dock.style.display="none";chave="";}return;}
    const t=TÍTULO_FONTE[o.fonte]+(o.fonte==="ônus"?" · custa vida máxima":"")+" · A escolhe / B alterna";
    if(t!==últimosTitulos){barra.textContent=t;barra.style.color=COR_FONTE_LIMIAR[o.fonte];últimosTitulos=t;}
    const key=""+o.id+":"+j.índice+":"+recebendo;
    if(key===chave)return;
    chave=key;dock.style.display="block";
    opções.replaceChildren(...o.cartas.map((id,i)=>{
      const c=CARTA_LIMIAR[id],b=document.createElement("button"), cor=COR_RARIDADE[c.raro];
      b.type="button";b.setAttribute("aria-pressed",String(i===j.índice));
      b.style.cssText=`min-height:48px;text-align:left;padding:5px;border:1px solid ${i===j.índice?cor:"#4a5d6e"};border-radius:7px;background:${i===j.índice?"#223747":"#132437"};color:#d6e8f1;line-height:1.15;cursor:${recebendo?"default":"pointer"};overflow-wrap:anywhere`;
      const nome=cartão(c.nome);nome.style.cssText=`font-size:clamp(9px,1.3vw,14px);font-weight:850;color:${cor}`;
      const rar=cartão(RARIDADE_LIMIAR[c.raro]);rar.style.cssText="font-size:8px;text-transform:uppercase;letter-spacing:.055em;margin:2px 0";
      const regra=cartão(c.texto);regra.style.cssText="font-size:clamp(8px,1.05vw,11px);color:#d7e2ed";
      b.append(nome,rar,regra);b.disabled=recebendo;
      b.onclick=()=>{if((g.entradaAtiva?.()??true)&&!recebendo)escolha=id;};
      return b;
    }));
  }
  function efeito(ev:EstadoLimiar["eventos"][number]){
    if(ev.tipo==="queda"){if(typeof ev.dono==="number")g.morte(ev.dono);som.morte();}
    if(ev.tipo==="pulso"&&ev.dono===próprio&&tempo%1>.27)som.clique();
    if(ev.tipo==="cura"&&ev.dono===próprio)som.powerup();
    if(ev.tipo==="nota"&&ev.texto&&textos.length<32)textos.push({x:ev.x,y:ev.y,texto:ev.texto,t:0});
    if((ev.tipo==="impacto"||ev.tipo==="abate")&&correções.length<105)correções.push({x:ev.x,y:ev.y,r:ev.r??.47,c:ev.el?COR_EL[ev.el]:ev.tipo==="abate"?"#d2f9b9":"#eac987",t:0});
  }
  function disco(x:number,y:number,r:number,c:string){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x*u,y*u,Math.max(.5,r*u),0,Math.PI*2);ctx.fill();}
  function fallback(s:EstadoLimiar){
    ctx.fillStyle=tema.fundo;ctx.fillRect(0,0,w,h);ctx.strokeStyle=tema.escuro;
    for(let x=0;x<W;x++)for(let y=0;y<H;y++)ctx.strokeRect(x*u,y*u,u,u);
    for(const a of s.barreiras)disco(a.x,a.y,a.r,a.tipo==="lago"?tema.luz:tema.escuro);
    for(const m of s.monstros){disco(m.x,m.y,m.tipo==="colosso"?.81:m.tipo==="vigia"?.46:.31,m.tipo==="colosso"?"#e989a5":m.tipo==="vesper"?"#83dfd6":"#b5bc74");disco(m.x-.095,m.y-.09,.045,"#fff2c2");disco(m.x+.095,m.y-.09,.045,"#fff2c2");}
    for(const j of s.jogadores){const avatar=vagas[j.id]?.avatar,tiro=s.passo-(j.sinal??0);pintarAvatarPintado2d(ctx,j.x,j.y,u,j.miraX??1,{tempo:tempo+j.id*.11,andando:j.estáAndando&&j.hp>0,estalo:j.sinal&&tiro>=0&&tiro<12?1-tiro/12:0,esquivando:(j.dashAte??0)>s.passo,caido:j.hp<=0},avatar?PELES[avatar.pele]:undefined,CORES_JOGADORES[j.id%8]);}
    for(const b of s.pulsos)disco(b.x,b.y,b.r,b.inimigo?"#ff95ab":b.elementos[0]?COR_EL[b.elementos[0]]:"#fae4a5");
    for(const i of s.itens)disco(i.x,i.y,.14,i.tipo==="coração"?"#a1ffb4":"#daa1ff");
    for(const f of correções){
      ctx.strokeStyle=f.c;ctx.globalAlpha=Math.max(0,1-f.t*2.4);ctx.beginPath();ctx.arc(f.x*u,f.y*u,Math.max(1,f.r*u*(.3+f.t*2.8)),0,Math.PI*2);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  function ponto(x:number,y:number,z:number){return visual&&cena?cena.ponto(x,y,z,w,h):{x:x*u,y:(y-z*.78)*u};}
  function hud(s:EstadoLimiar,j:JogadorLimiar){
    const compacto=w<520, marg=compacto?5:10, alt=compacto?27:36;
    ctx.fillStyle="#091522e8";ctx.fillRect(0,0,w,alt);
    const rot=s.modo==="arena"?"Arena":s.modo==="surto"?"Surto":s.modo==="selo"?"Selo":"Expedição";
    ctx.textBaseline="middle";ctx.textAlign="left";ctx.font=`900 ${compacto?10:13}px system-ui`;
    ctx.fillStyle=tema.luz;ctx.fillText(rot+"  "+s.andar+(s.limite?"/"+s.limite:""),marg,alt/2,w*.33);
    if(s.modo==="selo"||s.modo==="surto"||s.modo==="arena"){
      ctx.textAlign="center";ctx.fillStyle=tema.ouro;
      ctx.fillText(s.modo==="selo"?"Ecos "+s.favor+"/"+(2+s.jogadores.length*2):Math.ceil(s.relógio/60)+"s",w/2,alt/2,w*.25);
    }
    if(s.fase==="ofertas"){
      ctx.textAlign="center";ctx.fillStyle="#f3d998";
      ctx.fillText(Math.max(0,Math.ceil((s.fimEm-s.passo)/60))+"s",w*.53,alt/2,w*.20);
    }
    const vida=Math.ceil(j.hp);
    ctx.textAlign="right";ctx.fillStyle="#e9fbf6";ctx.fillText(`Nv.${j.nível} • ${vida}/${j.teto} · Esquiva ${j.cargasEsquiva??2}/2`,w-marg,alt/2,w*.36);
    ctx.fillStyle=tema.luz;ctx.fillRect(w*.68,alt-4,w*.32*Math.min(1,j.xp/próximoNível(j)),3);
    const colosso=s.monstros.find(m=>m.tipo==="colosso");
    if(colosso) {
      ctx.fillStyle="#101b29d9";ctx.fillRect(w*.22,alt+3,w*.56,15);
      ctx.fillStyle="#f793ac";ctx.fillRect(w*.23,alt+11,w*.54*Math.max(0,colosso.vida/colosso.max),4);
      ctx.textAlign="center";ctx.font="800 8px system-ui";ctx.fillStyle="#fff2f5";ctx.fillText("GUARDIÃO DO LIMIAR",w/2,alt+7);
    }
    for(const a of s.jogadores){
      const comp=.82*u,{x,y}=ponto(a.x,a.y,.85);
      ctx.fillStyle="#121e29bb";ctx.fillRect(x-comp*.5,y,comp,3);
      ctx.fillStyle=a.hp>0?CORES_JOGADORES[a.id%8]:"#f5a3b2";
      ctx.fillRect(x-comp*.5,y,comp*(a.hp>0?Math.max(0,a.hp/a.teto):Math.min(1,a.resgate/110)),3);
      if(a.id===próprio||a.hp<=0){
        ctx.font=`800 ${Math.max(8,u*.34)}px system-ui`;ctx.textAlign="center";ctx.fillStyle="#edfdf6";ctx.fillText(a.hp>0?"P"+(a.id+1):"+",x,y-6);
      }
    }
    for(const m of s.monstros)if(m.tipo!=="colosso"&&m.vida<m.max){
      const {x,y}=ponto(m.x,m.y,.72);ctx.fillStyle="#231727aa";ctx.fillRect(x-.36*u,y,u*.72,2);ctx.fillStyle="#ed93a6";ctx.fillRect(x-.36*u,y,u*.72*Math.max(0,m.vida/m.max),2);
    }
    for(const a of textos){ctx.font=`850 ${Math.max(9,u*.43)}px system-ui`;ctx.textAlign="center";ctx.fillStyle="#e0fce7";ctx.globalAlpha=Math.max(0,1-a.t/1.35);const {x,y}=ponto(a.x,a.y,.75);ctx.strokeStyle="#15231a";ctx.lineWidth=3;ctx.strokeText(a.texto,x,y-a.t*u,w*.85);ctx.fillText(a.texto,x,y-a.t*u,w*.85);}
    ctx.globalAlpha=1;
  }
  return {
    slot:criarSlotNativo("limiar",[modo,bioma],vagas,()=>({estado:e,tempo}),n=>{e=n.estado;tempo=n.tempo;pendentes=[];escolha=null;chave="";correções.length=0;textos.length=0;}),
    iniciarRodada(){e=criarLimiar({modo,bioma,semente:Math.random()*2147483647|0,bots:vagas.map(v=>v.bot)});pendentes=[];correções.length=0;textos.length=0;escolha=null;chave="";},
    passo(entradas){
      if(!e)return null;
      const j=e.jogadores[próprio],o=e.ofertas[próprio];
      if(escolha&&o?.cartas.includes(escolha)&&j){aplicarCartaLimiar(e,j,escolha);som.moeda();}
      escolha=null;passoLimiar(e,entradas);
      e.eventos.forEach(efeito);
      if(pendentes.length<88)pendentes.push(...e.eventos.filter(ev=>ev.tipo!=="pulso").slice(0,88-pendentes.length));
      return e.fase==="fim"?{vencedor:e.resultado,pontos:e.jogadores.map(j=>j.pontos),definitiva:true}:null;
    },
    desenhar(_a,dt){
      if(!e)return;
      tempo+=dt;
      ctx.clearRect(0,0,w,h);
      for(let k=correções.length-1;k>=0;k--)if((correções[k].t+=dt)>.34)correções.splice(k,1);
      for(let k=textos.length-1;k>=0;k--)if((textos[k].t+=dt)>1.35)textos.splice(k,1);
      visual=cena?.desenhar(e,tempo,w,h,dpr,correções)??false;
      if(!visual)fallback(e);
      if(cv.dataset.visual!==(visual?"3d":"2d"))cv.dataset.visual=visual?"3d":"2d";
      const j=e.jogadores[próprio];if(j)hud(e,j);
      const linha=PALETA_LIMIAR[bioma].nome+"  ·  "+e.andar+(e.limite?"/"+e.limite:"")+(e.ofertas[próprio]?"  ·  ESCOLHA UMA CARTA":"  ·  ATAQUE AUTOMÁTICO");
      if(dados.textContent!==linha)dados.textContent=linha;
      mostrarOferta(e);
    },
    placar(){return e?{tempo:Math.floor(e.passo/60),alerta:e.jogadores.some(j=>j.hp<=0),jogadores:e.jogadores.map(j=>({vivo:j.hp>0,texto:j.hp>0?`Nv. ${j.nível} · ${j.pontos} pts`:"Aguardando aliado"}))}:{tempo:0,jogadores:[]};},
    redimensionar,
    destruir(){cena?.destruir();palco.remove();fundo.remove();faixaMobile.remove();},
    quadro(para){return e?quadroLimiar(e,para):null;},
    tirarEventos(){const l=pendentes.map(x=>serializar(x));pendentes=[];return l;},
    aplicar(d,events){const v=expandirQuadroLimiar(desserializar(d));if(!v)return;recebendo=true;if(e&&v.passo<e.passo){correções.length=0;textos.length=0;chave="";}e=v;for(const a of events){const ev=desserializar(a) as EstadoLimiar["eventos"][number]|null;if(ev&&typeof ev.tipo==="string")efeito(ev);}},
  };
}

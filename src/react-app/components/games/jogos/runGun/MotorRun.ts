import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarEstadoRun, entradaRun, passoRun, ROTULOS_RUN, RUN_VERSAO, NAVES_RUN, pressaoRun, estrelasRun, type NaveTipoRun, type EstadoRun, type FaseRun, type ModoRun } from "@/react-app/utils/games/runGun";
import { comboHudRun, rotuloHudRun } from "./hudRun";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { aplicarQuadroRun, quadroRun } from "@/react-app/utils/games/espelhoRun";
import { CORES_JOGADORES } from "../../central/sprites";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { escalaPorOrcamento } from "../../render/nordRender";
import { CLIMAS_RUN, pixelsNuvemRun, NUVEM_LARGURA_RUN, NUVEM_ALTURA_RUN } from "./climaRun";
import { AERONAVE, ASA_HOSTIL, NAU, criarVisualRun3d } from "./VisualRun3d";

const lerp = (a:number,b:number,t:number) => a+(b-a)*t;
const PONTOS = Array.from({length:82},(_,i)=>({x:((i*1217+73)%997)/997,y:((i*347+19)%991)/991,t:1+(i%4),a:.11+i%7*.048}));
const nuvens = Array.from({length:24},(_,i)=>({x:((i*313+67)%887)/887,y:((i*151+53)%779)/779,s:.15+i%7*.073,camada:i<16?0:1,variante:i%4 as 0|1|2|3,espelho:i%3===0?-1:1,inclinacao:((i*7)%9-4)*.075}));

export function criarMotorRun(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoRun, faseRun: FaseRun, _g: GanchosMotor,nave?: NaveTipoRun): MotorJogo {

  const fundo = document.createElement("canvas"), tela = document.createElement("canvas");
  const bg = fundo.getContext("2d")!, ctx = tela.getContext("2d")!;
  const brumas = new Map<FaseRun, readonly HTMLCanvasElement[]>();
  function atlas(fase: FaseRun) {
    const cache = brumas.get(fase); if (cache) return cache;
    const texturas = ([0, 1, 2, 3] as const).map(variante => {
      const c=document.createElement("canvas"); c.width=NUVEM_LARGURA_RUN; c.height=NUVEM_ALTURA_RUN;
      const g=c.getContext("2d")!, imagem=g.createImageData(c.width,c.height);
      imagem.data.set(pixelsNuvemRun(fase,variante)); g.putImageData(imagem,0,0); return c;
    });
    brumas.set(fase,texturas); return texturas;
  }
  const estilo = "position:absolute;inset:0;margin:auto;pointer-events:none;";
  fundo.style.cssText = estilo;
  fundo.setAttribute("aria-hidden","true");
  tela.style.cssText = estilo + "z-index:2;";
  tela.setAttribute("aria-label","1945 · Câmera de voo");
  caixa.append(fundo,tela);
  const visual = criarVisualRun3d(caixa,vagas.length);
  let w=1,h=1,estado:EstadoRun|null=null,anterior:EstadoRun|null=null;
  let tinta:CanvasGradient | null = null, halo:CanvasGradient | null = null, ultimaFase:FaseRun|null = null;
  const ro = new ResizeObserver(redimensionar); ro.observe(caixa);
  function redimensionar() {
    const maxH=Math.max(1,caixa.clientHeight), maxW=Math.max(1,caixa.clientWidth);
    // No celular a câmera usa toda a altura em retrato. Em paisagem, o corredor
    // continua vertical (sem esticar os modelos); o cenário se estende nas laterais.
    w=Math.min(maxW,maxH*.85); h=maxH;
    for (const [c,k] of [[fundo,bg],[tela,ctx]] as const) {
      // HUD mantém orçamento maior que o cenário, sem mudar a área lógica.
      const dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,c===fundo?1_130_000:2_000_000,c===fundo?1.5:2);
      c.width=Math.max(1,Math.floor(w*dpr)); c.height=Math.max(1,Math.floor(h*dpr));
      c.style.width=w+"px"; c.style.height=h+"px";
      k.setTransform(c.width/w,0,0,c.height/h,0,0);
    }
    tinta=null;halo=null; visual?.redimensionar(w,h);
  }
  function mapa(e:EstadoRun,t:number) {
    const tema=CLIMAS_RUN[e.fase];
    if (!tinta || ultimaFase !== e.fase) {
      tinta=bg.createLinearGradient(w*.2,0,w*.85,h);
      caixa.style.background = `radial-gradient(ellipse at center, ${tema.alto}, ${tema.baixo} 75%)`;
      tinta.addColorStop(0,tema.alto); tinta.addColorStop(.40,tema.meio); tinta.addColorStop(1,tema.baixo);
      const hx=e.fase==="ferrovia"?w*.76:w*.24;
      halo=bg.createRadialGradient(hx,h*.23,0,hx,h*.23,h*.75);
      halo.addColorStop(0,tema.halo+"65");halo.addColorStop(.38,tema.halo+"24");halo.addColorStop(1,tema.halo+"00");
      ultimaFase=e.fase;
    }
    bg.fillStyle=tinta; bg.fillRect(0,0,w,h);if(halo){bg.fillStyle=halo;bg.fillRect(0,0,w,h);}
    if(e.fase==="ferrovia") {
      for(const camada of [0,1]) for(const lado of [-1,1]){
        bg.fillStyle=camada===0?"#724758":"#342337"; bg.beginPath(); const x=lado===-1?0:w;
        bg.moveTo(x,0);
        for(let y=0;y<=h+16;y+=16) bg.lineTo(x-lado*w*((camada===0?.19:.11)+.065*Math.sin((y/h-t*(.0007+camada*.0007))*9+camada)+.032*Math.sin((y/h-t*.0014)*24)),y);
        bg.lineTo(x,h+16); bg.fill();
      }
    }
    if(e.fase==="fortaleza") {
      bg.fillStyle="#202941";bg.fillRect(w*.18,0,w*.64,h);
      bg.fillStyle="#303c57";bg.fillRect(w*.22,0,w*.56,h);
      bg.fillStyle="#8291a3";bg.globalAlpha=.28;
      for(let i=0;i<9;i++){const y=((i/9+t*.0019)%1)*h;bg.fillRect(w*.23,y,w*.54,2);bg.fillRect(w*.49,y,w*.02,h*.039);}
      bg.globalAlpha=.36;bg.fillStyle=tema.brilho;
      for(const x of [.20,.80])for(let i=0;i<6;i++){const y=((i/6+t*.0019)%1)*h;bg.fillRect(w*x-1,y,3,Math.max(3,h*.018));}
      bg.globalAlpha=1;
    }
    bg.fillStyle=tema.brilho;
    for(const p of PONTOS){
      bg.globalAlpha=p.a; const y=((p.y+t*(.0011+p.t*.00022))%1)*h;
      bg.fillRect(p.x*w,y,Math.max(1,w*.003),Math.min(10,p.t*2));
    }
    const texturas=atlas(e.fase);
    for(const [i,c] of nuvens.entries()){
      const x=c.x*w,y=(((c.y+t*(c.camada?.00078:.00032))%1.45)-.23)*h;
      const largura=w*c.s*(c.camada?1.24:1),altura=largura*.50;
      bg.globalAlpha=(c.camada?.27:.21)+(i%4)*.025;
      bg.save();bg.translate(x,y);bg.rotate(c.inclinacao);bg.scale(c.espelho,1);
      bg.drawImage(texturas[c.variante],-largura*.5,-altura*.5,largura,altura);bg.restore();
    }
    bg.globalAlpha=1;
    bg.strokeStyle="#b9dfec55";bg.strokeRect(.5,.5,w-1,h-1);
  }

  function silhueta(x:number,y:number,r:number,hostil:boolean,nau:boolean,cor:string,t:number,giro=0) {
    const forma=nau?NAU:hostil?ASA_HOSTIL:AERONAVE;
    ctx.save(); ctx.translate(x,y); ctx.rotate((hostil?Math.PI:0)+giro*.22); ctx.scale(r,r);
    ctx.fillStyle=hostil?"#ff8a63":"#8bf2ff";
    for(const s of [-1,1]) {ctx.beginPath();ctx.moveTo(s*.24,-.02);ctx.lineTo(s*.36,.60);ctx.lineTo(s*.24,1.46+Math.sin(t*.48+s)*.20);ctx.lineTo(s*.13,.61);ctx.fill();}
    ctx.beginPath();forma.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();
    ctx.fillStyle=hostil?"#512b39":"#becfd5";ctx.strokeStyle="#f3e7c7";ctx.lineWidth=.063;ctx.fill();ctx.stroke();
    ctx.fillStyle=cor;ctx.beginPath();ctx.moveTo(0,-.89);ctx.lineTo(.24,.24);ctx.lineTo(.14,.68);ctx.lineTo(-.14,.68);ctx.lineTo(-.24,.24);ctx.fill();
    ctx.fillStyle="#17354e";ctx.beginPath();ctx.ellipse(0,-.23,.108,.27,0,0,Math.PI*2);ctx.fill();
    for (const s of [-1,1]) {ctx.fillStyle=cor;ctx.fillRect(s*.59-.07,.22,.14,.25);}
    ctx.restore();
  }
  function desenhar2d(e:EstadoRun,a:number) {
    for(const n of e.inimigos){
      const prev=anterior?.inimigos.find(v=>v.id===n.id)??n;
      silhueta(lerp(prev.x,n.x,a)*w,lerp(prev.y,n.y,a)*h,w*(n.tipo==="nau"?.104:n.tipo==="interceptor"?.052:.038),true,n.tipo==="nau","#ff9b68",e.passo);
    }
    for(const p of e.jogadores) if(p.vivo){
      const v=anterior?.jogadores[p.id]; const ant=v?.vivo?v:p;
      silhueta(lerp(ant.x,p.x,a)*w,lerp(ant.y,p.y,a)*h,w*(p.nave==="raia"?.051:p.nave==="vespa"?.035:.043),false,false,CORES_JOGADORES[p.id%CORES_JOGADORES.length],e.passo,p.inclinacao);
    }
  }
  function hud(e:EstadoRun,a:number) {
    const segundos=Math.ceil(Math.max(0,e.restante)/60);
    const tempo=Math.floor(segundos/60)+":"+String(segundos%60).padStart(2,"0");
    for(const b of e.balas){
      ctx.fillStyle=b.hostil?"#ff9a88":NAVES_RUN[e.jogadores[b.dono]?.nave ?? "falcao"].cor;
      const x=(b.x-b.vx*(1-a))*w,y=(b.y-b.vy*(1-a))*h;
      ctx.fillRect(x-1.5,y-5,3,b.hostil?7:15);ctx.fillStyle=b.hostil?"#fff0bf":"#fff";ctx.fillRect(x-1,y,2,4);
    }
    for(const b of e.bonus){
      ctx.save();ctx.translate(b.x*w,b.y*h);ctx.rotate(Math.PI/4+e.passo*.025);
      ctx.fillStyle=b.tipo==="nivel"?"#68edb8":"#f8c57b";ctx.fillRect(-5,-5,10,10);ctx.strokeStyle="#f9ffef";ctx.strokeRect(-5,-5,10,10);ctx.restore();
    }
    for(const onda of e.pulsos){
      ctx.strokeStyle=CORES_JOGADORES[onda.dono%CORES_JOGADORES.length];ctx.globalAlpha=Math.max(0,1-onda.idade/36);ctx.lineWidth=3;
      ctx.beginPath();ctx.ellipse(onda.x*w,onda.y*h,w*(.027+onda.idade*.013),h*(.027+onda.idade*.013),0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
    }
    for (const [i,p] of e.jogadores.entries()) {
      if(!p.vivo)continue;
      const v=anterior?.jogadores[p.id]; const ant=v?.vivo?v:p;
      const x=lerp(ant.x,p.x,a)*w,y=lerp(ant.y,p.y,a)*h, cor=CORES_JOGADORES[i%CORES_JOGADORES.length];
      if(p.protecao){ctx.strokeStyle=cor;ctx.globalAlpha=.26+Math.sin(e.passo*.14)*.14;ctx.beginPath();ctx.arc(x,y,w*.049,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
      const rotulo=rotuloHudRun(vagas,p.id,w,x), combo=comboHudRun(p,e.passo);
      const ly=Math.min(h-14,y+w*.059+9);
      ctx.font="700 "+(w>=450?11:10)+"px system-ui";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#071328";ctx.fillStyle="#fff";
      ctx.strokeText(rotulo.nome,rotulo.centro,ly,rotulo.maximo);ctx.fillText(rotulo.nome,rotulo.centro,ly,rotulo.maximo);
      ctx.fillStyle="#061220";ctx.fillRect(x-11,ly+3,22,3); ctx.fillStyle=cor;ctx.fillRect(x-11,ly+3,22*p.hp/100,3);
      if(combo.restante>0){ctx.fillStyle="#061220";ctx.fillRect(x-11,ly+8,22,2);ctx.fillStyle="#ffe6a6";ctx.fillRect(x-11,ly+8,22*combo.fracao,2);}
    }
    ctx.fillStyle="#081322e8";ctx.fillRect(0,0,w,57);
    ctx.textAlign="left";ctx.font="700 "+(w<290?9:11)+"px system-ui";ctx.fillStyle="#d2edee";ctx.fillText(ROTULOS_RUN[e.fase].toUpperCase(),10,21,Math.max(45,w-112));
    ctx.textAlign="right";ctx.font="800 14px monospace";ctx.fillStyle="#ffe6a6";ctx.fillText(tempo,w-62,22);
    const lider=e.jogadores.reduce((l,p)=>p.pontos>l.pontos?p:l);
    const combo=comboHudRun(lider,e.passo);
    ctx.textAlign="left";ctx.fillStyle="#f8f9fa";ctx.font="800 15px monospace";
    ctx.fillText(lider.pontos.toLocaleString("pt-BR")+" PTS"+(combo.restante>0?"  ×"+combo.multiplicador+" · "+combo.restante+"s":""),10,44,Math.max(55,w-112));
    ctx.textAlign="right";ctx.fillStyle="#ffc778";ctx.font="800 11px system-ui";
    ctx.fillText("AMEAÇA "+(1+Math.floor(pressaoRun(e.jogadores))),w-58,43);
    const chefe=e.inimigos.find(n=>n.tipo==="nau" && n.y>.026);
    if(chefe){ctx.fillStyle="#20182e";ctx.fillRect(w*.18,59,w*.64,5);ctx.fillStyle="#f9a36f";ctx.fillRect(w*.18,59,w*.64*chefe.hp/chefe.maxHp,5);}
  }

  redimensionar();
  return {
    slot:criarSlotNativo("run",[RUN_VERSAO,modo,faseRun],vagas,()=>({estado}),novo=>{estado=novo.estado;anterior=estado;}),
    iniciarRodada(){
      estado=criarEstadoRun({jogadores:vagas.length,modo,fase:faseRun,seed:Date.now(),bots:vagas.map(v=>v.bot),nave});anterior=estado;
    },
    passo(entradas:Entrada[]){
      if(!estado)return null;
      anterior=estado;
      estado=passoRun(estado,estado.jogadores.map((_,i)=>{
        const a=entradas[i];return entradaRun(a?.direcao??null,a?.eixoX,a?.eixoY,a?.a??false,a?.b??false);
      }));
      for (const p of estado.jogadores) if (!p.vivo && anterior.jogadores[p.id]?.vivo) _g.morte(p.id);
      return estado.terminou?{vencedor:estado.vencedor,pontos:estado.jogadores.map(p=>p.pontos)}:null;
    },
    quadro(){ return estado ? quadroRun(estado) : null; },
    aplicar(dados){ if (estado) { const novo=aplicarQuadroRun(estado,dados); if(novo){anterior=estado;estado=novo;} } },
    placar(){
      return {tempo:estado?Math.ceil(estado.restante/60):modo==="copa"?120:240,
        jogadores:vagas.map((_,i)=>{const p=estado?.jogadores[i],combo=comboHudRun(p??{},estado?.passo??0);return {vivo:(p?.vidas??3)>0,texto:(p?.vidas??3)+" vidas · "+(p?.pulsos??3)+" pulsos · "+(p?.pontos??0)+" pts"+(combo.restante>0?" · ×"+combo.multiplicador+" "+combo.restante+"s":"")};})};
    },
    redimensionar,
    desenhar(alfa:number,dt:number,fase:FasePartida,vencedor:number|null){
      if(!estado)return;
      const a=Math.max(0,Math.min(1,alfa));
      mapa(estado,estado.passo+a);ctx.clearRect(0,0,w,h);
      const tridimensional=visual?.desenhar(estado,anterior,a,dt)??false;
      tela.dataset.visual=tridimensional?"3d":"2d";
      if(!tridimensional)desenhar2d(estado,a);
      hud(estado,a);
      if(fase==="fimRodada"||fase==="fimPartida"){
        ctx.fillStyle="rgba(3,9,18,.78)";ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#ffe5a7";ctx.textAlign="center";ctx.font="800 "+Math.min(24,Math.floor(w/15))+"px system-ui";
        ctx.fillText("FIM DA MISSÃO",w/2,h*.46);
        if(vencedor!==null){
          const pontos=estado.jogadores[vencedor].pontos, estrelas=estrelasRun(pontos);
          ctx.fillStyle="#fff";ctx.font="700 13px system-ui";
          ctx.fillText("Destaque: "+nomeDaVagaJogo(vagas,vencedor),w/2,h*.51,w-22);
          ctx.fillStyle="#ffe5a7";ctx.font="800 20px system-ui";
          ctx.fillText("★".repeat(estrelas)+"☆".repeat(3-estrelas)+"  "+pontos.toLocaleString("pt-BR"),w/2,h*.56,w-22);
        }
      }
    },
    destruir(){ro.disconnect();visual?.destruir();brumas.clear();fundo.remove();tela.remove();},
  };
}

import type { EstadoTycoon } from "@/react-app/utils/games/tycoon";
import { criarCidadeTycoon, type PeaoTy } from "./CidadeTycoon";
import { CLIMA_TYCOON as clima, perfilLuzTycoon } from "./climaTycoon";
import { ControleQualidade, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { escalaPorOrcamento } from "../../render/nordRender";
import { animarTrajetoTy, BAIRROS_TY, centroTy, CORES_TY, plantaTy } from "./MapaTycoon";

export function criarVisualTycoon(box:HTMLDivElement,canvas:HTMLCanvasElement,nome:(i:number)=>string=(i)=>"CPU "+(i+1)){
  canvas.setAttribute("aria-label","Tabuleiro de New Business");
  canvas.style.cssText="position:absolute;inset:0;margin:auto;display:block;pointer-events:none;border-radius:12px";
  box.appendChild(canvas);
  const ctx=canvas.getContext("2d")!;
  const cena=criarCidadeTycoon(box,canvas);
  canvas.dataset.clima=clima.nome;let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* escolha desta partida */}
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),alterarNivel);
  function alterarNivel(nivel:NivelQualidade){canvas.dataset.qualidade=nivel;cena?.nivel(nivel);size();}
  let w=1,h=1,tempo=0,deslocamentos: {de:number;para:number;t:number}[]=[];
  let foco:number|null=null, tempoFoco=0;
  let p=plantaTy(w,h);
  let dados:{a:number;b:number;t:number}|null=null;
  function size(){
    w=Math.max(1,box.clientWidth-8);h=Math.max(1,box.clientHeight-8);
    const cfg=perfilLuzTycoon(qualidade.nivel),dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,cfg.pixels,cfg.dpr);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
    p=plantaTy(w,h);cena?.redimensionar(w,h);
  }
  alterarNivel(qualidade.nivel);const ro=new ResizeObserver(size);ro.observe(box);
  function tarja(x:number,y:number,largura:number,altura:number,cor:string,borda?:string){
    ctx.fillStyle=cor;ctx.beginPath();ctx.roundRect(x,y,largura,altura,Math.min(9,altura/3));ctx.fill();
    if(borda){ctx.strokeStyle=borda;ctx.lineWidth=1;ctx.stroke();}
  }
  function texto(s:string,x:number,y:number,t:number,cor:string,max?:number){
    ctx.font="800 "+t+"px system-ui";ctx.fillStyle=cor;ctx.textBaseline="middle";ctx.textAlign="center";
    if(max!==undefined)ctx.fillText(s,x,y,Math.max(1,max));else ctx.fillText(s,x,y);
  }
  function ficha(x:number,y:number,v:number,t:number){
    tarja(x-t/2,y-t/2,t,t,"#eee6d2","#92beb4");
    const pts=[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1],[0,0]];
    for(const k of v===1?[6]:v===2?[0,5]:v===3?[0,6,5]:v===4?[0,1,4,5]:v===5?[0,1,4,5,6]:[0,1,2,3,4,5]){
      const [a,b]=pts[k];ctx.fillStyle="#143041";ctx.beginPath();ctx.arc(x+a*t*.217,y+b*t*.217,Math.max(.75,t*.072),0,Math.PI*2);ctx.fill();
    }
  }
  function pintar(e:EstadoTycoon,dt:number){
    qualidade.registrar(dt*1000,!document.hidden);
    const passo=Math.max(0,Math.min(.05,dt)),s=p.s;
    tempo+=passo;tempoFoco=Math.max(0,tempoFoco-passo);
    if(dados){dados.t+=passo;if(dados.t>1.55)dados=null;}
    const turno=e.jogadores[e.turno],atual=tempoFoco>0?foco??turno.pos:turno.pos;
    const peoes:PeaoTy[]=e.jogadores.map((j,i)=>{
      let m=deslocamentos[i];
      if(!m||m.para!==j.pos){m={de:m?.para??j.pos,para:j.pos,t:0};deslocamentos[i]=m;}
      m.t=Math.min(1,m.t+passo*(2.15+((m.para-m.de+40)%40===0?2.5:0)));
      const q=animarTrajetoTy(m.de,m.para,m.t,p);
      const dx=((i%4)-1.5)*s*.18,dy=(i>=4?.29:.10)*s;
      return {...q,x:q.x+dx,y:q.y+dy,id:i,pos:j.pos,pulso:m.t<1&&m.de!==m.para?Math.sin(m.t*Math.PI)*s*.18:0,falido:j.falido};
    });
    ctx.clearRect(0,0,w,h);
    const visual=cena?.pintar(p,e,peoes,atual,tempo,dt)??false;
    canvas.dataset.visual=visual?"3d":"2d";
    canvas.dataset.lotes=String(e.lotes.length);
    if(!visual){
      const g=ctx.createRadialGradient(w*clima.foco[0],h*(1-clima.foco[1]),0,w/2,h/2,Math.max(w,h));g.addColorStop(0,clima.fundo[1]);g.addColorStop(1,clima.fundo[0]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      tarja(p.x-4,p.y-1,s*11+9,s*11+9,clima.sombra);
      tarja(p.x-4,p.y-4,s*11+8,s*11+8,clima.tabuleiro,"#778c91");
      for(let i=1;i<=9;i++)for(let j=1;j<=9;j++){
        if((i%3===2||j%3===2)||((i<4||i>6)&&(j<4||j>6))){
          ctx.fillStyle=i%3===2||j%3===2?clima.rua:clima.parque;
          ctx.fillRect(p.x+i*s+s*.045,p.y+j*s+s*.045,s*.91,s*.91);
        }
      }
      for(const l of e.lotes){
        const q=centroTy(l.id,p),cor=l.hipotecado?"#9ca8b4":"#d9e8e6";
        tarja(q.x-s*.45+1,q.y-s*.45+2,s*.9,s*.9,clima.sombra);
        tarja(q.x-s*.45,q.y-s*.45,s*.9,s*.9,cor,l.id===atual?"#f5c46c":undefined);
        ctx.fillStyle=l.dono===null?BAIRROS_TY[l.grupo%10]:CORES_TY[l.dono%8];
        ctx.fillRect(q.x-s*.40,q.y-s*.40,s*.80,s*.18);
        for(let i=0;i<l.casas;i++){ctx.fillStyle="#37515f";ctx.fillRect(q.x+(i-2.2)*s*.122,q.y-s*.39,s*.086,s*.13);}
      }
      for(const a of peoes)if(!a.falido){
        ctx.fillStyle=CORES_TY[a.id%8];ctx.strokeStyle="#263749";ctx.lineWidth=1;
        ctx.beginPath();ctx.arc(a.x,a.y-a.pulso,Math.max(1.1,s*.084),0,Math.PI*2);ctx.fill();ctx.stroke();
      }
      tarja(p.cx-s*2.34,p.cy-s*1.02,s*4.68,s*2.04,"#112d3a","#8acfc1");
    }
    for(const l of e.lotes){
      const q=centroTy(l.id,p);
      texto(String(l.id+1),q.x,q.y-s*.084,Math.max(5.7,Math.min(11,s*.255)),"#112d3a",s*.65);
    }
    const label=Math.max(7,Math.min(14,s*.30)), mini=Math.max(6,Math.min(11,s*.226));
    texto("NEW BUSINESS",p.cx,p.cy-s*.62,label,"#f5ecda",s*4.4);
    const detalhe=e.lotes[atual];
    const status=detalhe.hipotecado?"Hipotecada":detalhe.dono===null?"$ "+detalhe.preco:nome(detalhe.dono)+" · "+detalhe.casas+" casas";
    texto("Casa "+(atual+1)+" · "+status,p.cx,p.cy+s*.33,mini,"#a6d9d3",s*4.42);
    if(dados){
      const s0=Math.min(17,s*.30),v=dados.t<.23?(Math.floor(1+dados.t*68)%6)+1:dados.a;
      ficha(p.cx-s0*.70,p.cy-s*.055,v,s0);ficha(p.cx+s0*.70,p.cy-s*.055,dados.t<.23?7-v:dados.b,s0);
    }else texto("Vez de "+nome(turno.id)+(turno.preso?" · preso":""),p.cx,p.cy-s*.105,mini,"#f8ca7e",s*3.2);
    const lista=e.jogadores,compacto=w<510||h<350;
    const nCols=w<460?4:8,boxW=Math.min(662,w-14)/Math.min(nCols,lista.length),rowH=h<350?13:18,cols=Math.min(nCols,lista.length);
    const comeco=(w-boxW*cols)/2;
    for(const [i,j]of lista.entries()){
      const x=comeco+(i%cols)*boxW,y=5+Math.floor(i/cols)*(rowH+3);
      tarja(x+2,y,boxW-4,rowH,i===e.turno?"#243e4a":"#10212e",i===e.turno?CORES_TY[i%8]:undefined);
      texto(nome(i)+(j.falido?" · saiu":" · $"+j.saldo),x+boxW/2,y+rowH/2,compacto?8:10,CORES_TY[i%8],boxW-9);
    }
    texto(compacto?"A: dados · B: investir":"A: rolar dados · A+B: investir · ↓+B: hipotecar · ←+B: trocar",w/2,h-9,compacto?8:10,"#b3c5d5",w-12);
  }
  function sobrepoe(titulo:string,info:string,cor:string){
    ctx.fillStyle="#081323c9";ctx.fillRect(0,0,w,h);
    tarja(w*.12,h*.35,w*.76,h*.30,"#101d2d",cor);
    texto(titulo,w/2,h*.455,Math.max(12,Math.min(23,w*.046)),cor,w*.70);
    texto(info,w/2,h*.552,Math.max(9,Math.min(14,w*.029)),"#e1eef6",w*.71);
  }
  return {size,pintar,sobrepoe,
    rolar(a:number,b:number,pos:number){dados={a,b,t:0};foco=pos;tempoFoco=1.45;},
    reset(){foco=null;tempoFoco=0;dados=null;deslocamentos=[];},
    destruir(){ro.disconnect();cena?.destruir();canvas.remove();},
  };
}

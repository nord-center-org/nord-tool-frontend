import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarReliquia, passoReliquia, vidaReliquia, type EstadoReliquia, type ModoReliquia } from "@/react-app/utils/games/reliquia";
import { avisoReliquia, layoutReliquia } from "@/react-app/utils/games/layoutReliquia";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { desenharCorpo, folhaDoCorpo } from "../../central/sprites";

export type ArenaRel="templo"|"canyon"|"ponte";
const CORES=["#38bdf8","#fb7185","#fbbf24","#4ade80","#c084fc","#f97316","#2dd4bf","#f9a8d4"];
const FUNDO={templo:"#312e81",canyon:"#78350f",ponte:"#164e63"};
type QuadroReliquia=Omit<EstadoReliquia,"seed">;

/** The mirror receives only renderable public data, not the RNG seed; no local simulation or slot. */
function projetar(e:EstadoReliquia):QuadroReliquia {
  const {seed,...quadro}=e;void seed;
  return {...quadro,jogadores:quadro.jogadores.map(p=>({...p,equipamentos:[...p.equipamentos]})),desafiantes:quadro.desafiantes?[...quadro.desafiantes]:null};
}

export function criarMotorReliquia(box:HTMLDivElement,vagas:VagaJogo[],modo:ModoReliquia,arena:ArenaRel,g:GanchosMotor):MotorJogo {
  void g;
  const c=document.createElement("canvas"),x=c.getContext("2d")!;
  c.setAttribute("aria-label","Arena das Relíquias");box.appendChild(c);
  const privada=vagas.some(v=>v.privada);
  const folhas=vagas.map(v=>folhaDoCorpo(v.avatar,`corpo-${JSON.stringify(v.avatar)}`));
  let w=1,h=1,e:EstadoReliquia|null=null,ultimaRel=-1,novoAte=0;
  const movendo=new Map<number,{dir:"esquerda"|"direita";movendo:boolean}>();
  function size(){
    w=Math.max(1,box.clientWidth-8);h=Math.max(1,box.clientHeight-8);
    const d=Math.min(2,devicePixelRatio||1,Math.sqrt(2_000_000/(w*h)));
    c.width=Math.max(1,Math.floor(w*d));c.height=Math.max(1,Math.floor(h*d));
    c.style.width=w+"px";c.style.height=h+"px";x.setTransform(c.width/w,0,0,c.height/h,0,0);
  }
  size();const ro=new ResizeObserver(size);ro.observe(box);
  function atualizar(novo:EstadoReliquia){
    for(const p of novo.jogadores){
      const anterior=e?.jogadores[p.id],delta=anterior?p.x-anterior.x:0;
      movendo.set(p.id,{dir:delta<0?"esquerda":delta>0?"direita":movendo.get(p.id)?.dir??"direita",movendo:Math.abs(delta)>1e-6});
    }
    if(novo.reliquia!==ultimaRel){ultimaRel=novo.reliquia;novoAte=novo.passo+90;}
    e=novo;
  }
  const nome=(i:number)=>vagas[i]?.nome||"Jogador";
  function texto(t:string,cx:number,y:number,max:number,fonte=13,cor="#f8fafc"){
    x.fillStyle=cor;x.textAlign="center";x.textBaseline="middle";x.font=`bold ${fonte}px sans-serif`;
    const med=x.measureText(t).width;
    if(med>max)x.font=`bold ${Math.max(7,fonte*max/med)}px sans-serif`;
    x.fillText(t,cx,y,Math.max(1,max));
  }
  function desenhar(_a:number,_dt:number,f:FasePartida,v:number|null){
    if(!e)return;
    const estado=e,L=layoutReliquia(w,h,e.jogadores.length);
    x.fillStyle=FUNDO[arena];x.fillRect(0,0,w,h);
    x.fillStyle="#0f172a";x.fillRect(0,L.chao,w,h-L.chao);
    // Field positions reflect the same normalized gameplay coordinates; only the camera adds a visual safety margin.
    x.fillStyle="#c4b5fd";x.beginPath();x.arc(L.x(e.reliquia),L.chao-10,Math.max(2,Math.min(12,L.avatar*.23)),0,Math.PI*2);x.fill();
    for(const p of e.jogadores){
      if(!p.vivo)continue;
      const px=L.x(p.x),py=L.chao-Math.sin((p.x*4+e.passo/20))*L.amplitude;
      const movimento=movendo.get(p.id);x.fillStyle="rgba(0,0,0,.4)";x.beginPath();x.ellipse(px,py+1,L.avatar*.28,L.avatar*.08,0,0,Math.PI*2);x.fill();
      desenharCorpo(x,folhas[p.id],movimento?.dir??"direita",movimento?.movendo?"andando":"parado",e.passo/60,px,py,L.avatar);
      x.fillStyle=CORES[p.id%CORES.length];x.beginPath();x.arc(px,py-L.avatar-5,3,0,2*Math.PI);x.fill();
    }
    if(e.duelo>0){
      x.fillStyle="rgba(196,181,253,.10)";x.fillRect(0,L.topo,w,h-L.topo);
      if(e.desafio==="corrida"){x.fillStyle="#f8fafc";for(const pos of [.38,.64])x.fillRect(L.x(pos)-2,L.chao-L.avatar,4,L.avatar);}
      else if(e.desafio==="colina"){x.strokeStyle="#facc15";x.lineWidth=2;x.beginPath();x.ellipse(L.x(.5),L.chao,w*.13,7,0,0,Math.PI*2);x.stroke();}
      else{x.strokeStyle="#fb7185";x.lineWidth=3;x.strokeRect(4,L.topo+3,w-8,Math.max(1,h-L.topo-7));}
    }
    // Stable names and status in separate cards instead of overlapping labels on moving sprites.
    x.fillStyle="rgba(2,6,23,.82)";x.fillRect(0,0,w,L.topo);
    e.jogadores.forEach((p,i)=>{
      const col=i%L.colunas,linha=Math.floor(i/L.colunas),cx=L.margem+col*L.cartaLargura+L.cartaLargura/2,y=4+linha*L.cartaAltura;
      x.fillStyle="#1e293b";x.fillRect(cx-L.cartaLargura/2+2,y,L.cartaLargura-4,L.cartaAltura-2);
      x.fillStyle=CORES[i%CORES.length];x.fillRect(cx-L.cartaLargura/2+2,y,3,L.cartaAltura-2);
      texto(nome(i),cx,y+L.cartaAltura*.29,L.cartaLargura-12,13);
      texto(`✦ ${p.artefatos} · ${vidaReliquia(p.hp)} HP${p.vivo?"":modo==="coop"?" · retorna":" · fora"}`,cx,y+L.cartaAltura*.72,L.cartaLargura-12,11,p.vivo?"#e2e8f0":"#fda4af");
    });
    texto(avisoReliquia(estado),w/2,Math.min(L.topo-11,8+L.cartaAltura*L.linhas+10),w-12,15,"#fef08a");
    if(e.passo<novoAte&&!e.duelo)texto("Nova relíquia",w/2,L.topo+12,w-12,12,"#ddd6fe");
    if(f==="fimRodada"||f==="fimPartida"){
      x.fillStyle="rgba(0,0,0,.65)";x.fillRect(0,L.topo,w,h-L.topo);
      texto(v==null?"Fim da partida":nome(v)+" venceu!",w/2,(L.topo+h)/2,w-16,24);
    }
  }
  return {
    slot:privada?undefined:criarSlotNativo("reliquia",[modo,arena],vagas,()=>({estado:e}),novo=>{if(novo.estado)atualizar(novo.estado);else e=null;}),
    iniciarRodada(){e=null;ultimaRel=-1;movendo.clear();if(!privada)atualizar(criarReliquia(vagas.length,modo,Date.now()));},
    passo(ins:Entrada[]){
      if(privada||!e)return null;const anterior=e;
      atualizar(passoReliquia(e,e.jogadores.map((_,i)=>{
        const a=ins[i],bot=!!vagas[i]?.bot;
        return {x:bot?Math.sign(anterior.reliquia-anterior.jogadores[i].x):(a?.eixoX??(a?.direcao==="direita"?1:a?.direcao==="esquerda"?-1:0)),ataque:bot?Math.abs(anterior.reliquia-anterior.jogadores[i].x)<.07:!!a?.a,esquiva:!!a?.b&&a?.direcao!=="baixo"&&a?.direcao!=="cima",artefato:!!a?.b&&(a?.direcao==="baixo"||a?.direcao==="cima"),slot:a?.direcao==="cima"?1:a?.direcao==="baixo"?2:undefined};
      })));
      const atual=e!;
      return atual.terminou?{vencedor:modo==="coop"&&!atual.coopVenceu?null:atual.vencedor,vencedores:modo==="coop"&&atual.coopVenceu?atual.jogadores.map(p=>p.id):undefined,pontos:atual.jogadores.map(p=>p.artefatos*100+vidaReliquia(p.hp))}:null;
    },
    placar(){return {tempo:e?Math.ceil(e.restante/60):120,jogadores:vagas.map((_,i)=>({vivo:e?.jogadores[i]?.vivo??true,texto:"✦ "+(e?.jogadores[i]?.artefatos??0)+" · "+vidaReliquia(e?.jogadores[i]?.hp??100)+" HP"}))};},
    quadro(){return e?projetar(e):null;},
    aplicar(quadro){
      if(!privada||!quadro||typeof quadro!=="object")return;
      const q=quadro as QuadroReliquia;
      if(q.modo!==modo||!Number.isSafeInteger(q.passo)||q.passo<0||!Array.isArray(q.jogadores)||q.jogadores.length!==vagas.length||!q.jogadores.every((p,i)=>p&&p.id===i&&Number.isFinite(p.x)&&Number.isFinite(p.hp)&&Number.isFinite(p.artefatos)&&Array.isArray(p.equipamentos))||!Number.isFinite(q.reliquia))return;
      if(!Number.isFinite(q.restante)||!Number.isFinite(q.duelo)||!Number.isFinite(q.chefao)||!Number.isFinite(q.bossHp))return;
      atualizar({...q,seed:0,jogadores:q.jogadores.map(p=>({...p,equipamentos:[...p.equipamentos]}))});
    },
    redimensionar:size,desenhar,destruir(){ro.disconnect();c.remove();}
  };
}

import { ALTURA, BANCADAS, CAPACIDADE_HORDA, LARGURA, PAREDES, PORTAS, PRECO, TABUAS_MAX, type EstadoHorda, type JogadorH } from "@/react-app/utils/games/horda";

const EQUIP = { pistola: "FAÍSCA", espingarda: "PRISMA", rifle: "NOVA" };
const ACENTO = "#b4f6e6", CINZA = "#c8d8e3";
type Faixa = { texto: string; cor: string; t: number };

export function desenharHudHorda(ctx: CanvasRenderingContext2D, e: EstadoHorda, j: JogadorH, w: number, h: number, ferido: number, faixa: Faixa | null, foco: boolean, podeMirar: boolean, pad: boolean) {
  ctx.save();
  const fonte = (s: number, p = 700) => { ctx.font = `${p} ${s}px system-ui, sans-serif`; };
  const texto = (a: string, x: number, y: number, s: number, c = "#fff", largura?: number) => {
    fonte(s);
    ctx.fillStyle = c; ctx.fillText(a, x, y, largura ?? w);
  };
  const placa = (x: number, y: number, a: number, b: number) => {
    ctx.fillStyle = "rgba(6,15,26,.86)";
    ctx.strokeStyle = "rgba(174,220,237,.38)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x,y,a,b,8); ctx.fill(); ctx.stroke();
  };
  const barra = (x: number, y: number, a: number, f: number, c: string) => {
    ctx.fillStyle="#283441";ctx.fillRect(x,y,a,4);
    ctx.fillStyle=c;ctx.fillRect(x,y,a*Math.max(0,Math.min(1,f)),4);
  };
  const mobile=w<600, m=mobile?9:18;
  ctx.textBaseline="middle";
  const inimigos=e.zumbis.length+e.paraSurgir;
  const relogio=Math.max(0,Math.ceil((e.faseAte-e.passo)/60));
  const etapa=e.modo==="chefe"?"CHEFÃO":e.modo==="resgate"?"RESGATE":e.modo==="infinito"?"INFINITO":"SOBREVIVÊNCIA";
  const chefe=e.zumbis.find(z=>z.tipo==="chefe");
  const topo=mobile?Math.max(172,Math.min(232,w*.53)):250;
  placa(m,m,topo,58);
  texto(`CALL OF ZOMBIE / ${etapa}`,m+12,m+13,9,ACENTO,topo-22);
  texto(e.fase==="intervalo" ? `Preparação · ${relogio}s` : `Onda ${e.onda}${e.modo==="ondas"?" / "+e.meta:""} · ${inimigos} restantes`,m+12,m+34,mobile?13:18,"#ffffff",topo-19);
  barra(m+12,m+47,topo-24,e.fase==="intervalo"?relogio/10:e.modo==="infinito"?((e.onda-1)%5+1)/5:e.onda/Math.max(4,e.modo==="chefe"?4:e.meta),e.fase==="intervalo"?ACENTO:"#f896ad");
  if (e.modo==="resgate") texto(`Resgatados ${e.civis.filter(c=>c.salvo).length}/${e.civis.length}`,m,m+75,12,"#ffd88d");

  const mw=mobile?95:152,mh=mw*ALTURA/LARGURA,mx=w-m-mw,my=m+45;
  placa(mx-5,my-5,mw+10,mh+10);
  const X=(x:number)=>mx+x/LARGURA*mw,Y=(y:number)=>my+y/ALTURA*mh;
  ctx.fillStyle="#172b36";ctx.fillRect(mx,my,mw,mh);
  ctx.fillStyle="#7d9fa8";
  for(const [a,b,c,d] of PAREDES) ctx.fillRect(X(a),Y(b),Math.max(1,(c-a)*mw/LARGURA),Math.max(1,(d-b)*mh/ALTURA));
  const marcador=(x:number,y:number,raio:number,cor:string)=>{
    ctx.fillStyle=cor;ctx.beginPath();ctx.arc(X(x),Y(y),raio,0,Math.PI*2);ctx.fill();
  };
  for(const z of e.zumbis) if(Math.hypot(z.x-j.x,z.y-j.y)<9) marcador(z.x,z.y,z.tipo==="chefe"?3:1.6,"#fb8497");
  for(const s of e.suprimentos??[]) marcador(s.x,s.y,1.8,"#d4a4ff");
  for(const c of e.civis) if(c.hp>0&&!c.salvo) marcador(c.x,c.y,2,"#ffe2a1");
  for(const a of e.jogadores) if(a.id!==j.id&&a.estado!=="fora") marcador(a.x,a.y,2,a.estado==="caido"?"#f39e66":"#77bfff");
  ctx.strokeStyle=ACENTO;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(j.x),Y(j.y));ctx.lineTo(X(j.x+j.mira.x*2.7),Y(j.y+j.mira.y*2.7));ctx.stroke();
  marcador(j.x,j.y,2.5,"#e7ffee");
  if(chefe) {
    const largura=Math.min(w*(w<920?.52:.55),440), x=(w-largura)/2, y=w<920?my+mh+13:83;
    placa(x,y,largura,36);texto("COLOSSO DA HORDA",x+9,y+11,10,"#ffd0dc",largura-16);
    barra(x+9,y+23,largura-18,chefe.hp/chefe.hpMax,"#f36d92");
  }
  const n=j.energia;
  const rodape=h-m-66;
  const medida=mobile?132:171;
  placa(m,rodape,medida,66);
  texto(j.estado==="caido"?"CAÍDO":"VIDA  /  CRÉDITOS",m+11,rodape+13,9,ACENTO);
  texto(`${Math.ceil(j.hp)}   /   ${j.dinheiro}c`,m+11,rodape+33,mobile?17:21);
  barra(m+11,rodape+48,medida-22,j.hp/j.hpMax,j.hp<36?"#f7969d":"#77e8ac");
  barra(m+11,rodape+56,medida-22,(n?.vigor??100)/100,"#79c4ff");
  const dir=w-m-medida;
  placa(dir,rodape,medida,66);
  texto(EQUIP[j.arma],dir+11,rodape+13,9,ACENTO);
  texto(n?`${n.carga}  /  ${n.reserva}`:`${CAPACIDADE_HORDA[j.arma]}  /  ∞`,dir+11,rodape+35,mobile?19:24);
  if(n?.recarregaAte) barra(dir+11,rodape+53,medida-22,1-(n.recarregaAte-e.passo)/80,ACENTO);
  else if(n?.pulsoAte && n.pulsoAte>e.passo) texto("PULSO ATIVO",dir+11,rodape+54,9,"#edd2ff");
  else if(n && n.carga===0) texto("RECARREGUE",dir+11,rodape+54,9,"#ffd18a");

  const cx=w/2, cy=h/2;
  ctx.strokeStyle="rgba(10,19,26,.8)";ctx.lineWidth=4;
  const traço=()=>{
    ctx.beginPath();
    for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){ctx.moveTo(cx+dx*5,cy+dy*5);ctx.lineTo(cx+dx*10,cy+dy*10);}
    ctx.stroke();
  };traço();ctx.strokeStyle="#d4fff2";ctx.lineWidth=1.6;traço();
  const perto=(p:{x:number;y:number},r:number)=>Math.hypot(j.x-p.x,j.y-p.y)<r;
  const caido=e.jogadores.some(p=>p.id!==j.id&&p.estado==="caido"&&perto(p,1.3));
  const porta=PORTAS.findIndex((p,i)=>e.tabuas[i]<TABUAS_MAX&&perto(p,1.6));
  const bancada=BANCADAS.find(b=>perto(b,1));
  let instr="";
  if(j.estado==="caido") instr=`Aguarde resgate · ${Math.max(0,Math.ceil((j.sangraAte-e.passo)/60))}s`;
  else if(caido) instr="Segure Usar para levantar aliado";
  else if(porta>=0) instr="Segure Usar para reparar a barreira";
  else if(bancada) {
    const labels={arma:"Módulo novo",vida:"Blindagem vital",dano:"Amplificar pulso"};
    const preco=bancada.tipo==="arma"?(j.arma==="pistola"?500:j.arma==="espingarda"?900:0):PRECO[bancada.tipo];
    instr=preco?`Usar · ${labels[bancada.tipo]} / ${preco}c`:"Módulos completos";
  } else if(!foco&&podeMirar&&!pad&&e.onda===0) instr=mobile?"Arraste na arena para mirar":"Clique na arena para capturar o mouse";
  if(instr) {
    fonte(12);const a=Math.min(w-2*m,ctx.measureText(instr).width+32);
    placa(cx-a/2,cy+22,a,30);ctx.textAlign="center";texto(instr,cx,cy+37,12,CINZA,a-12);ctx.textAlign="left";
  }
  if(j.acao) barra(cx-51,cy+59,102,(e.passo-j.acao.desde)/(j.acao.tipo==="reviver"?120:30),ACENTO);
  if(faixa) {
    ctx.globalAlpha=Math.min(1,(2.2-faixa.t)*2);
    ctx.textAlign="center";ctx.strokeStyle="#101825";ctx.lineWidth=5;fonte(mobile?16:24,900);
    ctx.strokeText(faixa.texto,cx,cy-h*.16,w-26);texto(faixa.texto,cx,cy-h*.16,mobile?16:24,faixa.cor,w-26);
    ctx.globalAlpha=1;
  }
  if(ferido>.02) {
    const gr=ctx.createRadialGradient(cx,cy,Math.min(w,h)*.26,cx,cy,Math.max(w,h)*.59);
    gr.addColorStop(0,"rgba(239,49,105,0)");gr.addColorStop(1,`rgba(239,49,105,${Math.min(.62,ferido*.63)})`);
    ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
  }
  ctx.restore();
}


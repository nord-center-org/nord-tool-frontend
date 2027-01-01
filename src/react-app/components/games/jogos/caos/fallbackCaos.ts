import {criarSlotNativo} from "../../comum/estadoSlotNativo";
import type {FasePartida,GanchosMotor,MotorJogo,VagaJogo} from "../../comum/MolduraPartida";
import {som} from "../../audio/sintetizador";
import {CAOS_VFX,IntervalosSomCaos,PortaoTickCaos,traseiraCaos} from "./efeitosCaosRegras";
import {SistemaParticulas} from "@/react-app/utils/games/mundo/particulas";
import {CORES_JOGADORES} from "../../central/sprites";
import {escalaPorOrcamento} from "../../render/nordRender";
import {criarHudCaos} from "./hudCaos";
import {LUZ_CAOS} from "./luzCaos";
import {ENTREGAS_SOLO,PASSO_QUADRA,POSTOS,QUADRAS,RAIO_DERBY,RUA,TAMANHO,centro,novaPartidaCaos,passoCaos,pontosCaos,hudCaos,rotaHudCaos,type Carro,type EstadoCaos,type CidadeCaos,type ModoCaos} from "@/react-app/utils/games/caos";
import {desserializar,serializar} from "@/react-app/utils/games/espelho";

export function vagaCaos(vagas:readonly VagaJogo[]){
  const minhas=vagas.map((v,i)=>({v,i})).filter(({v})=>v.privada);
  const humanos=vagas.map((v,i)=>({v,i})).filter(({v})=>!v.bot&&v.controle===undefined);
  return minhas.length===1?minhas[0].i:humanos.length===1&&vagas.filter(v=>!v.bot).length===1?humanos[0].i:-1;
}
/** Tanto o renderer 3D quanto o 2D mostram o mesmo relógio, pontos e objetivo. */
export function placarCaos(e:EstadoCaos|null){
  if(!e)return {tempo:0,jogadores:[]};
  const solo=e.carros.length===1,modo=e.modo;
  return {tempo:modo==="corrida"?Math.floor(e.passo/60):Math.max(0,Math.ceil((e.meta-e.passo)/60)),
    alerta:modo!=="corrida"&&e.meta-e.passo<20*60,jogadores:e.carros.map(c=>({vivo:!c.fora,
      texto:modo==="fuga"?c.fora?"preso":`${"⭐".repeat(e.estrelas)} · ${Math.round(c.pontos)} pts`
      :modo==="entregas"?`📦 ${c.entregas}${solo?`/${ENTREGAS_SOLO}`:""}${c.carga!==null?" · levando":""} · ${Math.round(c.pontos)} pts`
      :modo==="derby"?c.fora?"destruído":`🔧 ${Math.round(c.lataria)}%`
      :c.tempo!==null?`🏁 ${Math.floor(c.tempo/60)}s`:`posto ${c.posto+1}/${POSTOS}`}))};
}

/** Visão superior sem WebGL: lê o estado, nunca altera a simulação. Utilizada também durante a recuperação do contexto. */
export function criarDesenhoCaos2D(caixa:HTMLDivElement,cidade:CidadeCaos,seguir:number){
  const tela=document.createElement("canvas");
  tela.setAttribute("data-caos-render","2d");tela.setAttribute("aria-label","Cidade do Fast and Furious — visão 2D");
  tela.className="rounded-lg shadow-2xl ring-1 ring-white/10";
  caixa.appendChild(tela);
  const ctx=tela.getContext("2d"),luz=LUZ_CAOS[cidade];
  let cpu=new SistemaParticulas(0,417),ultimoTempo=0;
  const portaoVfx=new PortaoTickCaos();
  function limpar(){cpu=new SistemaParticulas(0,417);portaoVfx.limpar();ultimoTempo=0;}
  function efeitos(e:EstadoCaos){
    const marcas=portaoVfx.avancar(e.passo,12);if(!marcas)return;
    if(marcas.poeira)for(const c of e.carros)if(!c.fora&&c.derrapando&&Math.abs(c.vel)>.12)cpu.disparar(CAOS_VFX.poeira,traseiraCaos(c,.94),0);
    for(const ev of e.eventos){
      if(ev.tipo==="batida"&&ev.forca>.3)cpu.disparar(CAOS_VFX.impacto,[ev.x,.27,ev.z],0);
      else if(ev.tipo==="destruido")cpu.disparar(CAOS_VFX.explosao,[ev.x,.28,ev.z],0);
      else if(ev.tipo==="nitro"){const c=e.carros[ev.jogador];if(c)cpu.disparar({...CAOS_VFX.nitro,direcao:[-Math.cos(c.ang),.12,-Math.sin(c.ang)]},traseiraCaos(c),0);}
    }
  }
  let w=0,h=0,ultimoPasso=-100;let ultima:EstadoCaos|null=null,rota:ReturnType<typeof rotaHudCaos>=null;
  function redimensionar(){
    const x=Math.max(1,caixa.clientWidth-8),y=Math.max(1,caixa.clientHeight-8);
    if(w===x&&h===y)return;
    w=x;h=y;const q=escalaPorOrcamento(w,h,window.devicePixelRatio||1,850_000,1.25);
    tela.width=Math.max(1,Math.floor(w*q));tela.height=Math.max(1,Math.floor(h*q));tela.style.width=w+"px";tela.style.height=h+"px";
  }
  function desenhar(e:EstadoCaos,tempo:number){
    if(!ctx)return;
    redimensionar();const W=tela.width,H=tela.height;
    ctx.setTransform(1,0,0,1,0,0);
    const fundo=ctx.createLinearGradient(0,0,0,H);fundo.addColorStop(0,luz.ceu);fundo.addColorStop(1,"#0f172a");ctx.fillStyle=fundo;ctx.fillRect(0,0,W,H);
    const total=TAMANHO+RUA,escala=Math.min(W,H)/total*.96;
    ctx.setTransform(escala,0,0,escala,(W-total*escala)/2+RUA/2*escala,(H-total*escala)/2+RUA/2*escala);
    ctx.fillStyle=luz.chao;ctx.fillRect(-RUA/2,-RUA/2,total,total);
    for(let i=0;i<=QUADRAS;i++){
      const t=i*PASSO_QUADRA;
      ctx.fillStyle=luz.asfalto;ctx.fillRect(t-RUA/2,-RUA/2,RUA,total);ctx.fillRect(-RUA/2,t-RUA/2,total,RUA);
    }
    for(let j=0;j<QUADRAS;j++)for(let i=0;i<QUADRAS;i++)if(e.pracas[j*QUADRAS+i]){
      ctx.fillStyle=cidade==="noite"?"#224f45":"#4d7756";ctx.fillRect(i*PASSO_QUADRA+RUA/2,j*PASSO_QUADRA+RUA/2,PASSO_QUADRA-RUA,PASSO_QUADRA-RUA);
    }
    ctx.strokeStyle=cidade==="noite"?"#c4ab69":"#d4c7a4";ctx.lineWidth=.18;
    ctx.beginPath();
    for(let i=0;i<=QUADRAS;i++)for(let j=0;j<QUADRAS;j++)for(let k=1;k<=2;k++){
      const t=j*PASSO_QUADRA+RUA/2+k*(PASSO_QUADRA-RUA)/3,x=i*PASSO_QUADRA;
      ctx.moveTo(x,t-1.1);ctx.lineTo(x,t+1.1);ctx.moveTo(t-1.1,x);ctx.lineTo(t+1.1,x);
    }ctx.stroke();
    const paleta=cidade==="noite"?["#344759","#27384d","#4b5269"]:cidade==="porto"?["#657c81","#7c746c","#5b6670"]:["#9aabb4","#b8ad94","#7d909b"];
    for(const [i,b] of e.predios.entries()){
      const bw=b.x1-b.x0,bh=b.z1-b.z0;
      ctx.fillStyle="rgba(0,0,0,.24)";ctx.fillRect(b.x0+.7,b.z0+.7,bw,bh);
      ctx.fillStyle=paleta[i%paleta.length];ctx.fillRect(b.x0,b.z0,bw,bh);
      ctx.strokeStyle="rgba(255,255,255,.32)";ctx.lineWidth=.25;ctx.strokeRect(b.x0+.2,b.z0+.2,Math.max(.1,bw-.4),Math.max(.1,bh-.4));
      if(luz.molhado){ctx.fillStyle=i%4===0?"#75d9ed":"#f4d39a";ctx.fillRect(b.x0+.5,b.z0+.5,Math.max(.3,Math.min(2,bw-.9)),.25);}
    }
    if(e.modo==="derby"){ctx.strokeStyle="#fbbf24";ctx.lineWidth=.5;ctx.beginPath();ctx.arc(centro.x,centro.z,RAIO_DERBY,0,Math.PI*2);ctx.stroke();}
    const raio=Math.max(1.6,3/escala);
    const marca=(x:number,z:number,cor:string,r=raio)=>{ctx.strokeStyle=cor;ctx.lineWidth=Math.max(.45,1.2/escala);ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.stroke();};
    if(ultima!==e||e.passo<ultimoPasso||e.passo-ultimoPasso>=8){
      ultima=e;ultimoPasso=e.passo;
      const info=seguir>=0?hudCaos(e,seguir):null;
      rota=info?.alvo?rotaHudCaos(e,seguir,info.alvo):null;
    }
    if(rota&&rota.pontos.length>1){ctx.strokeStyle="#22d3ee";ctx.lineWidth=Math.max(.6,2/escala);ctx.lineJoin="round";ctx.beginPath();rota.pontos.forEach((p,i)=>i?ctx.lineTo(p.x,p.z):ctx.moveTo(p.x,p.z));ctx.stroke();}
    for(const [i,p] of e.postos.entries())if(seguir<0||i>=e.carros[seguir].posto)marca(p.x,p.z,seguir>=0&&e.carros[seguir].posto===i?"#facc15":"#94a3b8");
    for(const k of e.encomendas){if(k.com===null)marca(k.x,k.z,"#fbbf24");else marca(k.dx,k.dz,"#34d399");}
    const carro=(c:Carro)=>{
      if(c.fora)return;
      const r=Math.max(1,2/escala),cor=c.papel==="jogador"?CORES_JOGADORES[c.id%8]:c.papel==="policia"?"#eeeef5":"#c47e54";
      if(c.id===seguir&&c.papel==="jogador")marca(c.x,c.z,"#f8fafc",raio+1);
      ctx.save();ctx.translate(c.x,c.z);ctx.rotate(c.ang);
      ctx.fillStyle="rgba(0,0,0,.5)";ctx.fillRect(-1.5*r,-.65*r,3.2*r,1.55*r);
      ctx.fillStyle=cor;ctx.fillRect(-1.5*r,-.72*r,3*r,1.44*r);
      ctx.fillStyle="#152238";ctx.fillRect(-.47*r,-.54*r,.8*r,1.08*r);
      ctx.fillStyle=c.papel==="policia"?(Math.floor(tempo*6)%2?"#38bdf8":"#fb7185"):"#f8fafc";ctx.fillRect(1.15*r,-.59*r,.3*r,1.18*r);
      ctx.restore();
    };
    // Pintar abaixo dos carros/objetivos, mesmo limite conservador do perfil baixo.
    cpu.passo(Math.max(0,Math.min(.1,tempo-ultimoTempo)));ultimoTempo=tempo;
    for(let i=0;i<cpu.quantidade;i++){
      const p=cpu.ler(i);ctx.globalAlpha=p.opacidade*.48;
      ctx.fillStyle=`rgb(${p.cor.map(c=>Math.round(c*255)).join(",")})`;ctx.beginPath();ctx.arc(p.x,p.z,Math.max(p.tamanho,0.65/escala),0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    e.cidadaos.forEach(carro);e.carros.forEach(carro);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle="#e2e8f0";ctx.font="600 12px sans-serif";ctx.textAlign="right";ctx.fillText("Visão 2D",W-12,H-12);ctx.textAlign="left";
  }
  return {tela,redimensionar,desenhar,efeitos,limpar,destruir(){limpar();tela.remove();}};
}

/** Motor sem WebGL: mesma simulação, snapshot e adaptador de slot do motor 3D. */
export function criarMotorCaos2D(caixa:HTMLDivElement,vagas:VagaJogo[],modo:ModoCaos,cidade:CidadeCaos,ganchos:GanchosMotor):MotorJogo{
  const seguir=vagaCaos(vagas),desenho=criarDesenhoCaos2D(caixa,cidade,seguir),hud=seguir>=0?criarHudCaos(caixa,seguir):null;
  let estado:EstadoCaos|null=null,tempo=0,tremor=0,pendentes:unknown[]=[],ultimoEfeito=-1;
  const intervalos=new IntervalosSomCaos();
  function limpar(){desenho.limpar();intervalos.limpar();ultimoEfeito=-1;}
  function efeitos(e:EstadoCaos){
    if(e.passo<=ultimoEfeito)return;ultimoEfeito=e.passo;desenho.efeitos(e);
    if(e.carros.some(c=>!c.fora&&c.derrapando&&Math.abs(c.vel)>.12)&&intervalos.permitir("drift",e.passo,24))som.carroDerrapagem();
    for(const ev of e.eventos){
      if(ev.tipo==="batida"&&ev.forca>.3){if(intervalos.permitir("impacto",e.passo,7))som.carroBatida(ev.forca);}
      else if(ev.tipo==="dano"){if(!vagas[ev.jogador]?.bot)ganchos.vibrarLocal(ev.jogador,60);if(seguir===ev.jogador)tremor=.4;}
      else if(ev.tipo==="destruido"){if(intervalos.permitir("destruido",e.passo,10))som.carroDestruido();ganchos.morte(ev.jogador);}
      else if(ev.tipo==="preso"){som.alerta();ganchos.morte(ev.jogador);}
      else if(ev.tipo==="estrela")som.alerta();
      else if(ev.tipo==="pegou"){som.moeda();if(!vagas[ev.jogador]?.bot)ganchos.vibrarLocal(ev.jogador,30);}
      else if(ev.tipo==="entregou"){if(intervalos.permitir("entrega",e.passo,9))som.carroEntrega();}
      else if(ev.tipo==="nitro"&&e.carros[ev.jogador]&&intervalos.permitir("nitro",e.passo,18))som.carroNitro();
      else if(ev.tipo==="posto")som.moeda();
      else if(ev.tipo==="chegou"&&!vagas[ev.jogador]?.bot)som.vitoria();
    }
  }
  return {
    slot:criarSlotNativo("caos",[modo,cidade],vagas,()=>({estado,tempo,tremor}),novo=>{if(novo.estado&&(!Array.isArray(novo.estado.predios)||!Array.isArray(novo.estado.pracas)||!Array.isArray(novo.estado.carros)||novo.estado.carros.length!==vagas.length||novo.estado.cidade!==cidade||novo.estado.modo!==modo))throw Error("Estado Caos incompatível");estado=novo.estado;tempo=novo.tempo;tremor=novo.tremor;pendentes=[];limpar();}),
    iniciarRodada(){estado=novaPartidaCaos({modo,cidade,semente:(Math.random()*1e9)|0,jogadores:vagas.map(v=>({bot:v.bot}))});pendentes=[];limpar();},
    passo(entradas){const e=estado;if(!e)return null;if(!e.terminado){passoCaos(e,entradas);efeitos(e);if(pendentes.length<400)pendentes.push(...e.eventos);}return e.terminado?{vencedor:e.vencedor,pontos:pontosCaos(e)}:null;},
    desenhar(_alfa,dt,fase:FasePartida){if(!estado)return;tempo+=dt;tremor=Math.max(0,tremor-dt*1.5);desenho.desenhar(estado,tempo);hud?.desenhar(estado,fase==="jogando"||fase==="contagem");},
    placar(){return placarCaos(estado);},redimensionar:desenho.redimensionar,
    quadro(){return estado?serializar({...estado,eventos:[]}):null;},
    tirarEventos(){const l=pendentes.map(x=>serializar(x));pendentes=[];return l;},
    aplicar(s,eventos){const e=desserializar(s) as EstadoCaos|null;if(!e||!Array.isArray(e.carros)||e.carros.length!==vagas.length||!Array.isArray(e.predios)||!Array.isArray(e.pracas)||e.cidade!==cidade||e.modo!==modo)return;if(!estado||e.passo<estado.passo)limpar();estado=e;e.eventos=eventos.map(x=>desserializar(x)) as EstadoCaos["eventos"];efeitos(e);},
    destruir(){hud?.destruir();desenho.destruir();}
  };
}

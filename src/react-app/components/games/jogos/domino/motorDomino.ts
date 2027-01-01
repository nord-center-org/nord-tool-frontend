import "./dominoToque.css";
import { criarCenaDomino } from "./CenaDomino";
import { climaDomino, perfilLuzDomino } from "./climaDomino";
import { ControleQualidade, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { escalaPorOrcamento } from "../../render/nordRender";
import { arranjarDomino, cadeiaDomino, desenharPontosDomino, type PecaVisual, type Retangulo } from "./TabuleiroDomino";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import { aplicarAcaoDomino, criarEstadoDomino, proximaRodadaDomino, temJogadaDomino, podeEncaixarDomino, escolherJogadaBotDomino, sortearIndiceDominoSeguro, quadroDominoPrivado, type EstadoDomino, type PontaDomino } from "@/react-app/utils/games/domino";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FimRodada, GanchosMotor, InfoPlacar, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";

const TIME_MAX = 8 * 60 * 60;
const COR_TIME = ["#38bdf8", "#fb7185"] as const;

export function criarMotorDomino(caixa: HTMLDivElement, vagas: VagaJogo[], modo: "individual" | "duplas" | "rapido", ganchos: GanchosMotor, tema?: string): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Mesa de Dominó");
  canvas.style.cssText = "position:absolute;inset:0;margin:auto;display:block;border-radius:12px;touch-action:manipulation";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const clima=climaDomino(tema),cena = criarCenaDomino(caixa, canvas,clima);
  canvas.dataset.tema=clima.nome;
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* perfil local */}
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),alterarNivel);
  function alterarNivel(nivel:NivelQualidade){canvas.dataset.qualidade=nivel;cena?.nivel(nivel);redimensionar();}
  let w = 1, h = 1, dpr = 1, passo = 0, semente = (Date.now() >>> 0) || 1;
  const timeLimit = modo === "rapido" ? 150 * 60 : TIME_MAX;
  const remoto = vagas.some(v => v.controle !== undefined && v.controle >= 0 && v.controle < 8);
  const sorteio = remoto && !vagas.some(v => v.privada) ? sortearIndiceDominoSeguro : undefined;
  let n = seats(vagas.length), estado = criarEstadoDomino({ semente, jogadores: n, alvo: 50, sortearIndice: sorteio });
  let selecionadas = Array.from({ length: 8 }, () => 0);
  let lados: PontaDomino[] = Array.from({ length: 8 }, () => "esquerda");
  let entradasAnt = Array.from({ length: 8 }, () => ({ a: false, b: false, direcao: null as string | null }));
  let pensaEm = Array.from({ length: 8 }, () => 0), fimRodadaEm = 0;
  let terminou: FimRodada | null = null, eventos: unknown[] = []; const privados = new Map<number, string>();
  let ultimoEvento = "";
  let contagemRemota: number[] | undefined, monteRemoto: number | undefined;
  const local = vagas.findIndex(v => v.privada);
  const vagaVisivel = local >= 0 ? local : vagas.findIndex(v => v.bot === null && v.controle === undefined);
  let maoTela: PecaVisual[] = [], pontasTela: {ponta:PontaDomino;alvo:Retangulo}[] = [];
  let anim = 0, rodadaVisual = "", ultimoId = "", idade = 1;
  function resetVisual(){limparArrasto();contagemRemota=undefined;monteRemoto=undefined;maoTela=[];pontasTela=[];rodadaVisual="";ultimoId="";idade=1;}


  function seats(q: number): 2 | 4 | 6 | 8 { return Math.max(2, Math.min(8, Math.ceil(q / 2) * 2)) as 2 | 4 | 6 | 8; }
  function nome(i: number) { return vagas[i]?.nome || ("Bot " + (i + 1)); }
  function bot(i: number) { return i >= vagas.length || vagas[i]?.bot !== null; }
  function redimensionar() {
    w = Math.max(1, caixa.clientWidth - 8); h = Math.max(1, caixa.clientHeight - 8);
    const p=perfilLuzDomino(qualidade.nivel);dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1,p.pixels,p.dpr);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cena?.redimensionar(w,h);
  }
  function iniciarRodada() {
    passo = 0; semente = (Date.now() >>> 0) || 1; n = seats(vagas.length);
    estado = criarEstadoDomino({ semente, jogadores: n, alvo: 50, sortearIndice: sorteio });
    selecionadas = Array.from({ length: 8 }, () => 0); lados = Array.from({ length: 8 }, () => "esquerda");
    entradasAnt = Array.from({ length: 8 }, () => ({ a: false, b: false, direcao: null }));
    pensaEm = Array.from({ length: 8 }, () => 0); fimRodadaEm = 0; terminou = null; eventos = []; privados.clear(); resetVisual();
  }
  function publicaMao() {
    estado.maos.forEach((mao, i) => {
      if (i >= vagas.length || vagas[i].controle === undefined) return;
      const dados = { tipo: "domino" as const, c: mao.map(p => "D:" + p.a + "-" + p.b),
        sel: Math.min(selecionadas[i], Math.max(0, mao.length - 1)), vez: estado.proximo === i,
        topo: "", cor: "r", info: estado.proximo === i ? (temJogadaDomino(mao, estado.pontas) ? "Escolha uma peça; A encaixa" : estado.monte.length ? "Sem encaixe: B compra do monte" : "Sem encaixe: B passa") : estado.ultimaAcao };
      const chave = JSON.stringify(dados);
      if (privados.get(i) !== chave || passo%60===0) { privados.set(i, chave); ganchos.privado(i, dados); }
    });
  }
  function botStep(i: number) {
    const delay = vagas[i]?.bot === "dificil" ? 24 : vagas[i]?.bot === "facil" ? 72 : 45;
    if (!pensaEm[i]) pensaEm[i] = passo + delay;
    if (passo < pensaEm[i]) return;
    pensaEm[i] = 0;
    const acao = escolherJogadaBotDomino(estado, i);
    if (acao) estado = aplicarAcaoDomino(estado, acao);
  }
  function aplicarComando(i: number, acao: NonNullable<Entrada["domino"]>) {
    if (estado.proximo !== i || estado.rodadaFechada) return;
    if (typeof acao === "string") {
      estado = aplicarAcaoDomino(estado, { tipo: acao, jogador: i });
    } else {
      const indice = estado.maos[i].findIndex(p => p.id === acao.peca);
      if (indice >= 0) estado = aplicarAcaoDomino(estado, { tipo: "jogar", jogador: i, indice, ponta: acao.ponta });
    }
  }
  function humano(i: number, e: Entrada) {
    if (e.domino) { aplicarComando(i, e.domino); return; }
    const ant = entradasAnt[i], dir = e.direcao;
    if (dir && dir !== ant.direcao) {
      if (dir === "esquerda" && estado.maos[i].length) selecionadas[i] = (selecionadas[i] + estado.maos[i].length - 1) % estado.maos[i].length;
      if (dir === "direita" && estado.maos[i].length) selecionadas[i] = (selecionadas[i] + 1) % estado.maos[i].length;
      if (dir === "cima" || dir === "baixo") lados[i] = lados[i] === "esquerda" ? "direita" : "esquerda";
    }
    if (e.a && !ant.a) {
      if (temJogadaDomino(estado.maos[i], estado.pontas) && estado.maos[i].length) {
        const r = aplicarAcaoDomino(estado, { tipo: "jogar", jogador: i, indice: Math.min(selecionadas[i], estado.maos[i].length - 1), ponta: lados[i] });
        if (r !== estado) estado = r;
      }
    } else if (e.b && !ant.b) {
      if (!temJogadaDomino(estado.maos[i], estado.pontas) && estado.monte.length) estado = aplicarAcaoDomino(estado, { tipo: "comprar", jogador: i });
      else if (!estado.monte.length && !temJogadaDomino(estado.maos[i], estado.pontas)) estado = aplicarAcaoDomino(estado, { tipo: "passar", jogador: i });
      else lados[i] = lados[i] === "esquerda" ? "direita" : "esquerda";
    }
    entradasAnt[i] = { a: e.a, b: e.b, direcao: dir };
  }
  function placarTime(t: number) { return estado.placar[t as 0 | 1]; }
  function terminar(): FimRodada {
    const t = estado.placar[0] === estado.placar[1] ? null : estado.placar[0] > estado.placar[1] ? 0 : 1;
    terminou = { definitiva: true, vencedor: null, ...(t === null ? {} : { time: t }), pontos: vagas.map((_v, i) => placarTime(i % 2)) };
    return terminou;
  }
  function passoJogo(entradas: Entrada[]): FimRodada | null {
    if (terminou) return null;
    passo++;
    if (passo >= timeLimit) return terminar();
    if (estado.rodadaFechada) {
      if (estado.partidaFechada) {
        terminou = { definitiva: true, vencedor: null, time: estado.vencedor, pontos: vagas.map((_v, i) => placarTime(i % 2)) };
        return terminou;
      }
      if (!fimRodadaEm) fimRodadaEm = passo + 80;
      if (passo >= fimRodadaEm) {
        semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0;
        estado = proximaRodadaDomino(estado, semente, sorteio); fimRodadaEm = 0;
      }
      publicaMao(); return null;
    }
    const i = estado.proximo;
    if (bot(i)) botStep(i); else humano(i, entradas[i] ?? { direcao: null, a: false, b: false });
    publicaMao();
    if (estado.ultimaAcao !== ultimoEvento) {
      if (estado.ultimaAcao.includes("fechou") || estado.ultimaAcao.includes("trancado")) eventos.push({ tipo: "evento", texto: estado.ultimaAcao });
      ultimoEvento = estado.ultimaAcao;
    }
    return null;
  }
  function peca2d(p:PecaVisual){
    ctx.fillStyle="#163840";ctx.beginPath();ctx.roundRect(p.x,p.y+2,p.w,p.h,Math.min(6,p.h*.18));ctx.fill();
    ctx.fillStyle="#fff1cf";ctx.lineWidth=p.sel?2.5:1;ctx.strokeStyle=p.sel?"#46e7e2":"#263337";
    ctx.beginPath();ctx.roundRect(p.x,p.y,p.w,p.h,Math.min(6,p.h*.18));ctx.fill();ctx.stroke();
    ctx.strokeStyle="#586166";ctx.lineWidth=Math.max(.6,p.h*.023);
    ctx.beginPath();ctx.moveTo(p.x+p.w/2,p.y+p.h*.10);ctx.lineTo(p.x+p.w/2,p.y+p.h*.90);ctx.stroke();
    ctx.fillStyle="#12191d";desenharPontosDomino(ctx,p);
  }
  function texto(s:string,x:number,y:number,px:number,cor:string,max?:number){
    ctx.font="800 "+px+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=cor;
    if(max!==undefined)ctx.fillText(s,x,y,Math.max(1,max));else ctx.fillText(s,x,y);
  }
  function tarja(r:Retangulo,cor:string,borda?:string){
    ctx.fillStyle=cor;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,Math.min(r.h*.32,12));ctx.fill();
    if(borda){ctx.strokeStyle=borda;ctx.lineWidth=1;ctx.stroke();}
  }
  const toque = window.matchMedia("(any-pointer: coarse)");
  const comandos = document.createElement("section");
  comandos.className = "domino-toque";
  comandos.setAttribute("aria-label", "Controles de Dominó");
  caixa.appendChild(comandos);
  let assinatura = "";
  let arrasto: { pointer: number; id: string; x: number; y: number; ativo: boolean; origem: HTMLButtonElement } | null = null;
  let suprimirClique: HTMLButtonElement | null = null;
  const fantasma = document.createElement("div"); fantasma.className = "domino-arrasto"; fantasma.hidden = true;
  fantasma.setAttribute("aria-hidden","true"); caixa.appendChild(fantasma);
  function jogarPeca(id:string,ponta:PontaDomino) {
    if(vagaVisivel<0||estado.proximo!==vagaVisivel||ganchos.entradaAtiva?.()===false)return;
    const i=estado.maos[vagaVisivel]?.findIndex(p=>p.id===id)??-1;
    if(!podeEncaixarDomino(estado,vagaVisivel,i,ponta))return;
    const comando={peca:id,ponta};
    if(ganchos.jogarDomino)ganchos.jogarDomino(comando);else aplicarComando(vagaVisivel,comando);
  }
  function iniciarArrasto(ev:PointerEvent) {
    if(arrasto||ev.button!==0||!ev.isPrimary||ganchos.entradaAtiva?.()===false||estado.proximo!==vagaVisivel)return;
    const b=(ev.target as HTMLElement|null)?.closest<HTMLButtonElement>("button[data-peca]");
    if(!b||b.disabled||!b.dataset.peca)return;
    suprimirClique=null;arrasto={pointer:ev.pointerId,id:b.dataset.peca,x:ev.clientX,y:ev.clientY,ativo:false,origem:b};
  }
  function moverArrasto(ev:PointerEvent) {
    if(!arrasto||arrasto.pointer!==ev.pointerId)return;
    if(!arrasto.ativo) {
      const dx=Math.abs(ev.clientX-arrasto.x),dy=Math.abs(ev.clientY-arrasto.y);
      // Preserva a rolagem horizontal da mão no touch; só o gesto para fora da mão inicia arrasto.
      if(ev.pointerType==="touch"&&dy<Math.max(10,dx))return;
      if(Math.hypot(dx,dy)<10)return;
      arrasto.ativo=true;fantasma.textContent=arrasto.origem.textContent;fantasma.hidden=false;
      try{comandos.setPointerCapture(ev.pointerId);}catch{/* ponteiro já cancelado */}
    }
    fantasma.style.left=ev.clientX+"px";fantasma.style.top=ev.clientY+"px";
    if(ev.cancelable)ev.preventDefault();
  }
  function encerrarArrasto(ev:PointerEvent,soltar:boolean) {
    if(!arrasto||arrasto.pointer!==ev.pointerId)return;
    const a=arrasto;arrasto=null;fantasma.hidden=true;
    if(comandos.hasPointerCapture(ev.pointerId))comandos.releasePointerCapture(ev.pointerId);
    if(!a.ativo)return;
    suprimirClique=a.origem;
    if(!soltar)return;
    if(ev.cancelable)ev.preventDefault();
    const alvo=document.elementFromPoint(ev.clientX,ev.clientY)?.closest<HTMLButtonElement>("button[data-ponta]");
    let ponta=alvo&&comandos.contains(alvo)?alvo.dataset.ponta as PontaDomino:undefined;
    if(!ponta) {
      const r=canvas.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;
      if(x>=0&&y>=0&&x<=r.width&&y<=r.height) {
        ponta=pontasTela.find(p=>x>=p.alvo.x-8&&x<=p.alvo.x+p.alvo.w+8&&y>=p.alvo.y-8&&y<=p.alvo.y+p.alvo.h+8)?.ponta;
        if(!estado.pontas&&Math.abs(x-w/2)<65&&Math.abs(y-h/2)<65)ponta="esquerda";
      }
    }
    if(ponta==="esquerda"||ponta==="direita")jogarPeca(a.id,ponta);
  }
  function limparArrasto() {
    if(!arrasto)return;
    const a=arrasto;arrasto=null;fantasma.hidden=true;
    if(comandos.hasPointerCapture(a.pointer))comandos.releasePointerCapture(a.pointer);
  }
  const terminarArrasto=(ev:PointerEvent)=>encerrarArrasto(ev,true);
  const cancelarArrasto=(ev:PointerEvent)=>encerrarArrasto(ev,false);
  const evitarCliqueArrasto=(ev:MouseEvent)=>{
    if(suprimirClique&&ev.detail!==0&&ev.target===suprimirClique){ev.preventDefault();ev.stopImmediatePropagation();suprimirClique=null;}
  };
  comandos.addEventListener("pointerdown",iniciarArrasto);
  comandos.addEventListener("pointermove",moverArrasto);
  comandos.addEventListener("pointerup",terminarArrasto);
  comandos.addEventListener("pointercancel",cancelarArrasto);
  comandos.addEventListener("lostpointercapture",ev=>{if(ev.target===comandos)limparArrasto()});
  comandos.addEventListener("click",evitarCliqueArrasto,true);

  function desenharComandos(mao: EstadoDomino["maos"][number], sel: number) {
    const ativo = vagaVisivel >= 0 && (toque.matches || !!ganchos.jogarDomino) && (!contagemRemota || !!ganchos.jogarDomino);
    comandos.hidden = !ativo;
    if (!ativo) { limparArrasto(); return; }
    const vez = estado.proximo === vagaVisivel && !estado.rodadaFechada && ganchos.entradaAtiva?.() !== false;
    if(!vez)limparArrasto();
    const pontas = estado.pontas;
    const tem = temJogadaDomino(mao, pontas);
    const chave = JSON.stringify([mao.map(p => p.id), sel, vez, pontas, monteRemoto ?? estado.monte.length]);
    if (assinatura === chave) return;
    assinatura = chave;
    const maoEl = document.createElement("div");
    maoEl.className = "domino-toque__mao";
    const acoes = document.createElement("div");
    acoes.className = "domino-toque__acoes";
    const peca = mao[sel];
    const botao = (pai: HTMLElement, texto: string, nome: string, habilitado: boolean, aoTocar: () => void) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = texto; b.setAttribute("aria-label", nome); b.disabled = !habilitado;
      b.onclick = () => {
        if (estado.proximo !== vagaVisivel || estado.rodadaFechada || ganchos.entradaAtiva?.() === false) return;
        aoTocar();
      };
      pai.appendChild(b);
      return b;
    };
    mao.forEach((p, i) => {
      const b = botao(maoEl, `${p.a} | ${p.b}`, `Peça ${p.a} e ${p.b}`, vez, () => { selecionadas[vagaVisivel] = i; });
      b.setAttribute("aria-pressed", String(i === sel)); b.dataset.peca=p.id;
    });
    function jogar(ponta: PontaDomino) {
      if (estado.maos[vagaVisivel]?.[sel]?.id !== peca?.id) return;
      if (!peca) return;
      jogarPeca(peca.id,ponta);
    }
    if (pontas) {
      for (const [i, ponta] of (["esquerda", "direita"] as const).entries()) {
        const valor = pontas[i];
        botao(acoes, `${i === 0 ? "Esquerda" : "Direita"} · ${valor}`, `Jogar na ponta ${ponta} (${valor})`, vez && podeEncaixarDomino(estado, vagaVisivel, sel, ponta), () => jogar(ponta)).dataset.ponta=ponta;
      }
    } else botao(acoes, "Jogar peça", "Jogar peça inicial", vez && podeEncaixarDomino(estado, vagaVisivel, sel, "esquerda"), () => jogar("esquerda")).dataset.ponta="esquerda";
    if (!tem) {
      const compra = (monteRemoto ?? estado.monte.length) > 0;
      botao(acoes, compra ? "Comprar" : "Passar", compra ? "Comprar do monte" : "Passar a vez", vez, () => {
        const comando = compra ? "comprar" : "passar";
        if (ganchos.jogarDomino) ganchos.jogarDomino(comando); else aplicarComando(vagaVisivel, comando);
      });
    }
    if (!vez) {
      const aviso = document.createElement("span");
      aviso.textContent = "Aguarde sua vez";
      acoes.replaceChildren(aviso);
    }
    const anterior = comandos.querySelector(".domino-toque__mao")?.scrollLeft ?? 0;
    comandos.replaceChildren(maoEl, acoes);
    maoEl.scrollLeft = anterior;
  }
  function apontar(ev: PointerEvent) {
    if (comandos.hidden === false || vagaVisivel < 0 || estado.proximo !== vagaVisivel || estado.rodadaFechada || contagemRemota || ganchos.entradaAtiva?.() === false) return;
    const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const hit = (p: Retangulo) => x >= p.x && y >= p.y && x <= p.x + p.w && y <= p.y + p.h;
    const alvo = maoTela.findIndex(hit);
    if (alvo >= 0) { selecionadas[vagaVisivel] = alvo; return; }
    const ponta = pontasTela.find(p => hit(p.alvo));
    if (ponta) lados[vagaVisivel] = ponta.ponta;
  }
  function desenhar(_alfa:number,dt:number){
    qualidade.registrar(dt*1000,!document.hidden);
    anim+=Math.min(.05,Math.max(0,dt));
    const area={x:7,y:6,w:Math.max(1,w-14),h:Math.max(1,h-12)};
    const baixo=h<355, compacto=w<475, linhaBase=baixo?16:compacto?20:25;
    const topoBarra=baixo?8:16, alturaBarra=baixo?37:compacto?52:63;
    const painelW=Math.min(w-30,760),x0=(w-painelW)/2;
    const badgeCols=Math.min(estado.jogadores,compacto?4:8),badgeRows=Math.ceil(estado.jogadores/badgeCols);
    const badgeY=topoBarra+alturaBarra+(baixo?5:12), badgeH=badgeRows*linhaBase+(baixo?5:12), badge=painelW/badgeCols;
    const mao=estado.maos[vagaVisivel]??[],sel=Math.min(selecionadas[vagaVisivel]??0,Math.max(0,mao.length-1));
    desenharComandos(mao, sel);
    const base=!comandos.hidden?108:baixo?Math.max(48,Math.min(h*.25,82)):Math.max(84,Math.min(h*.27,142));
    const mesaFim=h-base-(baixo?22:32),mesaInicio=badgeY+badgeH+(baixo?12:22);
    const centro={x:x0+13,y:mesaInicio,w:Math.max(1,painelW-26),h:Math.max(1,mesaFim-mesaInicio)};
    const cadeia=cadeiaDomino(estado.jogadas,estado.mesa), pecas=arranjarDomino(cadeia,centro,98,true);
    const novo=estado.jogadas.at(-1)?.peca.id??"";
    const rodada=estado.jogadas[0]?.peca.id??"";
    if(rodada!==rodadaVisual){rodadaVisual=rodada;ultimoId="";idade=1;}
    if(novo!==ultimoId){ultimoId=novo;idade=0;}
    idade+=Math.min(.06,Math.max(0,dt));
    for(const p of pecas)if(p.id===ultimoId&&idade<.30){
      const z=1-idade/.30;p.y-=z*z*Math.min(5,p.h*.18);p.salto=6*z*z;
    }
    maoTela=arranjarDomino(comandos.hidden ? mao : [],{x:x0+8,y:h-base+(baixo?6:9),w:Math.max(1,painelW-16),h:Math.max(1,base-(baixo?23:34))},86,false);
    maoTela.forEach((p,i)=>{p.sel=i===sel;if(p.sel){p.y-=3+Math.sin(anim*5)*.65;p.salto=2.2;}});
    pontasTela=[];
    if(estado.pontas&&pecas.length){
      const esq=pecas[0],dir=pecas[pecas.length-1];
      const yE=Math.max(badgeY+badgeH+1,esq.y-18),yD=dir.y+dir.h+5;
      pontasTela=[
        {ponta:"esquerda",alvo:{x:esq.x,y:yE,w:38,h:15}},
        {ponta:"direita",alvo:{x:Math.min(w-39,dir.x+dir.w-38),y:yD,w:38,h:15}},
      ];
    }
    ctx.clearRect(0,0,w,h);
    const todo=[...pecas,...maoTela], visual=cena?.pintar(area,todo,anim,dt)??false;
    canvas.dataset.visual=visual?"3d":"2d";
    if(!visual){
      const luz=ctx.createRadialGradient(w*clima.foco[0],h*(1-clima.foco[1]),0,w/2,h/2,Math.max(w,h));luz.addColorStop(0,clima.sala[1]);luz.addColorStop(1,clima.sala[0]);ctx.fillStyle=luz;ctx.fillRect(0,0,w,h);
      if(area.w>=18&&area.h>=18){
        tarja(area,clima.madeira[0],clima.metal);const interior={x:area.x+8,y:area.y+8,w:area.w-16,h:area.h-16};tarja(interior,clima.superficie[1],clima.metal);const g=ctx.createLinearGradient(interior.x,interior.y,interior.x,interior.y+interior.h);g.addColorStop(0,clima.superficie[1]);g.addColorStop(1,clima.superficie[0]);ctx.fillStyle=g;ctx.fillRect(interior.x+2,interior.y+2,Math.max(0,interior.w-4),Math.max(0,interior.h-4));
      }
      todo.forEach(p=>{tarja({x:p.x+1,y:p.y+3,w:p.w,h:p.h},clima.sombra);peca2d(p);});
    }
    if(w<45||h<90)return;
    const bar={x:x0,y:topoBarra,w:painelW,h:alturaBarra};
    tarja(bar,"#0c2527e8","#9b804c");
    texto("DOMINÓ · "+estado.alvo,x0+bar.w*.15,bar.y+(baixo?11:14),(baixo||compacto)?9:12,"#e1bc7c",bar.w*.24);
    texto(estado.placar[0]+" : "+estado.placar[1],w/2,bar.y+(baixo?12:15),baixo?15:compacto?17:22,"#fff5d8");
    texto("MONTE "+(monteRemoto??estado.monte.length),x0+bar.w*.84,bar.y+(baixo?11:14),(baixo||compacto)?9:12,"#c6e8df",bar.w*.23);
    texto(estado.ultimaAcao,w/2,bar.y+(baixo?27:37),(baixo||compacto)?9:13,"#d7f2e7",bar.w-14);
    for(let i=0;i<estado.jogadores;i++){
      const x=x0+(i%badgeCols)*badge,y=badgeY+Math.floor(i/badgeCols)*linhaBase;
      const vez=estado.proximo===i,cor=COR_TIME[i%2],quantidade=contagemRemota?.[i]??estado.maos[i]?.length??0;
      tarja({x:x+2,y,w:Math.max(1,badge-4),h:linhaBase-3},vez?"#153b37":"#0a292b86",vez?"#e0ba75":undefined);
      texto(nome(i),x+badge*.42,y+(linhaBase-3)/2,compacto?8:10,vez?"#ffe2a9":cor,badge*.67);
      texto(String(quantidade),x+badge*.85,y+(linhaBase-3)/2,compacto?9:11,"#e1f8ef",badge*.2);
    }
    if(!pecas.length)texto("Maior bucha: "+nome(estado.inicial)+" começa",w/2,(mesaInicio+mesaFim)/2,compacto?12:15,"#f5e1ad",painelW-10);
    for(const [i,p]of pontasTela.entries()){
      const ativa=lados[vagaVisivel]===p.ponta,valor=estado.pontas?.[i];
      const indiceArrasto=arrasto?.ativo?mao.findIndex(peca=>peca.id===arrasto?.id):sel;
      const legal=vagaVisivel>=0&&podeEncaixarDomino(estado,vagaVisivel,indiceArrasto,p.ponta);
      tarja(p.alvo,legal?"#235b3e":ativa?"#135450":"#102c31",legal?"#f3d88b":ativa?"#5dfff0":"#94b6a1");
      texto((i===0?"E":"D")+" · "+valor,p.alvo.x+p.alvo.w/2,p.alvo.y+p.alvo.h/2,9,ativa?"#fff4cc":"#d4ebdf");
    }
    texto(vagaVisivel<0?"Mesa compartilhada":"Sua mão",w/2,h-base+2,compacto?9:11,"#e2c38d");
    texto(compacto?"↑/↓ ponta · A joga · B compra/passa":"←/→ peça · ↑/↓ ponta · A encaixa · B compra/passa ou troca ponta",w/2,h-(baixo?10:15),(baixo||compacto)?9:12,"#d1ece5",painelW);
  }
  alterarNivel(qualidade.nivel);
  const ro=new ResizeObserver(redimensionar);ro.observe(caixa);
  canvas.addEventListener("pointerup",apontar);
  return {
    slot: remoto ? undefined : criarSlotNativo("domino", [modo], vagas, () => ({ estado, passo, semente, selecionadas, lados, entradasAnt, pensaEm, fimRodadaEm, terminou, ultimoEvento }), novo => { estado = novo.estado; passo = novo.passo; semente = novo.semente; selecionadas = novo.selecionadas; lados = novo.lados; entradasAnt = novo.entradasAnt; pensaEm = novo.pensaEm; fimRodadaEm = novo.fimRodadaEm; terminou = novo.terminou; ultimoEvento = novo.ultimoEvento; privados.clear(); eventos = []; resetVisual(); }),
    iniciarRodada, passo: passoJogo, desenhar,
    placar(): InfoPlacar {
      const restante = Math.max(0, timeLimit - passo);
      return { tempo: Math.ceil(restante / 60), alerta: restante < 30 * 60, jogadores: Array.from({ length: vagas.length }, (_, i) => ({ vivo: true, texto: "Time " + (i % 2 + 1) + " · " + estado.placar[i % 2] })) };
    },
    redimensionar,
    quadro(para: number) {
      return serializar(quadroDominoPrivado(estado, para));
    },
    tirarEventos() { const e = eventos.map(x => serializar(x)); eventos = []; return e; },
    aplicar(s: unknown, ev: unknown[]) {
      const e = desserializar(s) as (EstadoDomino & { contagem?: number[]; contagemMonte?: number }) | null;
      if (!e || !Array.isArray(e.maos) || !Array.isArray(e.placar)) return;
      estado = e; contagemRemota=e.contagem; monteRemoto=e.contagemMonte; eventos = ev.map(x => desserializar(x));
    },
    destruir() { limparArrasto(); ro.disconnect();canvas.removeEventListener("pointerup",apontar);cena?.destruir();comandos.remove();fantasma.remove();canvas.remove(); },
  };
}

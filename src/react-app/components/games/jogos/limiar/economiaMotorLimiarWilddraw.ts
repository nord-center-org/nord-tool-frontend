import { type EstadoLimiar, equipamentosColetaveisLimiar, confirmarColetaEquipamentoLimiar, conclusoesCapituloLimiar, confirmarConclusaoCapituloLimiar, LARGURA_LIMIAR as W, ALTURA_LIMIAR as H, TÍTULO_FONTE, COR_FONTE_LIMIAR } from "@/react-app/utils/games/limiar";
import { observarPremiosModosWilddraw, marcoPremiosModosWilddraw, premiosModosWilddraw, registrarPremiosModosWilddraw, configurarPremiosModosWilddraw } from "./recompensasModosWilddraw";
import { configurarDiarioCombateWilddraw } from "./registroDiarioCombateWilddraw";
import { configurarConquistasCombateWilddraw } from "./conquistasCombateWilddraw";
import { configurarRecorrentesWilddraw, marcoRecorrentesWilddraw, registrarPartidaRecorrentesWilddraw } from "./recompensasRecorrentesWilddraw";
import { registrarLootProtegidoWilddraw, fichaEquipamento, registrarRecompensaCapituloWilddraw } from "./dadosInventarioWilddraw";
import { registrarGemaSaqueWilddraw } from "./aprimoramentosWilddraw";
import { gemaWilddraw } from "./catalogoAprimoramentosWilddraw";
import { moedasConclusaoNaPartidaWilddraw, fichaRecompensaWilddraw } from "./recompensasCapituloWilddraw";
import { provaTreinoFichasWilddraw } from "./treinoFichasMotorWilddraw";
import { registrarFichaTreinoWilddraw } from "./fichasEventoWilddraw";
import { creditarQuadroSaldoWilddraw } from "./saldoWilddraw";
import { sementeDoRng } from "@/react-app/utils/games/rngEstado";
import { type QuadroEvento } from "./replayEventoWilddraw";
import { type ImpactoFlechaWilddraw } from "../../../../utils/games/impactoFlechaWilddraw.ts";
import { type ArmaFantasiaWilddraw } from "./catalogoArmasFantasiaWilddraw";
import { type FamiliarIdWilddraw } from "./catalogoFamiliaresPermanentesWilddraw";
import { type TextoFeedbackWilddraw, FEEDBACK_WILDDRAW_PADRAO, nivelMinimoFeedbackWilddraw } from "./feedbackWilddraw";
import { observarFeedbackWilddraw } from "./preferenciasFeedbackWilddraw";
import { criarGovernadorDesempenhoWilddraw, limitesDesempenhoWilddraw } from "./desempenhoWilddraw";
import { observarDesempenhoWilddraw } from "./preferenciasDesempenhoWilddraw";
import { lerCameraWilddraw } from "./preferenciaCameraWilddraw";
import { criarCartaoRotaObjetivosWilddraw } from "./cartaoRotaObjetivosWilddraw";
import { familiasAtivasWilddraw, LIMITE_FAMILIAS_ATIVAS_WILDDRAW, classePoderWilddraw, NOMES_FAMILIAS_ATIVAS_WILDDRAW } from "@/react-app/utils/games/limitePoderesWilddraw";
import { criarCartaoPoderWilddraw } from "./artePoderWilddraw";
import { cartaEvolucaoPoderWilddraw } from "../../../../utils/games/evolucaoPoderWilddraw";
import { CARTA_LIMIAR } from "@/react-app/utils/games/cartasLimiar";
import type { ContextoRecursosMotorLimiarWilddraw } from './recursosMotorLimiarWilddraw';
export function criarEconomiaMotorLimiarWilddraw(ctxBaseMotor:ContextoRecursosMotorLimiarWilddraw){
function guardarPremiosModos(s:EstadoLimiar){
    observarPremiosModosWilddraw(s);const marco=marcoPremiosModosWilddraw(s);
    if(!marco||ctxBaseMotor.ultimoMarcoModo===marco||ctxBaseMotor.salvandoModo||s.passo<ctxBaseMotor.retentarModo)return;
    ctxBaseMotor.salvandoModo=true;const antes=premiosModosWilddraw(ctxBaseMotor.idUsuario).reduce((n,p)=>n+p.quantidade,0);
    void registrarPremiosModosWilddraw(ctxBaseMotor.idUsuario,s).then(ok=>{
      if(ctxBaseMotor.e!==s)return;
      if(ok){ctxBaseMotor.ultimoMarcoModo=marco;const depois=premiosModosWilddraw(ctxBaseMotor.idUsuario).reduce((n,p)=>n+p.quantidade,0);if(depois>antes)avisarRecompensa("Troféu de modalidade — veja na Coleção!");}
      else ctxBaseMotor.retentarModo=s.passo+120;
    }).finally(()=>{ctxBaseMotor.salvandoModo=false;});
  }
function configurarLoot(s:EstadoLimiar){
    ctxBaseMotor.ultimoMarcoModo="";ctxBaseMotor.retentarModo=0;
    configurarPremiosModosWilddraw(s,{conta:ctxBaseMotor.idUsuario,local:ctxBaseMotor.local,previa:ctxBaseMotor.previa,ranqueado:!!ctxBaseMotor.enviarReplay||!!ctxBaseMotor.evento?.edicao,privada:ctxBaseMotor.privada>=0,treino:!!ctxBaseMotor.treinoEvento||!!ctxBaseMotor.evento?.treinoEvento,desafio:!!ctxBaseMotor.desafioEspecial,evento:ctxBaseMotor.evento?.id});
    configurarDiarioCombateWilddraw(s,{conta:ctxBaseMotor.idUsuario,local:ctxBaseMotor.local,previa:ctxBaseMotor.previa,ranqueado:!!ctxBaseMotor.enviarReplay,privada:ctxBaseMotor.privada>=0,evento:!!ctxBaseMotor.evento,sentinela:!!(ctxBaseMotor.evento?.id==="sentinela"&&!ctxBaseMotor.evento.edicao&&s.sentinela),desafioEspecial:ctxBaseMotor.desafioEspecial});
    configurarConquistasCombateWilddraw(s,{conta:ctxBaseMotor.idUsuario,local:ctxBaseMotor.local,previa:ctxBaseMotor.previa,ranqueado:!!ctxBaseMotor.enviarReplay,privada:ctxBaseMotor.privada>=0,evento:!!ctxBaseMotor.evento,desafioEspecial:ctxBaseMotor.desafioEspecial});
    configurarRecorrentesWilddraw(s,{conta:ctxBaseMotor.idUsuario,local:ctxBaseMotor.local,previa:ctxBaseMotor.previa,ranqueado:!!ctxBaseMotor.enviarReplay,privada:ctxBaseMotor.privada>=0,evento:!!ctxBaseMotor.evento||ctxBaseMotor.desafioEspecial,sentinela:!!(ctxBaseMotor.evento?.id==="sentinela"&&!ctxBaseMotor.evento.edicao&&s.sentinela)});
    ultimaTentativaRecompensa=-60;limparAvisoRecompensa();
    ctxBaseMotor.tentativasLoot.clear();
    const autorizado=!ctxBaseMotor.previa&&!ctxBaseMotor.desafioEspecial&&!ctxBaseMotor.enviarReplay&&ctxBaseMotor.privada<0&&ctxBaseMotor.local>=0&&Number.isSafeInteger(ctxBaseMotor.idUsuario)&&Number(ctxBaseMotor.idUsuario)>0&&s.combateV3&&!s.jogadores[ctxBaseMotor.local]?.bot;
    const modoLoot=autorizado&&s.modo==="expedicao"&&!ctxBaseMotor.evento?"expedicao":autorizado&&s.modo==="surto"&&s.sentinela&&ctxBaseMotor.evento?.id==="sentinela"&&!ctxBaseMotor.evento.edicao?"sentinela":undefined;
    if(!modoLoot||s.lootConta!==undefined&&s.lootConta!==ctxBaseMotor.idUsuario){
      s.lootConta=undefined;s.lootVaga=undefined;s.lootModo=undefined;s.itens=s.itens.filter(i=>i.tipo!=="equipamento");return;
    }
    s.lootConta=ctxBaseMotor.idUsuario;s.lootVaga=ctxBaseMotor.local;s.lootModo=modoLoot;
  }
function coletarLoot(s:EstadoLimiar){
    if(!s.lootModo||ctxBaseMotor.idUsuario===undefined||ctxBaseMotor.previa||ctxBaseMotor.enviarReplay||ctxBaseMotor.privada>=0||ctxBaseMotor.local<0)return;
    for(const item of equipamentosColetaveisLimiar(s,ctxBaseMotor.local,ctxBaseMotor.idUsuario)){
      const chaveSaque=s.idPartidaSaldo+":"+item.id;
      if(ctxBaseMotor.lootEmCurso.has(chaveSaque)||s.passo<(ctxBaseMotor.tentativasLoot.get(item.id)??0))continue;
      ctxBaseMotor.tentativasLoot.set(item.id,s.passo+60);ctxBaseMotor.lootEmCurso.add(chaveSaque);
      const modoLoot=s.lootModo,conta=ctxBaseMotor.idUsuario;
      void (async()=>{
        try{
          const r=await registrarLootProtegidoWilddraw(conta,item.origemLoot,{modo:modoLoot,ranqueado:false,evento:false,combateV3:true,humano:true});
          if(ctxBaseMotor.e!==s)return;
          if(r.ok&&(r.status==="recebido"||r.status==="duplicado")){
            const gema=await registrarGemaSaqueWilddraw(conta,item.origemLoot,{modo:modoLoot,ranqueado:false,evento:false,combateV3:true,humano:true});
            if(ctxBaseMotor.e!==s)return;
            if(!gema.ok){if(textos.length<32)textos.push({x:item.x,y:item.y,texto:gema.motivo,t:0});return;}
            if(confirmarColetaEquipamentoLimiar(s,item.id,ctxBaseMotor.local,conta)){
              if(r.status==="recebido")ctxBaseMotor.efeitoSonoro("coleta","item");
              if(r.status==="recebido"&&r.item&&textos.length<32)textos.push({x:item.x,y:item.y,texto:"Novo equipamento: "+(fichaEquipamento(r.item.ficha)?.nome??"Saque"),t:0});
              if(gema.status==="recebida"&&textos.length<32)textos.push({x:item.x,y:item.y-.65,texto:"Gema: "+(gemaWilddraw(gema.gemaId)?.nome??"Cristal"),t:0});
              if(gema.status==="cheio"&&textos.length<32)textos.push({x:item.x,y:item.y-.65,texto:"Bolsa desta gema cheia",t:0});
            }
          }else if(!r.ok&&textos.length<32)textos.push({x:item.x,y:item.y,texto:r.motivo,t:0});
        }finally{ctxBaseMotor.lootEmCurso.delete(chaveSaque);}
      })();
    }
    const ids=new Set(s.itens.filter(i=>i.tipo==="equipamento").map(i=>i.id));for(const id of ctxBaseMotor.tentativasLoot.keys())if(!ids.has(id))ctxBaseMotor.tentativasLoot.delete(id);
  }
const avisoRecompensa=document.createElement("aside"); avisoRecompensa.setAttribute("role","status"); avisoRecompensa.setAttribute("aria-live","polite"); avisoRecompensa.dataset.recompensaWilddraw="true";
avisoRecompensa.style.cssText="position:absolute;z-index:16;left:50%;bottom:max(.55rem,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:calc(100% - 1.2rem);width:max-content;box-sizing:border-box;padding:.45rem .9rem;border:1px solid #cfac67;border-radius:.65rem;background:linear-gradient(135deg,#2f3b28,#1c2118);box-shadow:0 3px 16px #000c;color:#fff0c9;text-align:center;font:700 clamp(.8rem,2.5vw,1rem)/1.2 Alegreya Wilddraw,Georgia,serif;pointer-events:none;display:none";
if(!ctxBaseMotor.previa)ctxBaseMotor.caixa.append(avisoRecompensa);
let timerRecompensa:ReturnType<typeof setTimeout>|undefined,ultimoAvisoRecompensa="";
function limparAvisoRecompensa(){
    if(timerRecompensa!==undefined)clearTimeout(timerRecompensa);timerRecompensa=undefined;ultimoAvisoRecompensa="";avisoRecompensa.style.display="none";
  }
function avisarRecompensa(texto:string){
    if(!avisoRecompensa.isConnected||texto===ultimoAvisoRecompensa&&timerRecompensa!==undefined)return;
    limparAvisoRecompensa();ultimoAvisoRecompensa=texto;avisoRecompensa.textContent=texto;avisoRecompensa.style.display="block";
    timerRecompensa=setTimeout(limparAvisoRecompensa,5000);
  }
let ultimaTentativaRecompensa=-60,guardandoRecompensa=false,moedasConclusaoConfirmadas=0;
function atualizarMoedasConclusao(s:EstadoLimiar){try{moedasConclusaoConfirmadas=moedasConclusaoNaPartidaWilddraw(ctxBaseMotor.idUsuario,s.idPartidaSaldo,ctxBaseMotor.local,localStorage);}catch{moedasConclusaoConfirmadas=0;}}
function guardarConclusoes(s:EstadoLimiar){
    if(!ctxBaseMotor.idUsuario||ctxBaseMotor.previa||ctxBaseMotor.enviarReplay||ctxBaseMotor.evento||ctxBaseMotor.privada>=0||ctxBaseMotor.local<0||s.capituloReplay||guardandoRecompensa)return;
    const pendentes=conclusoesCapituloLimiar(s);
    if(!pendentes.length||s.passo<ultimaTentativaRecompensa+60)return;
    ultimaTentativaRecompensa=s.passo;guardandoRecompensa=true;
    void (async()=>{
      try{
        for(const recibo of pendentes){
          if(recibo.conta!==ctxBaseMotor.idUsuario||recibo.vaga!==ctxBaseMotor.local)continue;
          const status=await registrarRecompensaCapituloWilddraw(ctxBaseMotor.idUsuario,recibo);
          const j=ctxBaseMotor.e===s?s.jogadores[ctxBaseMotor.local]:undefined;
          if(status==="recebido"||status==="duplicado"){
            confirmarConclusaoCapituloLimiar(s,recibo);if(ctxBaseMotor.e===s)atualizarMoedasConclusao(s);
            if(status==="recebido"&&j)avisarRecompensa(recibo.premio?"Capítulo "+recibo.capitulo+" concluído · +"+recibo.premio.xp+" XP da jornada · +"+recibo.premio.moedas+" moedas · "+fichaRecompensaWilddraw(recibo).nome:"Recompensa: "+fichaRecompensaWilddraw(recibo).nome);
          }else if(j)avisarRecompensa("Recompensa pendente: não foi possível guardar");
        }
      }finally{guardandoRecompensa=false;}
    })();
  }
let fichaTreinoEncerrada:EstadoLimiar|undefined;
let ultimoMarcoRecorrente=0,gravandoRecorrente=false;
function guardarRecorrentes(s:EstadoLimiar){
    const marco=marcoRecorrentesWilddraw(s);if(marco<=ultimoMarcoRecorrente||gravandoRecorrente)return;
    ultimoMarcoRecorrente=marco;gravandoRecorrente=true;void registrarPartidaRecorrentesWilddraw(ctxBaseMotor.idUsuario,s).then(status=>{if(status==="falha"&&ctxBaseMotor.e===s)avisarRecompensa("Recompensa de diario pendente; sera conferida ao voltar.");}).finally(()=>{gravandoRecorrente=false;});
  }
function guardarFichaTreino(s:EstadoLimiar){
    if(!ctxBaseMotor.treinoEvento||!ctxBaseMotor.idUsuario||s.fase!=="fim"||fichaTreinoEncerrada===s||ctxBaseMotor.previa||ctxBaseMotor.enviarReplay||ctxBaseMotor.privada>=0||ctxBaseMotor.local!==0)return;
    fichaTreinoEncerrada=s;
    if(!provaTreinoFichasWilddraw(s)){avisarRecompensa("Treino sem ficha: alcance o marco de participação dentro da edição.");return;}
    void registrarFichaTreinoWilddraw(ctxBaseMotor.idUsuario,s).then(status=>{
      if(ctxBaseMotor.e!==s||!avisoRecompensa.isConnected)return;
      avisarRecompensa(status==="recebida"?"Ficha de evento recebida!":status==="duplicada"?"Ficha desta edição já recebida hoje.":"Ficha não confirmada. Verifique o saldo no balcão de eventos.");
    });
  }
function registrarSaldo(){
    if(ctxBaseMotor.previa||ctxBaseMotor.treinoEvento||ctxBaseMotor.desafioEspecial||ctxBaseMotor.e?.dificuldadeCapituloV1?.desafio||!ctxBaseMotor.idUsuario||ctxBaseMotor.enviarReplay||ctxBaseMotor.local<0||ctxBaseMotor.privada>=0||!ctxBaseMotor.e?.combateV3||!ctxBaseMotor.e.idPartidaSaldo)return;
    const j=ctxBaseMotor.e.jogadores[ctxBaseMotor.local];if(!j||j.bot)return;
    const chave=[ctxBaseMotor.e.idPartidaSaldo,j.moedas??0,j.diamantes??0].join(":");
    if(chave===ctxBaseMotor.ultimoCredito)return;
    if(creditarQuadroSaldoWilddraw(ctxBaseMotor.idUsuario,ctxBaseMotor.local,ctxBaseMotor.e))ctxBaseMotor.ultimoCredito=chave;
  }
function migrarSaldoLegado(s:EstadoLimiar){
    if(!s.combateV3||s.idPartidaSaldo)return;
    const modoId=["expedicao","surto","selo","arena","objetivos"].indexOf(s.modo);
    const bits=[s.sementeTerreno??0,sementeDoRng(s.rng)??0,s.passo,s.sequência,modoId<0?0:modoId,s.andar].map(n=>Math.max(0,n).toString(16)).join("-");
    s.idPartidaSaldo="legado-"+bits;
    s.basePartidaSaldo=s.jogadores.map(j=>({moedas:j.moedas??0,diamantes:j.diamantes??0}));
  }
const gravacao:QuadroEvento[]=[];
let ticksGravados=0,replayEnviado=false;
const correções:{impactoFlechaV1?:ImpactoFlechaWilddraw;golpeArma?:ArmaFantasiaWilddraw;danoContatoArma?:number;x:number;y:number;r:number;c:string;t:number;visual?:number;deX?:number;deY?:number;orbitaVisual?:number;laminaVisual?:number;laminaCores?:string[];criticoVisual?:boolean;impactoCritico?:number;efeitoVisual?:number;origemLamina?:{x:number;y:number};alvosLamina?:{x:number;y:number}[];familiar?:{tipo:number;origem:{x:number;y:number;z:number}};familiarPermanente?:FamiliarIdWilddraw}[]=[];
const textos:TextoFeedbackWilddraw[]=[];
let preferenciaFeedback={...FEEDBACK_WILDDRAW_PADRAO};
const pararFeedback=ctxBaseMotor.previa?()=>{}:observarFeedbackWilddraw(p=>{preferenciaFeedback=p;ctxBaseMotor.cv.dataset.feedbackIntensidade=p.intensidade;ctxBaseMotor.cv.dataset.feedbackGrande=String(p.textoGrande);},ctxBaseMotor.contaVisual);
const desempenho=criarGovernadorDesempenhoWilddraw();
function publicarDesempenho(){ctxBaseMotor.cv.dataset.perfilDesempenho=desempenho.preferencias.perfil;ctxBaseMotor.cv.dataset.nivelDesempenho=String(desempenho.nivel);ctxBaseMotor.cv.dataset.adaptarDesempenho=String(desempenho.preferencias.adaptar);}
const pararDesempenho=ctxBaseMotor.previa?()=>{}:observarDesempenhoWilddraw(p=>{desempenho.configurar(p);publicarDesempenho();},ctxBaseMotor.contaVisual);
const nivelVfx=()=>Math.max(nivelMinimoFeedbackWilddraw(preferenciaFeedback),ctxBaseMotor.previa?0:limitesDesempenhoWilddraw(desempenho.nivel).vfx);
let zoomFallback=lerCameraWilddraw().zoom as number,uBase=1;
function redimensionar(){
    ctxBaseMotor.w=Math.max(1,ctxBaseMotor.caixa.clientWidth);ctxBaseMotor.h=Math.max(1,ctxBaseMotor.caixa.clientHeight);ctxBaseMotor.u=uBase=Math.max(.1,Math.max(ctxBaseMotor.w/W,ctxBaseMotor.h/H))*(ctxBaseMotor.previa?ctxBaseMotor.zoomEnsaio:1);
    ctxBaseMotor.dpr=Math.min(1.7,window.devicePixelRatio||1,Math.sqrt(1_300_000/(ctxBaseMotor.w*ctxBaseMotor.h)));
    ctxBaseMotor.cv.width=Math.max(1,Math.round(ctxBaseMotor.w*ctxBaseMotor.dpr));ctxBaseMotor.cv.height=Math.max(1,Math.round(ctxBaseMotor.h*ctxBaseMotor.dpr));
    ctxBaseMotor.cv.style.width=ctxBaseMotor.w+"px";ctxBaseMotor.cv.style.height=ctxBaseMotor.h+"px";
    ctxBaseMotor.ctx.setTransform(ctxBaseMotor.dpr,0,0,ctxBaseMotor.dpr,0,0);
  }
redimensionar();
function mostrarOferta(s:EstadoLimiar) {
    const rota=s.rotaObjetivos?.escolha;
    if(rota&&s.fase!=="fim"){
      const autor=rota.autor,escolhedor=autor===ctxBaseMotor.próprio,podeTocar=escolhedor&&!ctxBaseMotor.recebendo;
      const titulo="Escolha o próximo caminho";
      const dica="Sem tempo limite · "+(escolhedor?(podeTocar?"Toque numa rota ou A confirma · B alterna":"A confirma · B alterna"):"Aguarde "+(ctxBaseMotor.vagas[autor]?.nome??"o líder"));
      const key="rota:"+rota.opcoes.join("|")+":"+autor+":"+ctxBaseMotor.recebendo;
      ctxBaseMotor.dock.hidden=false;ctxBaseMotor.dock.dataset.rota="true";ctxBaseMotor.dock.dataset.espelho=String(ctxBaseMotor.recebendo);ctxBaseMotor.opções.style.setProperty("--opcoes",String(rota.opcoes.length));
      if(ctxBaseMotor.últimosTitulos!==titulo+"|"+dica){const el=document.createElement("small");el.textContent=dica;ctxBaseMotor.barra.replaceChildren(document.createTextNode(titulo),el);ctxBaseMotor.barra.style.color="#edcb8e";ctxBaseMotor.últimosTitulos=titulo+"|"+dica;}
      if(ctxBaseMotor.chave!==key){
        ctxBaseMotor.chave=key;ctxBaseMotor.opções.replaceChildren(...rota.opcoes.map((id,i)=>criarCartaoRotaObjetivosWilddraw(id,i===rota.indice,!podeTocar,()=>{if(podeTocar&&(ctxBaseMotor.g.entradaAtiva?.()??true))ctxBaseMotor.escolhaRota=id;})));
      }else for(const [i,b] of Array.from(ctxBaseMotor.opções.children).entries())b.setAttribute("aria-pressed",String(i===rota.indice));
      return;
    }
    delete ctxBaseMotor.dock.dataset.rota;
    const o=s.ofertas[ctxBaseMotor.próprio], j=s.jogadores[ctxBaseMotor.próprio];
    if(!o||!j||s.fase==="fim"){ctxBaseMotor.dock.hidden=true;ctxBaseMotor.chave="";return;}
    const t=TÍTULO_FONTE[o.fonte]+(o.fonte==="ônus"?" · custa vida máxima":"");
    const instrução=(s.limiteAtivosV1?`Ativos ${familiasAtivasWilddraw(j.cartas).length}/${LIMITE_FAMILIAS_ATIVAS_WILDDRAW} · Passivos livres · `:"")+(s.fluxoV2?"Sem tempo limite · ":"")+(ctxBaseMotor.recebendo?"A confirma · B alterna":"Toque numa carta · A confirma · B alterna");
    const título=t+"|"+instrução;
    if(título!==ctxBaseMotor.últimosTitulos){
      const dica=document.createElement("small");dica.textContent=instrução;
      ctxBaseMotor.barra.replaceChildren(document.createTextNode(t),dica);ctxBaseMotor.barra.style.color=COR_FONTE_LIMIAR[o.fonte];ctxBaseMotor.últimosTitulos=título;
    }
    const key=o.id+":"+o.cartas.join("|")+":"+ctxBaseMotor.recebendo;
    if(key===ctxBaseMotor.chave){
      // Do not recreate the illustrations or restart animation when a gamepad changes selection.
      for(const [i,b] of Array.from(ctxBaseMotor.opções.children).entries()){
        const ativo=String(i===j.índice);if(b.getAttribute("aria-pressed")!==ativo)b.setAttribute("aria-pressed",ativo);
      }
      return;
    }
    ctxBaseMotor.chave=key;ctxBaseMotor.dock.hidden=false;
    ctxBaseMotor.dock.dataset.espelho=String(ctxBaseMotor.recebendo);
    ctxBaseMotor.opções.style.setProperty("--opcoes",String(o.cartas.length));
    ctxBaseMotor.opções.replaceChildren(...o.cartas.map((id,i)=>criarCartaoPoderWilddraw(s.evolucaoPoderV1?cartaEvolucaoPoderWilddraw(j,id)??CARTA_LIMIAR[id]:CARTA_LIMIAR[id],i===j.índice,ctxBaseMotor.recebendo,()=>{
      if((ctxBaseMotor.g.entradaAtiva?.()??true)&&!ctxBaseMotor.recebendo)ctxBaseMotor.escolha=id;
    })));
    if(s.limiteAtivosV1)for(const [i,b] of Array.from(ctxBaseMotor.opções.children).entries()){
      const classe=classePoderWilddraw(o.cartas[i]);if(!classe)continue;
      const ocupada=classe!=="passivo"&&familiasAtivasWilddraw(j.cartas).includes(classe),tipo=classe==="passivo"?"Passivo":ocupada?"Expansão":"Ativo",r=b.querySelector(".wilddraw-evolucao-raridade");if(r)r.textContent+=` · ${tipo}`;
      (b as HTMLElement).title=classe==="passivo"?"Passivo: não ocupa vaga ativa":`Ativo: ${NOMES_FAMILIAS_ATIVAS_WILDDRAW[classe]}${ocupada?" — família já aberta, não ocupa outra vaga":" — abre uma vaga"}`;
    }
  }
return {
textos,
correções,
get uBase(){return uBase},set uBase(v:typeof uBase){uBase=v},
desempenho,
nivelVfx,
get moedasConclusaoConfirmadas(){return moedasConclusaoConfirmadas},set moedasConclusaoConfirmadas(v:typeof moedasConclusaoConfirmadas){moedasConclusaoConfirmadas=v},
get preferenciaFeedback(){return preferenciaFeedback},set preferenciaFeedback(v:typeof preferenciaFeedback){preferenciaFeedback=v},
get zoomFallback(){return zoomFallback},set zoomFallback(v:typeof zoomFallback){zoomFallback=v},
redimensionar,
registrarSaldo,
migrarSaldoLegado,
configurarLoot,
atualizarMoedasConclusao,
get ultimoMarcoRecorrente(){return ultimoMarcoRecorrente},set ultimoMarcoRecorrente(v:typeof ultimoMarcoRecorrente){ultimoMarcoRecorrente=v},
get fichaTreinoEncerrada(){return fichaTreinoEncerrada},set fichaTreinoEncerrada(v:typeof fichaTreinoEncerrada){fichaTreinoEncerrada=v},
get ticksGravados(){return ticksGravados},set ticksGravados(v:typeof ticksGravados){ticksGravados=v},
gravacao,
get replayEnviado(){return replayEnviado},set replayEnviado(v:typeof replayEnviado){replayEnviado=v},
guardarConclusoes,
guardarFichaTreino,
guardarRecorrentes,
guardarPremiosModos,
coletarLoot,
mostrarOferta,
publicarDesempenho,
limparAvisoRecompensa,
avisoRecompensa,
pararFeedback,
pararDesempenho
};
}
export type ContextoEconomiaMotorLimiarWilddraw=ReturnType<typeof criarEconomiaMotorLimiarWilddraw>;

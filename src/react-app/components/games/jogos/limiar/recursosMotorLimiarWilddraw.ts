import { MOTOR_COMPETICAO_V23, criarGravadorCompeticaoV23Wilddraw } from "./replayCompeticaoV23Wilddraw";
import { MOTOR_COMPETICAO_V22, criarGravadorCompeticaoV22Wilddraw } from "./replayCompeticaoV22Wilddraw";
import { criarGravadorCompeticaoV2Wilddraw } from "./replayCompeticaoV2Wilddraw";
import { desafioPersonalizadoDaRegraWilddraw } from "./desafioPersonalizadoWilddraw";
import { type PrefixoCampanhaEconomiaWilddraw, criarGravadorCampanhaEconomiaWilddraw } from "./gravadorCampanhaEconomiaWilddraw";
import { type QuadroCampanhaEconomiaWilddraw } from "./replayCampanhaEconomiaWilddraw";
import { criarGravadorCampanhaEconomiaV4 } from "./gravadorCampanhaEconomiaV4Wilddraw";
import { criarGravadorCampanhaEconomiaV3 } from "./gravadorCampanhaEconomiaV3Wilddraw";
import { criarGravadorCampanhaEconomiaV2 } from "./gravadorCampanhaEconomiaV2Wilddraw";
import { type EstadoLimiar, type BiomaLimiar, type ModoLimiar } from "@/react-app/utils/games/limiar";
import { avatarComEquipamentosWilddraw, aprimoramentosDoAvatarWilddraw, equipamentosDoAvatarWilddraw } from "./equipamentoVisualAvatarWilddraw";
import { avatarPadrao } from "../../../../utils/avatar.ts";
import { ehDesafioCapituloWilddraw, type RegraEventoWilddraw } from "./eventosWilddraw";
import { versaoArcoCapituloWilddraw, versaoOndasCapituloWilddraw, versaoObjetivosCapituloWilddraw, type CapituloWilddraw } from "./campanhaWilddraw";
import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { type QuadroEvento } from "./replayEventoWilddraw";
import { criarCenaLimiar, PALETA_LIMIAR } from "./CenaLimiar";
import { CORES_JOGADORES } from "../../central/sprites";
import { cosmeticoDoAvatarWilddraw } from "./cosmeticosVisuaisWilddraw";
import { cartão, fonteWilddraw, type SessaoMotorEconomiaWilddraw, type SessaoMotorCompeticaoV2Wilddraw } from "./contratosMotorVisualWilddraw";
import { observarHudWilddraw } from "./preferenciasHudWilddraw";
import { ajustarNomeNaLinhaWilddraw } from "./nomeNaLinhaWilddraw";
import { criarRegistradorSinergiasWilddraw } from "./sinergiasDescobertasWilddraw";
import { criarRegistradorDescobertasWilddraw } from "./descobertasWilddraw";
import { criarRegistradorSegredosWilddraw } from "./registroSegredosWilddraw";
import { criarLimitadorSomWilddraw, type CategoriaSomWilddraw, volumeEfeitosWilddraw, lerPreferenciasSomWilddraw } from "./preferenciasSomWilddraw";
import { audioOriginalWilddraw, trilhaDaPartidaWilddraw, cueMobWilddraw, cueProjetilWilddraw } from "./audioOriginalWilddraw";
import { type MarcoEntradaWilddraw } from "../../../../utils/games/entradaSeguraWilddraw.ts";
import { criarRegistroDestaquesVfxWilddraw } from "./destaquesVfxWilddraw";
import { criarRegistroDerrotasWilddraw } from "./derrotaVisualWilddraw.ts";
import { type IdRotaObjetivoWilddraw } from "@/react-app/utils/games/rotaObjetivosWilddraw";
import { criarPrevisaoRedeWilddraw } from "@/react-app/utils/games/previsaoRedeWilddraw";
import { type VagaJogo, type GanchosMotor } from "../../comum/MolduraPartida";
import { type TierReliquiaWilddraw } from "./reliquiasWilddraw";

export function criarRecursosMotorLimiarWilddraw(caixa:HTMLDivElement, vagas:VagaJogo[], modo:ModoLimiar, bioma:BiomaLimiar, g:GanchosMotor, sementeInicial?:number, capituloInicial=1, aoLiberarCapitulo?:(p:CapituloWilddraw)=>void, eventoRecebido?:RegraEventoWilddraw, enviarReplay?:(quadros:QuadroEvento[])=>void, reliquia?:TierReliquiaWilddraw, capituloReplay?:true, idUsuario?:number, previa=false, qualidadeCampoV2?:true, sessaoEconomia?:SessaoMotorEconomiaWilddraw, sessaoCompeticao?:SessaoMotorCompeticaoV2Wilddraw){
if(sessaoEconomia&&(modo!=="expedicao"||bioma!==sessaoEconomia.regras.bioma||capituloInicial!==sessaoEconomia.regras.capitulo||vagas.length!==1||vagas[0].bot||vagas[0].privada||previa||eventoRecebido||enviarReplay||reliquia||capituloReplay||aoLiberarCapitulo||idUsuario||g.idUsuarioDescobertas))throw Error("Sessão econômica incompatível.");
if(sessaoCompeticao&&(sessaoEconomia||modo!==sessaoCompeticao.regras.modo||bioma!==sessaoCompeticao.regras.bioma||vagas.length!==1||vagas[0].bot||vagas[0].privada||previa||eventoRecebido||enviarReplay||reliquia||capituloReplay||aoLiberarCapitulo||idUsuario||g.idUsuarioDescobertas))throw Error("Sessao competitiva incompativel.");
const disputa=sessaoCompeticao?(sessaoCompeticao.regras.versaoMotor===MOTOR_COMPETICAO_V23?criarGravadorCompeticaoV23Wilddraw:sessaoCompeticao.regras.versaoMotor===MOTOR_COMPETICAO_V22?criarGravadorCompeticaoV22Wilddraw:criarGravadorCompeticaoV2Wilddraw)(sessaoCompeticao.regras,sessaoCompeticao.prefixo?.quadros??[]):undefined;
const treinoPersonalizado=!!sessaoCompeticao&&!!desafioPersonalizadoDaRegraWilddraw(sessaoCompeticao.regras);
if(treinoPersonalizado&&disputa)disputa.estado.tituloEvento="Desafio personalizado";
const adaptadorDisputa=disputa?{estado:disputa.estado,terminou:disputa.terminou,passo:(entrada:Parameters<typeof disputa.passo>[0],carta:string|null,especial=false)=>{if(especial)throw Error("Especial fora do perfil neutro.");return disputa.passo(entrada,carta);},checkpoint:():PrefixoCampanhaEconomiaWilddraw=>({quadros:disputa.checkpoint().map(q=>[...q,false] as QuadroCampanhaEconomiaWilddraw),ticks:disputa.ticks(),terminou:disputa.terminou()})}:undefined;
const regrasEconomia=sessaoEconomia?.regras;
const gravador=regrasEconomia?(regrasEconomia.versao==="campanha-reliquia-v4" ?criarGravadorCampanhaEconomiaV4(regrasEconomia,sessaoEconomia?.prefixo?.quadros) :regrasEconomia.versao==="campanha-aprimorada-v3"
    ?criarGravadorCampanhaEconomiaV3(regrasEconomia,sessaoEconomia?.prefixo?.quadros)
    :regrasEconomia.versao==="campanha-loot-v2"
    ?criarGravadorCampanhaEconomiaV2(regrasEconomia,sessaoEconomia?.prefixo?.quadros)
    :criarGravadorCampanhaEconomiaWilddraw(regrasEconomia,sessaoEconomia?.prefixo?.quadros)):adaptadorDisputa;
const capituloEconomia=regrasEconomia?.capitulo??1;
const terminouEconomia=(e:EstadoLimiar)=>disputa?disputa.terminou():e.fase==="fim"||e.andar>capituloEconomia;
if(regrasEconomia?.versao==="campanha-aprimorada-v3"||regrasEconomia?.versao==="campanha-reliquia-v4"){
    const fichas=Object.fromEntries(Object.entries(regrasEconomia.carga).map(([s,p])=>[s,p!.ficha]));
    vagas=[{...vagas[0],avatar:avatarComEquipamentosWilddraw(vagas[0].avatar??avatarPadrao(0),fichas)}];
  }else if(regrasEconomia?.versao==="campanha-loot-v2"){
    vagas=[{...vagas[0],avatar:avatarComEquipamentosWilddraw(vagas[0].avatar??avatarPadrao(0),regrasEconomia.carga)}];
  }
if(disputa&&sessaoCompeticao?.prefixo&&(disputa.ticks()!==sessaoCompeticao.prefixo.ticks||disputa.terminou()!==sessaoCompeticao.prefixo.terminou))throw Error("Prefixo competitivo incompativel.");
if(gravador&&sessaoEconomia?.prefixo){const cp=gravador.checkpoint();if(cp.ticks!==sessaoEconomia.prefixo.ticks||cp.terminou!==sessaoEconomia.prefixo.terminou)throw Error("Prefixo econômico incompatível.");}
const desafioEspecial=!previa&&!enviarReplay&&ehDesafioCapituloWilddraw(modo,capituloReplay,eventoRecebido);
const evento=desafioEspecial?undefined:eventoRecebido;
const objetivosBiomaCasual=modo==="expedicao"&&!previa&&!enviarReplay&&!evento;
const arcoCasual=objetivosBiomaCasual&&!desafioEspecial&&!capituloReplay&&!!idUsuario;
const lerArcoCapitulo=(raiz:number,capitulo:number,b:BiomaLimiar)=>{if(!arcoCasual||!idUsuario)return;try{return versaoArcoCapituloWilddraw(localStorage,String(idUsuario),raiz,capitulo,b);}catch{return undefined;}};
const lerOndasCapitulo=(raiz:number,capitulo:number,b:BiomaLimiar)=>{if(!objetivosBiomaCasual||!idUsuario)return;try{return versaoOndasCapituloWilddraw(localStorage,String(idUsuario),raiz,capitulo,b);}catch{return undefined;}};
const lerFormatoCapitulo=(raiz:number,capitulo:number,b:BiomaLimiar)=>{if(!objetivosBiomaCasual||!idUsuario)return;try{return versaoObjetivosCapituloWilddraw(localStorage,String(idUsuario),raiz,capitulo,b);}catch{return undefined;}};
const palco=document.createElement("div"); palco.className="wilddraw-palco";
const cv=document.createElement("canvas"); cv.setAttribute("aria-label","Arena de "+nomeJogo("limiar")); cv.style.cssText="position:relative;display:block";
palco.append(cv); caixa.append(palco);
const ctx=cv.getContext("2d")!;
let passosDesdeCheckpoint=0,checkpointEconomia:"pronto"|"pendente"|"falha"|"invalido"="pronto",motorEconomiaIniciado=false;
let checkpointEmCurso:Promise<boolean>|undefined,resultadoTreinoNotificado=false;
function salvarCheckpointEconomia():Promise<boolean>{
    if(checkpointEmCurso)return checkpointEmCurso;
    if(!sessaoEconomia&&!sessaoCompeticao||!gravador||checkpointEconomia==="invalido")return Promise.resolve(false);
    const cp=gravador.checkpoint();if(cp.ticks===0||passosDesdeCheckpoint===0&&checkpointEconomia==="pronto")return Promise.resolve(true);
    checkpointEconomia="pendente";cv.dataset.checkpointEconomia=checkpointEconomia;
    checkpointEmCurso=Promise.resolve().then(()=>sessaoEconomia?sessaoEconomia.guardar(cp):sessaoCompeticao!.guardar({quadros:cp.quadros.map(q=>q.slice(0,5) as QuadroEvento),ticks:cp.ticks,terminou:cp.terminou})).then(ok=>{
      checkpointEconomia=ok?"pronto":"falha";if(ok)passosDesdeCheckpoint=0;
      if(ok&&cp.terminou&&treinoPersonalizado&&disputa&&!resultadoTreinoNotificado){const resultado=disputa.resultado();if(resultado.concluido){resultadoTreinoNotificado=true;try{sessaoCompeticao?.aoResultadoTreino?.(resultado.pontuacao);}catch{/* recorde local opcional */}}}
      return ok;
    },()=>{checkpointEconomia="falha";return false;}).finally(()=>{cv.dataset.checkpointEconomia=checkpointEconomia;checkpointEmCurso=undefined;});
    return checkpointEmCurso;
  }
if(gravador){cv.dataset.checkpointEconomia="pronto";if(regrasEconomia)cv.dataset.versaoEconomia=regrasEconomia.versao;else if(sessaoCompeticao)cv.dataset.versaoCompeticao=sessaoCompeticao.regras.versaoMotor;}
const avataresVagas=vagas.map(v=>v.avatar);
const cena=criarCenaLimiar(palco,cv,bioma,CORES_JOGADORES,undefined,previa?1.72:1,avataresVagas);
const visualUpVagas=vagas.map(v=>aprimoramentosDoAvatarWilddraw(v.avatar));
const visualCristaisVagas=vagas.map(v=>({cosmetico:cosmeticoDoAvatarWilddraw(v.avatar),eq:equipamentosDoAvatarWilddraw(v.avatar)}));
let tema=PALETA_LIMIAR[bioma],zoomEnsaio=1.72,focoEnsaio={x:0,y:0};
let cenaCercoAnterior:{andar:number;bioma:BiomaLimiar;passo:number}|undefined;
let cancelarTravessiaCerco=()=>{};
function limparTravessiaCerco(){cancelarTravessiaCerco();cancelarTravessiaCerco=()=>{};cenaCercoAnterior=undefined;}
const dock=document.createElement("section"); dock.className="wilddraw-evolucao"; dock.setAttribute("aria-label","Escolha de evolução"); dock.hidden=true;
const barra=cartão(""); barra.className="wilddraw-evolucao-titulo";
const opções=document.createElement("div"); opções.className="wilddraw-evolucao-opcoes";
dock.append(barra,opções); caixa.append(dock);
const cabecalho=document.createElement("div"); cabecalho.className="wilddraw-hud";
const ficha=document.createElement("section"); ficha.className="wilddraw-ficha"; ficha.setAttribute("aria-label","Cartão do jogador");
const nomeFicha=document.createElement("strong");
const nivelFicha=document.createElement("small");
const vida=document.createElement("progress"); vida.className="wilddraw-vida"; vida.setAttribute("aria-label","Vida");
const xp=document.createElement("progress"); xp.className="wilddraw-xp"; xp.setAttribute("aria-label","Experiência para o próximo nível");
const armasHud=document.createElement("div"); armasHud.className="wilddraw-armas-hud"; armasHud.hidden=true;
const armaI=document.createElement("span"),armaII=document.createElement("span"),trocaBar=document.createElement("progress"); trocaBar.max=1; trocaBar.setAttribute("aria-label","Tempo para trocar arma"); armasHud.append(armaI,armaII,trocaBar); armasHud.setAttribute("aria-label","Armas: A ou Z/Espaço para trocar");
const especialBtn=document.createElement("button"); especialBtn.type="button"; especialBtn.className="wilddraw-especial-hud"; especialBtn.hidden=true;
let especialPendente=false;
especialBtn.addEventListener("click",()=>{if(!recebendo&&local>=0&&privada<0&&(g.entradaAtiva?.()??true)&&!especialBtn.disabled)especialPendente=true;});
const ativosHud=document.createElement("small"); ativosHud.className="wilddraw-ativos-hud"; ativosHud.hidden=true;
const classeHud=document.createElement("small"); classeHud.className="wilddraw-classe-hud"; classeHud.hidden=true;
const esquivaHud=document.createElement("small"); esquivaHud.className="wilddraw-esquiva-hud";
const detalhesBtn=document.createElement("button"); detalhesBtn.type="button"; detalhesBtn.className="wilddraw-detalhes-btn"; detalhesBtn.textContent="Detalhes"; detalhesBtn.setAttribute("aria-expanded","false"); detalhesBtn.hidden=previa;
const detalhesHud=document.createElement("section"); detalhesHud.className="wilddraw-detalhes-hud"; detalhesHud.setAttribute("aria-label","Detalhes da partida"); detalhesHud.hidden=true;
const detalhesLinhas=Array.from({length:5},()=>document.createElement("span")); detalhesHud.append(...detalhesLinhas);
detalhesBtn.addEventListener("pointerdown",ev=>ev.stopPropagation());
detalhesBtn.addEventListener("click",ev=>{ev.stopPropagation();detalhesHud.hidden=!detalhesHud.hidden;detalhesBtn.setAttribute("aria-expanded",String(!detalhesHud.hidden));detalhesBtn.textContent=detalhesHud.hidden?"Detalhes":"Recolher";});
const linhaHud=document.createElement("div"); linhaHud.className="wilddraw-linha-hud"; linhaHud.append(esquivaHud,detalhesBtn);
ficha.append(nomeFicha,classeHud,nivelFicha,vida,xp,linhaHud,armasHud,especialBtn,ativosHud,detalhesHud);
const contaVisual=g.idUsuarioPreferencias??idUsuario??g.idUsuarioDescobertas;
const pararHUD=previa?()=>{}:observarHudWilddraw(p=>{cabecalho.dataset.densidade=p.densidade;cabecalho.style.setProperty("--wd-hud-opacidade",p.opacidade+"%");},contaVisual);
const capitulos=document.createElement("section"); capitulos.className="wilddraw-capitulos";
const selo=document.createElement("div"); selo.className="wilddraw-capitulo-numero";
const rotulo=document.createElement("span"); rotulo.textContent="Capítulo";
const nCap=document.createElement("strong"); selo.append(rotulo,nCap);
const nomeCap=document.createElement("small"); nomeCap.className="wilddraw-capitulo-nome";
capitulos.append(selo,nomeCap);
const stats=document.createElement("section"); stats.className="wilddraw-stats"; stats.setAttribute("aria-label","Progresso da partida");
function indicador(classe:string,simbolo:string,rotulo:string){
    const d=cartão("");d.className="wilddraw-indicador "+classe;const icon=cartão(simbolo);icon.setAttribute("aria-hidden","true");
    const descricao=cartão(rotulo),valor=cartão("0");valor.className="wilddraw-indicador-valor";descricao.className="wilddraw-indicador-rotulo";
    d.append(icon,valor,descricao);stats.append(d);return valor;
  }
const onda=indicador("wd-onda","⚔",modo==="arena"?"Rodada":modo==="selo"?"Selo":"Onda"),relogio=indicador("wd-tempo","◷","Tempo"),mobs=indicador("wd-mobs","♟","Mobs");
const moedas=indicador("wd-moedas","●","Moedas"),diamantes=indicador("wd-diamantes","◆","Diamantes");
const limite=document.createElement("small"); limite.className="wilddraw-meta";
const bossBox=document.createElement("section"); bossBox.className="wilddraw-boss"; bossBox.hidden=true;
const bossNome=cartão(""); const bossVida=document.createElement("progress"); bossVida.setAttribute("aria-label","Vida do chefe");
const bossGolpe=document.createElement("small"); bossGolpe.className="wilddraw-boss-golpe"; bossGolpe.hidden=true; const bossDica=document.createElement("small"); bossDica.className="wilddraw-boss-dica"; bossDica.hidden=true; bossBox.append(bossNome,bossVida,bossGolpe,bossDica);
cabecalho.append(ficha,capitulos,stats,limite,bossBox); palco.append(cabecalho);
const treinoEvento=evento?.treinoEvento===true;
const privada=vagas.findIndex(v=>v.privada),local=vagas.findIndex(v=>!v.bot&&v.controle===undefined&&v.gamepad===undefined);
const próprio=privada>=0?privada:local>=0?local:0;
nomeFicha.textContent=vagas[próprio]?.nome||"Arqueiro";
const ajustarNome=()=>ajustarNomeNaLinhaWilddraw(nomeFicha);
const tamanhoFicha=new ResizeObserver(ajustarNome);
tamanhoFicha.observe(ficha);
ajustarNome();
void document.fonts.load("600 14px "+fonteWilddraw).then(()=>{if(nomeFicha.isConnected)ajustarNome();}).catch(()=>{});
const fusoes=criarRegistradorSinergiasWilddraw(previa||treinoEvento||desafioEspecial||enviarReplay||evento?undefined:idUsuario??g.idUsuarioDescobertas);
const descobertas=criarRegistradorDescobertasWilddraw(previa||treinoEvento||desafioEspecial?undefined:idUsuario??g.idUsuarioDescobertas); const segredos=criarRegistradorSegredosWilddraw(previa||treinoEvento||desafioEspecial?undefined:idUsuario??g.idUsuarioDescobertas);
let primeiraRodada=true;
let ultimoCredito="";
const limiteSom=criarLimitadorSomWilddraw(),contaSom=contaVisual;
const audioPartida=previa?undefined:audioOriginalWilddraw.abrir(contaSom,"combate");
const efeitoSonoro=(categoria:CategoriaSomWilddraw,cue:string)=>{if(!previa&&volumeEfeitosWilddraw(lerPreferenciasSomWilddraw(contaSom))>0&&limiteSom.permitir(categoria))audioPartida?.tocar(cue);};
const vozesMob=new Map<number,string>(); let audioQuietoDesde=0,projeteisAudiveis=new Set<number>(),somAnterior:{passo:number;bioma:string;moedas:number;diamantes:number}|undefined;
function observarAudioPartida(s:EstadoLimiar,ativo:boolean){
    if(!audioPartida)return;
    const chefe=s.monstros.some(m=>m.vida>0&&(m.classe==="chefe"||m.classe==="subchefe"||m.tipo==="colosso"));
    audioPartida.ambiente(trilhaDaPartidaWilddraw(chefe),!ativo);
    const j=s.jogadores[próprio];if(!j)return;
    const antes=somAnterior,agora={passo:s.passo,bioma:s.bioma,moedas:j.moedas??0,diamantes:j.diamantes??0};
    const mudou=!antes||antes.bioma!==s.bioma||s.passo<antes.passo;
    if(mudou){vozesMob.clear();projeteisAudiveis.clear();}
    for(const m of s.monstros){
      const classe=m.classe??({muda:"simples",vesper:"forte",vigia:"distancia",colosso:"chefe"} as const)[m.tipo];
      vozesMob.set(m.id,cueMobWilddraw(s.bioma,classe,m.variante??0));
    }
    while(vozesMob.size>512){const id=vozesMob.keys().next().value;if(id===undefined)break;vozesMob.delete(id);}
    const inimigos=new Set<number>();
    for(const p of s.pulsos)if(p.inimigo){inimigos.add(p.id);if(ativo&&!mudou&&!projeteisAudiveis.has(p.id))efeitoSonoro("alerta",cueProjetilWilddraw(s.bioma));}
    projeteisAudiveis=inimigos;
    if(ativo&&!mudou&&antes){if(agora.diamantes>antes.diamantes)efeitoSonoro("coleta","diamante");else if(agora.moedas>antes.moedas)efeitoSonoro("coleta","moeda");}
    somAnterior=agora;
  }
let marcoAdmissao:MarcoEntradaWilddraw|undefined;
const destaques=criarRegistroDestaquesVfxWilddraw(),derrotas=criarRegistroDerrotasWilddraw(); let e:EstadoLimiar|null=null,tempo=0,w=0,h=0,u=1,dpr=1,visual=false,recebendo=false,dx=0,dy=0;
let pendentes:EstadoLimiar["eventos"]=[], escolha:string|null=null, chave="", últimosTitulos="";
let escolhaRota:IdRotaObjetivoWilddraw|null=null;
const tentativasLoot=new Map<number,number>(),lootEmCurso=new Set<string>();
const preverRede=criarPrevisaoRedeWilddraw();
let ultimoMarcoModo="",salvandoModo=false,retentarModo=0;
return {
get ultimoMarcoModo(){return ultimoMarcoModo},set ultimoMarcoModo(v:typeof ultimoMarcoModo){ultimoMarcoModo=v},
get salvandoModo(){return salvandoModo},set salvandoModo(v:typeof salvandoModo){salvandoModo=v},
get retentarModo(){return retentarModo},set retentarModo(v:typeof retentarModo){retentarModo=v},
get idUsuario(){return idUsuario},set idUsuario(v:typeof idUsuario){idUsuario=v},
get e(){return e},set e(v:typeof e){e=v},
local,
get previa(){return previa},set previa(v:typeof previa){previa=v},
get enviarReplay(){return enviarReplay},set enviarReplay(v:typeof enviarReplay){enviarReplay=v},
evento,
privada,
treinoEvento,
desafioEspecial,
tentativasLoot,
lootEmCurso,
efeitoSonoro,
get caixa(){return caixa},set caixa(v:typeof caixa){caixa=v},
get ultimoCredito(){return ultimoCredito},set ultimoCredito(v:typeof ultimoCredito){ultimoCredito=v},
cv,
contaVisual,
get w(){return w},set w(v:typeof w){w=v},
get h(){return h},set h(v:typeof h){h=v},
get u(){return u},set u(v:typeof u){u=v},
get zoomEnsaio(){return zoomEnsaio},set zoomEnsaio(v:typeof zoomEnsaio){zoomEnsaio=v},
get dpr(){return dpr},set dpr(v:typeof dpr){dpr=v},
ctx,
próprio,
get recebendo(){return recebendo},set recebendo(v:typeof recebendo){recebendo=v},
get vagas(){return vagas},set vagas(v:typeof vagas){vagas=v},
dock,
opções,
get últimosTitulos(){return últimosTitulos},set últimosTitulos(v:typeof últimosTitulos){últimosTitulos=v},
barra,
get chave(){return chave},set chave(v:typeof chave){chave=v},
get g(){return g},set g(v:typeof g){g=v},
get escolhaRota(){return escolhaRota},set escolhaRota(v:typeof escolhaRota){escolhaRota=v},
get escolha(){return escolha},set escolha(v:typeof escolha){escolha=v},
vozesMob,
destaques,
derrotas,
get tempo(){return tempo},set tempo(v:typeof tempo){tempo=v},
get tema(){return tema},set tema(v:typeof tema){tema=v},
visualUpVagas,
visualCristaisVagas,
get visual(){return visual},set visual(v:typeof visual){visual=v},
cena,
get dx(){return dx},set dx(v:typeof dx){dx=v},
get dy(){return dy},set dy(v:typeof dy){dy=v},
classeHud,
ativosHud,
especialBtn,
armasHud,
armaI,
armaII,
trocaBar,
rotulo,
nCap,
nomeCap,
nivelFicha,
vida,
relogio,
onda,
mobs,
moedas,
diamantes,
xp,
esquivaHud,
detalhesHud,
detalhesLinhas,
get sessaoCompeticao(){return sessaoCompeticao},set sessaoCompeticao(v:typeof sessaoCompeticao){sessaoCompeticao=v},
limite,
bossBox,
bossNome,
bossGolpe,
bossDica,
bossVida,
palco,
ficha,
capitulos,
stats,
get focoEnsaio(){return focoEnsaio},set focoEnsaio(v:typeof focoEnsaio){focoEnsaio=v},
gravador,
get checkpointEconomia(){return checkpointEconomia},set checkpointEconomia(v:typeof checkpointEconomia){checkpointEconomia=v},
salvarCheckpointEconomia,
get modo(){return modo},set modo(v:typeof modo){modo=v},
get bioma(){return bioma},set bioma(v:typeof bioma){bioma=v},
limparTravessiaCerco,
get especialPendente(){return especialPendente},set especialPendente(v:typeof especialPendente){especialPendente=v},
objetivosBiomaCasual,
get capituloReplay(){return capituloReplay},set capituloReplay(v:typeof capituloReplay){capituloReplay=v},
get pendentes(){return pendentes},set pendentes(v:typeof pendentes){pendentes=v},
get marcoAdmissao(){return marcoAdmissao},set marcoAdmissao(v:typeof marcoAdmissao){marcoAdmissao=v},
get motorEconomiaIniciado(){return motorEconomiaIniciado},set motorEconomiaIniciado(v:typeof motorEconomiaIniciado){motorEconomiaIniciado=v},
get sementeInicial(){return sementeInicial},set sementeInicial(v:typeof sementeInicial){sementeInicial=v},
get primeiraRodada(){return primeiraRodada},set primeiraRodada(v:typeof primeiraRodada){primeiraRodada=v},
get qualidadeCampoV2(){return qualidadeCampoV2},set qualidadeCampoV2(v:typeof qualidadeCampoV2){qualidadeCampoV2=v},
lerFormatoCapitulo,
get capituloInicial(){return capituloInicial},set capituloInicial(v:typeof capituloInicial){capituloInicial=v},
lerOndasCapitulo,
arcoCasual,
lerArcoCapitulo,
get reliquia(){return reliquia},set reliquia(v:typeof reliquia){reliquia=v},
avataresVagas,
terminouEconomia,
disputa,
capituloEconomia,
get sessaoEconomia(){return sessaoEconomia},set sessaoEconomia(v:typeof sessaoEconomia){sessaoEconomia=v},
get passosDesdeCheckpoint(){return passosDesdeCheckpoint},set passosDesdeCheckpoint(v:typeof passosDesdeCheckpoint){passosDesdeCheckpoint=v},
regrasEconomia,
fusoes,
get aoLiberarCapitulo(){return aoLiberarCapitulo},set aoLiberarCapitulo(v:typeof aoLiberarCapitulo){aoLiberarCapitulo=v},
get audioQuietoDesde(){return audioQuietoDesde},set audioQuietoDesde(v:typeof audioQuietoDesde){audioQuietoDesde=v},
observarAudioPartida,
get cenaCercoAnterior(){return cenaCercoAnterior},set cenaCercoAnterior(v:typeof cenaCercoAnterior){cenaCercoAnterior=v},
get cancelarTravessiaCerco(){return cancelarTravessiaCerco},set cancelarTravessiaCerco(v:typeof cancelarTravessiaCerco){cancelarTravessiaCerco=v},
preverRede,
descobertas,
segredos,
audioPartida,
get projeteisAudiveis(){return projeteisAudiveis},set projeteisAudiveis(v:typeof projeteisAudiveis){projeteisAudiveis=v},
pararHUD,
tamanhoFicha
};
}
export type ContextoRecursosMotorLimiarWilddraw=ReturnType<typeof criarRecursosMotorLimiarWilddraw>;

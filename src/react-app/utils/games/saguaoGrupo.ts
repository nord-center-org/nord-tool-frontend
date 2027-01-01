import {JOGOS_DA_VITRINE} from "./catalogo.ts";
import {ehJogavel} from "./registroJogos.ts";

/**
 * Núcleo de saguão nativo E080. O anfitrião/servidor fornece o remetente autenticado
 * e o elenco; nunca confiar em id/vaga incluídos no comando de rede.
 * Não altera o protocolo v1 enquanto o contrato de troca de jogo não estiver integrado.
 * A futura camada de sala deve autorizar novaRodada apenas após o encerramento real da partida;
 * este redutor não é a autoridade de resultado, de transferência nem de troca de jogo.
 */
export interface OpcaoGrupo { id:string; minJogadores:number; maxJogadores:number }
/** Lista de produção: nativos visíveis e jogáveis, Wilddraw só depois do aceite integral. */
export function catalogoGrupoNativo(liberarWilddraw=false):OpcaoGrupo[]{
  return JOGOS_DA_VITRINE.filter(j=>j.disponivel&&ehJogavel(j.id)&&j.maxJogadores>=2&&(liberarWilddraw||j.id!=="limiar"))
    .map(j=>({id:j.id,minJogadores:j.minJogadores,maxJogadores:j.maxJogadores}));
}
export interface MembroGrupo { idUsuario:number; vaga:number; conectado:boolean }
export type FaseGrupo = "votacao"|"pronto"|"contagem"|"partida";
export interface EquipeGrupo { idUsuario:number; vaga:number; equipe:1|2 }
export interface SaguaoGrupo {
  epoca:number; revisao:number; anfitriao:number; membros:readonly MembroGrupo[];
  opcoes:readonly OpcaoGrupo[]; fase:FaseGrupo; votos:Readonly<Record<number,string>>;
  prontos:readonly number[]; escolhido:string|null; inicioEm:number|null; equipes:readonly EquipeGrupo[]; ultimoSeq:Readonly<Record<number,number>>;
}
export type ComandoGrupo = {sequencia:number}&(
  | {epoca:number;revisao:number;tipo:"votar";jogo:string}
  | {epoca:number;revisao:number;tipo:"fecharVotacao"}
  | {epoca:number;revisao:number;tipo:"pronto";valor:boolean}
  | {epoca:number;revisao:number;tipo:"contagem"}
  | {epoca:number;revisao:number;tipo:"novaRodada"});
const CONTAGEM_MS=3000;
const inteiro=(n:number,min:number,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function elencoValido(membros:readonly MembroGrupo[]){
  const ids=new Set<number>(),vagas=new Set<number>(),lista:MembroGrupo[]=[];
  for(const m of membros){
    if(!inteiro(m.idUsuario,1)||!inteiro(m.vaga,0,7)||typeof m.conectado!=="boolean"||ids.has(m.idUsuario)||vagas.has(m.vaga))throw new Error("Elenco de grupo inválido");
    ids.add(m.idUsuario);vagas.add(m.vaga);lista.push({idUsuario:m.idUsuario,vaga:m.vaga,conectado:m.conectado});
  }
  return lista.sort((a,b)=>a.vaga-b.vaga);
}
function catalogoValido(opcoes:readonly OpcaoGrupo[]){
  const ids=new Set<string>(),lista:OpcaoGrupo[]=[];
  for(const o of opcoes){
    if(!/^[a-z0-9-]{1,48}$/.test(o.id)||!inteiro(o.minJogadores,1,8)||!inteiro(o.maxJogadores,o.minJogadores,8)||ids.has(o.id))throw new Error("Catálogo de grupo inválido");
    ids.add(o.id);lista.push({id:o.id,minJogadores:o.minJogadores,maxJogadores:o.maxJogadores});
  }
  return lista;
}
const conectados=(e:SaguaoGrupo)=>e.membros.filter(m=>m.conectado);
export function opcoesDoGrupo(e:SaguaoGrupo){
  const n=conectados(e).length;return e.opcoes.filter(o=>n>=2&&n>=o.minJogadores&&n<=o.maxJogadores);
}
export function novoSaguaoGrupo(anfitriao:number,membros:readonly MembroGrupo[],opcoes:readonly OpcaoGrupo[]):SaguaoGrupo{
  const elenco=elencoValido(membros);
  if(!elenco.some(m=>m.idUsuario===anfitriao&&m.vaga===0&&m.conectado))throw new Error("Anfitrião nativo ausente");
  return {epoca:1,revisao:1,anfitriao,membros:elenco,opcoes:catalogoValido(opcoes),fase:"votacao",votos:{},prontos:[],escolhido:null,inicioEm:null,equipes:[],ultimoSeq:{}};
}
const reiniciar=(e:SaguaoGrupo):SaguaoGrupo=>({...e,epoca:e.epoca+1,revisao:e.revisao+1,fase:"votacao",votos:{},prontos:[],escolhido:null,inicioEm:null,equipes:[],ultimoSeq:{}});
/** Roster vindo do servidor: vaga reutilizada e desconexão nunca herdam voto/pronto. */
export function atualizarElencoGrupo(e:SaguaoGrupo,membros:readonly MembroGrupo[]):SaguaoGrupo{
  const elenco=elencoValido(membros);
  if(elenco.some(m=>(m.vaga===0)!==(m.idUsuario===e.anfitriao)))throw new Error("Titular da vaga zero mudou");
  const mesmo=elenco.length===e.membros.length&&elenco.every((m,i)=>m.idUsuario===e.membros[i].idUsuario&&m.vaga===e.membros[i].vaga&&m.conectado===e.membros[i].conectado);
  if(mesmo)return e;
  // Durante a partida não muda o resultado da votação nem a equipe já congelada; a rodada seguinte reinicia.
  if(e.fase==="partida")return {...e,membros:elenco,revisao:e.revisao+1};
  return reiniciar({...e,membros:elenco});
}
export function vencedorGrupo(e:SaguaoGrupo):string|null {
  const disponiveis=opcoesDoGrupo(e),membros=conectados(e);
  const contagem=(id:string)=>membros.filter(m=>e.votos[m.idUsuario]===id).length;
  const ordenadas=[...disponiveis].sort((a,b)=>contagem(b.id)-contagem(a.id)||Number(e.votos[e.anfitriao]===b.id)-Number(e.votos[e.anfitriao]===a.id));
  return ordenadas[0]?.id??null; // ordem original do catálogo resolve empate sem voto do anfitrião
}
export function todosProntosGrupo(e:SaguaoGrupo){
  return conectados(e).some(m=>m.vaga===0&&m.idUsuario===e.anfitriao)&&!!e.escolhido&&opcoesDoGrupo(e).some(o=>o.id===e.escolhido)&&conectados(e).every(m=>e.prontos.includes(m.idUsuario));
}
/** Equipes automáticas com diferença máxima de um jogador; somente humanos conectados. */
export function equipesGrupo(e:SaguaoGrupo):readonly EquipeGrupo[]{
  return e.fase==="contagem"||e.fase==="partida"?e.equipes:conectados(e).map((m,i)=>({idUsuario:m.idUsuario,vaga:m.vaga,equipe:i%2===0?1:2}));
}
export function aplicarComandoGrupo(e:SaguaoGrupo,remetente:number,c:ComandoGrupo,agora:number):SaguaoGrupo{
  if(!inteiro(agora,0)||!c||!inteiro(c.sequencia,1)||c.sequencia<=(e.ultimoSeq[remetente]??0)||c.epoca!==e.epoca||c.revisao!==e.revisao||!conectados(e).some(m=>m.idUsuario===remetente))return e;
  const host=remetente===e.anfitriao&&conectados(e).some(m=>m.idUsuario===remetente&&m.vaga===0);
  const lido={...e,ultimoSeq:{...e.ultimoSeq,[remetente]:c.sequencia}};
  switch(c.tipo){
    case "votar":
      if(e.fase!=="votacao"||!opcoesDoGrupo(e).some(o=>o.id===c.jogo))return e;
      return {...lido,votos:{...e.votos,[remetente]:c.jogo}};
    case "fecharVotacao":{
      if(!host||e.fase!=="votacao")return e;
      const escolhido=vencedorGrupo(e); if(!escolhido)return e;
      return {...lido,fase:"pronto",escolhido,prontos:[],revisao:e.revisao+1};
    }
    case "pronto":
      if(e.fase!=="pronto"||typeof c.valor!=="boolean")return e;
      return {...lido,prontos:c.valor?[...new Set([...e.prontos,remetente])]:e.prontos.filter(id=>id!==remetente)};
    case "contagem":
      if(!host||e.fase!=="pronto"||!todosProntosGrupo(e)||!inteiro(agora+CONTAGEM_MS,0))return e;
      return {...lido,fase:"contagem",inicioEm:agora+CONTAGEM_MS,equipes:equipesGrupo(e),revisao:e.revisao+1};
    case "novaRodada":
      return host&&e.fase==="partida"?reiniciar(e):e;
    default:return e;
  }
}
/** Relógio de quem coordena a sessão, não mensagem arbitrária do convidado. */
export function avancarRelogioGrupo(e:SaguaoGrupo,agora:number):SaguaoGrupo{
  if(e.fase!=="contagem"||e.inicioEm===null||!inteiro(agora,0)||agora<e.inicioEm||!todosProntosGrupo(e))return e;
  return {...e,fase:"partida",revisao:e.revisao+1};
}

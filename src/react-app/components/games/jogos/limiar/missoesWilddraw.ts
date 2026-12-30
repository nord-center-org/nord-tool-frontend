import {MODOS_PREMIOS_WILDDRAW,temMaestriaModoWilddraw,type ModoPremioWilddraw} from "./recompensasModosWilddraw.ts";
import {lerConquistasCombateWilddraw,chaveTituloConquistaWilddraw} from "./conquistasCombateWilddraw.ts";
import {BIOMAS_BESTIARIO,FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {lerDiarioWilddraw,arcoDoCapituloWilddraw,MUNDOS_NARRATIVOS_WILDDRAW} from "./narrativaWilddraw.ts";
import {BIOMAS_WILDDRAW,ehBiomaWilddraw,type BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
import {lerLedgerRecorrentesWilddraw,semanaRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw.ts";
import {lerSegredosWilddraw} from "./registroSegredosWilddraw.ts";
import {mercadoresWilddraw} from "./mercadoresWilddraw.ts";
import {MAX_OPERACOES_FORJA_REGIONAL} from "./ledgerForjaRegionalWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {lerInventarioWilddraw,fichaEquipamento,lerForjaRegionalValidadaWilddraw} from "./dadosInventarioWilddraw.ts";
import {lerDescobertasWilddraw} from "./descobertasWilddraw.ts";
import {lerCampanhaWilddraw,listarCapitulosWilddraw} from "./campanhaWilddraw.ts";
export type FonteMissaoWilddraw="biomas"|"mobs"|"poderes"|"capitulos";
export type EvidenciaMissaoWilddraw=Record<FonteMissaoWilddraw,number>;
export type FonteContratoWilddraw=FonteMissaoWilddraw|"abates"|"segredos"|"forja";
type EmissorContrato={raiz:number;capitulo:number;bioma:BiomaLimiar};
type EvidenciaAliados={abates:number|null;segredos:number|null;forja:number|null;forjaDisponivel:boolean;emissor?:EmissorContrato};
export type FrequenciaMissaoWilddraw="diaria"|"semanal";
type StorageWilddraw=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length">>;
export type MissaoRotativaWilddraw={id:string;periodo:string;frequencia:FrequenciaMissaoWilddraw;fonte:FonteContratoWilddraw;meta:number;nome:string;descricao:string;titulo:string;emissor?:EmissorContrato;npc?:string;regiao?:string;historia?:string};
export type ContratoWilddraw={versao:1;periodo:string;id:string;base:number;progresso:number;concluido:boolean;emissor?:EmissorContrato};
export type TituloWilddraw={id:string;nome:string;descricao:string;fonte?:FonteMissaoWilddraw;meta?:number;frequencia?:FrequenciaMissaoWilddraw;modoPremio?:ModoPremioWilddraw;familia?:string;pistas?:number;saques?:number;conquista?:"subchefes"|"chefes"|"armas"|"desafios"|"segredos"};
export const TITULOS_WILDDRAW:readonly TituloWilddraw[]=[
  {id:"primeiro-portal",nome:"Atravessador do Véu",descricao:"Libere o segundo capítulo da campanha.",fonte:"capitulos",meta:1},
  {id:"cinco-portais",nome:"Guardião dos Caminhos",descricao:"Conclua cinco capítulos.",fonte:"capitulos",meta:5},
  {id:"vinte-portais",nome:"Sentinela dos Reinos",descricao:"Conclua vinte capítulos.",fonte:"capitulos",meta:20},
  {id:"andarilho",nome:"Andarilho",descricao:"Descubra cinco biomas em partidas.",fonte:"biomas",meta:5},
  {id:"cartografo",nome:"Cartógrafo do Véu",descricao:"Descubra os vinte biomas em partidas.",fonte:"biomas",meta:20},
  {id:"observador",nome:"Olhos da Floresta",descricao:"Aveste vinte criaturas diferentes em partidas.",fonte:"mobs",meta:20},
  {id:"catalogador",nome:"Cronista das Feras",descricao:"Descubra cem criaturas diferentes.",fonte:"mobs",meta:100},
  {id:"aprendiz-talentos",nome:"Tecelão de Ecos",descricao:"Escolha dez poderes diferentes em partidas.",fonte:"poderes",meta:10},
  {id:"mestre-talentos",nome:"Mestre dos Símbolos",descricao:"Escolha cinquenta poderes diferentes em partidas.",fonte:"poderes",meta:50},
  {id:"leitor-runas",nome:"Leitor de Runas",descricao:"Registre três pistas no livro de campanha.",pistas:3},
  {id:"colecionador-saque",nome:"Relicário de Viagem",descricao:"Obtenha três fichas diferentes de equipamento em saque.",saques:3},
  {id:"primeiro-subchefe",nome:"Quebra de Juramento",descricao:"Derrote um subchefe em combate da campanha.",conquista:"subchefes",meta:1},
  {id:"primeiro-guardiao",nome:"Libertador do Véu",descricao:"Derrote um chefe final em combate da campanha.",conquista:"chefes",meta:1},
  {id:"cinco-guardioes",nome:"Algoz da Corrupção",descricao:"Vença chefes finais de cinco biomas distintos.",conquista:"chefes",meta:5},
  {id:"armas-tres",nome:"Mão Versátil",descricao:"Cause dano real usando três tipos distintos de arma.",conquista:"armas",meta:3},
  {id:"armas-todas",nome:"Mestre do Arsenal",descricao:"Cause dano real com todos os quatorze tipos de arma.",conquista:"armas",meta:14},
  {id:"primeiro-desafio",nome:"Audácia",descricao:"Conclua um acontecimento opcional em campanha.",conquista:"desafios",meta:1},
  {id:"desafios-cinco",nome:"Voto de Bravura",descricao:"Conclua cinco acontecimentos distintos por bioma e tipo.",conquista:"desafios",meta:5},
  {id:"segredo-tres",nome:"Olhos do Véu",descricao:"Descubra fisicamente três segredos distintos.",conquista:"segredos",meta:3},
  {id:"segredo-vinte",nome:"Guardião dos Ocultos",descricao:"Descubra fisicamente vinte segredos distintos.",conquista:"segredos",meta:20},
  ...(Object.keys(MODOS_PREMIOS_WILDDRAW) as ModoPremioWilddraw[]).map(m=>({id:"maestria-"+m,nome:MODOS_PREMIOS_WILDDRAW[m].titulo,descricao:"Conquiste o troféu estelar de "+MODOS_PREMIOS_WILDDRAW[m].nome+".",modoPremio:m})),
  ...BIOMAS_BESTIARIO.map(b=>({id:"familia-"+b.id,nome:"Cronista · "+b.nome,descricao:"Complete as "+FICHAS_BESTIARIO[b.id].length+" descobertas deste bioma.",familia:b.id})),
  {id:"contrato-diario",nome:"Mão do Santuário",descricao:"Conclua um contrato diário opcional.",frequencia:"diaria"},
  {id:"contrato-semanal",nome:"Aliado do Véu",descricao:"Conclua um contrato semanal opcional.",frequencia:"semanal"},
];
const valido=(id?:number):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const maximos:Record<FonteContratoWilddraw,number>={biomas:20,mobs:220,poderes:100,capitulos:Number.MAX_SAFE_INTEGER-1,abates:Number.MAX_SAFE_INTEGER-1,segredos:60,forja:MAX_OPERACOES_FORJA_REGIONAL};
const storagePadrao=():StorageWilddraw|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
const ler=(s:StorageWilddraw|undefined,k:string)=>{try{return s?.getItem(k)??null;}catch{return null;}};
const escrever=(s:StorageWilddraw|undefined,k:string,v:string)=>{try{if(!s)return false;s.setItem(k,v);return true;}catch{return false;}};
const prefixo=(id:number)=>"nord:wilddraw:missoes:v1:"+id+":";
const instante=(d:Date)=>Number.isFinite(d.getTime())?d:new Date(0);
const brasilia=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"});
export function periodoMissaoWilddraw(f:FrequenciaMissaoWilddraw,agora=new Date()):string{
  const partes=Object.fromEntries(brasilia.formatToParts(instante(agora)).map(p=>[p.type,p.value]));
  const data=new Date(Date.UTC(Number(partes.year),Number(partes.month)-1,Number(partes.day)));
  if(f==="semanal")data.setUTCDate(data.getUTCDate()-((data.getUTCDay()+6)%7));
  return data.toISOString().slice(0,10);
}
export function evidenciaMissaoWilddraw(conta?:number,storage=storagePadrao()):EvidenciaMissaoWilddraw{
  const d=lerDescobertasWilddraw(conta,storage);const c=valido(conta)&&storage?lerCampanhaWilddraw(storage,String(conta)):null;
  return {biomas:d.biomas.length,mobs:d.mobs.length,poderes:d.poderes.length,capitulos:Math.max(0,(c?.capitulo??1)-1)};
}
export function colecaoDiarioWilddraw(conta?:number,s=storagePadrao()){
  const d=lerDescobertasWilddraw(conta,s);const c=valido(conta)&&s?lerCampanhaWilddraw(s,String(conta)):null;
  const diario=c&&valido(conta)?lerDiarioWilddraw(s,conta,c.raiz):null;
  const descobertas=new Set(d.mobs);
  const familias=BIOMAS_BESTIARIO.map(b=>{const fichas=FICHAS_BESTIARIO[b.id];return {id:b.id,nome:b.nome,visitado:d.biomas.includes(b.id),vistos:fichas.filter(f=>descobertas.has(b.id+":"+f.id)).length,total:fichas.length};});
  const inventario=lerInventarioWilddraw(conta,s);
  const saques=new Set(inventario.itens.filter(i=>i.origem&&fichaEquipamento(i.ficha)).map(i=>i.ficha)).size;
  const rota=c&&valido(conta)?listarCapitulosWilddraw(s,String(conta),c).map(r=>({capitulo:r.capitulo,bioma:r.bioma,concluido:r.capitulo<c.capitulo})):[];
  const carteira=saldoDisponivelAposReforcosWilddraw(conta,s);
  const combate=lerConquistasCombateWilddraw(conta,s),conquistas={subchefes:combate.guardioes.filter(g=>g.endsWith(":subchefe")).length,chefes:combate.guardioes.filter(g=>g.endsWith(":chefe")).length,armas:combate.armas.length,desafios:combate.desafios.length,segredos:lerSegredosWilddraw(conta,s).length};
  return {conquistas,familias,rota,pistas:diario?.pistas.filter(n=>n<=(c?.capitulo??0))??[],saldo:carteira.ok?carteira.saldo:{moedas:0,diamantes:0},saques,capitulo:c?.capitulo??1};
}
const nomes:Record<FonteContratoWilddraw,string>={biomas:"Cartografia",mobs:"Bestiário de campo",poderes:"Códice dos talentos",capitulos:"Portais partidos",abates:"Caçada dos aliados",segredos:"Vestígios do outro lado",forja:"Encomenda da forja"};
const texto:Record<FonteContratoWilddraw,string>={biomas:"Descubra biomas ainda não registrados",mobs:"Aveste criaturas ainda não registradas",poderes:"Escolha poderes ainda não registrados",capitulos:"Conclua novos capítulos da campanha",abates:"Derrote criaturas em partidas válidas de campanha ou Sentinela com abates confirmados nos marcos de combate",segredos:"Encontre novos baús, inscrições ou passagens ocultas durante partidas da campanha",forja:"Fabrique equipamentos na forja regional; comprar ou desmontar não conta"};
const ordemLegada:FonteContratoWilddraw[]=["mobs","poderes","biomas","capitulos"];
const ordem:FonteContratoWilddraw[]=[...ordemLegada,"abates","segredos","forja"];
const metasContrato=(f:FrequenciaMissaoWilddraw):Record<FonteContratoWilddraw,number>=>f==="diaria"?{mobs:3,poderes:2,biomas:1,capitulos:1,abates:8,segredos:1,forja:1}:{mobs:12,poderes:8,biomas:3,capitulos:3,abates:48,segredos:3,forja:2};
const emissorValido=(v:unknown):v is EmissorContrato=>!!v&&typeof v==="object"&&"raiz" in v&&typeof v.raiz==="number"&&Number.isSafeInteger(v.raiz)&&v.raiz>=0&&v.raiz<=0xffffffff&&"capitulo" in v&&typeof v.capitulo==="number"&&Number.isSafeInteger(v.capitulo)&&v.capitulo>=1&&"bioma" in v&&ehBiomaWilddraw(v.bioma);
function fontesAliados(conta:number|undefined,f:FrequenciaMissaoWilddraw,agora:Date,s:StorageWilddraw|undefined):EvidenciaAliados{
 const vazio={abates:null,segredos:null,forja:null,forjaDisponivel:false};
 if(!valido(conta)||!s)return vazio;
 const c=lerCampanhaWilddraw(s,String(conta)),p=periodoMissaoWilddraw(f,agora);
 const ledger=lerLedgerRecorrentesWilddraw(conta,s),forja=lerForjaRegionalValidadaWilddraw(conta,s);
 // A caça usa somente sessões confirmadas no período real, não criaturas exibidas no bestiário.
 const abates=ledger?ledger.registros.reduce((n,r)=>n+(r.tipo==="partida"&&(f==="diaria"?r.dia===p:semanaRecorrentesWilddraw(r.dia)===p)?r.abates:0),0):null;
 return {abates,segredos:lerSegredosWilddraw(conta,s).length,forja:forja.ok?forja.fabricados.size:null,
  forjaDisponivel:forja.ok&&forja.ledger.operacoes.length<=MAX_OPERACOES_FORJA_REGIONAL-metasContrato(f).forja&&mercadoresWilddraw(conta,s).some(m=>m.liberado),
  ...(c?{emissor:{raiz:c.raiz,capitulo:c.capitulo,bioma:c.bioma}}:{})};
}
const medirContrato=(fonte:FonteContratoWilddraw,e:EvidenciaMissaoWilddraw,a:EvidenciaAliados):number|null=>fonte==="abates"||fonte==="segredos"||fonte==="forja"?a[fonte]:e[fonte];
// Um contrato por período, incluindo ofertas de aliados. Não altera um pedido já aceito.
export function oferecerMissaoWilddraw(f:FrequenciaMissaoWilddraw,e:EvidenciaMissaoWilddraw,agora=new Date(),aliados?:EvidenciaAliados):MissaoRotativaWilddraw{
  const periodo=periodoMissaoWilddraw(f,agora),dia=Math.floor(Date.parse(periodo+"T00:00:00Z")/86400000),n=f==="diaria"?dia:Math.floor(dia/7);
  const metas=metasContrato(f),a:EvidenciaAliados=aliados??{abates:null,segredos:null,forja:null,forjaDisponivel:false};
  const opcoes=(aliados?.emissor?ordem:ordemLegada).filter(k=>{const atual=medirContrato(k,e,a);return atual!==null&&maximos[k]-atual>=metas[k]&&(k!=="forja"||a.forjaDisponivel);});
  const fonte=opcoes[((n%opcoes.length)+opcoes.length)%opcoes.length]??"capitulos";
  return fichaContrato(f,periodo,fonte,metas[fonte],a.emissor);
}
function fichaContrato(f:FrequenciaMissaoWilddraw,periodo:string,fonte:FonteContratoWilddraw,meta:number,emissor?:EmissorContrato):MissaoRotativaWilddraw{
  return {id:fonte+":"+meta,periodo,frequencia:f,fonte,meta,nome:nomes[fonte],descricao:texto[fonte]+".",titulo:"contrato-"+(f==="diaria"?"diario":"semanal"),
   ...(emissor?{emissor,npc:MUNDOS_NARRATIVOS_WILDDRAW[emissor.bioma].aliado,regiao:BIOMAS_WILDDRAW.find(b=>b.id===emissor.bioma)?.nome,historia:arcoDoCapituloWilddraw(emissor.raiz,emissor.capitulo).nome}:{})};
}
function chaveContrato(id:number,f:FrequenciaMissaoWilddraw,p:string){return prefixo(id)+"contrato:"+f+":"+p;}
const chaveTitulo=chaveTituloConquistaWilddraw;
const chaveEscolhido=(id:number)=>prefixo(id)+"titulo-escolhido";
function lerContrato(s:StorageWilddraw|undefined,id:number,f:FrequenciaMissaoWilddraw,p:string):{missao:MissaoRotativaWilddraw;contrato:ContratoWilddraw}|null{
  try{
    const c=JSON.parse(ler(s,chaveContrato(id,f,p))??"null") as ContratoWilddraw|null;
    if(!c||c.versao!==1||c.periodo!==p||typeof c.id!=="string"||!Number.isSafeInteger(c.base)||c.base<0||!Number.isSafeInteger(c.progresso)||c.progresso<0||typeof c.concluido!=="boolean")return null;
    const [fonte,m]=c.id.split(":") as [FonteContratoWilddraw,string];const meta=Number(m),esperado=metasContrato(f);
    if(c.emissor!==undefined&&!emissorValido(c.emissor)||!ordemLegada.includes(fonte)&&!c.emissor||!ordem.includes(fonte)||meta!==esperado[fonte]||c.id!==fonte+":"+meta||c.base>maximos[fonte]||c.progresso>meta||c.concluido!==(c.progresso===meta))return null;
    return {missao:fichaContrato(f,p,fonte,meta,c.emissor),contrato:c};
  }catch{return null;}
}
export type EstadoContratoWilddraw={missao:MissaoRotativaWilddraw;contrato:ContratoWilddraw|null};
export type DiarioMissoesWilddraw={evidencia:EvidenciaMissaoWilddraw;contratos:EstadoContratoWilddraw[];titulos:readonly string[];escolhido:string|null;salvo:boolean};
/** Não registra nada no render. Somente lê fontes que foram gravadas por uma partida real.
 * Missões expiradas não podem ser completadas retroativamente: não há registro temporal confiável dos eventos antigos. */
export function lerDiarioMissoesWilddraw(conta?:number,agora=new Date(),s=storagePadrao()):DiarioMissoesWilddraw{
  const evidencia=evidenciaMissaoWilddraw(conta,s);
  const contratos=(["diaria","semanal"] as const).map(f=>{
    const salvo=valido(conta)?lerContrato(s,conta,f,periodoMissaoWilddraw(f,agora)):null;
    return salvo??{missao:oferecerMissaoWilddraw(f,evidencia,agora,fontesAliados(conta,f,agora,s)),contrato:null};
  });
  const titulos=valido(conta)?TITULOS_WILDDRAW.filter(t=>ler(s,chaveTitulo(conta,t.id))==="1").map(t=>t.id):[];
  const escolhido=valido(conta)?ler(s,chaveEscolhido(conta)):null;
  return {evidencia,contratos,titulos,escolhido:escolhido&&titulos.includes(escolhido)?escolhido:null,salvo:!!s&&valido(conta)};
}
/** A aceitação usa baseline das descobertas e capítulos persistidos, jamais das métricas apresentadas pela UI.
 * Não paga moeda/loot. O único desbloqueio é título cosmético persistido uma vez por conta. */
export function aceitarContratoWilddraw(conta:number|undefined,f:FrequenciaMissaoWilddraw,agora=new Date(),s=storagePadrao()):boolean{
  if(!valido(conta)||!s)return false;
  const p=periodoMissaoWilddraw(f,agora);
  if(lerContrato(s,conta,f,p))return true;
  const e=evidenciaMissaoWilddraw(conta,s),a=fontesAliados(conta,f,agora,s),missao=oferecerMissaoWilddraw(f,e,agora,a),base=medirContrato(missao.fonte,e,a);
  if(base===null)return false;
  const contrato:ContratoWilddraw={versao:1,periodo:p,id:missao.id,base,progresso:0,concluido:false,...(missao.emissor?{emissor:missao.emissor}:{})};
  return escrever(s,chaveContrato(conta,f,p),JSON.stringify(contrato));
}
/** Sincronização explícita ao abrir/retornar da partida. Períodos anteriores permanecem arquivados, sem punição. */
export function atualizarDiarioMissoesWilddraw(conta:number|undefined,agora=new Date(),s=storagePadrao()):DiarioMissoesWilddraw{
  const antes=lerDiarioMissoesWilddraw(conta,agora,s);
  if(!valido(conta)||!s)return antes;
  let salvo=true;
  const colecao=colecaoDiarioWilddraw(conta,s);
  for(const t of TITULOS_WILDDRAW){
    const atingido=!!(t.fonte&&t.meta!==undefined&&antes.evidencia[t.fonte]>=t.meta||t.familia&&colecao.familias.some(f=>f.id===t.familia&&f.total>0&&f.vistos===f.total)||t.pistas&&colecao.pistas.length>=t.pistas||t.saques&&colecao.saques>=t.saques||t.conquista&&t.meta!==undefined&&colecao.conquistas[t.conquista]>=t.meta||t.modoPremio&&temMaestriaModoWilddraw(conta,t.modoPremio,s));
    if(atingido&&!antes.titulos.includes(t.id))salvo=escrever(s,chaveTitulo(conta,t.id),"1")&&salvo;
  }
  for(const {missao,contrato} of antes.contratos){
    if(!contrato)continue;
    const atual=medirContrato(missao.fonte,antes.evidencia,fontesAliados(conta,missao.frequencia,agora,s));
    if(atual===null)continue;
    const progresso=Math.min(missao.meta,Math.max(contrato.progresso,atual-contrato.base));
    const novo={...contrato,progresso,concluido:progresso===missao.meta};
    const ok=progresso===contrato.progresso||escrever(s,chaveContrato(conta,missao.frequencia,missao.periodo),JSON.stringify(novo));
    salvo=ok&&salvo;
    if(ok&&novo.concluido&&!antes.titulos.includes(missao.titulo))salvo=escrever(s,chaveTitulo(conta,missao.titulo),"1")&&salvo;
  }
  return {...lerDiarioMissoesWilddraw(conta,agora,s),salvo};
}
export function selecionarTituloWilddraw(conta:number|undefined,titulo:string|null,s=storagePadrao()):boolean{
  if(!valido(conta)||!s||titulo!==null&&(!TITULOS_WILDDRAW.some(t=>t.id===titulo)||ler(s,chaveTitulo(conta,titulo))!=="1"))return false;
  return escrever(s,chaveEscolhido(conta),titulo??"");
}
export const nomeTituloWilddraw=(id?:number,s=storagePadrao())=>TITULOS_WILDDRAW.find(t=>valido(id)&&ler(s,chaveEscolhido(id))===t.id&&ler(s,chaveTitulo(id,t.id))==="1")?.nome;

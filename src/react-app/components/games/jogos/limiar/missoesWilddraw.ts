import {BIOMAS_BESTIARIO,FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {lerDiarioWilddraw} from "./narrativaWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {lerInventarioWilddraw,fichaEquipamento} from "./dadosInventarioWilddraw.ts";
import {lerDescobertasWilddraw} from "./descobertasWilddraw.ts";
import {lerCampanhaWilddraw,listarCapitulosWilddraw} from "./campanhaWilddraw.ts";
export type FonteMissaoWilddraw="biomas"|"mobs"|"poderes"|"capitulos";
export type EvidenciaMissaoWilddraw=Record<FonteMissaoWilddraw,number>;
export type FrequenciaMissaoWilddraw="diaria"|"semanal";
type StorageWilddraw=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length">>;
export type MissaoRotativaWilddraw={id:string;periodo:string;frequencia:FrequenciaMissaoWilddraw;fonte:FonteMissaoWilddraw;meta:number;nome:string;descricao:string;titulo:string};
export type ContratoWilddraw={versao:1;periodo:string;id:string;base:number;progresso:number;concluido:boolean};
export type TituloWilddraw={id:string;nome:string;descricao:string;fonte?:FonteMissaoWilddraw;meta?:number;frequencia?:FrequenciaMissaoWilddraw;familia?:string;pistas?:number;saques?:number};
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
  ...BIOMAS_BESTIARIO.map(b=>({id:"familia-"+b.id,nome:"Cronista · "+b.nome,descricao:"Complete as "+FICHAS_BESTIARIO[b.id].length+" descobertas deste bioma.",familia:b.id})),
  {id:"contrato-diario",nome:"Mão do Santuário",descricao:"Conclua um contrato diário opcional.",frequencia:"diaria"},
  {id:"contrato-semanal",nome:"Aliado do Véu",descricao:"Conclua um contrato semanal opcional.",frequencia:"semanal"},
];
const valido=(id?:number):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const maximos:EvidenciaMissaoWilddraw={biomas:20,mobs:220,poderes:100,capitulos:Number.MAX_SAFE_INTEGER-1};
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
  return {familias,rota,pistas:diario?.pistas.filter(n=>n<=(c?.capitulo??0))??[],saldo:carteira.ok?carteira.saldo:{moedas:0,diamantes:0},saques,capitulo:c?.capitulo??1};
}
const nomes:Record<FonteMissaoWilddraw,string>={biomas:"Cartografia",mobs:"Bestiário de campo",poderes:"Códice dos talentos",capitulos:"Portais partidos"};
const texto:Record<FonteMissaoWilddraw,string>={biomas:"Descubra biomas ainda não registrados",mobs:"Aveste criaturas ainda não registradas",poderes:"Escolha poderes ainda não registrados",capitulos:"Conclua novos capítulos da campanha"};
const ordem:FonteMissaoWilddraw[]=["mobs","poderes","biomas","capitulos"];
// Uma missão por período. A seleção é congelada quando aceita; a capacidade restante evita contratos impossíveis.
export function oferecerMissaoWilddraw(f:FrequenciaMissaoWilddraw,e:EvidenciaMissaoWilddraw,agora=new Date()):MissaoRotativaWilddraw{
  const periodo=periodoMissaoWilddraw(f,agora),dia=Math.floor(Date.parse(periodo+"T00:00:00Z")/86400000),n=f==="diaria"?dia:Math.floor(dia/7);
  const metas=f==="diaria"?{mobs:3,poderes:2,biomas:1,capitulos:1}:{mobs:12,poderes:8,biomas:3,capitulos:3};
  const opcoes=ordem.filter(k=>maximos[k]-e[k]>=metas[k]);
  const fonte=opcoes[((n%opcoes.length)+opcoes.length)%opcoes.length]??"capitulos";
  return fichaContrato(f,periodo,fonte,metas[fonte]);
}
function fichaContrato(f:FrequenciaMissaoWilddraw,periodo:string,fonte:FonteMissaoWilddraw,meta:number):MissaoRotativaWilddraw{
  return {id:fonte+":"+meta,periodo,frequencia:f,fonte,meta,nome:nomes[fonte],descricao:texto[fonte]+".",titulo:"contrato-"+(f==="diaria"?"diario":"semanal")};
}
function chaveContrato(id:number,f:FrequenciaMissaoWilddraw,p:string){return prefixo(id)+"contrato:"+f+":"+p;}
function chaveTitulo(id:number,titulo:string){return prefixo(id)+"titulo:"+titulo;}
const chaveEscolhido=(id:number)=>prefixo(id)+"titulo-escolhido";
function lerContrato(s:StorageWilddraw|undefined,id:number,f:FrequenciaMissaoWilddraw,p:string):{missao:MissaoRotativaWilddraw;contrato:ContratoWilddraw}|null{
  try{
    const c=JSON.parse(ler(s,chaveContrato(id,f,p))??"null") as ContratoWilddraw|null;
    if(!c||c.versao!==1||c.periodo!==p||typeof c.id!=="string"||!Number.isSafeInteger(c.base)||c.base<0||!Number.isSafeInteger(c.progresso)||c.progresso<0||typeof c.concluido!=="boolean")return null;
    const [fonte,m]=c.id.split(":") as [FonteMissaoWilddraw,string];const meta=Number(m),esperado=f==="diaria"?{mobs:3,poderes:2,biomas:1,capitulos:1}:{mobs:12,poderes:8,biomas:3,capitulos:3};
    if(!ordem.includes(fonte)||meta!==esperado[fonte]||c.id!==fonte+":"+meta||c.base>maximos[fonte]||c.progresso>meta||c.concluido!==(c.progresso===meta))return null;
    return {missao:fichaContrato(f,p,fonte,meta),contrato:c};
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
    return salvo??{missao:oferecerMissaoWilddraw(f,evidencia,agora),contrato:null};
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
  const e=evidenciaMissaoWilddraw(conta,s),missao=oferecerMissaoWilddraw(f,e,agora);
  const contrato:ContratoWilddraw={versao:1,periodo:p,id:missao.id,base:e[missao.fonte],progresso:0,concluido:false};
  return escrever(s,chaveContrato(conta,f,p),JSON.stringify(contrato));
}
/** Sincronização explícita ao abrir/retornar da partida. Períodos anteriores permanecem arquivados, sem punição. */
export function atualizarDiarioMissoesWilddraw(conta:number|undefined,agora=new Date(),s=storagePadrao()):DiarioMissoesWilddraw{
  const antes=lerDiarioMissoesWilddraw(conta,agora,s);
  if(!valido(conta)||!s)return antes;
  let salvo=true;
  const colecao=colecaoDiarioWilddraw(conta,s);
  for(const t of TITULOS_WILDDRAW){
    const atingido=!!(t.fonte&&t.meta!==undefined&&antes.evidencia[t.fonte]>=t.meta||t.familia&&colecao.familias.some(f=>f.id===t.familia&&f.total>0&&f.vistos===f.total)||t.pistas&&colecao.pistas.length>=t.pistas||t.saques&&colecao.saques>=t.saques);
    if(atingido&&!antes.titulos.includes(t.id))salvo=escrever(s,chaveTitulo(conta,t.id),"1")&&salvo;
  }
  for(const {missao,contrato} of antes.contratos){
    if(!contrato)continue;
    const progresso=Math.min(missao.meta,Math.max(contrato.progresso,antes.evidencia[missao.fonte]-contrato.base));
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



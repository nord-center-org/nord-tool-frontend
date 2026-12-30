import type {EstadoLimiar,JogadorLimiar,MonstroLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import {BIOMAS_BESTIARIO,FICHAS_BESTIARIO,type BiomaBestiario} from "./catalogosBestiario.ts";
import {fichaDaPartida} from "./identidadeMobWilddraw.ts";
type S=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length">>;
const contaValida=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
const partidaValida=(p:unknown):p is string=>typeof p==="string"&&/^[0-9a-f]{32}$/.test(p);
const catalogo=new Set(BIOMAS_BESTIARIO.flatMap(b=>FICHAS_BESTIARIO[b.id].map(f=>b.id+":"+f.id)));
const storagePadrao=():S|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
const prefixo=(c:number)=>"nord:wd:diario:v1:"+c+":";
const chaveFalha=(c:number)=>prefixo(c)+"falha";
type Sessao={conta:number;partida:string;s:S;vistos:Set<string>};
const sessoes=new WeakMap<EstadoLimiar,Sessao>();
/** Identidade de uma criatura por partida, capítulo e sequência real do motor.
 * Duas chaves monotônicas (visto/vencido) evitam sobrescrever provas entre abas.
 * Nenhum contador artificial no save; retomar/fotografar o mesmo quadro não duplica. */
export function configurarDiarioCombateWilddraw(e:EstadoLimiar,c:{conta?:number;local:number;previa:boolean;ranqueado:boolean;privada:boolean;evento:boolean;sentinela:boolean;desafioEspecial:boolean},s=storagePadrao()){
 if(!contaValida(c.conta)||!s||!partidaValida(e.idPartidaSaldo)||c.local!==0||c.previa||c.ranqueado||c.privada||c.desafioEspecial||c.evento&&!c.sentinela||!e.combateV3||e.jogadores.length!==1||e.jogadores[0].bot||e.fase==="fim"||!(e.modo==="expedicao"&&!e.tituloEvento||e.modo==="surto"&&c.sentinela&&e.sentinela))return false;
 sessoes.set(e,{conta:c.conta,partida:e.idPartidaSaldo,s,vistos:new Set()});return true;
}
function prova(e:EstadoLimiar,j:JogadorLimiar,m:MonstroLimiar,tipo:"e"|"v"){
 const a=sessoes.get(e);if(!a||a.partida!==e.idPartidaSaldo||j!==e.jogadores[0]||j.bot||e.jogadores.length!==1||!Number.isSafeInteger(m.id)||m.id<0||!Number.isSafeInteger(e.andar)||e.andar<1||!Object.hasOwn(FICHAS_BESTIARIO,e.bioma)||!["muda","vesper","vigia","colosso"].includes(m.tipo))return;
 const k=prefixo(a.conta)+a.partida+":"+e.andar+":"+m.id+":"+tipo;if(a.vistos.has(k))return;
 const f=fichaDaPartida(e.bioma as BiomaBestiario,m.tipo,m.id,m.classe,m.variante),valor=e.bioma+":"+f.id;
 if(!catalogo.has(valor))return;
 try{const anterior=a.s.getItem(k);if(anterior===null)a.s.setItem(k,valor);if(a.s.getItem(k)===valor)a.vistos.add(k);else a.s.setItem(chaveFalha(a.conta),"1");}catch{try{a.s.setItem(chaveFalha(a.conta),"1");}catch{/* quota: dados anteriores não são apagados */}}
}
export function observarDiarioCombateWilddraw(e:EstadoLimiar,vaga:number,visiveis:ReadonlySet<number>){
 if(!sessoes.has(e)||vaga!==0||!(e.fase==="batalha"||e.fase==="ofertas"))return;
 for(const m of e.monstros)if(m.vida>0&&visiveis.has(m.id))prova(e,e.jogadores[0],m,"e");
}
export function registrarVitoriaCriaturaWilddraw(e:EstadoLimiar,j:JogadorLimiar,m:MonstroLimiar){if(m.vida<=0)prova(e,j,m,"v");}
export type ContagemDiarioCombateWilddraw={encontros:number;vitorias:number};
export function lerDiarioCombateWilddraw(conta?:number,s=storagePadrao()){
 const fichas=new Map<string,ContagemDiarioCombateWilddraw>(),total={encontros:0,vitorias:0},instancias=new Map<string,{e?:string;v?:string}>();
 let ok=contaValida(conta)&&!!s?.key&&typeof s.length==="number";
 if(!contaValida(conta)||!s?.key||typeof s.length!=="number")return {ok,fichas,total};
 const pref=prefixo(conta);
 try{
  if(s.getItem(chaveFalha(conta))==="1")ok=false;
  for(let i=0;i<s.length;i++){const k=s.key(i);if(!k?.startsWith(pref)||k===chaveFalha(conta))continue;
   const m=/^([0-9a-f]{32}):([1-9][0-9]*):([0-9]+):([ev])$/.exec(k.slice(pref.length)),v=s.getItem(k);
   if(!m||!Number.isSafeInteger(Number(m[2]))||!Number.isSafeInteger(Number(m[3]))||!v||!catalogo.has(v)){ok=false;continue;}
   const id=m[1]+":"+m[2]+":"+m[3],r=instancias.get(id)??{};if(m[4]==="e")r.e=v;else r.v=v;instancias.set(id,r);
  }
  for(const r of instancias.values()){if(r.e&&r.v&&r.e!==r.v){ok=false;continue;}const f=r.v??r.e;if(!f)continue;const n=fichas.get(f)??{encontros:0,vitorias:0};n.encontros++;total.encontros++;if(r.v){n.vitorias++;total.vitorias++;}fichas.set(f,n);}
 }catch{ok=false;}
 return {ok,fichas,total};
}

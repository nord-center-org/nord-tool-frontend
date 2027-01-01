import { H, W, SETORES, TEMPO_SOLO, VOLTAS, type EstadoEspacial, type EventoEspacial, type ModoEspacial, type Setor } from "../../../../utils/games/espacial.ts";

const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const inteiro = (v: unknown, min=0, max=Number.MAX_SAFE_INTEGER): v is number => num(v) && Number.isInteger(v) && v>=min && v<=max;
const pos = (v: Record<string,unknown>) => num(v.x) && num(v.y) && v.x>=0 && v.x<W && v.y>=0 && v.y<H;
const velocidade = (v: Record<string,unknown>) => num(v.vx) && num(v.vy);
const lista = (v: unknown, max: number): v is unknown[] => Array.isArray(v) && v.length<=max;

/** Um quadro de espelho não carrega o RNG; nunca é usado como motor autoritativo. */
export function quadroEspacialValido(s: unknown, modo: ModoEspacial, setor: Setor, vagas: number): s is Omit<EstadoEspacial,"sorteio"> {
  if (!obj(s) || s.modo!==modo || s.setor!==setor || !inteiro(vagas,1,8)) return false;
  const duracao=modo==="corrida"?(vagas===1?TEMPO_SOLO:4*60*60):90*60;
  if(s.duracao!==duracao || !inteiro(s.passo,0,duracao) || !inteiro(s.proximoId,1) || typeof s.terminado!=="boolean" || !(s.vencedor===null || inteiro(s.vencedor,0,vagas-1)) || (!s.terminado && s.vencedor!==null)) return false;
  const passo=s.passo, aneis=SETORES[setor].aneis.length;
  if(!lista(s.naves,vagas) || s.naves.length!==vagas || !lista(s.chegada,vagas) || !lista(s.tiros,64) || !lista(s.rochas,512) || !lista(s.cristais,2048)) return false;
  const naves=s.naves;
  if(!naves.every((n,i)=>obj(n) && n.id===i && (n.bot===null || ["facil","medio","dificil"].includes(String(n.bot))) && pos(n) && velocidade(n) && num(n.ang) &&
    inteiro(n.explodidaAte,0,passo+120) && inteiro(n.atordoadaAte,0,passo+60) && inteiro(n.recarga,0,24) && inteiro(n.anel,1,VOLTAS*aneis+1) &&
    inteiro(n.volta,0,VOLTAS) && n.volta===Math.floor((n.anel-1)/aneis) && (n.terminouEm===null ? n.volta<VOLTAS : inteiro(n.terminouEm,1,passo)&&n.volta===VOLTAS) &&
    inteiro(n.pontos) && inteiro(n.cristais) && typeof n.bAnterior==="boolean"))return false;
  if(new Set(s.chegada).size!==s.chegada.length || !s.chegada.every(i=>inteiro(i,0,vagas-1) && obj(naves[i]) && naves[i].terminouEm!==null))return false;
  if(naves.filter(n=>obj(n)&&n.terminouEm!==null).length!==s.chegada.length)return false;
  if(modo!=="corrida" && (s.chegada.length || naves.some(n=>obj(n)&&n.anel!==1)))return false;
  if(!s.tiros.every(t=>obj(t)&&pos(t)&&velocidade(t)&&inteiro(t.vida,1,40)&&inteiro(t.dono,0,vagas-1)))return false;
  const ids=new Set<number>(), maxId=s.proximoId;
  const idUnico=(v:Record<string,unknown>)=>{if(!inteiro(v.id,1,maxId-1)||ids.has(v.id))return false;ids.add(v.id);return true;};
  return s.rochas.every(r=>obj(r)&&pos(r)&&velocidade(r)&&num(r.r)&&r.r>0&&r.r<=1.1&&idUnico(r)) &&
    s.cristais.every(c=>obj(c)&&pos(c)&&idUnico(c));
}

/** Eventos malformados não podem atingir hooks, partículas ou nomes de vagas. */
export function eventosEspaciaisValidos(es: unknown, vagas: number, setor: Setor): EventoEspacial[] {
  if(!Array.isArray(es))return [];
  const aneis=SETORES[setor].aneis.length;
  return es.slice(0,500).filter((e): e is EventoEspacial=>{
    if(!obj(e))return false;
    if(e.tipo==="fim")return e.vencedor===null||inteiro(e.vencedor,0,vagas-1);
    if(!inteiro(e.nave,0,vagas-1))return false;
    switch(e.tipo){
      case "tiro":case "cristal":return true;
      case "explodiu":return pos(e);
      case "atordoou":return inteiro(e.por,0,vagas-1)&&e.por!==e.nave;
      case "anel":return inteiro(e.anel,2,VOLTAS*aneis+1)&&inteiro(e.volta,0,VOLTAS)&&e.volta===Math.floor((e.anel-1)/aneis);
      case "chegou":return inteiro(e.lugar,1,vagas);
      case "rocha":return pos(e)&&num(e.r)&&e.r>0&&e.r<=1.1;
      default:return false;
    }
  });
}

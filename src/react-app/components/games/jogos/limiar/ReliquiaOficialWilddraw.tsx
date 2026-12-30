import {useCallback,useEffect,useId,useMemo,useRef,useState} from "react";
import {Gem,RefreshCw,Shield} from "lucide-react";
import {wilddrawReliquiaOficialService,type VisaoReliquiaOficialWilddraw} from "@/react-app/services/wilddrawReliquiaOficialService";
import {BONUS_RELIQUIAS_WILDDRAW} from "./reliquiasWilddraw";
const TONS={lendaria:"#f4c96b",epica:"#cd9df5",rara:"#79b8f0",incomum:"#a5d79e",comum:"#d4c2a8"} as const;
function ArteReliquia({raridade,posicao}:{raridade:keyof typeof TONS;posicao:number|null}){
 const id=useId().replace(/:/g,""),tom=TONS[raridade],fill="url(#"+id+")";
 return <svg aria-hidden="true" className="w-14 h-14 shrink-0 rounded-lg border bg-[#211a13]" style={{borderColor:tom+"88"}} viewBox="0 0 56 56">
  <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff1c4"/><stop offset=".36" stopColor={tom}/><stop offset="1" stopColor="#6c412b"/></linearGradient></defs>
  <path d="M28 4 49 14v26L28 52 7 40V14Z" fill="#35271b" stroke={tom} strokeOpacity=".4"/>
  {posicao===1?<g stroke="#6c412b" strokeWidth="1.3" fill={fill}><path d="m10 20 9 8 9-13 9 13 9-8-5 19H15Z"/><path d="M14 38h28v5H14z"/><path d="m28 25 4 5-4 5-4-5Z" fill="#7d343e"/></g>:
   posicao===2?<g fill="none" strokeLinecap="round"><path d="M12 12q36 16 0 32" stroke={tom} strokeWidth="5"/><path d="M12 12v32" stroke="#e8d6ad"/><path d="M11 28h34m-7-5 7 5-7 5" stroke={tom} strokeWidth="2"/></g>:
   posicao===3?<g stroke={tom}><path d="M15 10q13 20 26 0" fill="none" strokeWidth="2"/><path d="m28 21 11 11-11 13-11-13Z" fill={fill} strokeWidth="2"/><path d="m28 27 5 6-5 6-5-6Z" fill="#294d67"/></g>:
   posicao===4?<g><path d="m28 11 6 11 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z" fill={fill} stroke="#6c412b"/><circle cx="28" cy="29" r="6" fill="#294e3c" stroke={tom}/></g>:
   posicao===5?<g><path d="M28 12 41 22v19L28 47 15 41V22Z" fill={fill} stroke="#6c412b"/><path d="M21 36q9-12 9-17m-5 19 10-12" fill="none" stroke="#694c32" strokeWidth="2"/></g>:
   <g><path d="m20 10 8 13 8-13h8l-9 17H21l-9-17Z" fill="#76543e" stroke={tom}/><circle cx="28" cy="33" r="13" fill={fill} stroke="#6c412b"/><path d="m28 24 3 6 7 1-5 4 1 7-6-4-6 4 1-7-5-4 7-1Z" fill="#62522e"/></g>}
 </svg>;
}
export default function ReliquiaOficialWilddraw({conta,bloqueado}:{conta:number;bloqueado:boolean}){
 const api=useMemo(()=>wilddrawReliquiaOficialService(conta),[conta]);
 const [v,setV]=useState<VisaoReliquiaOficialWilddraw|null>(null),[ocupado,setOcupado]=useState(false),[msg,setMsg]=useState("");
 const vivo=useRef(true),emCurso=useRef(false);
 const carregar=useCallback(async()=>{
  try{const a=await api.consultar();if(vivo.current){setV(a);setMsg("");}}
  catch{if(vivo.current)setMsg("Relíquias oficiais indisponíveis. Nenhum prêmio foi concedido localmente.");}
 },[api]);
 useEffect(()=>{vivo.current=true;void carregar();return()=>{vivo.current=false;};},[carregar]);
 async function selecionar(id:string|null){
  if(emCurso.current||bloqueado||v?.partidaAberta)return;emCurso.current=true;setOcupado(true);setMsg("");
  try{const a=await api.selecionar(id);if(vivo.current){setV(a);setMsg("Equipamento confirmado.");}}
  catch{try{const a=await api.consultar();if(vivo.current){setV(a);setMsg(a.equipada===id?"Equipamento confirmado.":"Seleção não confirmada; tente novamente.");}}catch{if(vivo.current)setMsg("Sem confirmação. Atualize para consultar a seleção oficial.");}}
  finally{emCurso.current=false;if(vivo.current)setOcupado(false);}
 }
 return <section className="rounded-xl border border-amber-800/70 p-3 space-y-3">
  <h3 className="font-semibold text-amber-200 flex gap-2 items-center"><Gem size={20}/> Relíquias conquistadas</h3>
  <p className="text-xs flex gap-1"><Shield size={16}/> Bônus na campanha; kit neutro em competições. Apenas prêmios confirmados pelo servidor.</p>
  {msg&&<p role="status" className="text-sm">{msg}</p>}
  {v?.premios.length===0&&<p className="text-sm">Nenhuma relíquia oficial conquistada. Participe dos desafios.</p>}
  {v?.premios.map(p=><div key={p.id} className="rounded-lg border border-amber-900 p-3 text-sm space-y-2" style={{borderColor:v?.equipada===p.id?TONS[p.raridade]:undefined}}><div className="flex items-start gap-3"><ArteReliquia raridade={p.raridade} posicao={p.posicao}/><div className="min-w-0"><p className="font-bold" style={{color:TONS[p.raridade]}}>{p.nome} · {p.raridade}</p><p className="text-xs">{p.edicao} · {p.tipo==="ranking"?p.posicao+"º lugar":"Participação por desempenho"}</p><p className="mt-1">{BONUS_RELIQUIAS_WILDDRAW[p.raridade].descricao}</p></div></div><button className="aq-gold" disabled={ocupado||bloqueado||v?.partidaAberta} onClick={()=>void selecionar(v?.equipada===p.id?null:p.id)}>{v?.equipada===p.id?"Desequipar":"Equipar relíquia"}</button></div>)}
  <button disabled={ocupado} onClick={()=>void carregar()} className="flex items-center gap-1 text-sm underline"><RefreshCw size={14}/> Atualizar relíquias</button>
 </section>;
}

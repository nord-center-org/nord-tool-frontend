import {useAudioHubWilddraw} from "./useAudioHubWilddraw";
import {useMemo,useRef,useState,type ComponentProps} from "react";
import {ArrowLeft,Compass,Copy,Play,Shield,Shuffle,Trophy} from "lucide-react";
import type {AvatarConfig} from "@/react-app/utils/avatar";
import {avatarPadrao} from "@/react-app/utils/avatar";
import {BIOMAS_WILDDRAW,type BiomaLimiar} from "./catalogoBiomasWilddraw";
import {JogoCompetitivo} from "./CompeticaoOficialWilddraw";
import {codigoDesafioPersonalizadoWilddraw,guardarRecordeDesafioWilddraw,lerCodigoDesafioPersonalizadoWilddraw,lerRecordeDesafioWilddraw,regraDesafioPersonalizadoWilddraw,validarDesafioPersonalizadoWilddraw,type DesafioPersonalizadoWilddraw as Regras} from "./desafioPersonalizadoWilddraw";

type Props={conta?:number;nome:string;avatar?:AvatarConfig;biomaInicial:BiomaLimiar;fechar:()=>void};
const novaSemente=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]);
const input="w-full min-w-0 rounded-lg border border-amber-800/80 bg-[#17120e] px-3 py-2.5 text-amber-50 focus:outline-amber-300";
const botao="rounded-lg border border-amber-700 px-3 py-2.5 text-sm font-semibold hover:bg-amber-900/50 disabled:opacity-40";
export default function DesafioPersonalizadoWilddraw({conta,nome,avatar,biomaInicial,fechar}:Props){
 const [bioma,setBioma]=useState<BiomaLimiar>(biomaInicial),[modo,setModo]=useState<Regras["modo"]>("surto"),[dificuldade,setDificuldade]=useState<Regras["dificuldade"]>("medio"),[etapas,setEtapas]=useState(4),[semente,setSemente]=useState(novaSemente);
 const [entrada,setEntrada]=useState(""),[aviso,setAviso]=useState(""),[ultimo,setUltimo]=useState<{codigo:string;pontos:number}|null>(null);
 const [partida,setPartida]=useState<ComponentProps<typeof JogoCompetitivo>["partida"]|null>(null);
 useAudioHubWilddraw(conta,!partida);
 const codigoRef=useRef<HTMLInputElement>(null),a=useMemo(()=>avatar??avatarPadrao(0),[avatar]);
 const r=validarDesafioPersonalizadoWilddraw({bioma,modo,dificuldade,etapas,semente:/^\d{1,10}$/.test(semente)?Number(semente):NaN});
 const codigo=r?codigoDesafioPersonalizadoWilddraw(r):"",ambiente=BIOMAS_WILDDRAW.find(b=>b.id===bioma);
 const recorde=r?lerRecordeDesafioWilddraw(conta,r):null;
 function importar(){
  const d=lerCodigoDesafioPersonalizadoWilddraw(entrada);
  if(!d){setAviso("Código inválido ou versão não suportada. Confira antes de importar.");return;}
  setBioma(d.bioma);setModo(d.modo);setDificuldade(d.dificuldade);setEtapas(d.etapas);setSemente(String(d.semente));setAviso("Regras importadas. O mesmo código reproduz o mesmo desafio.");
 }
 async function copiar(){
  if(!codigo)return;
  try{await navigator.clipboard.writeText(codigo);setAviso("Código copiado.");}
  catch{codigoRef.current?.focus();codigoRef.current?.select();setAviso("Código selecionado. Use Ctrl+C ou a opção Copiar do aparelho.");}
 }
 function jogar(){
  if(!r)return;const d=r,chave=codigo;
  setPartida({tituloTreino:"Desafio personalizado · sem ranking",sessao:{regras:regraDesafioPersonalizadoWilddraw(d),guardar:async()=>true,aoResultadoTreino:pontos=>{
   guardarRecordeDesafioWilddraw(conta,d,pontos);setUltimo({codigo:chave,pontos});
  }}});
 }
 if(partida)return <JogoCompetitivo conta={conta} partida={partida} nome={nome} avatar={a} fechar={()=>setPartida(null)}/>;
 return <section className="fixed inset-0 z-[90] overflow-hidden flex justify-center bg-[#130f0c] text-amber-50 p-3 sm:p-6" aria-labelledby="wd-desafio-titulo">
  <div className="w-full max-w-2xl h-full min-h-0 flex flex-col rounded-2xl border border-amber-700/70 bg-[#221913] p-4 sm:p-5 shadow-xl">
   <header className="shrink-0 flex gap-3 items-start justify-between pb-3"><div><p className="text-amber-300 uppercase tracking-widest text-[10px]">Oficina de desafios</p><h2 id="wd-desafio-titulo" className="text-xl font-bold flex items-center gap-2"><Compass size={20}/> Regras próprias</h2></div><button type="button" className={botao} onClick={fechar}><ArrowLeft className="inline" size={16}/> Voltar</button></header>
   <div className="min-h-0 flex-1 overflow-y-auto space-y-3 overscroll-contain pr-1">
   <div className="flex gap-3 rounded-xl border border-amber-900 bg-[#30241a] p-3 text-sm"><Shield className="shrink-0 text-amber-300" size={21}/><p>Todos começam com o mesmo kit. O código permite repetir ou compartilhar o desafio; a partida não consome tentativas oficiais, não concede itens e não entra no ranking global.</p></div>
   <div className="grid gap-3 sm:grid-cols-2">
    <label className="text-sm space-y-1"><span>Bioma</span><select className={input} aria-label="Bioma do desafio" value={bioma} onChange={e=>setBioma(e.target.value as BiomaLimiar)}>{BIOMAS_WILDDRAW.map(b=><option key={b.id} value={b.id}>{b.nome}</option>)}</select><small className="block text-amber-200/80">{ambiente?.ambiente}</small></label>
    <label className="text-sm space-y-1"><span>Modalidade</span><select className={input} value={modo} onChange={e=>setModo(e.target.value as Regras["modo"])}><option value="surto">Sobrevivência por ondas</option><option value="selo">Relicário de ecos</option></select></label>
    <label className="text-sm space-y-1"><span>Dificuldade</span><select className={input} value={dificuldade} onChange={e=>setDificuldade(e.target.value as Regras["dificuldade"])}><option value="facil">Fácil</option><option value="medio">Médio</option><option value="dificil">Difícil</option></select></label>
    <label className="text-sm space-y-1"><span>Número de etapas</span><select className={input} value={etapas} onChange={e=>setEtapas(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
   </div>
   <label className="block text-sm space-y-1"><span>Semente do cenário e combate</span><span className="flex gap-2"><input className={input} aria-label="Semente do cenário e combate" inputMode="numeric" maxLength={10} value={semente} onChange={e=>setSemente(e.target.value)} aria-invalid={!r}/><button type="button" className={botao+" shrink-0"} onClick={()=>setSemente(novaSemente())}><Shuffle size={16} className="inline"/> Sortear</button></span><small className="block text-amber-200/80">Entre 0 e 4.294.967.295. A mesma semente e as mesmas regras reproduzem a partida.</small></label>
   <div className="space-y-2 rounded-xl border border-amber-800 bg-[#19140f] p-3">
    <label className="block text-sm space-y-1"><span>Código para compartilhar</span><span className="flex gap-2"><input className={input+" font-mono text-xs"} ref={codigoRef} aria-label="Código para compartilhar" readOnly value={codigo}/><button type="button" disabled={!r} onClick={()=>void copiar()} className={botao+" shrink-0"} aria-label="Copiar código"><Copy size={17}/></button></span></label>
    <label className="block text-sm space-y-1"><span>Importar código</span><span className="flex gap-2"><input className={input+" font-mono text-xs"} aria-label="Importar código" placeholder="WD1.…" value={entrada} maxLength={100} onChange={e=>setEntrada(e.target.value)}/><button type="button" disabled={!entrada.trim()} className={botao+" shrink-0"} onClick={importar}>Importar</button></span></label>
    {aviso&&<p role="status" className="text-sm text-amber-200">{aviso}</p>}
   </div>
   </div>
   <footer className="shrink-0 space-y-2 pt-3 border-t border-amber-800/60"><div className="rounded-xl border border-amber-900 p-2.5 flex items-center gap-3"><Trophy className="text-amber-300 shrink-0"/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">Seu recorde · mesmas regras</p><p className="text-xs text-amber-200/80">Neste aparelho, sem classificação oficial.</p>{ultimo?.codigo===codigo&&<p className="text-xs">Última tentativa: {ultimo.pontos.toLocaleString("pt-BR")} pontos.</p>}</div><strong className="text-lg tabular-nums">{recorde===null?"—":recorde.toLocaleString("pt-BR")+" pts"}</strong></div>
   <button type="button" disabled={!r} onClick={jogar} className="w-full rounded-xl bg-amber-700 hover:bg-amber-600 py-3 font-semibold disabled:opacity-40"><Play className="inline mr-1" size={19}/> Jogar desafio</button></footer>
  </div>
 </section>;
}

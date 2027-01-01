import {useState} from "react";
import {Copy,Share2,MessageCircle} from "lucide-react";
import {compartilharConvite,linkWhatsApp,montarConvite} from "@/react-app/utils/games/convite";
/** Clique explícito abre o compartilhamento; não envia mensagem nem concede acesso por si. */
export default function ConviteSala({codigo,nomeJogo}:{codigo:string;nomeJogo:string}){
 const convite=montarConvite(window.location.origin,codigo,nomeJogo);
 const [mensagem,setMensagem]=useState(''),[exibir,setExibir]=useState(false),[ocupado,setOcupado]=useState(false);
 async function compartilhar(){setOcupado(true);setMensagem("");setExibir(false);try{const r=await compartilharConvite(convite);if(r==='compartilhado')setMensagem('Convite compartilhado.');else if(r==='copiado')setMensagem('Convite copiado.');else if(r==='cancelado')setMensagem('Compartilhamento cancelado.');else if(r==='sem-suporte'){setExibir(true);setMensagem('Selecione e copie o link abaixo.');}}finally{setOcupado(false);}}
 async function copiar(){setMensagem("");setExibir(false);try{await navigator.clipboard.writeText(convite.url);setMensagem('Link copiado.');}catch{setExibir(true);setMensagem('Selecione e copie o link abaixo.');}}
 const classe='min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ring-1 ring-white/15 bg-white/10 focus-visible:outline-2 focus-visible:outline-cyan-300';
 return <div className="w-full max-w-md space-y-2" role="group" aria-label="Convidar amigos">
  <div className="flex flex-wrap justify-center gap-2"><button type="button" disabled={ocupado} className={classe} onClick={()=>void compartilhar()}><Share2 size={16} aria-hidden/>Compartilhar</button><button type="button" className={classe} disabled={ocupado} onClick={()=>void copiar()}><Copy size={16} aria-hidden/>Copiar link</button><a className={classe+' bg-emerald-900'} href={linkWhatsApp(convite)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden/>WhatsApp</a></div>
  {exibir&&<input aria-label="Link da sala" className="w-full rounded-lg bg-slate-900 p-2 text-xs" readOnly value={convite.url} onFocus={e=>e.currentTarget.select()}/>}
  <p className="min-h-4 text-center text-xs text-cyan-100" role="status">{mensagem}</p>
  <p className="text-center text-xs text-white/60">Quem já tem acesso ao NordGames entra pelo link; o código continua válido.</p>
 </div>;
}


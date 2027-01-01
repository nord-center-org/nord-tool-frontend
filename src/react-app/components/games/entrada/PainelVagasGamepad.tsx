import { useEffect, useState } from "react";
import type { RoteadorDispositivos } from "./hubDispositivos";

/** Só oferece uma associação explícita quando o controle original não pode ser reconhecido sem ambiguidade. */
export default function PainelVagasGamepad({roteador,nomes,local}:{roteador:RoteadorDispositivos;nomes:readonly string[];local:number}){
 const [estado,setEstado]=useState(()=>roteador.estado());
 useEffect(()=>{const id=window.setInterval(()=>setEstado(roteador.estado()),350);return ()=>window.clearInterval(id);},[roteador]);
 const vagas=[...estado.desconectadas,...(estado.automaticoDesconectado&&local>=0?[local]:[])];if(!vagas.length)return null;
 return <section className="space-y-2 rounded-xl border border-amber-300/20 bg-amber-400/10 p-3" aria-label="Reassociar controles">
  <p role="status" className="text-xs text-amber-100">Um controle perdeu a conexão. Se houver modelos iguais, escolha explicitamente qual controle retoma a vaga.</p>
  {vagas.map(v=><div key={v} className="space-y-1"><p className="text-sm font-bold">{nomes[v]??`Vaga ${v+1}`}</p><div className="flex flex-wrap gap-1">{estado.disponiveis.length?estado.disponiveis.map(p=><button type="button" key={p.token} className="min-h-10 rounded-lg bg-white/10 px-2 text-xs font-bold" onClick={()=>{if(v===local)roteador.reatribuirAutomatico(p.token);else roteador.reatribuir(v,p.token);setEstado(roteador.estado());}}>Vincular controle {p.index+1} · {p.id.slice(0,48)}</button>):<span className="text-xs text-white/60">Conecte um controle para retomar.</span>}</div></div>)}
 </section>;
}

import { useState } from "react";
import { BARRAMENTOS, lerVolumes, salvarVolumes, type Barramento } from "./mixagem.ts";
import { som } from "./sintetizador.ts";
import { armazenamento } from "./volumesConta.ts";
const nomes:Record<Barramento,string>={musica:"Música",efeitos:"Efeitos",interface:"Interface"};


/** Somente nas configuracoes internas da partida. Cada conta tem suas proprias preferencias. */
export default function AjustesMixagemJogo({conta}:{conta?:number|string|null}){
  const [volumes,setVolumes]=useState(()=>lerVolumes(armazenamento(),conta));
  function mudar(b:Barramento,v:number){const novos={...volumes,[b]:v/100};setVolumes(novos);salvarVolumes(armazenamento(),novos,conta);som.definirVolumeBarramento(b,novos[b]);}
  return <div className="space-y-3">{BARRAMENTOS.map(b=><label key={b} className="block">{nomes[b]} · {Math.round(volumes[b]*100)}%<input aria-label={nomes[b]} className="block w-full accent-cyan-300" type="range" min="0" max="100" step="5" value={Math.round(volumes[b]*100)} onChange={e=>mudar(b,Number(e.target.value))}/></label>)}</div>;
}

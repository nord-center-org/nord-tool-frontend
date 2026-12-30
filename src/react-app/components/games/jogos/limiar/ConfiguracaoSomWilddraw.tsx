import {useEffect,useId,useState} from "react";
import { Music2,Volume2,VolumeX,Smartphone } from "lucide-react";
import { lerPreferenciasSomWilddraw, salvarPreferenciasSomWilddraw, observarPreferenciasSomWilddraw, TRILHA_WILDDRAW_DISPONIVEL,SOM_WILDDRAW_PADRAO,type PreferenciasSomWilddraw } from "./preferenciasSomWilddraw";
import {audioOriginalWilddraw} from "./audioOriginalWilddraw";
import "./ConfiguracaoSomWilddraw.css";

export default function ConfiguracaoSomWilddraw({idUsuario}:{idUsuario?:number}={}){
 const id=useId();
 const [prefs,setPrefs]=useState(()=>lerPreferenciasSomWilddraw(idUsuario));
 useEffect(()=>observarPreferenciasSomWilddraw(setPrefs,idUsuario),[idUsuario]);
 const mudar=(p:Partial<PreferenciasSomWilddraw>)=>{setPrefs(salvarPreferenciasSomWilddraw(p,idUsuario));audioOriginalWilddraw.destravar();};
 const idEfeito=id+"-efeitos",idMusica=id+"-musica",idVibracao=id+"-vibracao";
 return <section className="wd-config-som" aria-label="Som e vibração do Wilddraw">
   <header><Volume2 aria-hidden/><div><h3>Som e vibração</h3><p>Somente Wilddraw • trilha original</p></div></header>
   <fieldset>
     <legend><Volume2 aria-hidden/> Efeitos sonoros</legend>
     <label className="wd-config-som-switch"><span>{prefs.efeitosAtivos?"Efeitos ligados":"Efeitos silenciados"}</span><input type="checkbox" checked={prefs.efeitosAtivos} onChange={e=>mudar({efeitosAtivos:e.target.checked})} aria-label="Ativar efeitos sonoros"/><span className="wd-config-som-trilho" aria-hidden>{prefs.efeitosAtivos?<Volume2/>:<VolumeX/>}</span></label>
     <div className="wd-config-som-range"><label htmlFor={idEfeito}>Volume dos efeitos</label><output htmlFor={idEfeito}>{prefs.volumeEfeitos}%</output>
       <input id={idEfeito} type="range" min={0} max={100} step={5} value={prefs.volumeEfeitos} onChange={e=>mudar({volumeEfeitos:Number(e.target.value)})}/>
     </div>
     <p>Proteção contra rajadas repetitivas, sem interromper alertas e comandos.</p>
   </fieldset>
   <fieldset className="wd-config-som-musica">
     <legend><Music2 aria-hidden/> Música</legend>
     <label className="wd-config-som-switch"><span>{prefs.musicaAtiva?"Música ligada":"Música silenciada"}</span><input type="checkbox" checked={prefs.musicaAtiva} onChange={e=>mudar({musicaAtiva:e.target.checked})} aria-label="Ativar música"/><span className="wd-config-som-trilho" aria-hidden>{prefs.musicaAtiva?<Music2/>:<VolumeX/>}</span></label>
     <div className="wd-config-som-range"><label htmlFor={idMusica}>Volume da música</label><output htmlFor={idMusica}>{prefs.volumeMusica}%</output>
       <input id={idMusica} type="range" min={0} max={100} step={5} value={prefs.volumeMusica} disabled={!TRILHA_WILDDRAW_DISPONIVEL} onChange={e=>mudar({volumeMusica:Number(e.target.value)})}/>
     </div>
     <p>Melodias retrô originais alternam suavemente entre hub, combate e chefe.</p>
   </fieldset>
   <fieldset>
     <legend><Smartphone aria-hidden/> Vibração</legend>
     <div className="wd-config-som-range"><label htmlFor={idVibracao}>Intensidade</label><output htmlFor={idVibracao}>{prefs.vibracao===0?"Desligada":prefs.vibracao+"%"}</output>
       <input id={idVibracao} type="range" min={0} max={100} step={5} value={prefs.vibracao} onChange={e=>mudar({vibracao:Number(e.target.value)})}/>
     </div>
     <p>No navegador, ajusta a duração dos pulsos nos aparelhos compatíveis.</p>
   </fieldset>
   <button type="button" className="wd-config-som-restaurar" onClick={()=>mudar(SOM_WILDDRAW_PADRAO)}>Restaurar padrão</button>
 </section>;
}

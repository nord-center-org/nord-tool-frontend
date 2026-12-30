import {useEffect,useState} from "react";
import {HUD_WILDDRAW_PADRAO,lerHudWilddraw,observarHudWilddraw,salvarHudWilddraw,type PreferenciasHudWilddraw} from "./preferenciasHudWilddraw";
export default function ConfiguracaoHudWilddraw({idUsuario}:{idUsuario?:number}){
 const [p,setP]=useState(()=>lerHudWilddraw(idUsuario));
 useEffect(()=>observarHudWilddraw(setP,idUsuario),[idUsuario]);
 const mudar=(v:Partial<PreferenciasHudWilddraw>)=>setP(salvarHudWilddraw(v,idUsuario));
 return <section className="wd-config-camera wd-config-hud" aria-label="Interface da partida">
  <h3>Interface da partida</h3>
  <label>Densidade dos indicadores<select value={p.densidade} onChange={e=>mudar({densidade:e.currentTarget.value as PreferenciasHudWilddraw["densidade"]})}><option value="compacto">Compacta · mais campo visível</option><option value="completo">Completa · classe e poderes à vista</option></select></label>
  <label>Opacidade dos painéis <output>{p.opacidade}%</output><input aria-label="Opacidade dos painéis" type="range" min="65" max="100" step="5" value={p.opacidade} onChange={e=>mudar({opacidade:Number(e.currentTarget.value)})}/></label>
  <div className="wd-config-hud-previa" data-densidade={p.densidade} style={{backgroundColor:"rgba(17,28,27,"+p.opacidade/100+")"}} aria-hidden="true"><span>Vida ▰▰▰</span><span>Onda 1</span><span>Moedas 0</span>{p.densidade==="completo"&&<small>Classe · Poderes ativos</small>}</div>
  <p>Vida, ondas, tempo, recursos, alertas e recargas continuam visíveis. Toque em Detalhes na partida para ver mais informações. A opção só muda a interface.</p>
  <button type="button" onClick={()=>mudar(HUD_WILDDRAW_PADRAO)}>Restaurar interface</button>
 </section>;
}

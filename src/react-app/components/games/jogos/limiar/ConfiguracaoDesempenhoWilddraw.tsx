import {useEffect,useState} from "react";
import {DESEMPENHO_WILDDRAW_PADRAO,type PerfilDesempenhoWilddraw} from "./desempenhoWilddraw";
import {lerDesempenhoWilddraw,observarDesempenhoWilddraw,salvarDesempenhoWilddraw} from "./preferenciasDesempenhoWilddraw";
export default function ConfiguracaoDesempenhoWilddraw({idUsuario}:{idUsuario?:number}){
 const [p,setP]=useState(()=>lerDesempenhoWilddraw(idUsuario));useEffect(()=>observarDesempenhoWilddraw(setP,idUsuario),[idUsuario]);
 return <section className="wd-config-camera wd-config-desempenho" aria-label="Desempenho do jogo"><h3>Desempenho do jogo</h3>
 <label>Qualidade gráfica<select value={p.perfil} onChange={e=>setP(salvarDesempenhoWilddraw({perfil:e.currentTarget.value as PerfilDesempenhoWilddraw},idUsuario))}><option value="economico">Econômico · menos carga gráfica</option><option value="equilibrado">Equilibrado · recomendado</option><option value="alto">Alto · mais definição</option></select></label>
 <label className="wd-config-camera-check"><input type="checkbox" checked={p.adaptar} onChange={e=>setP(salvarDesempenhoWilddraw({adaptar:e.currentTarget.checked},idUsuario))}/>Ajustar automaticamente durante a partida</label>
 <p>O jogo reduz detalhes secundários quando os quadros ficam lentos e restaura a qualidade quando há folga. Personagens, perigos, controles e HUD permanecem. Não muda a dificuldade.</p>
 <button type="button" onClick={()=>setP(salvarDesempenhoWilddraw(DESEMPENHO_WILDDRAW_PADRAO,idUsuario))}>Restaurar desempenho</button></section>;
}

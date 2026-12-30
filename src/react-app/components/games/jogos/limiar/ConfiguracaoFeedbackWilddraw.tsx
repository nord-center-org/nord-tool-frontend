import {useEffect,useState} from "react";
import {FEEDBACK_WILDDRAW_PADRAO,type IntensidadeFeedbackWilddraw} from "./feedbackWilddraw";
import {lerFeedbackWilddraw,observarFeedbackWilddraw,salvarFeedbackWilddraw} from "./preferenciasFeedbackWilddraw";
export default function ConfiguracaoFeedbackWilddraw({idUsuario}:{idUsuario?:number}){
 const [p,setP]=useState(()=>lerFeedbackWilddraw(idUsuario));useEffect(()=>observarFeedbackWilddraw(setP,idUsuario),[idUsuario]);
 return <section className="wd-config-camera wd-config-feedback" aria-label="Feedback de combate">
 <h3>Feedback de combate</h3><label>Intensidade visual<select value={p.intensidade} onChange={e=>setP(salvarFeedbackWilddraw({intensidade:e.currentTarget.value as IntensidadeFeedbackWilddraw},idUsuario))}><option value="suave">Suave · menos partículas e números</option><option value="normal">Equilibrada</option><option value="intenso">Intensa · destaques maiores</option></select></label>
 <label className="wd-config-camera-check"><input type="checkbox" checked={p.textoGrande} onChange={e=>setP(salvarFeedbackWilddraw({textoGrande:e.currentTarget.checked},idUsuario))}/>Números e mensagens maiores</label>
 <div className="wd-feedback-amostra" data-grande={p.textoGrande} data-intensidade={p.intensidade} aria-hidden="true"><span>12</span><b>CRÍTICO 28</b><strong>+8 Vida</strong><em>−5</em><small>Perigo · objetivo · conquista</small></div>
 <p>Alertas, áreas perigosas e objetivos continuam legíveis em todos os níveis. Não altera dano, recompensas ou dificuldade.</p>
 <button type="button" onClick={()=>setP(salvarFeedbackWilddraw(FEEDBACK_WILDDRAW_PADRAO,idUsuario))}>Restaurar feedback</button></section>;
}

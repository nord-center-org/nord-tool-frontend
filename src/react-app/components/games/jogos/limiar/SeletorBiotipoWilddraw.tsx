import {BIOTIPO_PADRAO_WILDDRAW,BIOTIPOS_WILDDRAW,FORMAS_BIOTIPO_WILDDRAW,type BiotipoWilddraw} from "./perfilAvatarWilddraw";
import "./SeletorBiotipoWilddraw.css";

export type PropsSeletorBiotipoWilddraw={valor:BiotipoWilddraw;onChange:(v:BiotipoWilddraw)=>void;persistido?:boolean};

export default function SeletorBiotipoWilddraw({valor,onChange,persistido=true}:PropsSeletorBiotipoWilddraw){
 return <section className="wd-biotipo" aria-labelledby="wd-biotipo-titulo">
  <div className="wd-biotipo-topo"><h3 id="wd-biotipo-titulo">Biotipo do arqueiro</h3><span>Somente visual</span></div>
  <p>Seu avatar do NordTool é a base do personagem. Escolha a silhueta medieval sem alterar o rosto, cabelo, pele, origem ou atributos de combate.</p>
  <div className="wd-biotipo-opcoes" role="group" aria-label="Escolher biotipo cartoon">
   {BIOTIPOS_WILDDRAW.map(id=>{
    const f=FORMAS_BIOTIPO_WILDDRAW[id],width=10*f.largura,shoulder=12*f.ombros,hip=7*f.quadris,head=7*f.cabeca;
    return <button type="button" key={id} aria-pressed={valor===id} className="wd-biotipo-opcao" onClick={()=>onChange(id)} aria-label={f.rotulo}>
     <svg viewBox="0 0 48 56" aria-hidden="true" focusable="false">
      <circle cx="24" cy="11" r={head} fill="currentColor" opacity=".91"/>
      <path d={'M '+(24-shoulder)+' 23 Q 24 14 '+(24+shoulder)+' 23 L '+(24+width)+' 36 Q 24 40 '+(24-width)+' 36 Z'} fill="currentColor" opacity=".86"/>
      <path d={'M '+(24-shoulder)+' 23 L '+(19-shoulder)+' 34 M '+(24+shoulder)+' 23 L '+(29+shoulder)+' 34'} stroke="currentColor" strokeWidth={5*f.bracos} strokeLinecap="round"/>
      <path d={'M '+(24-hip*.55)+' 37 L '+(24-hip)+' 51 M '+(24+hip*.55)+' 37 L '+(24+hip)+' 51'} stroke="currentColor" strokeWidth={6*f.pernas} strokeLinecap="round"/>
     </svg><strong>{f.rotulo}</strong><span>{f.descricao}</span>
    </button>;
   })}
  </div>
  <button type="button" className="wd-biotipo-restaurar" disabled={valor===BIOTIPO_PADRAO_WILDDRAW} onClick={()=>onChange(BIOTIPO_PADRAO_WILDDRAW)}>Restaurar biotipo padrão</button>
  {!persistido&&<p className="wd-biotipo-aviso" role="status">O biotipo está aplicado nesta sessão. Não foi possível salvar no aparelho.</p>}
 </section>;
}

import {useId} from "react";
import {Coins,Lock,Medal,CheckCircle2} from "lucide-react";
import {premiosModosWilddraw,type ModoPremioWilddraw} from "./recompensasModosWilddraw";
import "./PainelPremiosModosWilddraw.css";

const cores=["#af7650","#bac8cf","#f1c76b","#c5a2f4"] as const;
function Brasao({modo,cor,nivel}:{modo:ModoPremioWilddraw;cor:string;nivel:number}){
 const id=useId(),metal=cores[nivel],forma={
  campanha:<><path d="M17 42V23a15 15 0 0 1 30 0v19h-7V23a8 8 0 0 0-16 0v19Z"/><path d="M29 20l3-5 3 5-3 6Z" fill={metal}/><path d="M23 37h18M23 42h18" fill="none"/></>,
  sentinela:<><path d="M19 17h7v6h5v-6h7v6h5v-6h4v14l-5 5v10H22V36l-5-5V17Z"/><path d="M29 37h6v9h-6Z" fill={metal}/><path d="M22 32h20M24 27h16" fill="none"/></>,
  cerco:<><path d="M31 13v33M32 15h15l-4 10 4 10H32Z"/><path d="M14 21h13v16l-6 6-7-6Z"/><path d="M18 28h6m-3-3v11" stroke={metal}/></>,
  objetivos:<><circle cx="32" cy="30" r="17"/><path d="m23 39 6-14 12-5-6 14Z" fill={metal}/><path d="M32 10v5m0 30v6M12 30h5m30 0h5" fill="none"/><circle cx="32" cy="30" r="2" fill={cor}/></>,
  relicario:<><path d="M32 12a10 10 0 1 0 0 20 10 10 0 1 0 0-20Zm0 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" fillRule="evenodd"/><path d="M29 31h6v14h8v4H29Zm6 7h5v4h-5Z"/></>,
  arena:<><path d="M20 19h24v9c0 10-12 15-12 15S20 38 20 28Z"/><path d="M20 22h-6v6c0 5 5 8 9 8m21-14h6v6c0 5-5 8-9 8M32 43v6m-9 0h18" fill="none"/><path d="m32 22 3 6-3 7-3-7Z" fill={metal}/></>,
 }[modo];
 return <svg viewBox="0 0 64 64" aria-hidden="true" className="wd-mp-brasao">
  <defs><linearGradient id={id} x1="0" x2=".9" y1=".1" y2="1"><stop stopColor={metal}/><stop offset=".48" stopColor="#47362b"/><stop offset="1" stopColor={metal}/></linearGradient></defs>
  <path d="M32 3 53 13v20c0 12-9 21-21 27-12-6-21-15-21-27V13Z" fill={"url(#"+id+")"} stroke={metal} strokeWidth="1.6"/>
  <path d="M32 9 48 17v16c0 10-7 17-16 22-9-5-16-12-16-22V17Z" fill="#242a2a" stroke={cor} strokeWidth="1.5"/>
  <g fill={cor} stroke={metal} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">{forma}</g>
  {nivel>0&&<g fill={metal}>{Array.from({length:nivel},(_,i)=><circle key={i} cx={32+(i-(nivel-1)/2)*5} cy="53" r="1.6"/>)}</g>}
 </svg>;
}
export default function PainelPremiosModosWilddraw({conta}:{conta?:number}){
 const modos=premiosModosWilddraw(conta),total=modos.reduce((n,m)=>n+m.quantidade,0);
 return <section className="wd-mp" aria-label="Troféus das modalidades">
  <header><Medal aria-hidden/><div><h3>Salão dos troféus</h3><p>Peças exclusivas conquistadas ao avançar em cada modalidade. Etapas mais difíceis liberam metais raros; a maestria exige também pontuação na mesma jornada.</p></div><b>{total}/24</b></header>
  <p className="wd-mp-nota">Cada prêmio e suas moedas são concedidos uma única vez, neste aparelho. Partidas oficiais, treinos e resultados enviados por convidados não concedem estes troféus.</p>
  {modos.map(m=><article className="wd-mp-modo" key={m.modo}>
    <h4>{m.nome}<span>{m.quantidade}/4</span></h4>
    <p>Recorde: <strong>{m.recorde}</strong> {m.recorde===1?"etapa":"etapas"} · <strong>{m.melhorPontuacao.toLocaleString("pt-BR")}</strong> pontos</p>
    <div className="wd-mp-grade">{m.premios.map((p,i)=><div key={p.id} className={"wd-mp-item"+(p.obtido?" wd-mp-obtido":"")} aria-label={p.nome+" — "+(p.obtido?"Conquistado":"Bloqueado")} data-premio={p.id} data-obtido={p.obtido}>
      <Brasao modo={m.modo} cor={m.cor} nivel={i}/>
      <div><strong>{p.metal}</strong><small>{p.raridade}</small></div>
      <p>{p.meta} {p.meta===1?"etapa":"etapas"}{p.medirPontos?" + "+p.medirPontos.toLocaleString("pt-BR")+" pts":""}</p>
      <span className="wd-mp-moeda"><Coins aria-hidden/>{p.moedas}</span>
      <span className="wd-mp-status">{p.obtido?<CheckCircle2 aria-hidden/>:<Lock aria-hidden/>}{p.obtido?"Obtido":"Bloqueado"}</span>
    </div>)}</div>
  </article>)}
 </section>;
}

import {useEffect,useState} from "react";
import {BookOpen,CalendarDays,Check,Coins,Medal,Shield,Swords} from "lucide-react";
import {consultarRecorrentesWilddraw,EVENTO_RECORRENTES_WILDDRAW} from "./recompensasRecorrentesWilddraw";
import "./PainelRecorrentesWilddraw.css";

type Card=ReturnType<typeof consultarRecorrentesWilddraw>["diarias"][number];
function Grupo({titulo,subtitulo,cartas,icone:Icone}:{titulo:string;subtitulo:string;cartas:Card[];icone:typeof Shield}){
 return <section className="wd-recor-grupo" aria-label={titulo}><header><Icone aria-hidden/><div><h4>{titulo}</h4><small>{subtitulo}</small></div></header><div className="wd-recor-grade">{cartas.map(card=><article className="wd-recor-carta" data-recebida={card.recebida} key={card.id}><div><strong>{card.titulo}</strong><span><Coins aria-hidden/>{card.moedas}</span></div><progress max={card.meta} value={card.atual} aria-label={card.titulo}/><footer><small>{card.atual}/{card.meta}</small>{card.recebida?<b><Check aria-hidden/> Recebida</b>:<small>Em progresso</small>}</footer></article>)}</div></section>;
}
export default function PainelRecorrentesWilddraw({conta,pagina}:{conta?:number;pagina:"missoes"|"conquistas"}){
 const [,atualizar]=useState(0);useEffect(()=>{const refresh=()=>atualizar(v=>v+1);window.addEventListener(EVENTO_RECORRENTES_WILDDRAW,refresh);window.addEventListener("storage",refresh);const timer=window.setInterval(refresh,30000);return ()=>{window.removeEventListener(EVENTO_RECORRENTES_WILDDRAW,refresh);window.removeEventListener("storage",refresh);clearInterval(timer);};},[]);
 const q=consultarRecorrentesWilddraw(conta);
 return <section className="wd-recor" aria-label="Recompensas de viagem"><header className="wd-recor-top"><div className="wd-recor-selo">{pagina==="missoes"?<Swords aria-hidden/>:<Medal aria-hidden/>}</div><div><small>CRÔNICAS DOS REINOS</small><h3>{pagina==="missoes"?"Recompensas de viagem":"Feitos do aventureiro"}</h3><p>Jogue no seu ritmo. Sem sequência, multa ou obrigação diária.</p></div><span title="Moedas conquistadas pelas recompensas"><Coins aria-hidden/>{q.moedas.toLocaleString("pt-BR")}</span></header>
 {!q.ok?<p className="wd-recor-alerta">O registro de recompensas desta conta não está disponível neste aparelho.</p>:pagina==="missoes"?<>
 <section className="wd-recor-retorno" aria-label="Sua jornada continua" data-retorno={q.retorno.deVolta}>
  <div className="wd-recor-retorno-titulo"><BookOpen aria-hidden/><div><h4>{q.retorno.deVolta?"Bem-vindo de volta, viajante!":"Sua jornada continua"}</h4><p>Retome sua história quando quiser. O que conquistou fica guardado; não há dias a recuperar.</p></div></div>
  <dl><div><dt>Partidas registradas</dt><dd>{q.retorno.partidas.toLocaleString("pt-BR")}</dd></div><div><dt>Inimigos vencidos</dt><dd>{q.retorno.abates.toLocaleString("pt-BR")}</dd></div><div><dt>Metas de viagem</dt><dd>{q.retorno.metasConcluidas}/{q.retorno.metasTotal}</dd></div></dl>
  <small>Os novos contratos são opcionais. As metas abaixo acumulam progresso em qualquer dia.</small>
 </section>
 <Grupo titulo="Jornadas sem prazo" subtitulo="Continue de onde parou, sem reinício diário ou semanal" cartas={q.conquistas} icone={Medal}/>
 <article className="wd-recor-entrada"><CalendarDays aria-hidden/><div><strong>Presente da primeira entrada</strong><small>10 moedas uma vez por dia · Brasília</small></div><b>{q.visita?<><Check aria-hidden/> Recebido</>:"Aguardando registro"}</b></article><Grupo titulo="Expedições diárias" subtitulo="Reiniciam à meia-noite em Brasília" cartas={q.diarias} icone={Swords}/><Grupo titulo="Crônicas semanais" subtitulo="Semana de segunda a domingo" cartas={q.semanais} icone={Shield}/><p className="wd-recor-nota">As recompensas entram automaticamente na carteira por marcos de combate em campanha solo ou Sentinela. Treinos competitivos, prévias e partidas abandonadas antes do primeiro marco não rendem moedas extras.</p></>:<Grupo titulo="Marcos permanentes" subtitulo="Nunca expiram" cartas={q.conquistas} icone={Medal}/>}</section>;
}

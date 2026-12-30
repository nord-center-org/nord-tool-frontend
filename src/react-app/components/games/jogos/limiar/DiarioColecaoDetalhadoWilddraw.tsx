import {Check,Lock,Medal,BookOpen,Package,Flame,Hammer,Swords,Compass} from "lucide-react";
import {colecaoDetalhadaWilddraw} from "./colecaoDetalhadaWilddraw";
import {TITULOS_WILDDRAW,type DiarioMissoesWilddraw} from "./missoesWilddraw";
import {CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar";
const fmt=(n:number)=>n.toLocaleString("pt-BR");
export default function DiarioColecaoDetalhadoWilddraw({conta,dados,escolher}:{conta?:number;dados:DiarioMissoesWilddraw;escolher:(id:string|null)=>void}){
 const d=colecaoDetalhadaWilddraw(conta);
 const completos=d.familias.filter(f=>f.vistos===f.total).length,feitas=d.receitas.filter(r=>r.quantidade>0);
 return <section className="wd-ms-detalhado" aria-label="Registro de viagem detalhado">
   <h3>Marcos de combate</h3>
   <div className="wd-ms-contadores">{([["Encontros",d.total.encontros],["Criaturas vencidas",d.total.vitorias],["Partidas registradas",d.partidas],["Partidas vitoriosas",d.partidasVitoriosas]] as const).map(([n,v])=><div key={n}><small>{n}</small><strong>{fmt(v)}</strong></div>)}</div>
   <p className="wd-ms-nota">Encontros e vitórias por criatura registrados a partir desta versão, em campanha solo e Sentinela casual. O mesmo inimigo conta uma vez por encontro e derrota; retomar um save não duplica. As descobertas anteriores permanecem no bestiário.</p>
   {(!d.ok||!d.partidasOk)&&<p className="wd-ms-nota" role="status">Parte do histórico local não pôde ser confirmada; os totais podem estar incompletos.</p>}
   <h3><Compass aria-hidden/> Famílias de criaturas <small>{completos}/20</small></h3>
   <div className="wd-ms-familias-detalhe">{d.familias.map(f=>{
    const titulo=TITULOS_WILDDRAW.find(t=>t.familia===f.id),ganho=!!titulo&&dados.titulos.includes(titulo.id),ativo=ganho&&dados.escolhido===titulo.id;
    return <details key={f.id} className={"wd-ms-familia-detalhe"+(ganho?" wd-ms-familia-completa":"")} data-familia={f.id}>
     <summary><span className="wd-ms-familia-selo">{ganho?<Medal aria-label="Prêmio liberado"/>:<Lock aria-hidden/>}</span><div><strong>{f.nome}</strong><small>{f.visitado?"Visitado":"Não visitado"} · {fmt(f.encontros)} encontros · {fmt(f.vitorias)} vitórias</small></div><span className="wd-ms-familia-prog"><progress max={f.total} value={f.vistos} aria-label={"Descobertas "+f.nome}/><b>{f.vistos}/{f.total}</b></span></summary>
     <div className="wd-ms-familia-corpo"><div className="wd-ms-detalhe-metrica"><span>Segredos {f.segredos}/3</span><span>Prêmio: {titulo?.nome??"Título de coleção"}</span></div>
      <div className="wd-ms-familia-recompensa">{ganho? <><Check aria-hidden/> Prêmio permanente liberado <button type="button" aria-pressed={ativo} onClick={()=>escolher(ativo?null:titulo!.id)}>{ativo?"Remover título":"Usar título"}</button></>:<><Lock aria-hidden/> Descubra todas as criaturas para liberar o título.</>}</div>
      <div className="wd-ms-lista-encontros" aria-label={"Criaturas de "+f.nome}>{f.fichas.map((m,i)=><div key={m.id} className={m.visto?"":"wd-ms-nao-visto"}><span>{m.visto?m.nome:"Criatura "+(i+1)+" · desconhecida"}</span><small>{fmt(m.encontros)} enc. · {fmt(m.vitorias)} vit.</small></div>)}</div>
     </div>
    </details>;
   })}</div>
   <h3><Package aria-hidden/> Recursos de forja</h3>
   {d.forjaOk?<div className="wd-ms-detalhe-lista">{d.materiais.filter(m=>m.quantidade>0).length?d.materiais.filter(m=>m.quantidade>0).map(m=><span key={m.id}>{m.nome}<b>{fmt(m.quantidade)}</b></span>):<p>Nenhum material disponível.</p>}</div>:<p className="wd-ms-nota" role="status">Histórico de recursos indisponível. Não foi possível confirmar o saldo dos materiais.</p>}
   <h3><Hammer aria-hidden/> Receitas realizadas <small>{feitas.length}/{d.receitas.length}</small></h3>
   <div className="wd-ms-detalhe-lista">{d.forjaOk?(feitas.length?feitas.map(r=><span key={r.id}>{r.nome}<b>{fmt(r.quantidade)}×</b></span>):<p>Fabrique equipamentos para registrar as receitas cumpridas.</p>):<p>Histórico da forja indisponível.</p>}</div>
   <h3><Flame aria-hidden/> Combinações descobertas <small>{d.fusoes.length}/8</small></h3><div className="wd-ms-detalhe-lista">{d.fusoes.length?d.fusoes.map(f=><span key={f.id}>{f.nome}<small>{f.cartas.map(c=>CARTAS_LIMIAR.find(x=>x.id===c)?.nome??c).join(" + ")}</small></span>):<p>As fusões são registradas quando a combinação atinge um inimigo de verdade.</p>}</div>
   <h3><BookOpen aria-hidden/> Poderes utilizados <small>{d.poderes.length}/100</small></h3>
   <details className="wd-ms-poderes-descobertos"><summary><Swords aria-hidden/> Ver talentos escolhidos</summary><div className="wd-ms-detalhe-lista">{d.poderes.length?d.poderes.map(p=><span key={p.id}>{p.nome}</span>):<p>Nenhum talento escolhido em partida.</p>}</div></details>
 </section>;
}

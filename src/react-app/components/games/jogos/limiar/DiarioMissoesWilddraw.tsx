import {lerSegredosWilddraw} from "./registroSegredosWilddraw";
import {atualizarAvisosDiarioWilddraw,lerAvisosDiarioWilddraw,configurarAvisoDiarioWilddraw,dispensarAvisosDiarioWilddraw,totalAvisosDiarioWilddraw,CATEGORIAS_AVISO_DIARIO,ROTULO_AVISO_DIARIO,type CategoriaAvisoDiario} from "./avisosDiarioWilddraw";
import {useEffect,useRef,useState} from "react";
import {BookOpen,ScrollText,Medal,Compass,Lock,Check,Coins,Gem} from "lucide-react";
import {aceitarContratoWilddraw,atualizarDiarioMissoesWilddraw,colecaoDiarioWilddraw,lerDiarioMissoesWilddraw,nomeTituloWilddraw,selecionarTituloWilddraw,TITULOS_WILDDRAW,type FrequenciaMissaoWilddraw} from "./missoesWilddraw";
import PainelRecorrentesWilddraw from "./PainelRecorrentesWilddraw";
import "./DiarioMissoesWilddraw.css";
const rotulos={diaria:"Contrato diário",semanal:"Contrato semanal"};
const formatar=(v:number)=>v.toLocaleString("pt-BR");
export default function DiarioMissoesWilddraw({idUsuario,aoMudarTitulo,aoMudarAvisos}:{idUsuario?:number;aoMudarTitulo?:(titulo:string|null)=>void;aoMudarAvisos?:(total:number)=>void}){
  const [aba,setAba]=useState<"missoes"|"conquistas"|"diario">("missoes");
  const [estado,setEstado]=useState(()=>({id:idUsuario,dados:lerDiarioMissoesWilddraw(idUsuario),colecao:colecaoDiarioWilddraw(idUsuario)}));
  const [aviso,setAviso]=useState("");
  const [avisos,setAvisos]=useState(()=>lerAvisosDiarioWilddraw(idUsuario));
  const pagina=useRef<HTMLDivElement>(null);
  const dados=estado.id===idUsuario?estado.dados:lerDiarioMissoesWilddraw(idUsuario),colecao=estado.id===idUsuario?estado.colecao:colecaoDiarioWilddraw(idUsuario);
  const segredos=lerSegredosWilddraw(idUsuario);
  function atualizar(){
    const novo=atualizarDiarioMissoesWilddraw(idUsuario);
    setEstado({id:idUsuario,dados:novo,colecao:colecaoDiarioWilddraw(idUsuario)});
    const a=atualizarAvisosDiarioWilddraw(idUsuario,novo);setAvisos(a);aoMudarAvisos?.(totalAvisosDiarioWilddraw(a));
    return novo;
  }
  useEffect(()=>{
    const atualizarAoVoltar=()=>{if(document.visibilityState==="visible"){const d=atualizarDiarioMissoesWilddraw(idUsuario);setEstado({id:idUsuario,dados:d,colecao:colecaoDiarioWilddraw(idUsuario)});setAvisos(atualizarAvisosDiarioWilddraw(idUsuario,d));}};
    atualizarAoVoltar();
    document.addEventListener("visibilitychange",atualizarAoVoltar);
    window.addEventListener("storage",atualizarAoVoltar);
    const t=window.setInterval(atualizarAoVoltar,60_000);
    return ()=>{clearInterval(t);document.removeEventListener("visibilitychange",atualizarAoVoltar);window.removeEventListener("storage",atualizarAoVoltar);};
  },[idUsuario]);
  const aceitar=(f:FrequenciaMissaoWilddraw)=>{const ok=aceitarContratoWilddraw(idUsuario,f);const novo=atualizar();setAviso(ok&&novo.salvo?"Contrato aceito. Jogue no seu ritmo.":"Não foi possível guardar o contrato.");};
  const escolher=(id:string|null)=>{const ok=selecionarTituloWilddraw(idUsuario,id);atualizar();if(ok)aoMudarTitulo?.(nomeTituloWilddraw(idUsuario)??null);setAviso(ok?"Título de perfil atualizado.":"Título ainda indisponível.");};
  const mudarAviso=(k:CategoriaAvisoDiario,ligado:boolean)=>{const ok=configurarAvisoDiarioWilddraw(idUsuario,k,ligado,dados);atualizar();setAviso(ok?"Preferência guardada.":"Não foi possível guardar a preferência.");};
  return <section className="wd-missoes" aria-label="Diário de missões e conquistas">
    <header className="wd-ms-topo"><div className="wd-ms-selo"><ScrollText aria-hidden/></div><div><small>Livro de viagem</small><h2>Crônicas do arqueiro</h2></div><span className="wd-ms-local">Neste aparelho</span></header>
    <nav aria-label="Páginas do diário" className="wd-ms-nav">{([["missoes","Contratos",ScrollText],["conquistas","Conquistas",Medal],["diario","Diário",BookOpen]] as const).map(([id,nome,Icone])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>{setAba(id);setAviso("");pagina.current?.scrollTo({top:0});atualizar();}}><Icone aria-hidden/>{nome}</button>)}</nav>
    <div ref={pagina} className="wd-ms-pagina" tabIndex={0} role="region" aria-label={"Página "+aba}>
      {aba==="missoes"&&<>
        <PainelRecorrentesWilddraw conta={idUsuario} pagina="missoes"/>
        <p className="wd-ms-nota">Contratos são opcionais e mudam pelo horário de Brasília. Não há sequência diária, multa ou perda de títulos. Aceite antes de jogar; o progresso é conferido ao retornar. Nenhuma moeda é concedida por abrir o diário.</p>
        {dados.contratos.map(({missao,contrato})=><article className="wd-ms-contrato" key={missao.frequencia}><div className="wd-ms-icon"><Compass aria-hidden/></div><div><small>{rotulos[missao.frequencia]} · {missao.periodo.split("-").reverse().join("/")}</small><h3>{missao.nome}</h3><p>{missao.descricao}</p><span className="wd-ms-recompensa">Título cosmético · {TITULOS_WILDDRAW.find(t=>t.id===missao.titulo)?.nome}</span></div><div className="wd-ms-acoes">
          <span>{contrato?.progresso??0}/{missao.meta}</span><progress max={missao.meta} value={contrato?.progresso??0} aria-label={rotulos[missao.frequencia]+" progresso"}/>
          {contrato?.concluido?<strong><Check aria-hidden/> Concluído</strong>:contrato?<strong>Em andamento</strong>:<button type="button" disabled={!dados.salvo} onClick={()=>aceitar(missao.frequencia)}>Aceitar</button>}
        </div></article>)}
        <p className="wd-ms-nota">Os contratos abaixo, além das recompensas automáticas acima, usam descobertas inéditas e capítulos liberados. Tarefas de aliados e contratos de forja serão acrescentados aos poucos.</p>
      </>}
      {aba==="conquistas"&&<>
        <PainelRecorrentesWilddraw conta={idUsuario} pagina="conquistas"/>
        <p className="wd-ms-nota">Títulos são cosméticos, salvos por conta, sem bônus de combate. As famílias são concluídas somente quando todas as criaturas do bioma forem registradas em partidas.</p>
        <div className="wd-ms-title-bar"><span>Título ativo: <strong>{TITULOS_WILDDRAW.find(t=>t.id===dados.escolhido)?.nome??"Nenhum"}</strong></span>{dados.escolhido&&<button type="button" onClick={()=>escolher(null)}>Remover</button>}<b>{dados.titulos.length}/{TITULOS_WILDDRAW.length}</b></div>
        <div className="wd-ms-titulos">{TITULOS_WILDDRAW.map(t=>{const desbloqueado=dados.titulos.includes(t.id);return <article key={t.id} className={"wd-ms-titulo"+(desbloqueado?" wd-ms-ganho":"")}><div className="wd-ms-emblema">{desbloqueado?<Medal aria-hidden/>:<Lock aria-hidden/>}</div><div><h3>{t.nome}</h3><p>{t.descricao}</p></div>{desbloqueado?<button type="button" aria-pressed={dados.escolhido===t.id} onClick={()=>escolher(t.id)}>{dados.escolhido===t.id?"Em uso":"Usar"}</button>:<span>Bloqueado</span>}</article>;})}</div>
      </>}
      {aba==="diario"&&<>
        {totalAvisosDiarioWilddraw(avisos)>0&&<section className="wd-ms-avisos" aria-label="Novidades do diário"><h3>Novidades registradas</h3>{CATEGORIAS_AVISO_DIARIO.filter(k=>avisos.pendentes[k]>0).map(k=><p key={k}>{ROTULO_AVISO_DIARIO[k]}: {avisos.pendentes[k]}</p>)}<button type="button" onClick={()=>{dispensarAvisosDiarioWilddraw(idUsuario,dados);atualizar();}}>Marcar como vistas</button></section>}
        <details className="wd-ms-avisos"><summary>Preferências de avisos internos</summary><p>Desligados por padrão, sem push ou cobrança de retorno. Só novidades confirmadas desde a ativação; agrupadas no diário.</p>{CATEGORIAS_AVISO_DIARIO.map(k=><label key={k}><input type="checkbox" checked={avisos.habilitados[k]} disabled={!dados.salvo} onChange={e=>mudarAviso(k,e.currentTarget.checked)}/>{ROTULO_AVISO_DIARIO[k]}</label>)}</details>
        <div className="wd-ms-contadores">{([["Biomas",dados.evidencia.biomas,20],["Criaturas distintas",dados.evidencia.mobs,220],["Poderes distintos",dados.evidencia.poderes,100],["Capítulos concluídos",dados.evidencia.capitulos,null],["Pistas do livro",colecao.pistas.length,null],["Segredos",segredos.length,60],["Equipamentos obtidos",colecao.saques,null]] as const).map(([nome,n,max])=><div key={nome}><small>{nome}</small><strong>{formatar(n)}{max!==null&&<span>/{max}</span>}</strong></div>)}</div>
        <div className="wd-ms-saldo"><small>Recursos disponíveis neste aparelho</small><span><Coins aria-hidden/>{formatar(colecao.saldo.moedas)} moedas</span><span><Gem aria-hidden/>{formatar(colecao.saldo.diamantes)} diamantes</span></div>
        <h3>Biomas e famílias descobertas</h3>
        <div className="wd-ms-familias">{colecao.familias.map(f=><article key={f.id}><div><strong>{f.nome}</strong><small>{f.visitado?"Visitado em partida":"Ainda não visitado"}</small></div><progress max={f.total} value={f.vistos} aria-label={"Criaturas de "+f.nome}/><b>{f.vistos}/{f.total}</b>{f.vistos===f.total?<Check aria-label="Família completa"/>:<Lock aria-label="Família incompleta"/>}</article>)}</div>
        <h3>Rota salva da campanha</h3><div className="wd-ms-rota">{colecao.rota.length?colecao.rota.map(r=><span key={r.capitulo}><b>{r.capitulo}</b> {colecao.familias.find(f=>f.id===r.bioma)?.nome??r.bioma} · {r.concluido?"Concluído":"Liberado"}</span>):<p>Nenhum capítulo salvo.</p>}</div>
        <h3>Segredos descobertos</h3><div className="wd-ms-segredos">{segredos.length?segredos.map(r=><article key={r.bioma+":"+r.tipo}><BookOpen aria-hidden/><div><small>{r.rotulo} · Capítulo {r.capitulo} · {colecao.familias.find(f=>f.id===r.bioma)?.nome??r.bioma}</small><h4>{r.nome}</h4><p>{r.pista}</p></div></article>):<p>Os caminhos ocultos, baús e inscrições surgem ao explorar. Descubra-os em partida para preencher o diário.</p>}</div>
        <h3>Pistas registradas</h3><p>{colecao.pistas.length?colecao.pistas.map(n=>"Capítulo "+n).join(" · "):"Nenhuma pista registrada no livro."}</p>
        <p className="wd-ms-nota">Os totais de partidas e abates das recompensas de viagem estão nas abas Contratos e Conquistas. Este registro conta descobertas distintas, capítulos realmente liberados e pistas do livro.</p>
      </>}
    </div>
    <footer className="wd-ms-footer" role="status">{aviso||(!dados.salvo?"Não foi possível confirmar armazenamento local.":"Recompensas de viagem são automáticas e locais; o ranking não é alterado.")}</footer>
  </section>;
}

import {lerConsequenciaArcoWilddraw} from "./registroConsequenciaArcoWilddraw";
import {DADOS_ROTA_ARCO_WILDDRAW} from "@/react-app/utils/games/consequenciaArcoWilddraw";
import { fecharLivroWilddraw } from "./transicoesWilddraw";
import {useEffect,useId,useMemo,useRef,useState} from "react";
import {BookOpen,ChevronLeft,ChevronRight,Compass,Feather,Flame,LockKeyhole,Play,ScrollText,Shield,Sparkles,X} from "lucide-react";
import type {CapituloWilddraw} from "./campanhaWilddraw";
import {arcoComDecisaoPendenteWilddraw,decidirArcoWilddraw,escolherOrigemWilddraw,historiaCapituloWilddraw,ORIGENS_WILDDRAW,revelarPistaWilddraw,fechoCapituloWilddraw,lembrarFechoWilddraw,type DiarioWilddraw,type EscolhaArcoWilddraw} from "./narrativaWilddraw";
import {pistasFisicasParaCapituloWilddraw,type RegistroSegredoWilddraw} from "./registroSegredosWilddraw";
import "./LivroNarrativaWilddraw.css";
type Historia=ReturnType<typeof historiaCapituloWilddraw>;
const paginas=[{id:"origem",nome:"Origem",Icone:Compass},{id:"epilogo",nome:"Depois da travessia",Icone:Shield},{id:"cronica",nome:"Crônica",Icone:BookOpen},{id:"pistas",nome:"Pistas",Icone:ScrollText},{id:"arcos",nome:"Arcos",Icone:Feather}] as const;
type Pagina=typeof paginas[number]["id"];

/** Gravura original em tinta, não uma simulação de combate. Motivos reconhecíveis de cada mundo. */
function Iluminura({historia,pagina}:{historia:Historia;pagina:Pagina}){
 const id=useId().replace(/:/g,""),cor=historia.bioma.detalhe,tema=historia.bioma.nevoa,simbolo=historia.mundo.simbolo;
 const folhas=simbolo==="folha"||simbolo==="fungo",agua=simbolo==="mar",pedra=simbolo==="ruina"||simbolo==="osso",gelo=simbolo==="gelo"||simbolo==="gema";
 return <figure className="wd-livro-iluminura" aria-label={"Ilustração de "+historia.bioma.nome}>
 <svg viewBox="0 0 420 390" role="img" aria-label={pagina==="origem"?"O viajante diante das portas partidas":pagina==="pistas"?"Marca antiga entre pedras":pagina==="arcos"?"Os caminhos entre reinos":"Portal se rompendo diante de "+historia.mundo.aliado}>
   <defs>
     <linearGradient id={id+"fundo"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#1b2831"/><stop offset=".56" stopColor={tema}/><stop offset="1" stopColor="#111f1d"/></linearGradient>
     <radialGradient id={id+"luz"}><stop stopColor="#fff8c9" stopOpacity=".94"/><stop offset=".45" stopColor={cor} stopOpacity=".52"/><stop offset="1" stopColor={cor} stopOpacity="0"/></radialGradient>
     <pattern id={id+"hatch"} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 6 0" stroke="#d9c097" strokeOpacity=".13" strokeWidth=".7"/></pattern>
     <clipPath id={id+"janela"}><path d="M24 371V135Q24 65 210 15Q396 65 396 135V371Z"/></clipPath>
   </defs>
   <path d="M12 377V128Q12 60 210 7Q408 60 408 128V377Z" fill="#594323" stroke="#1d1b17" strokeWidth="2"/>
   <g clipPath={"url(#"+id+"janela)"}>
    <path d="M24 371V135Q24 65 210 15Q396 65 396 135V371Z" fill={"url(#"+id+"fundo)"}/>
    <circle cx="311" cy="82" r="29" fill="#d7b981" opacity=".45"/><circle cx="304" cy="75" r="30" fill={tema} opacity=".6"/>
    <g fill="#d8c5a0" opacity=".7">{Array.from({length:24},(_,i)=><circle key={i} cx={(i*71+17)%390+15} cy={(i*43+29)%140+30} r={i%4===0?1.5:.6}/>)}</g>
    <path d="M15 242 63 174l27 42 39-87 44 78 41-100 55 115 40-87 38 96 48-44 30 55v140H15Z" fill="#111c21" opacity=".65"/>
    <path d="M15 281 70 207l29 75 48-39 53 63 55-61 42 39 54-80 53 91v88H18Z" fill="#1b2928"/>
    <path d="M21 335q88-35 165-19t210 10v61H21Z" fill="#182720"/>
    <g fill="none" stroke="#b4a07c" strokeOpacity=".38" strokeWidth=".8">{Array.from({length:24},(_,i)=><path key={i} d={`M${19+i*17} ${326+(i%4)*6}l18 -8m-8 13 9 -4`}/>)}</g>
    {/* Arquitetura e vegetação aparecem como figuras de manuscrito, atrás do assunto. */}
    {folhas&&<g fill="none" stroke={cor} strokeWidth="2" opacity=".6">{[52,365].map((x,i)=><g key={x} transform={`translate(${x},250) scale(${i?-1:1},1)`}><path d="M0 65Q20-25 0-115M7 32Q47-22 68-35M12 4Q-27-18-36-37M13-22Q46-66 59-80M6-56Q-26-82-31-103"/>{[0,1,2,3].map(k=><ellipse key={k} cx={38-k*9} cy={-26-k*21} rx={12+k*2} ry={5} fill={tema}/>)}</g>)}</g>}
    {agua&&<g fill="none" stroke={cor} strokeWidth="1.7" opacity=".6">{Array.from({length:7},(_,i)=><path key={i} d={`M24 ${275+i*11}q32-17 64 0t64 0 64 0 64 0 64 0 64 0`}/>)}</g>}
    {gelo&&<g fill={tema} stroke={cor} strokeWidth="1.3" opacity=".82">{[54,86,337,370].map((x,i)=><path key={x} d={`M${x-11} 323 ${x-15} 270 ${x+4} ${222+i%2*21} ${x+18} 274 ${x+9} 323Z M${x+4} ${222+i%2*21}l-4 101`}/>)}</g>}
    {pedra&&<g fill="#39382e" stroke="#8f7c5c" strokeWidth="1.1">{[31,348].map(x=><g key={x}><path d={`M${x} 327v-105h13v-20h24v20h13v105Z`}/><path d={`M${x+12} 327v-62q13-20 26 0v62Z`} fill="#142221"/></g>)}</g>}
    {simbolo==="sino"&&<g transform="translate(42 205)" stroke="#d2a86a" fill="#80613b"><path d="M0 0h43l-6-8H6Z M7 0v38m27-38v38"/><path d="M12 18q10-18 20 0l3 15H9Z"/><circle cx="22" cy="36" r="4"/></g>}
    {simbolo==="livro"&&<g stroke="#c4a87b" strokeWidth="1.3" fill="#564333">{[33,352].map(x=><g key={x}><rect x={x} y="198" width="32" height="118" rx="3"/>{[0,1,2].map(k=><path key={k} d={`M${x} ${229+k*35}h32m-27-2v-25m8 25v-19m8 19v-23`}/>)}</g>)}</g>}
    {simbolo==="fogo"&&<g fill="#d5744a" stroke="#e7b06c" className="wd-livro-brasas">{[54,361].map(x=><path key={x} d={`M${x-18} 322q-10-25 14-43l-3 14q21-15 19-36 26 31 7 65Z`}/>)}</g>}
    {simbolo==="raio"&&<g fill="#e4d29e" opacity=".7"><path d="m345 55-33 65 17-6-22 60 58-75-24 8 22-52Z"/><path d="m69 92-18 49 15-7-9 36 39-61-20 7Z"/></g>}
    {simbolo==="espelho"&&<g stroke="#d4b46d" fill="#77677c"><ellipse cx="54" cy="242" rx="19" ry="40" strokeWidth="3"/><ellipse cx="366" cy="242" rx="19" ry="40" strokeWidth="3"/><path d="m43 262 21-38m291 38 21-38" stroke="#e3d5d0"/></g>}
    <circle cx="210" cy="209" r="146" fill={"url(#"+id+"luz)"} className="wd-livro-halo"/>
    {pagina==="pistas"?
       <g transform="translate(210 216)">
        <path d="M-105 96-95-73-69-108 58-112 101-81 104 95 80 116-87 111Z" fill="#4d493a" stroke="#d1b17d" strokeWidth="3"/>
        <path d="M-83 81-78-62-56-88 53-91 78-62 83 82Z" fill={"url(#"+id+"hatch)"} stroke="#998463" strokeWidth="1.5"/>
        <circle r="58" fill="#302f26" stroke="#c8ac72" strokeWidth="2" strokeDasharray="8 7"/>
        <path d="M0-41 34 0 0 41-34 0Z M0-21 16 0 0 21-16 0Z M-46 0h-18M46 0h18M0-46v-14M0 46v14" fill="none" stroke="#fae4a2" strokeWidth="2.8" className="wd-livro-runa"/>
        {[0,1,2,3].map(i=><path key={i} d="M-79-45h9l-5-10-4 10m8-23-5-9" transform={`rotate(${i*90})`} stroke="#bda475" fill="none"/>)}
       </g>:
     pagina==="arcos"?
       <g transform="translate(210 216)">
        <circle r="108" fill="#233030" stroke="#bfa273" strokeWidth="2"/><circle r="91" stroke="#a28d68" fill="none" strokeDasharray="6 9"/>
        {[0,1,2,3,4,5].map((i)=><g key={i} transform={`rotate(${i*60})`}><path d="M0-31 0-89" stroke="#e6d29c" strokeDasharray="5 6"/><path d="m0-100 9 15-9 14-9-14Z" fill={i%2?tema:"#d3b879"} stroke="#ead5a2"/><path d="M-12-107h24" stroke="#ac9369"/></g>)}
        <path d="m0-42 37 42-37 42-37-42Z" fill={tema} stroke="#f0cf89" strokeWidth="3"/><path d="M-13-39 4-13-5 1 15 32" stroke="#fff0ce" strokeWidth="3" fill="none"/>
       </g>:
       <g>
        <path d="M91 313V201C91 91 140 70 210 44 280 70 329 91 329 201V313H297V204C297 120 262 94 210 74 158 94 123 120 123 204v109Z" fill="#4d4939" stroke="#d3b482" strokeWidth="2.6"/>
        <g fill="none" stroke="#bca076" opacity=".76">{[131,153,175,197,219,241,263,285].map(y=><path key={y} d={`M93 ${y}h28m178 0h28`}/>)}<path d="M118 124 143 141M146 89l15 27M210 44v30M274 89l-15 27m43 8-25 17"/></g>
        <path d="M124 313V207q0-88 86-133 86 45 86 133v106Z" fill="#182432" opacity=".82"/>
        <path d="M147 318Q142 270 153 213T210 104Q252 156 267 213t5 105Z" fill={"url(#"+id+"luz)"} className="wd-livro-runa"/>
        <path d="m212 90-14 42 19 35-21 29 28 34-13 26 14 32-15 29m-12-184-32 16 6 23-28 21m81 37 35-23 11 27 26 20" fill="none" stroke="#f1e4c3" strokeWidth="2.3" strokeLinejoin="round" className="wd-livro-runa"/>
        <g className="wd-livro-fragmentos" fill={cor} stroke="#cdb486">{[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${128+i*23} ${128+i%3*34}l9 -4 4 12-10 3Z`}/>)}</g>
        <g transform={pagina==="origem"?"translate(208 295) scale(1.22)":"translate(159 304)"}>
         <path d="M-23 39q13-39 9-59l14-10 17 12 11 57Z" fill="#772e2d" stroke="#c39b63" strokeWidth="1.4"/>
         <path d="M-11-25q-4-15 10-22 15 3 17 18l-9 9-12-2Z" fill="#bca27d" stroke="#32241b" strokeWidth="2"/>
         <path d="M-16-31q-1-19 15-22 18 6 19 23L5-39Z" fill="#493524" stroke="#cfb889"/>
         <path d="M-9-10-30 9m44-18 25 8m-49 31-4 13m31-13 4 13" stroke="#b59b6b" strokeWidth="7" strokeLinecap="round"/><path d="M34-27q30 28 6 55m-6-55 6 55" stroke="#e0b97b" strokeWidth="2" fill="none"/>
        </g>
        {pagina==="cronica"&&<g transform="translate(270 304)"><path d="M-25 37q13-45 11-64l14-12 19 14 9 62Z" fill={tema} stroke="#d9c39d" strokeWidth="1.5"/><circle r="11" cy="-34" fill="#ceb085" stroke="#382a20" strokeWidth="2"/><path d="M-17-31q0-25 17-28 17 8 17 29l-11-7-15 1Z" fill="#4d4737" stroke="#b6a27c"/><path d="M-27 5-38-9m-2-7v48" stroke="#d1b996" strokeWidth="3" strokeLinecap="round"/><circle cx="-40" cy="-22" r="7" fill={cor} stroke="#7f7353"/></g>}
       </g>}
    <g className="wd-livro-brasas" fill="#f8dca6">{Array.from({length:11},(_,i)=><circle key={i} cx={(i*43+75)%320+50} cy={125+(i*31)%175} r={i%3===0?1.7:.9}/>)}</g>
    <path d="M24 371V135Q24 65 210 15Q396 65 396 135V371Z" fill={"url(#"+id+"hatch)"} opacity=".22"/>
   </g>
   <path d="M24 371V135Q24 65 210 15Q396 65 396 135V371Z" fill="none" stroke="#e1c696" strokeWidth="1.7"/>
   <path d="M34 361V141Q34 78 210 27Q386 78 386 141V361Z" fill="none" stroke="#bc955b" strokeWidth=".7" strokeDasharray="3 5"/>
   <path d="m210 5-11 13 11 13 11-13Z" fill="#a36d39" stroke="#e4ca8d" strokeWidth="1.2"/>
 </svg>
 <figcaption>{historia.bioma.nome} · Iluminura das Fendas</figcaption>
 </figure>;
}
/** A mesma inscrição pode ser encontrada por caminhos diferentes: um testemunho, várias descobertas. */
function RelatosDeCampo({registros,mundo,titulo="Achados de campo",compacto=false}:{registros:readonly RegistroSegredoWilddraw[];mundo:string;titulo?:string;compacto?:boolean}){
 if(compacto&&!registros.length)return null;
 const achado=registros[0];
 return <section className={"wd-livro-campo"+(compacto?" wd-livro-campo-compacto":"")} aria-label={titulo} data-pistas-fisicas={registros.length}>
   <header><ScrollText aria-hidden/><div><h3>{titulo}</h3><small>{mundo} · {registros.length}/3 vestígios encontrados</small></div></header>
   {achado?<><h4>{achado.nome}</h4><blockquote>{achado.pista}</blockquote>
    <ul aria-label="Locais de descoberta">{registros.map(r=><li key={r.tipo}><span>{r.rotulo}</span><b>Capítulo {r.capitulo}</b></li>)}</ul></>:<div className="wd-livro-campo-vazio"><LockKeyhole aria-hidden/><p>Explore o cenário. Baús ocultos, inscrições e passagens arcanas revelam testemunhos do mundo; só aparecem aqui após serem encontrados em partida.</p></div>}
 </section>;
}
type Props={idUsuario?:number;capitulo:CapituloWilddraw;ultimo:number;capitulos?:readonly CapituloWilddraw[];nome:string;diario:DiarioWilddraw;onDiario:(d:DiarioWilddraw)=>void;onFechar:()=>void;onJogar?:()=>void;onPular?:()=>void;fecho?:CapituloWilddraw;rotuloJogar?:string};
export default function LivroNarrativaWilddraw({idUsuario,capitulo,ultimo,capitulos,nome,diario,onDiario,onFechar,onJogar,onPular,fecho,rotuloJogar}:Props){
 const dialog=useRef<HTMLDialogElement>(null);
 const fechando=useRef(false),cancelarSaida=useRef<(()=>void)|null>(null);
 useEffect(()=>()=>cancelarSaida.current?.(),[]);
 function encerrar(acao?:()=>void){if(!acao||fechando.current)return;fechando.current=true;const el=dialog.current;if(!el?.open){acao();return;}cancelarSaida.current=fecharLivroWilddraw(el,acao);}
 const anterior=fecho??(capitulo.capitulo<ultimo?capitulo:capitulos?.find(c=>c.raiz===capitulo.raiz&&c.capitulo===capitulo.capitulo-1));
 const infoFecho=useMemo(()=>anterior?fechoCapituloWilddraw(anterior,ultimo,diario):undefined,[anterior,ultimo,diario]);
 const paginasVisiveis=paginas.filter(p=>p.id!=="epilogo"||!!infoFecho);
 const [pagina,setPagina]=useState<Pagina>(!diario.origem&&!infoFecho?"origem":onJogar&&infoFecho?.novo?"epilogo":"cronica");
 const h=useMemo(()=>historiaCapituloWilddraw(capitulo,nome,diario,capitulos),[capitulo,nome,diario,capitulos]);
 const arteFecho=useMemo(()=>anterior&&infoFecho?historiaCapituloWilddraw(anterior,nome,diario,capitulos):null,[anterior,infoFecho,nome,diario,capitulos]);
 const rotaCampo=lerConsequenciaArcoWilddraw(typeof localStorage==="undefined"?undefined:localStorage,idUsuario,capitulo);
 const pistasCampo=pistasFisicasParaCapituloWilddraw(idUsuario,capitulo),pistasFecho=anterior?pistasFisicasParaCapituloWilddraw(idUsuario,anterior):[];
 const indice=paginasVisiveis.findIndex(p=>p.id===pagina),pistaRevelada=diario.pistas.includes(capitulo.capitulo),decisao=arcoComDecisaoPendenteWilddraw(capitulo,ultimo,diario);
 useEffect(()=>{const d=dialog.current;if(d&&!d.open)d.showModal();},[]);
 function registrarFecho(){if(anterior&&infoFecho)onDiario(lembrarFechoWilddraw(diario,anterior,ultimo));}
 function avancarHistoria(){if(pagina==="epilogo")registrarFecho();setPagina("cronica");}
 function decidir(x:EscolhaArcoWilddraw){if(decisao)onDiario(decidirArcoWilddraw(diario,capitulo.raiz,decisao.fim,ultimo,x));}
 return <dialog ref={dialog} className="wd-livro" aria-labelledby="wd-livro-titulo" onCancel={e=>{e.preventDefault();encerrar(onFechar);}}>
   <header className="wd-livro-cab"><div className="wd-livro-marca"><BookOpen aria-hidden/><div><span>Crônicas de Wilddraw</span><strong id="wd-livro-titulo">Livro das Fendas</strong></div></div>
   <div className="wd-livro-cab-direita"><span>Arco {h.arco.numero} · Cap. {capitulo.capitulo}</span><button type="button" className="wd-livro-fechar" aria-label="Fechar livro" onClick={()=>encerrar(onFechar)}><X/></button></div></header>
   <nav className="wd-livro-abas" aria-label="Páginas do livro">{paginasVisiveis.map(({id,nome,Icone})=><button key={id} type="button" aria-current={pagina===id?"page":undefined} onClick={()=>setPagina(id)}><Icone aria-hidden/><span>{nome}</span></button>)}</nav>
   <div className="wd-livro-paginas" key={pagina}>
     <Iluminura historia={pagina==="epilogo"&&arteFecho?arteFecho:h} pagina={pagina}/>
     <article className="wd-livro-texto">
       {pagina==="origem"&&<>
        <small className="wd-livro-sobretitulo">O primeiro juramento</small><h2>Quem é {nome}?</h2>
        <p>Antes de cruzar a primeira fenda, escolha o passado do seu próprio personagem. A origem muda apenas as histórias e diálogos; não concede armas, atributos ou vantagens.</p>
        <div className="wd-livro-origens">{ORIGENS_WILDDRAW.map((o,i)=>{const Icone=[Shield,Compass,Feather,Flame][i];return <button type="button" key={o.id} disabled={!!diario.origem&&diario.origem!==o.id} aria-pressed={diario.origem===o.id} onClick={()=>onDiario(escolherOrigemWilddraw(diario,o.id))}>
         <Icone aria-hidden/><span><b>{o.nome}</b><small>{o.resumo}</small></span>{diario.origem===o.id&&<strong className="wd-livro-selo">Escolhida</strong>}</button>;})}</div>
        {!diario.origem&&<p className="wd-livro-nota">Não precisa decidir agora. Você pode ignorar a introdução e jogar normalmente.</p>}
       </>}
       {pagina==="epilogo"&&infoFecho&&<>
        <small className="wd-livro-sobretitulo">Travessia concluída · Capítulo {infoFecho.capitulo}</small><h2>O portal respondeu</h2>
        <div className="wd-livro-objetivo"><Shield aria-hidden/><div><b>Missão concluída · {infoFecho.objetivo.titulo}</b><p>{infoFecho.chefe} derrotado. O capítulo seguinte foi liberado pelo jogo.</p></div></div>
        <p className="wd-livro-inicial">{infoFecho.texto}</p><blockquote className="wd-livro-pista">{infoFecho.pista}</blockquote>
        {arteFecho&&<RelatosDeCampo registros={pistasFecho} mundo={arteFecho.bioma.nome} titulo="Testemunho recuperado na travessia" compacto/>}
        {infoFecho.final&&decisao&&<section className="wd-livro-decisao"><h3>O destino do fragmento</h3><p>O arco chegou ao fim. A escolha abre missões opcionais diferentes nos próximos capítulos inéditos, sem alterar a dificuldade.</p>
          <button type="button" onClick={()=>decidir("selar")}><Shield aria-hidden/><span><b>Selar a ruptura</b><small>Interrompa o eco e proteja os postos de vigília dos aliados.</small></span></button>
          <button type="button" onClick={()=>decidir("investigar")}><Compass aria-hidden/><span><b>Investigar o eco</b><small>Preserve a mensagem e siga os dois vestígios que ela deixa no mundo.</small></span></button>
        </section>}
        {!infoFecho.novo?<p className="wd-livro-nota">Encerramento já registrado. Você pode reler quando quiser.</p>:!onJogar&&<button type="button" className="wd-livro-investigar" onClick={registrarFecho}><Feather aria-hidden/> Registrar encerramento no diário</button>}
       </>}
       {pagina==="cronica"&&<>
        <small className="wd-livro-sobretitulo">Arco {h.arco.numero} · Parte {h.arco.etapa} de {h.arco.duracao}</small><h2>{h.arco.nome}</h2><h3>{h.capitulo}</h3>
        <p className="wd-livro-inicial">{h.arco.misterio}</p>
        {h.arco.numero>1&&<p className="wd-livro-consequencia"><Feather aria-hidden/>{rotaCampo?.rota==="nenhum"?"Este capítulo começou antes da escolha e não recebe uma nova missão retroativa.":h.consequencia}</p>}
        {capitulo.arcoNarrativoV1&&h.arco.numero>1&&<div className="wd-livro-objetivo" data-rota-arco={rotaCampo?.rota??"pendente"}><Compass aria-hidden/><div><b>Consequência da travessia</b><p>{rotaCampo&&rotaCampo.rota!=="nenhum"?(rotaCampo.concluida?DADOS_ROTA_ARCO_WILDDRAW[rotaCampo.rota].feito:DADOS_ROTA_ARCO_WILDDRAW[rotaCampo.rota].acao):rotaCampo?"Este capítulo começou sem uma decisão anterior.":"A decisão anterior será fixada ao iniciar a batalha deste capítulo."}</p></div></div>}
        <div className="wd-livro-dialogos">{h.falas.map((f,i)=><div key={i} className={"wd-livro-fala"+(i===1?" wd-livro-jogador":"")}><b>{f.voz}{i!==1&&<small> · {h.mundo.titulo}</small>}</b><p>“{f.texto}”</p></div>)}</div>
        <RelatosDeCampo registros={pistasCampo} mundo={h.bioma.nome} titulo="Testemunhos da jornada" compacto/>
        <div className="wd-livro-objetivo"><Shield aria-hidden/><div><b>Objetivo real · {h.missao.titulo}</b><p>{h.missao.contador}</p><p>{h.objetivo}</p></div></div>
       </>}
       {pagina==="pistas"&&<>
        <small className="wd-livro-sobretitulo">Vestígio oculto · Capítulo {capitulo.capitulo}</small><h2>{pistaRevelada?"A marca revelada":"Uma inscrição apagada"}</h2>
        <p>O vestígio da iluminura é uma pista do livro. Os testemunhos encontrados durante a exploração aparecem separadamente abaixo.</p>
        <button type="button" className="wd-livro-investigar" aria-expanded={pistaRevelada} onClick={()=>onDiario(revelarPistaWilddraw(diario,capitulo.capitulo))}><Sparkles aria-hidden/>{pistaRevelada?"Pista registrada no livro":"Investigar a marca"}</button>
        {pistaRevelada?<blockquote className="wd-livro-pista">{h.pista}</blockquote>:<div className="wd-livro-oculta"><LockKeyhole aria-hidden/>Toque para decifrar o vestígio.</div>}
        <RelatosDeCampo registros={pistasCampo} mundo={h.bioma.nome}/>
        <p className="wd-livro-nota">Investigar o livro não desbloqueia achados de campo. As descobertas acompanham a sua própria jornada e não concedem novos prêmios neste livro.</p>
       </>}
       {pagina==="arcos"&&<>
        <small className="wd-livro-sobretitulo">Mapa das travessias</small><h2>{h.arco.nome}</h2>
        <div className="wd-livro-arco-progresso" aria-label="Progresso do arco">{Array.from({length:h.arco.duracao},(_,i)=>{const c=h.arco.inicio+i;return <span key={c} data-estado={c<ultimo?"concluido":c===ultimo?"atual":"futuro"} aria-label={"Capítulo "+c}>{c}</span>;})}</div>
        <p>Capítulos {h.arco.inicio} a {h.arco.fim}. Ao fechar o arco, o caminho passa para outra história; a decisão registrada altera os próximos diálogos, mistérios e missões opcionais nos novos capítulos.</p>
        {decisao?<section className="wd-livro-decisao"><h3>Encerramento: {decisao.nome}</h3><p>O guardião foi derrotado. O portal cede; escolha o que fazer com o último fragmento.</p>
          <button type="button" onClick={()=>decidir("selar")}><Shield aria-hidden/><span><b>Selar a ruptura</b><small>Preserve as fronteiras. Proteja o posto de vigília nos novos capítulos do próximo mundo.</small></span></button>
          <button type="button" onClick={()=>decidir("investigar")}><Compass aria-hidden/><span><b>Investigar o eco</b><small>Guarde um vestígio. Encontre e decifre os dois sinais da mensagem nos novos capítulos do próximo mundo.</small></span></button>
        </section>:<div className="wd-livro-objetivo"><Feather aria-hidden/><div><b>{diario.decisoes[h.arco.numero]?"Destino registrado":"A próxima travessia"}</b><p>{diario.decisoes[h.arco.numero]==="selar"?"Você selou a ruptura deste arco.":diario.decisoes[h.arco.numero]==="investigar"?"Você preservou um eco deste arco.":"A decisão aparece ao concluir o último capítulo do arco."}</p></div></div>}
        <p className="wd-livro-nota">As decisões são permanentes. As missões opcionais não alteram a dificuldade, prêmios ou rankings; capítulos já iniciados preservam sua escolha.</p>
       </>}
     </article>
   </div>
   <footer className="wd-livro-rodape"><div className="wd-livro-navegar"><button type="button" disabled={indice===0} onClick={()=>setPagina(paginasVisiveis[indice-1].id)} aria-label="Página anterior"><ChevronLeft/></button><span>{indice+1}/{paginasVisiveis.length}</span><button type="button" disabled={indice===paginasVisiveis.length-1} onClick={()=>setPagina(paginasVisiveis[indice+1].id)} aria-label="Próxima página"><ChevronRight/></button></div>
   <div className="wd-livro-final"><button type="button" onClick={()=>encerrar(onFechar)}>{rotuloJogar==="Continuar capítulo"?"Fechar livro":"Voltar à campanha"}</button>{onJogar&&<><button type="button" className="wd-livro-pular" onClick={()=>encerrar(onPular??onJogar)}>Pular história</button><button type="button" className="wd-livro-jogar" onClick={()=>pagina==="origem"||pagina==="epilogo"?avancarHistoria():encerrar(onJogar)}><Play aria-hidden/> {pagina==="origem"||pagina==="epilogo"?"Continuar história":rotuloJogar??"Jogar capítulo"}</button></>}</div></footer>
 </dialog>;
}

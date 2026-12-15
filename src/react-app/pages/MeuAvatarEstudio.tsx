import {useState,type ReactNode} from "react";
import {Link} from "react-router";
import {ArrowLeft,LayoutGrid,RotateCcw,Shuffle,Smile} from "lucide-react";
import AvatarPalco,{type LuzAvatar3D,type VistaAvatar3D} from "@/react-app/components/avatar/AvatarPalco";
import {valorMedidaCorpo,type MedidasCorpo} from "@/react-app/components/avatar/corpoHumano";
import PreviaFlutuanteAvatar from "@/react-app/components/avatar/PreviaFlutuanteAvatar";
import {ANIMACOES_AVATAR,type AnimacaoAvatar} from "@/react-app/components/avatar/animacaoAvatar";
import OpcoesGeradasAvatar from "@/react-app/components/avatar/OpcoesGeradasAvatar";
import {
  CONFIG_BASE_AVATAR,CORES_CABELO,CORES_PELE_BASE,CORES_ROUPA_BASE,CORTES_BASE,FUNDOS_BASE,
  gerarBaseAvatar,gerarOpcoesAvatar,lerConfigBaseAvatar,type ConfigBaseAvatar,
} from "@/react-app/components/avatar/configBaseAvatar";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import {useAuth} from "@/react-app/hooks/useAuth";
import {CAMPOS_CORPO,CAMPOS_ROSTO,CONJUNTOS_ESTILO,PECAS_BAIXO,PECAS_CIMA,PROPORCOES_ESTUDIO,ROUPAS_ESTUDIO,ROTULOS_BAIXO,ROTULOS_CALCA,
  ROTULOS_CALCADO,ROTULOS_CIMA,ROTULOS_CORTE,ROTULOS_ESTAMPA,ROTULOS_ROUPA,pecasAvatar,type CampoProporcao} from "@/react-app/utils/avatarEstudio";
import { ACESSORIOS, BARBAS, BATONS, BOCAS, CORES_CAPACETE, DETALHES, ENFEITES, FORMATOS_OLHOS, FUNCOES, OLHOS, SOBRANCELHAS, TRACOS } from "@/react-app/utils/avatar";
import { CALCADOS, CORES_CALCA, CORES_OLHOS, ESTAMPAS } from "@/react-app/utils/avatarEstudio";

const partes=[
  {id:"corpo",rotulo:"Corpo",dica:"Proporções reais"},
  {id:"roupa",rotulo:"Roupa",dica:"Peças, cores e calçados"},
  {id:"rosto",rotulo:"Rosto",dica:"Traços e tom de pele"},
  {id:"cabelo",rotulo:"Cabelo",dica:"Corte e cor"},
  {id:"cena",rotulo:"Cenário",dica:"Fundo e iluminação"},
] as const;
const travasRotulos={rosto:"Rosto",cabelo:"Cabelo",roupa:"Corpo e roupa"} as const;
type Parte=typeof partes[number]["id"];
const nomes:Record<string,string>={
  original:"Original",careca:"Sem cabelo",curto:"Curto",raspado:"Raspado",topete:"Topete",franja:"Franja",
  ondulado:"Ondulado",cacheado:"Cacheado",afro:"Black power",moicano:"Moicano",longo:"Longo",rabo:"Rabo de cavalo",
  coque:"Coque",trancas:"Tranças",dreads:"Dreads",chanel:"Chanel",longoLiso:"Longo com franja",
  cachosLongos:"Cachos longos",mariaChiquinha:"Maria-chiquinha",...ROTULOS_CORTE,
  normal:"Normal",feliz:"Feliz",piscando:"Piscando",sereno:"Sereno",surpreso:"Surpreso",bravo:"Bravo",
  amendoado:"Amendoado",redondo:"Redondo",puxado:"Puxado",caido:"Caído",pequeno:"Pequeno",grande:"Grande",semicerrado:"Semicerrado",
  grossa:"Grossa",fina:"Fina",arqueada:"Arqueada",sorriso:"Sorriso",aberta:"Rindo",risada:"Gargalhada",canto:"De lado",seria:"Séria",
  nenhuma:"Sem barba",rala:"Por fazer",bigode:"Bigode",cavanhaque:"Cavanhaque",costeleta:"Costeleta",cheia:"Cheia",
  nenhum:"Nenhum",oculos:"Óculos",oculosSol:"Óculos de sol",oculosSeguranca:"Óculos de proteção",protetorAuricular:"Abafador",
  radio:"Rádio",lapis:"Lápis na orelha",brinco:"Brinco",mascara:"Máscara PFF2",sardas:"Sardas",pinta:"Pinta",bochechas:"Bochechas",
  masculino:"Masculinos",feminino:"Femininos",argola:"Argolas",perola:"Pérolas",laco:"Laço",tiara:"Tiara",flor:"Flor",
  petroleo:"Petróleo",terracota:"Terracota",areia:"Areia",violeta:"Violeta",grafite:"Grafite",vinho:"Vinho",
};
type Angulo="frente"|"tres"|"perfil"|"costas";
const botao="min-h-10 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 aria-pressed:border-teal-800 aria-pressed:bg-teal-50 aria-pressed:text-teal-900";
const serializar=(c:ConfigBaseAvatar)=>JSON.stringify(lerConfigBaseAvatar(JSON.stringify(c)));

export default function MeuAvatarEstudio(){
  const {usuario}=useAuth();
  if(!usuario)return <p className="m-8 text-sm text-slate-600">Carregando o Estúdio 3D…</p>;
  return <Estudio key={usuario.id} conta={usuario.id} nome={usuario.nome}/>;
}
function Estudio({conta,nome}:{conta:number;nome:string}){
  const chave="nord-avatar-estudio-blender-v2:"+conta;
  const [salvo,setSalvo]=useState(()=>{
    try{return lerConfigBaseAvatar(localStorage.getItem(chave));}catch{return CONFIG_BASE_AVATAR;}
  });
  const [config,setConfig]=useState(salvo);
  const [historico,setHistorico]=useState<ConfigBaseAvatar[]>([]);
  const [aba,setAba]=useState<Parte>("corpo");
  const [vista,setVista]=useState<VistaAvatar3D>("corpo");
  const [bracosLevantados,setBracosLevantados]=useState(false);
  const [animacao,setAnimacao]=useState<AnimacaoAvatar|undefined>();
  const [angulo,setAngulo]=useState<Angulo|null>("tres");
  const [luz,setLuz]=useState<LuzAvatar3D>("neutra");
  const [reenquadrar,setReenquadrar]=useState(0);
  const [travas,setTravas]=useState({rosto:false,cabelo:false,roupa:false});
  const [opcoes,setOpcoes]=useState<ConfigBaseAvatar[]|null>(null);
  const [status,setStatus]=useState<{erro:boolean;texto:string}|null>(null);
  const alterado=serializar(config)!==serializar(salvo);
  const mudar=(p:Partial<ConfigBaseAvatar>)=>{
    const novo={...config,...p};
    if(serializar(novo)===serializar(config))return;
    setHistorico(h=>[...h.slice(-29),config]);setConfig(novo);setStatus(null);
  };
  const desfazer=()=>{
    const anterior=historico.at(-1);
    if(!anterior)return;
    setConfig(anterior);setHistorico(h=>h.slice(0,-1));setStatus(null);
  };
  const salvar=()=>{
    try{
      localStorage.setItem(chave,serializar(config));setSalvo(config);
      setStatus({erro:false,texto:"Avatar salvo neste navegador."});
    }catch{setStatus({erro:true,texto:"Não consegui salvar neste navegador."});}
  };
  const escolhas=<K extends string,>(lista:readonly K[], atual:K|undefined, alterar:(k:K|undefined)=>void, rotulos:Record<string,string>=nomes, nenhum?:string)=>
    <div className="flex flex-wrap gap-2">
      {nenhum&&<button type="button" onClick={()=>alterar(undefined)} aria-pressed={atual===undefined} className={botao}>{nenhum}</button>}
      {lista.map(k=><button key={k} type="button" onClick={()=>alterar(k)} aria-pressed={k===atual} className={botao}>{rotulos[k]??k}</button>)}
    </div>;
  const aparencia=<K extends keyof ConfigBaseAvatar["aparencia"],>(k:K,v:ConfigBaseAvatar["aparencia"][K])=>{
    mudar({aparencia:{...config.aparencia,[k]:v}});
  };
  const vestido=pecasAvatar(config.aparencia);
  const sliders=(campos:readonly CampoProporcao[])=><div className="grid gap-4 sm:grid-cols-2">{campos.map(k=>{
    const doCorpo=(CAMPOS_CORPO as readonly string[]).includes(k);
    const valor=doCorpo?valorMedidaCorpo(config.medidas,k as keyof MedidasCorpo,config.aparencia.tracos):config.medidas[k]??50;
    // O busto só existe na parte feminina da mistura.
    if(k==="busto"&&valorMedidaCorpo(config.medidas,"genero",config.aparencia.tracos)>=90)return null;
    return <label key={k} className="block min-w-0 text-sm font-semibold text-slate-700">
      <span className="flex justify-between gap-2">{PROPORCOES_ESTUDIO[k]} <output className="tabular-nums text-slate-500">{valor}</output></span>
      <input type="range" min={0} max={100} value={valor} aria-label={PROPORCOES_ESTUDIO[k]} className="mt-1 h-8 w-full accent-teal-700"
        onChange={e=>mudar({medidas:{...config.medidas,[k]:Number(e.target.value)}})}/>
    </label>;
  })}</div>;
  const paleta=<K extends string,>(cores:Record<K,string>,atual:K|undefined,onChange:(k:K)=>void,titulo:string)=><div className="flex flex-wrap gap-2">
    {(Object.keys(cores) as K[]).map(k=><button key={k} type="button" aria-label={titulo+": "+(nomes[k]??k)}
      title={nomes[k]??k} aria-pressed={k===atual} onClick={()=>onChange(k)}
      className="h-10 w-10 rounded-full border-2 border-white shadow-sm aria-pressed:border-teal-800 aria-pressed:ring-2 aria-pressed:ring-teal-300"
      style={{background:cores[k]}}/>)}</div>;
  return <div className="mx-auto space-y-4 pb-10">
    <CabecalhoPagina icone={Smile} titulo="Estúdio 3D" subtitulo="Comece pelo corpo e monte seu personagem peça por peça."
      acoes={<Link to="/conta/avatar/classico" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100"><ArrowLeft className="h-4 w-4"/>Avatar clássico</Link>}/>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(19rem,42%)_minmax(0,1fr)]">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-4" aria-label="Prévia">
        <div className="flex items-center justify-between px-4 py-3">
          <div><p className="text-[10px] font-bold uppercase tracking-widest text-teal-700">Estúdio de personagem</p>
          <p className="mt-1 text-sm font-bold text-slate-800">Prévia de {nome}</p></div>
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">3D interativo</span>
        </div>
        <PreviaFlutuanteAvatar>
          <AvatarPalco config={config} bracosLevantados={bracosLevantados} animacao={animacao} vista={vista} angulo={angulo} luz={luz} reenquadrar={reenquadrar} aoGirar={()=>setAngulo(null)}
            fallback={<p className="text-sm font-bold text-slate-700">Prévia 3D indisponível neste navegador.</p>}/>
        </PreviaFlutuanteAvatar>
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Câmera">
            {([{v:"corpo",t:"Corpo inteiro"},{v:"rosto",t:"Aproximar rosto"},{v:"maos",t:"Mãos e tecido"},{v:"calcados",t:"Pés"}] as const).map(x=><button key={x.v} type="button" onClick={()=>setVista(x.v)} aria-pressed={vista===x.v} className={botao}>{x.t}</button>)}
            {([{v:"frente",t:"Frente"},{v:"tres",t:"3/4"},{v:"perfil",t:"Perfil"},{v:"costas",t:"Costas"}] as const).map(x=><button key={x.v} type="button" onClick={()=>setAngulo(x.v)} aria-pressed={angulo===x.v} className={botao}>{x.t}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Posição dos braços">
            <span className="text-xs text-slate-500">Pose</span>
            {([{v:true,t:"Braços levantados"},{v:false,t:"Braços abaixados"}] as const).map(x=><button key={x.t} type="button"
              className={botao} aria-pressed={bracosLevantados===x.v} onClick={()=>{setBracosLevantados(x.v);if(x.v)setAnimacao(undefined);setVista("corpo");setReenquadrar(v=>v+1);}}>{x.t}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Animação de exemplo">
            <span className="text-xs text-slate-500">Animação</span>
            {ANIMACOES_AVATAR.map(x=><button key={x.chave} type="button" className={botao} aria-pressed={animacao===x.chave}
              onClick={()=>{const nova=animacao===x.chave?undefined:x.chave;setAnimacao(nova);if(nova){setBracosLevantados(false);setVista("corpo");}}}>{x.rotulo}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Iluminação da prévia">
            <span className="text-xs text-slate-500">Luz</span>
            {([{v:"neutra",t:"Neutra"},{v:"janela",t:"Janela"},{v:"contraste",t:"Contraste"}] as const).map(x=><button key={x.v} type="button" onClick={()=>setLuz(x.v)} aria-pressed={luz===x.v} className={botao}>{x.t}</button>)}
            <button type="button" onClick={()=>setReenquadrar(v=>v+1)} className={botao}>Reenquadrar</button>
          </div>
          <p className="text-xs text-slate-500">Arraste para mover. Use o botão direito para girar, e a roda ou a pinça para aproximar.</p>
          <div className="flex gap-2">
            <button type="button" disabled={Object.values(travas).every(Boolean)} onClick={()=>mudar(gerarBaseAvatar(config,travas))}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-45"><Shuffle className="h-4 w-4"/>Gerar automaticamente</button>
            <button type="button" disabled={Object.values(travas).every(Boolean)} onClick={()=>setOpcoes(gerarOpcoesAvatar(config,travas))}
              className={botao+" inline-flex items-center gap-1 disabled:opacity-40"}><LayoutGrid className="h-4 w-4"/>Ver 6 opções</button>
          </div>
          {opcoes&&<OpcoesGeradasAvatar opcoes={opcoes} aoEscolher={mudar} aoGerarOutras={()=>setOpcoes(gerarOpcoesAvatar(config,travas))} aoFechar={()=>setOpcoes(null)}/>}
          <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Preservar ao gerar">
            <span className="text-xs text-slate-500">Preservar ao gerar:</span>
            {(Object.keys(travasRotulos) as (keyof typeof travasRotulos)[]).map(k=><label key={k} className="inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={travas[k]} onChange={e=>setTravas({...travas,[k]:e.target.checked})} className="accent-teal-700"/>{travasRotulos[k]}</label>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={desfazer} disabled={!historico.length} className={botao+" inline-flex items-center gap-1 disabled:opacity-40"}><RotateCcw className="h-4 w-4"/>Desfazer</button>
            <button type="button" onClick={salvar} disabled={!alterado} className="min-h-11 flex-1 rounded-xl bg-blue-700 px-3 text-sm font-bold text-white disabled:opacity-45">Salvar personagem 3D</button>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-teal-800">
            <button type="button" onClick={()=>mudar(CONFIG_BASE_AVATAR)} className="min-h-8 underline">Restaurar forma original</button>
            {alterado&&<button type="button" onClick={()=>mudar(salvo)} className="min-h-8 underline">Voltar ao avatar salvo</button>}
          </div>
          {status&&<p role={status.erro?"alert":"status"} className="rounded-lg bg-slate-50 px-3 py-2 text-center text-sm">{status.texto}</p>}
        </div>
      </section>
      <div className="min-w-0 space-y-4">
        <nav className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Partes do avatar">
          {partes.map(p=><button key={p.id} type="button" aria-pressed={aba===p.id} onClick={()=>{setAba(p.id);if(p.id!=="cena")setVista(p.id==="corpo"||p.id==="roupa"?"corpo":"rosto");}}
            className={botao+" min-h-16 p-2 text-left"}>{p.rotulo}<span className="mt-1 block text-[11px] font-normal">{p.dica}</span></button>)}
        </nav>
        {aba==="corpo"&&<>
          <Grupo titulo="Proporções do corpo">{sliders(CAMPOS_CORPO)}</Grupo>
        </>}
        {aba==="roupa"&&<>
          <Grupo titulo="Looks prontos">
            <p className="mb-3 text-xs text-slate-500">Um atalho que veste as duas partes de uma vez. Depois troque peça por peça.</p>
            {escolhas(ROUPAS_ESTUDIO,config.aparencia.estiloRoupa,v=>{
              const conjunto=v?CONJUNTOS_ESTILO[v]:undefined;
              mudar({aparencia:{...config.aparencia,estiloRoupa:v,pecaCima:conjunto?.cima,pecaBaixo:conjunto?.baixo,colete:v==="obra"?true:undefined}});
            },ROTULOS_ROUPA,"Sem roupa")}
          </Grupo>
          <Grupo titulo="Parte de cima">
            {escolhas(PECAS_CIMA,vestido.cima,v=>mudar({aparencia:{...config.aparencia,pecaCima:v,estiloRoupa:config.aparencia.estiloRoupa??(v?"casual":undefined)}}),ROTULOS_CIMA)}
            {vestido.cima&&<div className="mt-4 space-y-4">
              <div><h4 className="mb-2 text-xs font-bold text-slate-600">Cor</h4>{paleta(CORES_ROUPA_BASE,config.roupa,roupa=>mudar({roupa}),"Parte de cima")}</div>
              <div><h4 className="mb-2 text-xs font-bold text-slate-600">Estampa</h4>{escolhas(ESTAMPAS,config.aparencia.estampa??"lisa",v=>aparencia("estampa",v),ROTULOS_ESTAMPA)}</div>
            </div>}
          </Grupo>
          {vestido.cima&&!vestido.inteira&&<Grupo titulo="Parte de baixo">
            {escolhas(PECAS_BAIXO,vestido.baixo,v=>aparencia("pecaBaixo",v),ROTULOS_BAIXO)}
            <div className="mt-4"><h4 className="mb-2 text-xs font-bold text-slate-600">Cor</h4>{escolhas(Object.keys(CORES_CALCA) as (keyof typeof CORES_CALCA)[],config.aparencia.corCalca??"padrao",v=>aparencia("corCalca",v),ROTULOS_CALCA)}</div>
          </Grupo>}
          <Grupo titulo="Calçados">{escolhas(CALCADOS,config.aparencia.calcado,v=>aparencia("calcado",v),ROTULOS_CALCADO,"Descalço")}</Grupo>
          <Grupo titulo="Função e equipamento de obra">
            {escolhas(Object.keys(FUNCOES) as (keyof typeof FUNCOES)[],config.aparencia.funcao,v=>aparencia("funcao",v),
              Object.fromEntries(Object.entries(FUNCOES).map(([k,v])=>[k,v.rotulo])),"Sem função")}
            <div className="mt-3 flex flex-wrap gap-x-5">
              <label className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={Boolean(config.aparencia.capacete)} onChange={e=>aparencia("capacete",e.target.checked||undefined)}/>Usar capacete
              </label>
              {vestido.cima&&!vestido.inteira&&<label className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={config.aparencia.colete===true} onChange={e=>aparencia("colete",e.target.checked||undefined)}/>Colete refletivo
              </label>}
            </div>
            {config.aparencia.capacete&&<div className="mt-2">{escolhas(Object.keys(CORES_CAPACETE) as (keyof typeof CORES_CAPACETE)[],
              config.aparencia.corCapacete??"funcao",v=>aparencia("corCapacete",v),{funcao:"Da função"})}</div>}
          </Grupo>
          <Grupo titulo="Acessórios">{escolhas(ACESSORIOS.filter(k=>k!=="nenhum"),config.aparencia.acessorio,v=>{
            aparencia("acessorio",v);if(v&&v!=="radio")setVista("rosto");
          },nomes,"Sem acessórios")}</Grupo>
        </>}
        {aba==="rosto"&&<>
          <Grupo titulo="Modelar o rosto">{sliders(CAMPOS_ROSTO)}</Grupo>
          <Grupo titulo="Traços">{escolhas(TRACOS,config.aparencia.tracos,v=>aparencia("tracos",v),nomes,"Da base")}</Grupo>
          <Grupo titulo="Tom de pele">{paleta(CORES_PELE_BASE,config.pele,pele=>mudar({pele}),"Pele")}</Grupo>
          <Grupo titulo="Formato dos olhos">{escolhas(FORMATOS_OLHOS,config.aparencia.formatoOlhos,v=>aparencia("formatoOlhos",v),nomes,"Da base")}</Grupo>
          <Grupo titulo="Expressão do olhar">{escolhas(OLHOS,config.aparencia.olhos,v=>aparencia("olhos",v),nomes,"Da base")}</Grupo>
          <Grupo titulo="Cor dos olhos"><button type="button" className={botao+" mb-3"} aria-pressed={!config.aparencia.corOlhos} onClick={()=>aparencia("corOlhos",undefined)}>Da base</button>
            {paleta(CORES_OLHOS,config.aparencia.corOlhos,cor=>aparencia("corOlhos",cor),"Olhos")}</Grupo>
          <Grupo titulo="Sobrancelhas">{escolhas(SOBRANCELHAS,config.aparencia.sobrancelha,v=>aparencia("sobrancelha",v),nomes,"Da base")}</Grupo>
          <Grupo titulo="Boca">{escolhas(BOCAS,config.aparencia.boca,v=>aparencia("boca",v),nomes,"Da base")}</Grupo>
          <Grupo titulo="Batom">{escolhas((Object.keys(BATONS) as (keyof typeof BATONS)[]).filter(k=>k!=="nenhum"),config.aparencia.batom,v=>aparencia("batom",v),nomes,"Sem batom")}</Grupo>
          <Grupo titulo="Detalhes do rosto">{escolhas(DETALHES.filter(k=>k!=="nenhum"),config.aparencia.detalhe,v=>aparencia("detalhe",v),nomes,"Sem detalhes")}</Grupo>
        </>}
        {aba==="cabelo"&&<>
          <Grupo titulo="Corte">{escolhas(CORTES_BASE,config.cabelo,v=>mudar({cabelo:v??"careca"}))}</Grupo>
          {config.cabelo!=="careca"&&<Grupo titulo="Cor do cabelo">{paleta(CORES_CABELO,config.corCabelo,corCabelo=>mudar({corCabelo}),"Cabelo")}</Grupo>}
          <Grupo titulo="Barba">{escolhas(BARBAS.filter(k=>k!=="nenhuma"),config.aparencia.barba,v=>aparencia("barba",v),nomes,"Sem barba")}</Grupo>
          <Grupo titulo="Enfeites">{escolhas(ENFEITES.filter(k=>k!=="nenhum"),config.aparencia.enfeite,v=>aparencia("enfeite",v),nomes,"Sem enfeites")}</Grupo>
        </>}
        {aba==="cena"&&<Grupo titulo="Fundo">{paleta(FUNDOS_BASE,config.fundo,fundo=>mudar({fundo}),"Fundo")}</Grupo>}
      </div>
    </div>
  </div>;
}
function Grupo({titulo,children}:{titulo:string;children:ReactNode}){
  return <section aria-label={titulo} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
    <h3 className="text-sm font-black text-slate-800">{titulo}</h3><div className="mt-3">{children}</div>
  </section>;
}

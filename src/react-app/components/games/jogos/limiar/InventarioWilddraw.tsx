import {BONUS_RELIQUIAS_WILDDRAW,type ReliquiaEquipadaWilddraw} from "./reliquiasWilddraw";
import {fichaAtributosCampanhaWilddraw,formatarAtributoFichaWilddraw,ROTULOS_FICHA_WILDDRAW} from "./fichaAtributosCampanhaWilddraw";
import {chaveEvolucaoWilddraw,EVENTO_EVOLUCAO_WILDDRAW,lerEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw";
import {defesaTipadaEquipamentosWilddraw,ROTULOS_DEFESA_WILDDRAW} from "./defesaTipadaWilddraw.ts";
import ArteArsenalWilddraw from "./ArteArsenalWilddraw";
import {armaDaPecaWilddraw} from "./catalogoArmasFantasiaWilddraw";
import {EVENTO_BAZAR_CRISTALINO_WILDDRAW,chaveCosmeticoCristalinoWilddraw,lerCosmeticoCristalinoWilddraw} from "./bazarCristalinoWilddraw.ts";
import type {CosmeticoCristalinoId} from "./catalogoCristalinoWilddraw";
import ArteDiamantesWilddraw,{temArteDiamantesWilddraw} from "./ArteDiamantesWilddraw";
import {Coins,Gem} from "lucide-react";
import "./ServicosNpcWilddraw.css";
import {chaveFamiliaresPermanentesWilddraw,EVENTO_FAMILIARES_PERMANENTES_WILDDRAW} from "./familiaresPermanentesWilddraw.ts";
import IconeFamiliarPermanenteWilddraw,{temIconeFamiliarPermanenteWilddraw} from "./IconeFamiliarPermanenteWilddraw";
import PainelFamiliaresWilddraw from "./PainelFamiliaresWilddraw";
import PainelAprimoramentosWilddraw from "./PainelAprimoramentosWilddraw";
import {lerAprimoramentosDaContaWilddraw,aparenciaAprimoramentosWilddraw,EVENTO_APRIMORAMENTOS_WILDDRAW,chaveAprimoramentosWilddraw} from "./aprimoramentosWilddraw.ts";
import type {VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {chaveForjaRegionalWilddraw} from "./ledgerForjaRegionalWilddraw";
import {chaveRecompensasWilddraw} from "./recompensasCapituloWilddraw";
import ArteForjaRegionalWilddraw,{temArteForjaRegionalWilddraw} from "./ArteForjaRegionalWilddraw";
import ArteKitInicialWilddraw,{temArteKitInicialWilddraw} from "./ArteKitInicialWilddraw";
import ArteLootBiomaWilddraw,{temArteLootBiomaWilddraw} from "./ArteLootBiomasWilddraw";
import {chaveLojaWilddraw,EVENTO_LOJA_WILDDRAW} from "./ledgerLojaWilddraw";
import {apresentacaoItemWilddraw,compararEquipamentoWilddraw} from "./apresentacaoInventarioWilddraw";
import {useEffect,useId,useRef,useState,type ReactNode} from "react";
import {ATRIBUTOS_EQUIPAMENTO,CAPACIDADE_INVENTARIO,SLOTS_EQUIPAMENTO,EVENTO_INVENTARIO_WILDDRAW,aparenciaEquipamentosWilddraw,chaveInventarioWilddraw,encaixaEquipamento,executarAcaoInventarioProtegidaWilddraw,fichaEquipamento,filtrarInventarioWilddraw,lerInventarioWilddraw,type AtributosEquipamento,type AcaoInventario,type FiltroInventario,type TipoEquipamento,type EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw";
import {atributosEquipadosComReforcosWilddraw,atributosPecaAprimoradaWilddraw,custoReforcoWilddraw,custoReforcoDiamantesWilddraw,executarReforcoWilddraw,niveisReforcosWilddraw,novaOperacaoReforcoWilddraw,saldoDisponivelAposReforcosWilddraw,chaveReforcosWilddraw,EVENTO_REFORCOS_WILDDRAW,NIVEL_MAXIMO_REFORCO_WILDDRAW} from "./reforcosWilddraw";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import "./InventarioWilddraw.css";

export function Arte({tipo,id}:{tipo:TipoEquipamento;id?:string}){
  const gradiente=useId();const arma=armaDaPecaWilddraw(id);
  if(arma!=="arco")return <ArteArsenalWilddraw arma={arma}/>;
  if(id&&temArteDiamantesWilddraw(id))return <ArteDiamantesWilddraw id={id}/>;
  if(id&&temIconeFamiliarPermanenteWilddraw(id))return <span className="wd-inv-arte wd-fam-icone"><IconeFamiliarPermanenteWilddraw id={id}/></span>;
  if(id&&temArteKitInicialWilddraw(id))return <ArteKitInicialWilddraw id={id}/>;
  if(id&&temArteForjaRegionalWilddraw(id))return <ArteForjaRegionalWilddraw id={id}/>;
  if(id&&temArteLootBiomaWilddraw(id))return <ArteLootBiomaWilddraw id={id}/>;
  const paleta=id==="arco-raiz-antiga"||id==="manto-espinheiro"?["#c3c780","#7d8651","#514628"]:id==="botas-estufa"||id==="luvas-cristal"?["#d5e9fa","#86b0be","#35576a"]:id==="gibao-eclipse"||id==="capuz-penumbra"?["#e2c4ed","#826b99","#383241"]:["#f8d199","#a56936","#58351e"];
  return <svg viewBox="0 0 72 72" fill="none" aria-hidden="true" className="wd-inv-arte">
    <defs><linearGradient id={gradiente} x1="0" y1="0" x2="1" y2="1"><stop stopColor={paleta[0]}/><stop offset=".42" stopColor={paleta[1]}/><stop offset="1" stopColor={paleta[2]}/></linearGradient></defs>
    <g stroke="#edc68b" strokeWidth="1.4" strokeLinejoin="round" fill={"url(#"+gradiente+")"}>
      {id==="arco-raiz-antiga"&&<><path d="M17 6Q42 3 41 17Q65 20 52 34Q65 47 41 55Q40 65 17 66L29 56Q44 49 36 39Q54 33 37 24Q45 14 28 14Z"/><path d="M17 6v60" stroke="#fff2c1"/><path d="M40 16q-13 12 4 16m-4 8q-14 11 1 16" fill="none" stroke="#b1bd75" strokeWidth="3"/><path d="M10 36h42l-10-4v8z" fill="#d1d7a7"/></>}
      {tipo==="arco"&&id!=="arco-raiz-antiga"&&<><path d="M18 7Q63 10 58 36T18 65L30 55Q45 35 30 17Z"/><path d="M18 7 18 65" stroke="#f7eed0"/><path d="M43 28 50 28 50 44 43 44Z" fill="#40251d"/><path d="M10 36h42l-10-4v8z" fill="#c2c8b7"/></>}
      {id==="capuz-penumbra"&&<><path d="M10 60 17 35Q9 17 30 9L39 4 54 16Q64 25 55 35L62 59 44 64 36 52 28 64Z"/><path d="M19 36Q20 19 36 17 52 19 53 36L44 51H28Z" fill="#201a2b" stroke="#d0bbe2" strokeWidth="2.5"/><path d="M32 12 39 5l8 10M15 51l12 5m30-5-12 5" stroke="#ac94c7" fill="none"/></>}
      {tipo==="cabeca"&&id!=="capuz-penumbra"&&<><path d="M12 60 17 35Q13 14 36 7 59 14 55 35L61 60 42 64 36 52 30 64Z"/><path d="M20 34Q21 18 36 17 51 18 52 34L45 51 27 51Z" fill="#211b18"/><path d="M17 35 9 54 25 56M55 35l8 19-16 2" fill="#8d623e"/></>}
      {id==="gibao-eclipse"&&<><path d="M10 18 27 8 36 18 45 8 62 18 66 31 52 36 55 63H17L20 36 6 31Z"/><path d="M23 18 30 28 25 42 35 53m14-35-7 10 5 14-11 11" fill="none" stroke="#bca6d9" strokeWidth="2"/><circle cx="36" cy="36" r="9" fill="#dfc3ec"/><circle cx="39" cy="34" r="6" fill="#3e334f"/><path d="M18 54h36v6H18z" fill="#342c37"/></>}
      {tipo==="torso"&&id!=="gibao-eclipse"&&<><path d="M12 16 27 8 36 18 45 8 60 16 65 31 52 35 55 63 17 63 20 35 7 31Z"/><path d="M28 9 36 18 45 9 42 35 36 45 30 35Z" fill="#ad9674"/><path d="M20 49h32v8H20z" fill="#503321"/><path d="M32 47h8v12h-8z" fill="#e0bc75"/></>}
      {id==="luvas-cristal"&&<><path d="M9 60 12 38 8 21 16 17 22 29 20 9 27 7 31 28 34 11 41 13 38 41 33 61Z"/><path d="M39 62 39 42 35 27l7-4 6 12-2-23 7-2 3 21 5-10 6 4-9 37Z"/><path d="M15 42 21 31 28 43 21 54ZM41 45 47 32 55 46 47 57Z" fill="#b9dfe8" stroke="#f2fbfc"/><path d="M10 57h24m6 0h20" stroke="#cfdfeb" strokeWidth="3"/></>}
      {tipo==="maos"&&id!=="luvas-cristal"&&<><path d="M7 60 11 38 8 22l6-4 6 12-2-22 6-1 3 20 1-20 6 1 1 22 4-19 6 3-3 30-8 20Z" transform="translate(0 2) rotate(-13 25 40)"/><path d="M41 63 39 42 34 27l6-2 6 10-2-24 6-1 2 20 3-19 6 2-2 19 5-12 5 2-7 24-7 19Z" transform="rotate(12 52 40)"/><path d="M7 50l26 5m10-5 18-1" stroke="#654128" strokeWidth="5"/></>}
      {tipo==="pernas"&&<><path d="M17 8h38l5 22-10 35H38l-2-32-3 32H20L11 30Z"/><path d="M17 15h38v8H17z" fill="#51351f"/><path d="M32 14h8v10h-8z" fill="#d9af6c"/><path d="M18 42h13m12 0h12" stroke="#69472e" strokeWidth="4"/></>}
      {id==="botas-estufa"&&<><path d="M12 8H31L28 45 35 53V62H5L6 53 13 45ZM43 8H62L59 45 67 53V62H38V53L44 45Z"/><path d="M11 9h21v9H11zm31 0h21v9H42z" fill="#c4d7df"/><path d="M7 59h27v6H7zm33 0h26v6H40z" fill="#98aeba"/><path d="M8 65v3m7-3v3m8-3v3m8-3v3m11-3v3m7-3v3m8-3v3m7-3v3" stroke="#cce3ef" strokeWidth="3"/></>}
      {tipo==="pes"&&id!=="botas-estufa"&&<><path d="M12 8 30 9 28 46 34 50 34 63H5L6 54 13 46Z"/><path d="M44 8 62 9 59 45 66 52 67 63H38V52l6-6Z"/><path d="M8 57h24m8 0h25M14 18h15m15 0h17" stroke="#42291e" strokeWidth="5"/></>}
      {id==="manto-espinheiro"&&<><path d="M17 12 29 7Q36 14 43 7L55 12 63 49 69 62 56 60 49 66 41 61 35 67 28 61 20 66 14 60 3 62 9 49Z"/><path d="M18 16 13 54m12-37-7 45m17-43v43m12-45 8 45m-1-46 6 38" stroke="#c4c38b" fill="none" strokeWidth="2"/><path d="M16 32 7 28l6 12m45-8 9-4-6 12M11 48 4 44l4 12m52-8 7-4-4 12" fill="#958b57"/><circle cx="36" cy="12" r="5" fill="#e5c77c"/></>}
      {tipo==="manto"&&id!=="manto-espinheiro"&&<><path d="M17 12 30 8Q36 14 42 8l13 4 10 53-16-5-13 5-13-5-16 5Z"/><path d="M27 14 22 58m23-44 5 44M36 16v43" stroke="#90603a" strokeWidth="3"/><circle cx="36" cy="15" r="5" fill="#e9c877"/></>}
      {id==="amuleto-travessia"&&<><path d="M13 10Q17 30 36 39 55 30 59 10" stroke="#c7aa75" strokeWidth="3.5" fill="none" strokeDasharray="1 2"/><path d="M36 33 54 48 47 64H25L18 48Z" stroke="#f2d7a0" strokeWidth="2"/><path d="M36 39 46 49 40 58 32 58 26 49Z" fill="#467f66" stroke="#d9e0ab"/><path d="M36 40v16m-7-8 7-5 7 5" fill="none" stroke="#b6d8b4"/><circle cx="36" cy="35" r="4" fill="#bf9557"/></>}
      {id==="anel-merito"&&<><ellipse cx="36" cy="45" rx="20" ry="18" fill="none" stroke="#513423" strokeWidth="10"/><ellipse cx="36" cy="41" rx="20" ry="18" fill="none" stroke={"url(#"+gradiente+")"} strokeWidth="8"/><path d="M22 32 27 20 36 15 45 20 50 32 41 40H31Z" fill="#c89456" stroke="#f3d69c"/><circle cx="36" cy="27" r="8" fill="#7e4828" stroke="#e8b875"/><path d="m32 27 3 3 6-8" stroke="#f9d9a1" strokeWidth="2" fill="none"/></>}
      {id==="anel-abrigado"&&<><ellipse cx="36" cy="45" rx="19" ry="18" fill="none" stroke="#394d4b" strokeWidth="10"/><ellipse cx="36" cy="42" rx="19" ry="18" fill="none" stroke="#9baaa2" strokeWidth="7"/><path d="M22 32 25 21 36 15 47 21 50 32 36 41Z" fill="#637a77" stroke="#c4d6c7"/><path d="M29 25 36 21 43 25 41 31 36 35 31 31Z" fill="#6a986e" stroke="#d3e5c4"/><path d="M36 25v7" stroke="#e4efdb"/></>}
      {(tipo==="amuleto"||tipo==="anel")&&!["amuleto-travessia","anel-merito","anel-abrigado"].includes(id??"")&&<><ellipse cx="36" cy="29" rx="20" ry="21" strokeWidth="5"/><path d="M36 32 49 44 36 61 23 44Z" fill="#5d947d"/><path d="M36 32v29M23 44h26"/></>}
      {(tipo==="familiar"||tipo==="familiarEquip")&&<><path d="M36 10 46 29 63 23 54 46 36 62 18 46 9 23 26 29Z"/><circle cx="36" cy="38" r="9" fill="#6c9e98"/></>}
    </g>
  </svg>;
}
export default function InventarioWilddraw({idUsuario,avatar,reliquias,reliquiaEquipada}:{idUsuario?:number;avatar?:ReactNode|((equipamentos:EquipamentoVisualWilddraw,aprimoramentos:VisualAprimoramentosWilddraw,cosmetico?:CosmeticoCristalinoId)=>ReactNode);reliquias?:ReactNode;reliquiaEquipada?:ReliquiaEquipadaWilddraw}){
  const [verReliquias,setVerReliquias]=useState(false),[verFamiliares,setVerFamiliares]=useState(false),[secaoFamiliares,setSecaoFamiliares]=useState<"companheiros"|"equipamento">("companheiros"),[aberturaFamiliares,setAberturaFamiliares]=useState(0);
  const [local,setLocal]=useState<FiltroInventario["local"]>("bolsa");
  const [tipo,setTipo]=useState<FiltroInventario["tipo"]>("todos");
  const [favoritos,setFavoritos]=useState(false),[busca,setBusca]=useState(""),[selecionado,setSelecionado]=useState<string|null>(null),[aviso,setAviso]=useState("");
  const [moeda,setMoeda]=useState<"moedas"|"diamantes">("moedas"),[confirmarCristal,setConfirmarCristal]=useState<string|null>(null),[reforcando,setReforcando]=useState(false),[,atualizarReforcos]=useState(0);
  const emCurso=useRef(false),pedidosPendentes=useRef(new Map<string,string>()),contaAberta=useRef(idUsuario);
  contaAberta.current=idUsuario;
  const [salvo,setSalvo]=useState(()=>({dono:idUsuario,estado:lerInventarioWilddraw(idUsuario)}));
  const estado=salvo.dono===idUsuario?salvo.estado:lerInventarioWilddraw(idUsuario);
  useEffect(()=>{
    const atualizar=(e:StorageEvent)=>{if(idUsuario&&(e.key===chaveInventarioWilddraw(idUsuario)||e.key===chaveLojaWilddraw(idUsuario)||e.key===chaveRecompensasWilddraw(idUsuario)||e.key===chaveForjaRegionalWilddraw(idUsuario)||e.key===chaveFamiliaresPermanentesWilddraw(idUsuario)||e.key===chaveCosmeticoCristalinoWilddraw(idUsuario)))setSalvo({dono:idUsuario,estado:lerInventarioWilddraw(idUsuario)});if(idUsuario&&(e.key===null||e.key===chaveEvolucaoWilddraw(idUsuario)||e.key===chaveReforcosWilddraw(idUsuario)||e.key===chaveAprimoramentosWilddraw(idUsuario)||e.key===chaveLojaWilddraw(idUsuario)||e.key?.startsWith("nord:wilddraw:receita:v1:"+idUsuario+":")||e.key==="nord:wilddraw:saldo:v1:"+idUsuario))atualizarReforcos(n=>n+1);};
    const alterado=(e:Event)=>{if((e as CustomEvent<number>).detail===idUsuario)atualizarReforcos(n=>n+1);};
    const compra=(e:Event)=>{if((e as CustomEvent<number>).detail===idUsuario){setSalvo({dono:idUsuario,estado:lerInventarioWilddraw(idUsuario)});atualizarReforcos(n=>n+1);}};window.addEventListener("storage",atualizar);window.addEventListener(EVENTO_REFORCOS_WILDDRAW,alterado);window.addEventListener(EVENTO_EVOLUCAO_WILDDRAW,alterado);window.addEventListener(EVENTO_APRIMORAMENTOS_WILDDRAW,alterado);window.addEventListener(EVENTO_LOJA_WILDDRAW,compra);window.addEventListener(EVENTO_INVENTARIO_WILDDRAW,compra);window.addEventListener(EVENTO_FAMILIARES_PERMANENTES_WILDDRAW,compra);window.addEventListener(EVENTO_BAZAR_CRISTALINO_WILDDRAW,compra);
    return ()=>{window.removeEventListener("storage",atualizar);window.removeEventListener(EVENTO_REFORCOS_WILDDRAW,alterado);window.removeEventListener(EVENTO_EVOLUCAO_WILDDRAW,alterado);window.removeEventListener(EVENTO_APRIMORAMENTOS_WILDDRAW,alterado);window.removeEventListener(EVENTO_LOJA_WILDDRAW,compra);window.removeEventListener(EVENTO_INVENTARIO_WILDDRAW,compra);window.removeEventListener(EVENTO_FAMILIARES_PERMANENTES_WILDDRAW,compra);window.removeEventListener(EVENTO_BAZAR_CRISTALINO_WILDDRAW,compra);};
  },[idUsuario]);
  const visiveis=filtrarInventarioWilddraw(estado,{local,tipo,busca,favoritos});
  const item=estado.itens.find(i=>i.id===selecionado&&i.local===local)??visiveis[0];
  const ficha=item&&fichaEquipamento(item.ficha);
  const slotAtual=item&&SLOTS_EQUIPAMENTO.find(([s])=>estado.equipados[s]===item.id)?.[0];
  const leitura=niveisReforcosWilddraw(idUsuario),carteira=saldoDisponivelAposReforcosWilddraw(idUsuario);
  const aprimoramentos=lerAprimoramentosDaContaWilddraw(idUsuario),bonus=aprimoramentos.ok?aprimoramentos.bonus:new Map<string,AtributosEquipamento>();
  const niveis=leitura.ok?leitura.niveis:new Map<string,number>();
  const nivel=item?niveis.get(item.id)??0:0,custo=ficha?(moeda==="diamantes"?custoReforcoDiamantesWilddraw(ficha,nivel):custoReforcoWilddraw(ficha,nivel)):undefined;
  const aAtual=ficha?atributosPecaAprimoradaWilddraw(ficha,nivel,item?bonus.get(item.id):undefined):{},aProximo=ficha?atributosPecaAprimoradaWilddraw(ficha,Math.min(NIVEL_MAXIMO_REFORCO_WILDDRAW,nivel+1),item?bonus.get(item.id):undefined):{};
  const defesaTipada=defesaTipadaEquipamentosWilddraw(aparenciaEquipamentosWilddraw(estado),true);
  const fichaInicial=fichaAtributosCampanhaWilddraw(estado,niveis,lerEvolucaoWilddraw(idUsuario).bonus,bonus,reliquiaEquipada?.raridade);
  const atributos=atributosEquipadosComReforcosWilddraw(estado,niveis,bonus),lockDisponivel=typeof globalThis.navigator?.locks?.request==="function";
  const motivoReforco=!idUsuario?"Entre na conta para reforçar.":!leitura.ok?leitura.motivo:!carteira.ok?carteira.motivo:!lockDisponivel?"Compra protegida indisponível neste navegador. Nenhuma moeda será debitada.":item?.local==="deposito"?"Retire a peça para a mochila antes de reforçar.":custo===undefined?"Nível máximo atingido.":carteira.saldo[moeda]<custo?(moeda==="diamantes"?"Diamantes insuficientes.":"Moedas insuficientes."):undefined;
  const apresentacao=ficha&&item?apresentacaoItemWilddraw(ficha,item):undefined;
  const comparacoes=item&&!slotAtual?compararEquipamentoWilddraw(estado,item).map(c=>{
    const anterior=estado.itens.find(i=>i.id===estado.equipados[c.slot]),f=anterior&&fichaEquipamento(anterior.ficha);
    const a=f&&anterior?atributosPecaAprimoradaWilddraw(f,niveis.get(anterior.id)??0,bonus.get(anterior.id)):{};
    return {...c,linhas:ATRIBUTOS_EQUIPAMENTO.map(([id,rotulo])=>{const de=a[id]??0,para=aAtual[id]??0;return {id,rotulo,de,para,delta:para-de};}).filter(l=>l.de!==0||l.para!==0)};
  }):[];
  const tokenConfirmacao=item?.id+":"+nivel+":"+moeda;
  const reforcar=async(confirmado=false)=>{
    if(moeda==="diamantes"&&(!confirmado||confirmarCristal!==tokenConfirmacao)){setConfirmarCristal(tokenConfirmacao);return;}
    setConfirmarCristal(null);
    if(emCurso.current||!idUsuario||!item||motivoReforco||custo===undefined)return;
    const conta=idUsuario,chave=conta+":"+item.id+":"+nivel+":"+moeda;
    const operacaoId=pedidosPendentes.current.get(chave)??novaOperacaoReforcoWilddraw();
    pedidosPendentes.current.set(chave,operacaoId);emCurso.current=true;setReforcando(true);setAviso("");
    try{
      const r=await executarReforcoWilddraw(conta,{itemId:item.id,nivelEsperado:nivel,operacaoId,...(moeda==="diamantes"?{moeda:"diamantes" as const}:{})});
      if(r.ok||r.status!=="indeterminado")pedidosPendentes.current.delete(chave);
      if(contaAberta.current!==conta)return;
      atualizarReforcos(n=>n+1);
      setAviso(r.ok?(r.status==="duplicado"?"Reforço recuperado.":"Reforço confirmado!")+" Nível +"+r.recibo.para+".":r.motivo);
    }catch{if(contaAberta.current===conta)setAviso("Não foi possível confirmar. Repita para recuperar o mesmo pedido.");}
    finally{emCurso.current=false;setReforcando(false);}
  };
  const aplicar=async(acao:AcaoInventario)=>{
    if(emCurso.current)return;const conta=idUsuario;emCurso.current=true;
    try{
      const resultado=await executarAcaoInventarioProtegidaWilddraw(conta,acao);
      if(contaAberta.current!==conta)return;
      setSalvo({dono:conta,estado:resultado.estado});setAviso(resultado.ok?"Equipamento guardado neste aparelho.":resultado.motivo);
    }finally{emCurso.current=false;}
  };
  const renderSlot=([slot,nome]:typeof SLOTS_EQUIPAMENTO[number])=>{
    const i=estado.itens.find(i=>i.id===estado.equipados[slot]),f=i&&fichaEquipamento(i.ficha);
    return <button type="button" key={slot} data-slot-equipamento={slot} data-raridade={f?apresentacaoItemWilddraw(f).raridade:undefined} className={"wd-inv-slot"+(f?" cheio":"")} aria-pressed={slot==="familiar"||slot==="familiarEquip"?verFamiliares&&secaoFamiliares===(slot==="familiar"?"companheiros":"equipamento"):!!i&&i.id===item?.id&&!verReliquias&&!verFamiliares} onClick={()=>{setVerReliquias(false);if(slot==="familiar"||slot==="familiarEquip"){setSecaoFamiliares(slot==="familiar"?"companheiros":"equipamento");setAberturaFamiliares(v=>v+1);setVerFamiliares(true);return;}setVerFamiliares(false);setLocal("bolsa");setTipo(i?"todos":slot==="anel1"||slot==="anel2"?"anel":slot==="armaReserva"?"arco":slot);setBusca("");setFavoritos(false);setSelecionado(i?.id??null);}} aria-label={nome+": "+(f?.nome??"vazio")} title={f?.nome??nome}>
      {f?<Arte tipo={f.tipo} id={f.id}/>:<span className="wd-inv-vazio" aria-hidden>◇</span>}<small>{slot==="familiar"?"Familiar":slot==="familiarEquip"?"Equip. familiar":slot==="armaReserva"?"Reserva":nome}{i&&(niveis.get(i.id)??0)>0&&<b className="wd-inv-nivel-slot"> +{niveis.get(i.id)}</b>}</small>
    </button>;
  };
  return <section className={"wd-inv wd-inv-painel"+(!avatar?" wd-inv-sem-avatar":"")} aria-label="Inventário do arqueiro">
    <div className="wd-inv-personagem">
      <div className="wd-inv-hero">
        <div className="wd-inv-lateral" aria-label="Peças de combate">{SLOTS_EQUIPAMENTO.slice(0,7).map(renderSlot)}</div>
        {avatar&&<div className="wd-inv-avatar">{typeof avatar==="function"?avatar(aparenciaEquipamentosWilddraw(estado),aparenciaAprimoramentosWilddraw(idUsuario,estado),lerCosmeticoCristalinoWilddraw(idUsuario)):avatar}</div>}
        <div className="wd-inv-lateral" aria-label="Acessórios e familiares">{SLOTS_EQUIPAMENTO.slice(7).map(renderSlot)}{reliquias&&<button type="button" data-slot-equipamento="reliquia" data-raridade={reliquiaEquipada?.raridade} className={"wd-inv-slot wd-inv-slot-reliquia"+(reliquiaEquipada?" cheio":"")} aria-pressed={verReliquias} aria-label={"Relíquia: "+(reliquiaEquipada?.nome??"vazio")} title={reliquiaEquipada?.nome??"Nenhuma relíquia equipada"} onClick={()=>{setVerFamiliares(false);setVerReliquias(true);}}>{reliquiaEquipada?<Gem aria-hidden className="wd-inv-arte"/>:<span className="wd-inv-vazio" aria-hidden>◇</span>}<small>Relíquia</small></button>}</div>
      </div>    <div className="wd-inv-atributos"><h4>Ficha inicial · {fichaInicial.arma}</h4><small className="wd-inv-regras">Base + equipamento + evolução + relíquia, antes dos talentos.</small><dl data-ficha-atributos="v1">{ROTULOS_FICHA_WILDDRAW.map(([id,nome,unidade])=><div key={id}><dt>{nome}</dt><dd data-atributo={id}>{formatarAtributoFichaWilddraw(fichaInicial[id],unidade)}</dd></div>)}</dl><details className="wd-inv-bonus-detalhe"><summary>Detalhes: bônus e proteções</summary><small className="wd-inv-regras">Velocidade relativa à base; resistência elemental é adicional à defesa. Rankings e eventos não usam equipamentos permanentes.</small>{reliquiaEquipada&&<p className="wd-inv-regras" data-reliquia-ativa={reliquiaEquipada.id}>Relíquia: {reliquiaEquipada.nome} — {BONUS_RELIQUIAS_WILDDRAW[reliquiaEquipada.raridade].descricao}</p>}<h4>Bônus só dos equipamentos</h4><dl>{ATRIBUTOS_EQUIPAMENTO.map(([k,nome])=><div key={k}><dt>{nome}</dt><dd>+{atributos[k]??0}</dd></div>)}</dl><h4>Proteções por tipo de golpe</h4><small className="wd-inv-regras">Reduções adicionais à defesa geral, apenas em novas campanhas. Golpes físicos e elementais podem combinar.</small><dl data-defesa-tipada="v1">{ROTULOS_DEFESA_WILDDRAW.map(([k,nome])=><div key={k}><dt>{nome}</dt><dd>{(defesaTipada[k]*100).toFixed(1).replace(".",",")}%</dd></div>)}</dl></details></div>
    </div><div className="wd-inv-mochila"><div className="wd-inv-tabs" aria-label="Armazenamento">{(["bolsa","deposito"] as const).map(l=><button type="button" key={l} aria-pressed={!verReliquias&&!verFamiliares&&local===l} onClick={()=>{setVerReliquias(false);setVerFamiliares(false);setLocal(l);setSelecionado(null);}}>{l==="bolsa"?"Mochila":"Depósito"} <span>{estado.itens.filter(i=>i.local===l).length}/{CAPACIDADE_INVENTARIO[l]}</span></button>)}<button type="button" aria-pressed={verFamiliares} onClick={()=>{setVerReliquias(false);setSecaoFamiliares("companheiros");setAberturaFamiliares(v=>v+1);setVerFamiliares(true);}}>Familiares</button>{reliquias&&<button type="button" aria-pressed={verReliquias} onClick={()=>{setVerFamiliares(false);setVerReliquias(true);}}>Relíquias</button>}</div>
    {verFamiliares?<PainelFamiliaresWilddraw key={(idUsuario??"visitante")+":"+aberturaFamiliares} conta={idUsuario} secaoInicial={secaoFamiliares} aoSecao={setSecaoFamiliares}/>:verReliquias?<div className="wd-inv-reliquias">{reliquias}</div>:<><div className="wd-inv-filtros"><label>Buscar<input value={busca} placeholder="Nome da peça" onChange={e=>{setBusca(e.target.value);setSelecionado(null);}}/></label><label>Tipo<select value={tipo} onChange={e=>{setTipo(e.target.value as FiltroInventario["tipo"]);setSelecionado(null);}}><option value="todos">Todos</option>{SLOTS_EQUIPAMENTO.filter(([s])=>s!=="anel2").map(([s,n])=><option key={s} value={s==="anel1"?"anel":s}>{s==="anel1"?"Anéis":n}</option>)}</select></label><button type="button" aria-pressed={favoritos} onClick={()=>{setFavoritos(!favoritos);setSelecionado(null);}}>★ Favoritos</button></div>
    <div className="wd-inv-grade" aria-label="Itens disponíveis">{visiveis.map(i=>{
      const f=fichaEquipamento(i.ficha)!,ap=apresentacaoItemWilddraw(f,i);return <button key={i.id} type="button" data-raridade={ap.raridade} className="wd-inv-item" aria-pressed={i.id===item?.id} onClick={()=>setSelecionado(i.id)}><Arte tipo={f.tipo} id={f.id}/><small>{f.nome}</small><span>{i.favorito?"★ ":""}{ap.rotulo}{(niveis.get(i.id)??0)>0&&" · +"+niveis.get(i.id)}{Object.values(estado.equipados).includes(i.id)?" · Equipado":""}</span></button>;
    })}{visiveis.length===0&&<p>Nenhuma peça nesta seleção.</p>}</div>
    {ficha&&item&&apresentacao&&<><article data-raridade={apresentacao.raridade} className="wd-inv-detalhe"><Arte tipo={ficha.tipo} id={ficha.id}/><div><small className="wd-inv-proveniencia"><strong>{apresentacao.rotulo}</strong><span>{apresentacao.origem}{apresentacao.capitulo? " · Capítulo "+apresentacao.capitulo:""}</span></small><h4>{ficha.nome} <span className="wd-inv-nivel">+{nivel}/{NIVEL_MAXIMO_REFORCO_WILDDRAW}</span></h4><p>{ficha.descricao}</p><ul>{ATRIBUTOS_EQUIPAMENTO.filter(([k])=>aAtual[k]).map(([k,n])=><li key={k}>+{aAtual[k]} {n.toLowerCase()}</li>)}</ul></div><div className="wd-inv-forja"><div className="wd-inv-forja-cabeca"><strong>Reforço permanente</strong><span><b>{carteira.ok?formatarSaldoWilddraw(carteira.saldo.moedas):"—"}</b> moedas</span></div><div className="wd-npc-moeda" aria-label="Moeda do reforço"><button type="button" aria-pressed={moeda==="moedas"} disabled={reforcando} onClick={()=>{setMoeda("moedas");setConfirmarCristal(null);}}><Coins aria-hidden/>Moedas</button><button type="button" aria-pressed={moeda==="diamantes"} disabled={reforcando} onClick={()=>{setMoeda("diamantes");setConfirmarCristal(null);}}><Gem aria-hidden/>Diamantes</button></div>{custo!==undefined&&<div className="wd-inv-forja-previa">{ATRIBUTOS_EQUIPAMENTO.filter(([k])=>aAtual[k]!==undefined).map(([k,n])=><span key={k}>{n} <b>{aAtual[k]} → {aProximo[k]}</b></span>)}</div>}{motivoReforco&&<small className="wd-inv-forja-aviso">{motivoReforco}</small>}{confirmarCristal===tokenConfirmacao&&moeda==="diamantes"&&<div className="wd-npc-confirmar" role="alertdialog" aria-label="Confirmar reforço cristalino"><strong>Reforçar {ficha.nome} por {custo} diamantes?</strong><p>Nível +{nivel+1}. A melhoria é a mesma oferecida em moedas.</p><div><button type="button" onClick={()=>setConfirmarCristal(null)}>Cancelar</button><button type="button" disabled={reforcando||!!motivoReforco} className="wd-npc-acao" onClick={()=>void reforcar(true)}>Confirmar reforço</button></div></div>}</div><PainelAprimoramentosWilddraw key={item.id} conta={idUsuario} itemId={item.id} equipado={!!slotAtual}/><div className="wd-inv-comparacoes">{comparacoes.map(c=><div className="wd-inv-comparacao" key={c.slot}><small>{c.nome}: {c.equipado}</small><div>{c.linhas.map(l=><span key={l.id} data-delta={l.delta>0?"ganho":l.delta<0?"perda":"igual"} title={l.rotulo+": "+l.de+" para "+l.para}>{l.rotulo} <b>{l.de} → {l.para}</b> <strong>{l.delta>0?"+":""}{l.delta}</strong></span>)}</div></div>)}{comparacoes.length>0&&<small className="wd-inv-previa">Comparação dos bônus da próxima campanha; rankings e eventos não recebem esses bônus.</small>}</div></article><div className="wd-inv-acoes wd-inv-acoes-fixas"><button className="wd-inv-reforcar" type="button" disabled={reforcando||!!motivoReforco||custo===undefined} title={motivoReforco??"Reforçar a peça selecionada"} onClick={()=>{void reforcar();if(moeda==="diamantes")requestAnimationFrame(()=>document.querySelector(".wd-inv-forja [role=alertdialog]")?.scrollIntoView({block:"nearest"}));}}>{reforcando?"Reforçando…":custo===undefined?"Reforço máximo":<>Reforçar <b>{formatarSaldoWilddraw(custo)} {moeda}</b></>}</button><button type="button" onClick={()=>aplicar({tipo:"favoritar",id:item.id,favorito:!item.favorito})}>{item.favorito?"★ Remover favorito":"☆ Favoritar"}</button>
      {slotAtual?<button type="button" onClick={()=>aplicar({tipo:"desequipar",slot:slotAtual})}>Desequipar</button>:item.local==="bolsa"&&SLOTS_EQUIPAMENTO.filter(([s])=>encaixaEquipamento(ficha.tipo,s)).map(([s,n])=><button key={s} type="button" onClick={()=>aplicar({tipo:"equipar",id:item.id,slot:s})}>Equipar · {n}</button>)}
      {!slotAtual&&<button type="button" onClick={()=>aplicar({tipo:"mover",id:item.id,local:item.local==="bolsa"?"deposito":"bolsa"})}>{item.local==="bolsa"?"Guardar no depósito":"Retirar para mochila"}</button>}</div></>}
    <p className="wd-inv-status" role="status">{aviso}</p></>}</div>
  </section>;
}

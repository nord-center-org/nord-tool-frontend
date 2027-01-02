import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { HardDrive, Download, Upload } from "lucide-react";
import { gravarSlot, listarSlots, QUANTIDADE_SLOTS, slotDeVersaoMaisNova, AVISO_SLOT_MAIS_NOVO, type SaveSlot } from "@/react-app/utils/games/slotsPartida";

interface Props {
  conta?:number;
  jogo?:string;
  config?:string;
  bloqueio?:string;
  capturar():unknown;
  restaurar(dados:unknown):boolean;
}

// Identidades são também a fronteira da sessão visual: jamais reaproveitar slots/confirmações de outra conta ou modo.
export default function PainelSlots(props:Props) {
  const chave=JSON.stringify([props.conta,props.jogo,props.config,props.bloqueio]);
  return <PainelSlotsSessao key={chave} {...props}/>;
}

function PainelSlotsSessao({conta,jogo,config,bloqueio,capturar,restaurar}:Props) {
  const id=useId();
  const [slots,setSlots]=useState<(SaveSlot|null)[]|null>(null);
  const [pendente,setPendente]=useState<{slot:number;acao:"salvar"|"carregar"}|null>(null);
  const [ocupado,setOcupado]=useState(false);
  const [aviso,setAviso]=useState("");
  const ativa=useRef(false);
  const executando=useRef(false);
  useLayoutEffect(()=>{
    ativa.current=true;
    return ()=>{ativa.current=false;};
  },[]);
  const [offline,setOffline]=useState(()=>typeof navigator!=="undefined"&&!navigator.onLine);
  useEffect(()=>{
    const atualizar=()=>setOffline(!navigator.onLine);
    window.addEventListener("online",atualizar);window.addEventListener("offline",atualizar);atualizar();
    return ()=>{window.removeEventListener("online",atualizar);window.removeEventListener("offline",atualizar);};
  },[]);
  useEffect(()=>{
    if(!conta||!jogo)return;
    let ativo=true;
    void listarSlots({conta,jogo}).then(x=>{if(ativo)setSlots(x);},()=>{if(ativo)setAviso("Não consegui ler os saves deste navegador.");});
    return ()=>{ativo=false;};
  },[conta,jogo]);
  if(!conta||!jogo||!config) return <p role="status" className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">{bloqueio??"Este jogo ainda não oferece saves por slot."}</p>;
  const executar=async(slot:number,acao:"salvar"|"carregar")=>{
    if(!ativa.current||executando.current||ocupado||bloqueio||!slots)return;
    const salva=slots[slot-1];
    if(slotDeVersaoMaisNova(salva)){setPendente(null);setAviso(AVISO_SLOT_MAIS_NOVO);return;}
    if((salva||acao==="carregar") && (pendente?.slot!==slot||pendente.acao!==acao)){setPendente({slot,acao});return;}
    executando.current=true;setPendente(null);setOcupado(true);setAviso("");
    try{
      if(acao==="salvar"){
        const dados=capturar();
        if(dados===null||dados===undefined)throw new Error("O jogo não conseguiu criar um save neste momento.");
        await gravarSlot({conta,jogo},{slot,salvoEm:new Date().toISOString(),config,dados},salva);
        const atualizados=await listarSlots({conta,jogo});
        if(!ativa.current)return;
        setSlots(atualizados);
        setAviso("Partida salva no Slot "+slot+".");
      }else{
        const registro=(await listarSlots({conta,jogo}))[slot-1];
        // Uma leitura que termina após sair, trocar conta/modo ou fechar o painel não pode restaurar um motor novo.
        if(!ativa.current)return;
        if(slotDeVersaoMaisNova(registro))throw new Error(AVISO_SLOT_MAIS_NOVO);
        if(!registro||registro.salvoEm!==salva?.salvoEm||registro.config!==config||!restaurar(registro.dados))throw new Error("Não deu para carregar esse save. A partida não foi substituída.");
        setAviso("Slot "+slot+" carregado. Feche as configurações para jogar.");
      }
    }catch(e){
      if(!ativa.current)return;
      setAviso(e instanceof Error&&e.name==="Error"?e.message:"Não foi possível acessar o armazenamento local.");
      void listarSlots({conta,jogo}).then(x=>{if(ativa.current)setSlots(x);},()=>{});
    }
    finally{executando.current=false;if(ativa.current)setOcupado(false);}
  };
  return <section className="space-y-2" aria-label="Slots da partida">
    <p className="text-xs text-slate-400">Por jogo e por conta, neste navegador. Partidas retomadas não entram no ranking. Limpar os dados do site remove estes saves.</p>
    {offline&&<p role="status" className="rounded-lg bg-amber-300/10 p-2 text-xs text-amber-100">Sem conexão. Os saves locais continuam disponíveis neste navegador; não são sincronizados com outros aparelhos.</p>}
    {bloqueio&&<p role="status" className="rounded-lg bg-amber-300/10 p-2 text-xs text-amber-100">{bloqueio}</p>}
    <ol className="grid gap-2" aria-describedby={id}>
      {Array.from({length:QUANTIDADE_SLOTS},(_,i)=>i+1).map(i=>{
        const salvo=slots?.[i-1], futuro=slotDeVersaoMaisNova(salvo), incomp=!!salvo&&salvo.config!==config, confirmar=pendente?.slot===i;
        return <li key={i} className="rounded-xl border border-white/10 bg-white/5 p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2"><HardDrive aria-hidden size={16} className={salvo?"text-cyan-300":"text-slate-500"}/><div>
              <p className="text-sm font-bold">Slot {i}</p>
              <p className="text-xs text-slate-400">{salvo?(futuro?"Versão mais nova · preservado":incomp?"Outro modo ou configuração":new Date(salvo.salvoEm).toLocaleString("pt-BR")):slots?"Vazio":"—"}</p>
            </div></div>
            {!confirmar&&<div className="flex gap-1">
              <button type="button" aria-label={"Salvar no Slot "+i} disabled={!slots||futuro||ocupado||!!bloqueio} onClick={()=>void executar(i,"salvar")} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-white/10 px-2 text-xs font-bold hover:bg-white/20 disabled:opacity-40"><Download size={14} aria-hidden/>Salvar</button>
              <button type="button" aria-label={"Carregar Slot "+i} disabled={!salvo||futuro||incomp||ocupado||!!bloqueio} onClick={()=>void executar(i,"carregar")} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-cyan-300 px-2 text-xs font-black text-slate-950 disabled:opacity-35"><Upload size={14} aria-hidden/>Carregar</button>
            </div>}
          </div>
          {confirmar&&<div className="mt-2 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2 text-xs">
            <span>{pendente.acao==="salvar"?"Substituir o save anterior?":"Substituir a partida em andamento?"}</span>
            <button type="button" onClick={()=>void executar(i,pendente.acao)} className="min-h-9 rounded-lg bg-amber-300 px-2 font-bold text-slate-950">Confirmar</button>
            <button type="button" onClick={()=>setPendente(null)} className="min-h-9 rounded-lg bg-white/10 px-2">Cancelar</button>
          </div>}
        </li>;
      })}
    </ol>
    <p id={id} role="status" className="min-h-5 text-sm text-cyan-100">{aviso||(!slots&&!bloqueio?"Lendo saves…":"")}</p>
  </section>;
}

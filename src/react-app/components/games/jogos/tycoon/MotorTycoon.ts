import { criarVisualTycoon } from "./VisualTycoon";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { criarTycoon,jogarDados,construir,patrimonio,hipotecar,leiloar,negociar,aplicarCarta,rolarDadosTycoon,type EstadoTycoon } from "@/react-app/utils/games/tycoon";
import type { FasePartida,GanchosMotor,MotorJogo,VagaJogo } from "../../comum/MolduraPartida";
export type ModoTy="tabuleiro"|"speed"|"alianca";

export function criarMotorTycoon(box:HTMLDivElement,vagas:VagaJogo[],modo:ModoTy,g:GanchosMotor):MotorJogo {
  const nome=(i:number)=>vagas[i]?.nome||("CPU "+(i+1));
  const bot=(i:number)=>i>=vagas.length||!!vagas[i]?.bot;
  const visual=criarVisualTycoon(box,document.createElement("canvas"),nome);
  let e:EstadoTycoon|null=null,last:boolean[]=[],lastB:boolean[]=[],tick=0,assinatura="";
  let auction:{lot:number;time:number;bids:number[]}|null=null,trade:{from:number;to:number;lot1:number;lot2:number;time:number}|null=null;
  const ruas=["Praça Central","Rua das Flores","Estação Norte","Avenida do Porto","Mercado Velho","Parque do Sol","Rua do Café","Estação Sul"];
  function enviarMaos(){
    if(!e)return;
    const sig=JSON.stringify({turno:e.turno,j:e.jogadores.map(p=>[p.saldo,p.pos,p.falido,p.preso]),l:e.lotes.map(l=>l.dono+":"+l.casas+":"+Number(l.hipotecado)),auction:auction?.time,trade});
    if(sig===assinatura)return;assinatura=sig;
    e.jogadores.forEach((p,i)=>{
      if(i>=vagas.length)return;
      g.privado(i,{tipo:"tycoon",c:e!.lotes.filter(l=>modo==="alianca"?l.dono!==null&&Math.floor(l.dono/2)===Math.floor(i/2):l.dono===i).map(l=>`${ruas[l.id%ruas.length]} · aluguel ${l.aluguel} · casas ${l.casas}${l.hipotecado?" · hipotecado":""}`),sel:0,vez:e!.turno===i&&!p.falido,topo:`Saldo: ${p.saldo}`,cor:"",
        info:trade&&(i===trade.from||i===trade.to)?`Troca: ${nome(trade.from)} oferece casa ${trade.lot1+1} por casa ${trade.lot2+1}. A aceita · B recusa.`:`Patrimônio líquido: ${patrimonio(e!,i)} · Posição ${p.pos+1}/40${p.preso?" · PRESO":""}`});
    });
  }
  function resolverLeilao(){
    if(!e||!auction)return;
    e=leiloar(e,auction.lot,auction.bids);auction=null;assinatura="";
  }
  function resolverTroca(aceita:boolean){
    if(!e||!trade)return;
    const atual=trade;
    if(aceita)e=negociar(e,{de:atual.from,para:atual.to,terrenosDe:[atual.lot1],terrenosPara:[atual.lot2],dinheiroDe:0,dinheiroPara:0});
    trade=null;e.turno=(atual.from+1)%e.jogadores.length;assinatura="";
  }
  function fim(){
    if(!e||!e.terminou)return null;
    const vencedor=e.vencedor,equipe=vencedor===null?null:e.jogadores[vencedor]?.equipe;
    return {vencedor,vencedores:modo==="alianca"&&equipe!==null?e.jogadores.filter(p=>p.equipe===equipe).map(p=>p.id):undefined,pontos:e.jogadores.map(p=>patrimonio(e!,p.id))};
  }
  function passo(ins:Entrada[]){
    if(!e||e.terminou)return null;tick++;
    if(modo==="speed")e.restante=Math.max(0,e.restante-1);
    if(trade){
      trade.time--;const j=trade.to,a=!!ins[j]?.a,b=!!ins[j]?.b;
      if(a&&!last[j])resolverTroca(true);else if(b&&!lastB[j])resolverTroca(false);else if(trade&&trade.time<=0)resolverTroca(false);
    }else if(auction){
      auction.time--;
      for(let i=0;i<e.jogadores.length;i++)if(!e.jogadores[i].falido&&!!ins[i]?.b&&!lastB[i]){
        const top=Math.max(0,...auction.bids),lance=Math.max(e.lotes[auction.lot].preco,top+20);
        if(e.jogadores[i].saldo>=lance)auction.bids[i]=lance;
      }
      if(auction.time<=0)resolverLeilao();
    }else{
      // Captura o único turno válido deste tick. O jogador seguinte não pode agir no mesmo quadro.
      const i=e.turno,p=e.jogadores[i],cpu=bot(i),a=cpu?tick%60===1:!!ins[i]?.a,b=!cpu&&!!ins[i]?.b;
      if(p.falido){e.turno=(i+1)%e.jogadores.length;}
      else if(!cpu&&b&&!lastB[i]&&ins[i]?.direcao==="baixo"){
        const l=e.lotes[p.pos];e=hipotecar(e,i,p.pos,l.hipotecado);
        e.turno=(i+1)%e.jogadores.length;assinatura="";
      }else if(!cpu&&b&&!lastB[i]&&ins[i]?.direcao==="esquerda"){
        const own=e.lotes.find(l=>l.id===p.pos&&l.dono===i),target=e.jogadores.find(q=>q.id!==i&&!q.falido&&!(modo==="alianca"&&Math.floor(q.id/2)===Math.floor(i/2))&&e!.lotes.some(l=>l.dono===q.id));
        const other=target&&e.lotes.find(l=>l.dono===target.id);
        if(own&&target&&other)trade={from:i,to:target.id,lot1:own.id,lot2:other.id,time:900};assinatura="";
      }else if(a&&(cpu||!last[i])){
        const dados=rolarDadosTycoon(e);e.seed=dados.seed;
        const saiu=!p.preso||dados.d1===dados.d2;
        e=jogarDados(e,i,dados.d1,dados.d2,cpu||b);
        const pos=e.jogadores[i].pos,lot=e.lotes[pos];
        if(saiu&&!e.terminou&&!e.jogadores[i].falido){
          if([5,15,25,35].includes(pos))e=aplicarCarta(e,i,"taxa",75);
          if(pos===30)e=aplicarCarta(e,i,"prisao");
          if([7,17,27,37].includes(pos))e=aplicarCarta(e,i,(tick+i)%2===0?"bonus":"taxa",100);
          if(!e.terminou&&!e.jogadores[i].falido){
            if(!cpu&&b&&lot?.dono===i)e=construir(e,i,lot.id);
            if(!cpu&&!b&&lot?.dono===null)auction={lot:lot.id,time:900,bids:e.jogadores.map((j,k)=>bot(k)&&!j.falido&&j.saldo>=lot.preco+60&&((tick+k)%2===0)?lot.preco+60:0)};
          }
        }
        visual.rolar(dados.d1,dados.d2,e.jogadores[i].pos);assinatura="";
      }
    }
    // Atualiza as bordas de entrada mesmo para quem não estava na vez.
    for(let i=0;i<e.jogadores.length;i++){last[i]=!!ins[i]?.a;lastB[i]=!!ins[i]?.b;}
    if(modo==="speed"&&!e.terminou&&e.restante===0){e.terminou=true;e.vencedor=[...e.jogadores].sort((a,b)=>patrimonio(e!,b.id)-patrimonio(e!,a.id))[0]?.id??null;}
    enviarMaos();return fim();
  }
  return {
    slot:criarSlotNativo("tycoon",[modo],vagas,()=>({estado:e,last,lastB,tick,auction,trade}),novo=>{e=novo.estado;last=novo.last;lastB=novo.lastB;tick=novo.tick;auction=novo.auction;trade=novo.trade;assinatura="";visual.reset();}),
    iniciarRodada(){e=criarTycoon(vagas.length,modo,Date.now());last=Array(e.jogadores.length).fill(false);lastB=Array(e.jogadores.length).fill(false);tick=0;auction=null;trade=null;assinatura="";visual.reset();enviarMaos();},
    passo,
    placar(){return {tempo:e?Math.ceil(e.restante/60):0,jogadores:vagas.map((_,i)=>({vivo:!e?.jogadores[i]?.falido,texto:nome(i)+" · "+(e?.lotes.filter(l=>l.dono===i).length??0)+" imóveis"}))};},
    redimensionar:visual.size,
    desenhar(_alfa:number,dt:number,fase:FasePartida,vencedor:number|null){
      if(!e)return;visual.pintar(e,dt);
      if(trade)visual.sobrepoe("PROPOSTA DE TROCA · "+Math.ceil(trade.time/60)+"s",nome(trade.from)+" oferece casa "+(trade.lot1+1)+" por casa "+(trade.lot2+1)+" · A aceita · B recusa","#a7f3d0");
      if(auction)visual.sobrepoe("LEILÃO · CASA "+(auction.lot+1),"Maior lance $"+Math.max(0,...auction.bids)+" · "+Math.ceil(auction.time/60)+"s · B para cobrir","#fde68a");
      if(fase==="fimRodada"||fase==="fimPartida")visual.sobrepoe(vencedor===null?"Fim do jogo":nome(vencedor)+" venceu!","Patrimônio final da rodada","#f7eacb");
    },
    destruir:visual.destruir,
  };
}

import Avatar from "@/react-app/components/avatar/Avatar";
import { nomeDaVagaJogo, nomeCompactoVagaJogo } from "@/react-app/utils/games/nomesPartida";
import type { AvatarConfig } from "@/react-app/utils/avatar";
import { CORES_JOGADORES } from "../central/sprites";
type Vaga={nome:string;avatar?:AvatarConfig;bot:unknown;controle?:number;gamepad?:number};
interface Info{vivo:boolean;texto?:string}
/** HUD compacto, nomes reais e todas as vagas à vista; o campo nunca depende de rolagem horizontal. */
export default function HudVagasNord({vagas,placar,vitorias,mostrarVitorias,sobreposto=false,eu,origensConhecidas=true}:{vagas:readonly Vaga[];placar?:readonly Info[];vitorias:readonly number[];mostrarVitorias:boolean;sobreposto?:boolean;eu?:number;origensConhecidas?:boolean}){
 return <ul className={`grid shrink-0 grid-cols-4 gap-1 sm:grid-cols-8 ${sobreposto?"w-full px-0":"px-2 pb-1 sm:gap-1.5 sm:px-3"}`} aria-label="Jogadores">
 {vagas.map((v,i)=>{const j=placar?.[i],nome=nomeDaVagaJogo(vagas,i),curto=sobreposto?nomeCompactoVagaJogo(vagas,i):nome,origem=v.bot?"Bot":!origensConhecidas?"Jogador":v.controle!==undefined?"Celular":v.gamepad!==undefined?"Controle":"Local";return <li key={i} data-vaga={i} className={`flex min-w-0 flex-col rounded-lg border px-1 py-1 text-white sm:flex-row sm:items-center sm:gap-1 ${j&&!j.vivo?"opacity-40":""}`} style={{borderColor:CORES_JOGADORES[i],background:i===eu?`${CORES_JOGADORES[i]}55`:sobreposto?"rgba(5,12,24,.78)":`${CORES_JOGADORES[i]}20`}} aria-label={`${nome}${i===eu?", você":""}, ${origem}${j?.texto?", "+j.texto:""}`} title={nome}>
  {!sobreposto&&v.avatar&&<span className="hidden shrink-0 sm:inline-flex [@media(max-height:480px)]:hidden"><Avatar config={v.avatar} tamanho={24} semFundo className="[image-rendering:pixelated]"/></span>}
  <div className="min-w-0 leading-tight"><p className="break-words line-clamp-2 text-[11px] font-black sm:text-xs [@media(max-height:480px)]:text-[10px]"><span className="ng-identidade-acessivel" aria-hidden="true">{i+1} · </span>{curto}{i===eu?" (você)":""}</p><p className="break-words text-[10px] tabular-nums text-white/85">{j?.texto??""}{mostrarVitorias?` · ${vitorias[i]??0}✓`:""}</p></div>
 </li>})}
 </ul>;
}

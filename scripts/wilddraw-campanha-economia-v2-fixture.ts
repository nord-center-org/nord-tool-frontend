import {writeFileSync} from "node:fs";
import {criarCampanhaEconomiaV2,cargaInicialEconomiaV2,passoCampanhaEconomiaV2,terminouCampanhaEconomiaV2,receitaCampanhaEconomiaV2,type RegrasCampanhaEconomiaV2} from "../src/react-app/components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts";
import {registrarQuadroCampanhaEconomiaWilddraw,type QuadroCampanhaEconomiaWilddraw} from "../src/react-app/components/games/jogos/limiar/replayCampanhaEconomiaWilddraw.ts";
const out=process.argv[2];if(!out)throw Error("fixture output required");
const start=Number(process.argv[3]??0);
for(let k=start;k<start+6;k++){
 const r:RegrasCampanhaEconomiaV2={versao:"campanha-loot-v2",idPartida:"1234567890abcdef1234567890ab"+k.toString(16).padStart(4,"0"),raiz:99,sementeCombate:102,bioma:"jardim",capitulo:1,repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:480};
 const x=criarCampanhaEconomiaV2(r),quadros:QuadroCampanhaEconomiaWilddraw[]=[];let ticks=0;const drops=new Set<number>();
 while(!terminouCampanhaEconomiaV2(x)&&ticks<60000){
  const e=x.estado,j=e.jogadores[0],cart=e.ofertas[0]?.cartas[0]??null;
  const item=e.itens.filter(i=>i.tipo==="equipamento"||i.tipo==="moeda"||i.tipo==="diamante"||i.tipo==="coração"&&j.hp<j.teto*.7)
   .sort((a,b)=>Number(b.tipo==="equipamento")-Number(a.tipo==="equipamento")||Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
  for(const i of e.itens)if(i.tipo==="equipamento")drops.add(i.id);
  const dx=item?item.x-j.x:0,dy=item?item.y-j.y:0,d=Math.hypot(dx,dy)||1;
  const f=registrarQuadroCampanhaEconomiaWilddraw(quadros,{direcao:null,eixoX:dx/d,eixoY:dy/d,a:false,b:false},cart);
  passoCampanhaEconomiaV2(x,f);ticks++;
 }
 const receita=receitaCampanhaEconomiaV2(x,ticks);console.log(k,drops.size,JSON.stringify(receita));
 if(receita.terminou&&receita.loot.length){writeFileSync(out,JSON.stringify({regras:r,quadros,receita}));process.exit(0);}
}
process.exitCode=1;

// Bancada sintetica somente: grava entradas legais a partir de ticket real de QA; nunca usar no cliente nem em ranking.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {criarCampanhaEconomiaV4,passoCampanhaEconomiaV4,terminouCampanhaEconomiaV4,receitaCampanhaEconomiaV4,type RegrasCampanhaEconomiaV4} from '../src/react-app/components/games/jogos/limiar/replayCampanhaEconomiaV4Wilddraw.ts';
import {registrarQuadroCampanhaEconomiaWilddraw,type QuadroCampanhaEconomiaWilddraw} from '../src/react-app/components/games/jogos/limiar/replayCampanhaEconomiaWilddraw.ts';
const regras=JSON.parse(fs.readFileSync(0,'utf8')) as RegrasCampanhaEconomiaV4;
const x=criarCampanhaEconomiaV4(regras),q:QuadroCampanhaEconomiaWilddraw[]=[];let ticks=0;
while(!terminouCampanhaEconomiaV4(x)&&ticks<60000){
 const e=x.exec.exec.estado,j=e.jogadores[0],of=e.ofertas[0]?.cartas??[],c=of[1]??of[0]??null;
 const item=e.itens.filter(i=>i.tipo==='equipamento'||i.tipo==='moeda'||i.tipo==='diamante'||i.tipo==='coração'&&j.hp<j.teto*.7).sort((a,b)=>Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
 const dx=item?item.x-j.x:0,dy=item?item.y-j.y:0,d=Math.hypot(dx,dy)||1;
 passoCampanhaEconomiaV4(x,registrarQuadroCampanhaEconomiaWilddraw(q,{direcao:null,eixoX:dx/d,eixoY:dy/d,a:false,b:false},c));ticks++;
}
const resultado=receitaCampanhaEconomiaV4(x,ticks);assert.ok(resultado.terminou);process.stdout.write(JSON.stringify({quadros:q,resultado}));

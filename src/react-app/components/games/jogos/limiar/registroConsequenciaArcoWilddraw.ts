import {arcoDoCapituloWilddraw,lerDiarioWilddraw} from "./narrativaWilddraw.ts";
import type {CapituloWilddraw} from "./campanhaWilddraw.ts";
import type {RotaArcoWilddraw} from "../../../../utils/games/consequenciaArcoWilddraw.ts";
type Loja=Pick<Storage,"getItem"|"setItem">|undefined|null;
export type RegistroConsequenciaArcoWilddraw={rota:RotaArcoWilddraw|"nenhum";concluida:boolean};
const chave=(conta:number,c:CapituloWilddraw)=>`@NordGames:wilddraw:rota-arco-v1:${conta}:${c.raiz}:${c.capitulo}:${c.bioma}`;
export function lerConsequenciaArcoWilddraw(s:Loja,conta:number|undefined,c:CapituloWilddraw):RegistroConsequenciaArcoWilddraw|undefined{
 if(!s||!conta||!c.arcoNarrativoV1)return;
 try{const x=JSON.parse(s.getItem(chave(conta,c))??"null");if(x&&(x.rota==="selar"||x.rota==="investigar"||x.rota==="nenhum")&&typeof x.concluida==="boolean"&&(!x.concluida||x.rota!=="nenhum"))return {rota:x.rota,concluida:x.concluida};}catch{/* dado inválido */}
}
/** Uma vez que a primeira batalha começa, até a ausência de escolha fica fixada naquele capítulo. */
export function fixarConsequenciaArcoWilddraw(s:Loja,conta:number|undefined,c:CapituloWilddraw):RegistroConsequenciaArcoWilddraw{
 const anterior=lerConsequenciaArcoWilddraw(s,conta,c);if(anterior)return anterior;
 const arco=arcoDoCapituloWilddraw(c.raiz,c.capitulo),d=lerDiarioWilddraw(s,conta,c.raiz);
 const novo:RegistroConsequenciaArcoWilddraw={rota:c.arcoNarrativoV1&&arco.numero>1?d.decisoes[arco.numero-1]??"nenhum":"nenhum",concluida:false};
 if(s&&conta&&c.arcoNarrativoV1)try{s.setItem(chave(conta,c),JSON.stringify(novo));}catch{/* mantém decisão na partida */}
 return novo;
}
export function concluirConsequenciaArcoWilddraw(s:Loja,conta:number|undefined,c:CapituloWilddraw,rota:RotaArcoWilddraw){
 const atual=lerConsequenciaArcoWilddraw(s,conta,c);if(!s||!conta||!atual||atual.rota!==rota||atual.concluida)return false;
 try{s.setItem(chave(conta,c),JSON.stringify({...atual,concluida:true}));return true;}catch{return false;}
}

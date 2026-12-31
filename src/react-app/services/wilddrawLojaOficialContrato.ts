/** Primeira loja oficial V2: sete fichas existentes e precos base congelados.
 * A compra recebe apenas identificadores e revisao; o servidor decide o debito. */
export const VERSAO_LOJA_OFICIAL_WILDDRAW="loja-base-v1" as const;
export const PRECOS_LOJA_OFICIAL_WILDDRAW=Object.freeze({"arco-freixo":90,"capuz-linho":55,"gibao-couro":100,"luvas-costura":65,"calcas-viagem":60,"botas-vereda":65,"manto-viajante":70});
export const VERSAO_MERCADORES_OFICIAIS_WILDDRAW="loja-regional-v1" as const;
export const MERCADORES_OFICIAIS_WILDDRAW=Object.freeze({
 "manto-espinheiro":"jardim","luvas-cristal":"geada","capuz-penumbra":"eclipse","manto-barqueiro":"brejo-sinos","gibao-lastro":"costa-afundada","luvas-escoria":"mina-ambar",
 "manto-penas-gesso":"desfiladeiro-sal","botas-pressao":"forja-submersa","manto-grifo-espigao":"picos-vidro","braceadeiras-torre-caida":"deserto-cinza","manto-condor-cobre":"falesias-cobre","capuz-indice-selado":"biblioteca-viva","luvas-teia-micelio":"campo-esporos","botas-garca-galho":"bosque-invertido","perneiras-pantera-chuva":"bastilha-trovao","luvas-corcel-mares":"recife-madreperola","capuz-cisne-camarote":"salao-espelhos","perneiras-aqueduto":"pomar-celeste","manto-dorso-estrato":"vale-ossadas","manto-fenix-basalto":"cratera-rubra",
} as const);
export type ProdutoLojaBaseOficialWilddraw=keyof typeof PRECOS_LOJA_OFICIAL_WILDDRAW;
export type ProdutoMercadorOficialWilddraw=keyof typeof MERCADORES_OFICIAIS_WILDDRAW;
export type ProdutoLojaOficialWilddraw=ProdutoLojaBaseOficialWilddraw|ProdutoMercadorOficialWilddraw;
export type VersaoLojaOficialWilddraw=typeof VERSAO_LOJA_OFICIAL_WILDDRAW|typeof VERSAO_MERCADORES_OFICIAIS_WILDDRAW;
export type OfertaMercadorOficialWilddraw={produto:ProdutoMercadorOficialWilddraw;bioma:string;preco:number;restante:number;tier:number;liberada:boolean;ativa:boolean};
export type CotacaoMercadorOficialWilddraw={versao:typeof VERSAO_MERCADORES_OFICIAIS_WILDDRAW;dia:string;revisaoCarteira:number;moedas:number;diamantes:number;liberada:boolean;espaco:boolean;ofertas:OfertaMercadorOficialWilddraw[]};
export type OfertaLojaOficialWilddraw={produto:ProdutoLojaBaseOficialWilddraw;preco:number;restante:number};
export type CotacaoLojaOficialWilddraw={versao:typeof VERSAO_LOJA_OFICIAL_WILDDRAW;dia:string;revisaoCarteira:number;moedas:number;diamantes:number;liberada:boolean;espaco:boolean;ofertas:OfertaLojaOficialWilddraw[]};
export type PedidoLojaOficialWilddraw={idOperacao:string;versao:VersaoLojaOficialWilddraw;dia:string;produto:ProdutoLojaOficialWilddraw;revisaoBase:number};
export type ReciboLojaOficialWilddraw={operacao:string;versao:VersaoLojaOficialWilddraw;dia:string;produto:ProdutoLojaOficialWilddraw;item:string;local:"BOLSA"|"DEPOSITO";preco:number;revisaoBase:number;revisaoCarteira:number;moedas:number;diamantes:number;restante:number;idempotente:boolean};
export type AbandonoLojaOficialWilddraw={operacao:string;versao:VersaoLojaOficialWilddraw;dia:string;produto:ProdutoLojaOficialWilddraw;revisaoBase:number;recibo:ReciboLojaOficialWilddraw|null};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export const uuidLojaOficial=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v);
export const produtoLojaBaseOficial=(v:unknown):v is ProdutoLojaBaseOficialWilddraw=>typeof v==="string"&&Object.hasOwn(PRECOS_LOJA_OFICIAL_WILDDRAW,v);
export const produtoMercadorOficial=(v:unknown):v is ProdutoMercadorOficialWilddraw=>typeof v==="string"&&Object.hasOwn(MERCADORES_OFICIAIS_WILDDRAW,v);
export const produtoLojaOficial=(v:unknown):v is ProdutoLojaOficialWilddraw=>produtoLojaBaseOficial(v)||produtoMercadorOficial(v);
const versaoProduto=(v:unknown,p:unknown):v is VersaoLojaOficialWilddraw=>v===VERSAO_LOJA_OFICIAL_WILDDRAW&&produtoLojaBaseOficial(p)||v===VERSAO_MERCADORES_OFICIAIS_WILDDRAW&&produtoMercadorOficial(p);
export const precoMercadorOficial=(tier:number)=>Math.ceil(185*(100-tier*5)/100);
export function mercadorOficialAtivo(produto:ProdutoMercadorOficialWilddraw,dia:string){
 const i=Object.keys(MERCADORES_OFICIAIS_WILDDRAW).indexOf(produto),d=Math.floor(Date.parse(dia+"T00:00:00Z")/86400000),mod=(a:number,b:number)=>(a%b+b)%b;
 if(i<0||!Number.isFinite(d))return false;if(i<6)return mod(i-mod(d,6),6)<3;
 let fase=0;for(const c of MERCADORES_OFICIAIS_WILDDRAW[produto]+":"+produto)fase=(fase*31+c.charCodeAt(0))%6;
 return mod(d+fase,6)<3;
}
const dia=(v:unknown):v is string=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+"T00:00:00Z"))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v;
export function validarPedidoLojaOficial(v:unknown):v is PedidoLojaOficialWilddraw{
 return obj(v)&&Object.keys(v).length===5&&uuidLojaOficial(v.idOperacao)&&versaoProduto(v.versao,v.produto)&&dia(v.dia)&&produtoLojaOficial(v.produto)&&int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1);
}
export function validarCotacaoLojaOficial(v:unknown):CotacaoLojaOficialWilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==8||v.versao!==VERSAO_LOJA_OFICIAL_WILDDRAW||!dia(v.dia)||!int(v.revisaoCarteira)||!int(v.moedas)||!int(v.diamantes)||typeof v.liberada!=="boolean"||typeof v.espaco!=="boolean"||!Array.isArray(v.ofertas)||v.ofertas.length!==Object.keys(PRECOS_LOJA_OFICIAL_WILDDRAW).length)return;
 const vistos=new Set<string>(),ofertas:OfertaLojaOficialWilddraw[]=[];
 for(const o of v.ofertas){if(!obj(o)||Object.keys(o).length!==3||!produtoLojaBaseOficial(o.produto)||vistos.has(o.produto)||o.preco!==PRECOS_LOJA_OFICIAL_WILDDRAW[o.produto]||!int(o.restante,0,3))return;vistos.add(o.produto);ofertas.push({produto:o.produto,preco:PRECOS_LOJA_OFICIAL_WILDDRAW[o.produto],restante:o.restante});}
 return {versao:v.versao,dia:v.dia,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,liberada:v.liberada,espaco:v.espaco,ofertas};
}
export function validarCotacaoMercadorOficial(v:unknown):CotacaoMercadorOficialWilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==8||v.versao!==VERSAO_MERCADORES_OFICIAIS_WILDDRAW||!dia(v.dia)||!int(v.revisaoCarteira)||!int(v.moedas)||!int(v.diamantes)||typeof v.liberada!=="boolean"||typeof v.espaco!=="boolean"||!Array.isArray(v.ofertas)||v.ofertas.length!==20)return;
 const ofertas:OfertaMercadorOficialWilddraw[]=[];
 for(const o of v.ofertas){
  if(!obj(o)||Object.keys(o).length!==7||!produtoMercadorOficial(o.produto)||ofertas.some(p=>p.produto===o.produto)||o.bioma!==MERCADORES_OFICIAIS_WILDDRAW[o.produto]||!int(o.tier,0,3)||o.preco!==precoMercadorOficial(o.tier)||!int(o.restante,0,1)||o.liberada!==(o.tier>0)||o.ativa!==mercadorOficialAtivo(o.produto,v.dia))return;
  ofertas.push({produto:o.produto,bioma:MERCADORES_OFICIAIS_WILDDRAW[o.produto],preco:precoMercadorOficial(o.tier),restante:o.restante,tier:o.tier,liberada:o.tier>0,ativa:mercadorOficialAtivo(o.produto,v.dia)});
 }
 return {versao:v.versao,dia:v.dia,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,liberada:v.liberada,espaco:v.espaco,ofertas};
}
export function validarReciboLojaOficial(v:unknown,id:string,pedido?:PedidoLojaOficialWilddraw):ReciboLojaOficialWilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==13||!uuidLojaOficial(v.operacao)||v.operacao!==id||!versaoProduto(v.versao,v.produto)||!dia(v.dia)||!produtoLojaOficial(v.produto)||v.item!=="compra:"+id||!(v.local==="BOLSA"||v.local==="DEPOSITO")||!int(v.preco,1,185)||(produtoLojaBaseOficial(v.produto)?v.preco!==PRECOS_LOJA_OFICIAL_WILDDRAW[v.produto]:![176,167,158].includes(v.preco))||!int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||v.revisaoCarteira!==v.revisaoBase+1||!int(v.moedas)||!int(v.diamantes)||!int(v.restante,0,produtoMercadorOficial(v.produto)?0:2)||typeof v.idempotente!=="boolean")return;
 if(pedido&&(!validarPedidoLojaOficial(pedido)||pedido.idOperacao!==id||pedido.versao!==v.versao||pedido.dia!==v.dia||pedido.produto!==v.produto||pedido.revisaoBase!==v.revisaoBase))return;
 return {operacao:id,versao:v.versao,dia:v.dia,produto:v.produto,item:v.item,local:v.local,preco:v.preco,revisaoBase:v.revisaoBase,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,restante:v.restante,idempotente:v.idempotente};
}
export function validarAbandonoLojaOficial(v:unknown,p:PedidoLojaOficialWilddraw):AbandonoLojaOficialWilddraw|undefined{
 if(!validarPedidoLojaOficial(p)||!obj(v)||Object.keys(v).length!==6||v.operacao!==p.idOperacao||v.versao!==p.versao||v.dia!==p.dia||v.produto!==p.produto||v.revisaoBase!==p.revisaoBase)return;
 const recibo=v.recibo===null?null:validarReciboLojaOficial(v.recibo,p.idOperacao,p);if(recibo===undefined)return;
 return {operacao:p.idOperacao,versao:p.versao,dia:p.dia,produto:p.produto,revisaoBase:p.revisaoBase,recibo};
}

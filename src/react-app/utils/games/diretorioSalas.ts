import {contratoCompativel} from './contratoSala.ts';
export interface SalaDiretorio {codigo:string;jogo:string;jogadores:number;maxJogadores?:number;anfitriaoNome?:string;nomesJogadores?:string[];modo?:string|null;contrato?:unknown;emPartida:boolean;anfitriaoConectado:boolean}
export interface FiltroDiretorio{busca:string;modo:string;versao:string;estado:string}
export const versaoDiretorio=(s:SalaDiretorio)=>s.contrato==null?'legado':contratoCompativel(s.contrato,s.jogo)?'v1':'incompativel';
const texto=(v:unknown)=>typeof v==='string'?v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase():'';
export function filtrarSalas<T extends SalaDiretorio>(salas:readonly T[],catalogo:readonly {id:string;nome:string}[],jogo:string|undefined,f:FiltroDiretorio){
 const nomes=new Map(catalogo.map(c=>[c.id,c.nome])),q=texto(f.busca.trim());return salas.filter(s=>{
  if((jogo&&s.jogo!==jogo)||!nomes.has(s.jogo)||!s.anfitriaoConectado)return false;
  if(f.modo&&s.modo!==f.modo)return false;
  if(f.versao&&versaoDiretorio(s)!==f.versao)return false;
  if(f.estado==='livre'&&(s.emPartida||s.jogadores>=(s.maxJogadores??8)))return false;
  if(f.estado==='jogando'&&!s.emPartida)return false;
  return !q||[nomes.get(s.jogo),s.anfitriaoNome,...(Array.isArray(s.nomesJogadores)?s.nomesJogadores:[])].some(n=>texto(n).includes(q));
 });
}

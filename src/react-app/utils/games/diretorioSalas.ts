import {normalizarCodigo} from './sala.ts';
import {contratoCompativel} from './contratoSala.ts';
export interface SalaDiretorio {codigo:string;jogo:string;jogadores:number;maxJogadores?:number;anfitriaoNome?:string;nomesJogadores?:string[];modo?:string|null;contrato?:unknown;emPartida:boolean;anfitriaoConectado:boolean;privada?:boolean}
export interface FiltroDiretorio{busca:string;modo:string;versao:string;estado:string}
export const versaoDiretorio=(s:SalaDiretorio)=>s.contrato===undefined?'legado':contratoCompativel(s.contrato,s.jogo)?'v1':'incompativel';
export const nomePublicoDiretorio=(v:unknown)=>{
 const n=typeof v==="string"?v.replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu," ").trim().replace(/\s+/g," "):"";
 return n&&!n.includes("@")&&!/^\d+$/.test(n)?Array.from(n).slice(0,80).join(""):"Jogador";
};
export const nomesPublicosDiretorio=(v:unknown)=>Array.isArray(v)?v.slice(0,8).map(nomePublicoDiretorio):[];
export const modoDiretorio=(v:unknown)=>typeof v==="string"&&/^[a-z0-9_-]{1,40}$/.test(v)?v:null;
const texto=(v:unknown)=>typeof v==='string'?v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase():'';
export function filtrarSalas<T extends SalaDiretorio>(salas:readonly T[],catalogo:readonly {id:string;nome:string}[],jogo:string|undefined,f:FiltroDiretorio){
 const nomes=new Map(catalogo.map(c=>[c.id,c.nome])),q=texto(f.busca.slice(0,80).trim());return salas.filter(s=>{
  if(!s||typeof s.codigo!=="string"||s.codigo.length!==4||normalizarCodigo(s.codigo)!==s.codigo||s.privada===true||!Number.isInteger(s.jogadores)||s.jogadores<0||typeof s.emPartida!=="boolean"||s.anfitriaoConectado!==true)return false;
  if((jogo&&s.jogo!==jogo)||!nomes.has(s.jogo))return false;
  if(f.modo&&modoDiretorio(s.modo)!==f.modo)return false;
  if(f.versao&&versaoDiretorio(s)!==f.versao)return false;
  if(f.estado==='livre'&&(s.emPartida||s.jogadores>=(s.maxJogadores??8)))return false;
  if(f.estado==='jogando'&&!s.emPartida)return false;
  return !q||[s.codigo,nomes.get(s.jogo),nomePublicoDiretorio(s.anfitriaoNome),...nomesPublicosDiretorio(s.nomesJogadores)].some(n=>texto(n).includes(q));
 });
}

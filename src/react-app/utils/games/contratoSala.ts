/** Versao do transporte, distinta da versao do quadro específico de cada jogo. */
export interface ContratoSala{versao:1;protocolo:'nativo'|'snes';autoridade:'anfitriao'|'servidor-entradas';vagas:8|5;espectadores:12}
/** Ausente significa servidor legado; contrato presente e desconhecido nunca cai silenciosamente no legado. */
export function contratoCompativel(valor:unknown,jogo:string):boolean{
 if(valor==null)return true;
 if(typeof valor!=='object'||Array.isArray(valor))return false;
 const c=valor as Partial<ContratoSala>,snes=jogo.startsWith('sn-');
 return c.versao===1&&c.protocolo===(snes?'snes':'nativo')&&c.autoridade===(snes?'servidor-entradas':'anfitriao')&&c.vagas===(snes?5:8)&&c.espectadores===12;
}
export function contratoConfere(ingresso:unknown,saudacao:unknown,jogo:string){return contratoCompativel(ingresso,jogo)&&contratoCompativel(saudacao,jogo)&&(ingresso==null||saudacao!=null);}
export const ERRO_CONTRATO='Versão de sala incompatível. Atualize o NordGames e abra a sala novamente.';

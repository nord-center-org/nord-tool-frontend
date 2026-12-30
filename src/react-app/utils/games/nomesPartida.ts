// Os seis nomes são os integrantes da Central: EscritórioFundo/CenaEscritorioNpc.
// Nomes de reserva são personagens fictícios, não dados de contas.
export const NOMES_EQUIPE_NORDTOOL=["Lívia","Helena","Bento","Tomás","Clara","Rodolfo"] as const;
const RESERVAS=["Aurélio","Mirela","Gael","Íris","Otávio","Luna","Dante","Violeta","Caio","Elisa","Nilo","Maia"] as const;
type IdentidadeVaga={nome?:string|null;bot?:unknown;reserva?:boolean};
export function nomeExibicaoJogo(nome:unknown,alternativa="Jogador"):string{
  if(typeof nome!=="string")return alternativa;
  const n=Array.from(nome,c=>{const k=c.charCodeAt(0);return k<=31||(k>=127&&k<=159)||(k>=8234&&k<=8238)||(k>=8294&&k<=8297)?" ":c;}).join("").trim().replace(/\s+/g," ");
  // Nomes de login/e-mail não são identidade de exibição.
  if(!n||n.includes("@")||/^\d+$/.test(n)||/^P\d+$/i.test(n))return alternativa;
  return Array.from(n).slice(0,100).join("");
}
export function nomeDaVagaJogo(vagas:readonly IdentidadeVaga[],indice:number){
  const v=vagas[indice];return nomeExibicaoJogo(v?.nome,v?.reserva?"Vaga livre":v?.bot?"Computador":"Jogador");
}
const comparar=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
export function nomeBotNordTool(vagas:readonly IdentidadeVaga[],semente:number){
  const ocupados=new Set(vagas.flatMap(v=>{const n=nomeExibicaoJogo(v.nome,"");return [comparar(n),comparar(n.split(" ")[0]??"")];}));
  const oficial=NOMES_EQUIPE_NORDTOOL.find(n=>!ocupados.has(comparar(n)));
  if(oficial)return oficial;
  const indice=(Number.isFinite(semente)?semente>>>0:0)%RESERVAS.length;
  for(let i=0;i<RESERVAS.length;i++){const n=RESERVAS[(indice+i)%RESERVAS.length]; if(!ocupados.has(comparar(n)))return n;}
  return "Computador";
}
// Canvas 2D aceita maxWidth; esta variante contextual mantém a palavra inicial legível quando a área é estreita.
// Quando houver nomes iguais, o sobrenome permanece visível, em vez de trocar por um índice.
export function nomeCompactoVagaJogo(vagas:readonly IdentidadeVaga[],indice:number){
  const completo=nomeDaVagaJogo(vagas,indice),primeiro=completo.split(" ")[0]??completo;
  const colide=vagas.some((_,i)=>i!==indice&&comparar(nomeDaVagaJogo(vagas,i).split(" ")[0]??"")===comparar(primeiro));
  return colide?completo:primeiro;
}

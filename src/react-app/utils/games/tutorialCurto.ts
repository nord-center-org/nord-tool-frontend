import {CONTROLE_SOLTO,type EntradaControle} from "./sala.ts";
export const DURACAO_TUTORIAL_MS=15_000;
export const DURACAO_ETAPA_MS=5_000;
export interface EtapaTutorial { titulo:string; instrucao:string; teclado:string; controle:string; ilustra:"curva"|"drift"|"item"|"carta"|"compra"|"ultima" }
const PILOTOS:Readonly<Record<string,readonly EtapaTutorial[]>>={
  kart:[
    {titulo:"Domine a curva",instrucao:"A aceleração é automática. Vire para a esquerda ou direita; use baixo para frear.",teclado:"← / → · ↓ freio",controle:"Analógico / direcional",ilustra:"curva"},
    {titulo:"Carregue o turbo",instrucao:"Segure o drift ao fazer uma curva. Solte para receber o impulso acumulado.",teclado:"Espaço / Z + direção",controle:"A · Drift + direção",ilustra:"drift"},
    {titulo:"Use o item",instrucao:"Passe nas caixas e use o item coletado no momento certo.",teclado:"X",controle:"B · Item",ilustra:"item"},
  ],
  cartas:[
    {titulo:"Encontre a combinação",instrucao:"Escolha uma carta que tenha a mesma cor, número ou símbolo da mesa.",teclado:"← / →",controle:"Direcional esquerdo / direito",ilustra:"carta"},
    {titulo:"Jogue ou compre",instrucao:"Confirme a carta escolhida. Se não puder descartar, compre uma.",teclado:"Espaço / Z · X",controle:"A · Jogar / B · Comprar",ilustra:"compra"},
    {titulo:"Avise a última carta",instrucao:"Quando restar só uma carta, avise ÚLTIMA a tempo para evitar a penalidade.",teclado:"↑",controle:"Direcional para cima",ilustra:"ultima"},
  ],
};
/** Wilddraw não expõe um tutorial novo antes do aceite integral 120/120. */
export function etapasTutorialCurto(jogo:string):readonly EtapaTutorial[]{
  return Object.hasOwn(PILOTOS,jogo)?PILOTOS[jogo]:[];
}
export function indiceTutorialCurto(tempo:number):number{
  return Math.min(2,Math.floor(Math.max(0,Number.isFinite(tempo)?tempo:0)/DURACAO_ETAPA_MS));
}
export function avancarTutorialCurto(tempo:number,delta:number,ativo:boolean):number{
  const atual=Math.min(DURACAO_TUTORIAL_MS,Math.max(0,Number.isFinite(tempo)?tempo:0));
  if(!ativo||!Number.isFinite(delta)||delta<=0)return atual;
  return Math.min(DURACAO_TUTORIAL_MS,atual+delta);
}
/** Entrada do controle remoto fica neutra durante a lição e até soltar os controles. */
export function filtrarEntradaTutorial(entrada:EntradaControle,aberto:boolean,bloqueado:boolean){
  const neutro=!entrada.x&&!entrada.a&&!entrada.b&&!entrada.p&&!entrada.domino&&!(entrada.eixoX??0)&&!(entrada.eixoY??0);
  if(aberto||bloqueado)return {entrada:CONTROLE_SOLTO,bloqueado:aberto||!neutro};
  return {entrada,bloqueado:false};
}
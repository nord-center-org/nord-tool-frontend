import * as T from "three";
import {BIOMAS_WILDDRAW,type BiomaLimiar} from "./catalogoBiomasWilddraw";
export type PaletaLimiar={nome:string;preto:string;fundo:string;piso:string;escuro:string;luz:string;ouro:string};
const PALETAS_CLASSICAS:Partial<Record<BiomaLimiar,PaletaLimiar>> = {
  jardim:{nome:"Jardim das Ruínas",preto:"#101f23",fundo:"#203d37",piso:"#62706a",escuro:"#2a3a3d",luz:"#89e5b3",ouro:"#ffd698"},
  geada:{nome:"Estufas de Geada",preto:"#131c2b",fundo:"#24465a",piso:"#466b7a",escuro:"#2d3c5c",luz:"#9eeaff",ouro:"#b5ddff"},
  eclipse:{nome:"Ruínas do Eclipse",preto:"#21182a",fundo:"#423445",piso:"#62566d",escuro:"#322842",luz:"#e0a3ed",ouro:"#ffb68e"},
};
export const PALETA_LIMIAR=Object.fromEntries(BIOMAS_WILDDRAW.map(b=>[b.id,PALETAS_CLASSICAS[b.id]??{
  nome:b.nome,preto:b.fundo,fundo:new T.Color(b.fundo).lerp(new T.Color(b.nevoa),.25).getStyle(),
  piso:b.nevoa,escuro:new T.Color(b.fundo).lerp(new T.Color(b.nevoa),.13).getStyle(),luz:b.detalhe,ouro:b.detalhe,
}])) as Record<BiomaLimiar,PaletaLimiar>;

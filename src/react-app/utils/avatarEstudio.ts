import { CORES_OLHOS as CORES_OLHOS_CLASSICO, type AvatarConfig } from "./avatar.ts";

/** Escolhas 3D: não alteram a geração nem o formato salvo do avatar clássico. */
export const CORES_OLHOS = { ...CORES_OLHOS_CLASSICO,
  avela:"#7a5a2e",ambar:"#b7791f",azulClaro:"#7fb2e5",verdeAgua:"#2a9d8f",
} as const;
export const CORTES_ESTUDIO={lateral:"curto",undercut:"topete",degrade:"raspado",pixie:"franja",ondasLongas:"longo",coqueAlto:"coque"} as const satisfies Record<string,AvatarConfig["cabelo"]>;
export type CorteEstudio=keyof typeof CORTES_ESTUDIO;
export const ESTAMPAS=["lisa","listrada","xadrez","riscas","camuflada"] as const;
export type Estampa=(typeof ESTAMPAS)[number];
export const CORES_CALCA={padrao:"",jeans:"#4b6080",preta:"#27272e",caqui:"#9c8a63",cinza:"#6b7078",verdeMilitar:"#515c3f",branca:"#dcd8cc"} as const;
export type CorCalca=keyof typeof CORES_CALCA;
export const CALCADOS=["padrao","botina","tenis","casual","social"] as const;
export type Calcado=(typeof CALCADOS)[number];
export const ROUPAS_ESTUDIO = ["funcao","casual","social","esportivo","obra"] as const;
export const CORES_ESTUDIO = ["funcao","petroleo","azul","verde","terracota","areia","violeta","vinho","grafite"] as const;
export const ROTULOS_ROUPA = {funcao:"Da função",casual:"Casual",social:"Social",esportivo:"Esportivo",obra:"De obra"} as const;
export const PALETA_ESTUDIO = {funcao:"#62778a",petroleo:"#236d78",azul:"#5076b2",verde:"#4b7753",terracota:"#ae6347",areia:"#c8ac82",violeta:"#716194",vinho:"#8f4c5c",grafite:"#343b4d"} as const;
export const PROPORCOES_ESTUDIO = {
  larguraRosto:"Largura do rosto", alturaRosto:"Comprimento do rosto",
  tamanhoOlho:"Tamanho dos olhos", distanciaOlhos:"Distância entre os olhos",
  nariz:"Projeção do nariz", larguraBoca:"Largura da boca",
  alturaCorpo:"Altura do corpo", larguraCorpo:"Largura do corpo",
  mandibula:"Largura da mandíbula", queixo:"Comprimento do queixo", labios:"Volume dos lábios", macas:"Maçãs do rosto", orelhas:"Tamanho das orelhas",
  ombros:"Largura dos ombros", peito:"Volume do peito", cintura:"Cintura", quadril:"Quadril", barriga:"Barriga", pernas:"Comprimento das pernas", bracos:"Braços (musculatura)",
} as const;
export const CAMPOS_ROSTO = ["larguraRosto","alturaRosto","tamanhoOlho","distanciaOlhos","nariz","larguraBoca","mandibula","queixo","labios","macas","orelhas"] as const satisfies readonly CampoProporcao[];
export const CAMPOS_CORPO = ["alturaCorpo","larguraCorpo","ombros","peito","cintura","quadril","barriga","pernas","bracos"] as const satisfies readonly CampoProporcao[];
export const ROTULOS_CORTE: Record<CorteEstudio,string> = {lateral:"Repartido de lado",undercut:"Undercut",degrade:"Degradê",pixie:"Pixie",ondasLongas:"Ondas longas",coqueAlto:"Coque alto"};
export const ROTULOS_ESTAMPA = {lisa:"Lisa",listrada:"Listrada",xadrez:"Xadrez (flanela)",riscas:"Riscas finas",camuflada:"Camuflada"} as const;
export const ROTULOS_CALCA: Record<CorCalca,string> = {padrao:"Do estilo",jeans:"Jeans",preta:"Preta",caqui:"Cáqui",cinza:"Cinza",verdeMilitar:"Verde militar",branca:"Branca"};
export const ROTULOS_CALCADO = {padrao:"Do estilo",botina:"Botina de segurança",tenis:"Tênis",casual:"Sapatênis",social:"Sapato social"} as const;
export type CampoProporcao = keyof typeof PROPORCOES_ESTUDIO;
export type TravasAvatar = {rosto:boolean;cabelo:boolean;roupa:boolean};

export type AvatarConfigEstudio=Omit<AvatarConfig,"corOlhos">&{
  corOlhos:keyof typeof CORES_OLHOS;
  estiloRoupa?:(typeof ROUPAS_ESTUDIO)[number];
  corRoupa?:(typeof CORES_ESTUDIO)[number];
  estampa?:Estampa;
  corCalca?:CorCalca;
  calcado?:Calcado;
};

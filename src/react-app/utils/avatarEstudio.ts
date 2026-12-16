import { BATONS as BATONS_CLASSICO, CORES_CABELO as CORES_CABELO_CLASSICO, CORES_OLHOS as CORES_OLHOS_CLASSICO, FUNDOS as FUNDOS_CLASSICO, PELES as PELES_CLASSICO, type AvatarConfig } from "./avatar.ts";

/** Escolhas 3D: não alteram a geração nem o formato salvo do avatar clássico. */
export const CORES_OLHOS = { ...CORES_OLHOS_CLASSICO,
  avela:"#7a5a2e",ambar:"#b7791f",azulClaro:"#7fb2e5",verdeAgua:"#2a9d8f",
  mel:"#9a6b2f",cinzaAzulado:"#7d8a96",azulEscuro:"#2f4d7a",verdeEscuro:"#3f5f3a",chocolate:"#3e2619",
} as const;
/** Tons de pele: os oito do avatar clássico e mais doze, do mais claro ao mais escuro, com fundo rosado, neutro ou oliva. */
export const PELES_ESTUDIO = { ...PELES_CLASSICO,
  porcelana:"#f6dccb",rosado:"#efc7b0",marfim:"#ecd0ae",areiaClara:"#dfb58f",oliva:"#c9a074",mel:"#b98552",
  bronze:"#a26a43",canela:"#8e5838",cacau:"#734530",castanhoEscuro:"#5e3825",ebano:"#462a1d",azeviche:"#33201a",
} as const;
export const CORES_CABELO_ESTUDIO = { ...CORES_CABELO_CLASSICO,
  chocolate:"#3b2416",mel:"#a8743a",cobre:"#a4502a",morangoLoiro:"#c98a5c",cinzaChumbo:"#5b5e63",vinhoCabelo:"#5e1f2c",lilas:"#b59ad6",azulPetroleo:"#1f5b66",
} as const;
export const BATONS_ESTUDIO = { ...BATONS_CLASSICO, rosaClaro:"#e38aa5", marrom:"#7b3f30", ameixa:"#5c2340", laranja:"#e0612f", brilho:"#d9a28f" } as const;
export const FUNDOS_ESTUDIO = { ...FUNDOS_CLASSICO, branco:"#f5f5f2", areia:"#efe3cc", menta:"#cdeee0", lavanda:"#ddd6f3", grafite:"#3b4048", azulNoite:"#1d2b45" } as const;
export const CORTES_ESTUDIO={lateral:"curto",undercut:"topete",degrade:"raspado",pixie:"franja",ondasLongas:"longo",coqueAlto:"coque"} as const satisfies Record<string,AvatarConfig["cabelo"]>;
export type CorteEstudio=keyof typeof CORTES_ESTUDIO;
export const ESTAMPAS=["lisa","listrada","xadrez","riscas","camuflada","bolinhas","vichy","piedPoule","floral","tieDye","geometrica","listraLarga"] as const;
export type Estampa=(typeof ESTAMPAS)[number];
export const CORES_CALCA={padrao:"",jeans:"#4b6080",jeansClaro:"#7d93b2",jeansEscuro:"#2c3a55",preta:"#27272e",caqui:"#9c8a63",bege:"#cbb995",
  cinza:"#6b7078",marinho:"#26304a",marrom:"#5e4433",verdeMilitar:"#515c3f",vinho:"#6c2b3a",terracota:"#a65a3e",branca:"#dcd8cc"} as const;
/** Tecido de cada peça: muda a trama vista de perto, o brilho e a maciez. "padrao" usa o tecido típico da peça. */
export const TECIDOS=["padrao","malha","pique","brim","sarja","linho","moletom","trico","nylon","couro","cetim","veludo"] as const;
export type Tecido=(typeof TECIDOS)[number];
export const ROTULOS_TECIDO:Record<Tecido,string>={padrao:"Da peça",malha:"Malha de algodão",pique:"Piquê",brim:"Brim (jeans)",sarja:"Sarja",linho:"Linho",
  moletom:"Moletom",trico:"Tricô",nylon:"Nylon",couro:"Couro",cetim:"Cetim",veludo:"Veludo"};
export const CORES_CALCADO={padrao:"",preto:"#1d1e22",branco:"#ecebe6",marrom:"#5a3b28",caramelo:"#9a6435",cinza:"#7b7f86",marinho:"#25304a",vermelho:"#a4302d",verde:"#45603f"} as const;
export type CorCalcado=keyof typeof CORES_CALCADO;
export type CorCalca=keyof typeof CORES_CALCA;
export const CALCADOS=["padrao","botina","tenis","casual","social"] as const;
export type Calcado=(typeof CALCADOS)[number];

/** Roupas íntimas: aparecem quando não há peça por cima naquela parte do corpo. */
export const INTIMAS_BAIXO=["cueca","boxer","calcinha","hotpants"] as const;
export type IntimaBaixo=(typeof INTIMAS_BAIXO)[number];
export const INTIMAS_CIMA=["sutia","top"] as const;
export type IntimaCima=(typeof INTIMAS_CIMA)[number];
export const ROTULOS_INTIMA:Record<IntimaBaixo|IntimaCima,string>={cueca:"Cueca slip",boxer:"Cueca boxer",calcinha:"Calcinha",hotpants:"Calcinha caleçon",sutia:"Sutiã",top:"Top"};
export const CORES_INTIMA={branca:"#efece6",preta:"#1f1f24",nude:"#c9a48b",cinza:"#8e9298",marinho:"#26324f",vinho:"#7a2f42",rosa:"#e3a1b6",vermelha:"#a8282f",azul:"#5076b2",verde:"#4b7753"} as const;
export type CorIntima=keyof typeof CORES_INTIMA;
/** Tatuagens: desenhadas na pele e presas ao corpo (acompanham a animação). Pode haver várias ao mesmo tempo. */
export const TATUAGENS=["bracadeira","mangaFloral","rosaPeito","mandalaCostas","andorinhas","pulso","tornozelo","nuca","costela"] as const;
export type Tatuagem=(typeof TATUAGENS)[number];
export const ROTULOS_TATUAGEM:Record<Tatuagem,string>={bracadeira:"Bracelete tribal",mangaFloral:"Antebraço floral",rosaPeito:"Rosa no peito",
  mandalaCostas:"Mandala nas costas",andorinhas:"Andorinhas na clavícula",pulso:"Coração no pulso",tornozelo:"Tornozeleira",nuca:"Símbolo na nuca",costela:"Frase na costela"};
export const LUGAR_TATUAGEM:Record<Tatuagem,string>={bracadeira:"Braço esquerdo",mangaFloral:"Antebraço direito",rosaPeito:"Peito",mandalaCostas:"Costas",
  andorinhas:"Clavículas",pulso:"Pulso esquerdo",tornozelo:"Tornozelo direito",nuca:"Nuca",costela:"Lateral do tronco"};
export const CORES_TINTA={preta:"#1b1d24",azulada:"#22304a",verde:"#1f4a3a",vermelha:"#7a1f24",colorida:"#7a3f8f"} as const;
export type CorTinta=keyof typeof CORES_TINTA;
/** Lê a lista de tatuagens guardada como "a+b+c", sem repetir e sem nomes desconhecidos. */
export function listaTatuagens(v:string|undefined):Tatuagem[]{
  if(!v)return [];
  return [...new Set(v.split("+"))].filter((k):k is Tatuagem=>(TATUAGENS as readonly string[]).includes(k));
}
/** Objetos na mão esquerda (a direita fica livre para acenar). */
export const OBJETOS=["celular","prancheta","caneca","trena","garrafa","livro","capaceteMao"] as const;
export type Objeto=(typeof OBJETOS)[number];
export const ROTULOS_OBJETO:Record<Objeto,string>={celular:"Celular",prancheta:"Prancheta",caneca:"Caneca de café",trena:"Trena",garrafa:"Garrafa de água",livro:"Livro",capaceteMao:"Capacete na mão"};
export const ROUPAS_ESTUDIO = ["funcao","casual","social","esportivo","obra"] as const;
export const CORES_ESTUDIO = ["funcao","petroleo","azul","verde","terracota","areia","violeta","vinho","grafite",
  "preto","branco","offWhite","cinzaMescla","marinho","azulCeu","turquesa","verdeOliva","verdeMenta","mostarda","amarelo","laranja","vermelho","rosa","rosaClaro","lilas","caramelo","marrom","bege"] as const;
export const ROTULOS_ROUPA = {funcao:"Da função",casual:"Casual",social:"Social",esportivo:"Esportivo",obra:"De obra"} as const;
export const PALETA_ESTUDIO = {funcao:"#62778a",petroleo:"#236d78",azul:"#5076b2",verde:"#4b7753",terracota:"#ae6347",areia:"#c8ac82",violeta:"#716194",vinho:"#8f4c5c",grafite:"#343b4d",
  preto:"#202125",branco:"#efeeea",offWhite:"#e2dccd",cinzaMescla:"#8f9399",marinho:"#26324f",azulCeu:"#86b3dc",turquesa:"#2f9c9a",verdeOliva:"#6b6e3d",verdeMenta:"#9fd0b8",
  mostarda:"#c89a2b",amarelo:"#e5c64a",laranja:"#d9733a",vermelho:"#b83232",rosa:"#d76f98",rosaClaro:"#efb7c6",lilas:"#a993c9",caramelo:"#a86d3c",marrom:"#5e4332",bege:"#d4c2a0"} as const;
export const PROPORCOES_ESTUDIO = {
  larguraRosto:"Largura do rosto", alturaRosto:"Comprimento do rosto",
  tamanhoOlho:"Tamanho dos olhos", distanciaOlhos:"Distância entre os olhos",
  nariz:"Projeção do nariz", larguraBoca:"Largura da boca",
  genero:"Corpo feminino ↔ masculino", alturaCorpo:"Altura", peso:"Peso", musculatura:"Musculatura",
  proporcoes:"Proporções (comuns ↔ atléticas)", busto:"Busto",
  mandibula:"Largura da mandíbula", queixo:"Comprimento do queixo", labios:"Volume dos lábios", macas:"Maçãs do rosto", orelhas:"Tamanho das orelhas",
} as const;
export const CAMPOS_ROSTO = ["larguraRosto","alturaRosto","tamanhoOlho","distanciaOlhos","nariz","larguraBoca","mandibula","queixo","labios","macas","orelhas"] as const satisfies readonly CampoProporcao[];
export const CAMPOS_CORPO = ["genero","alturaCorpo","peso","musculatura","proporcoes","busto"] as const satisfies readonly CampoProporcao[];
export const ROTULOS_CORTE: Record<CorteEstudio,string> = {lateral:"Repartido de lado",undercut:"Undercut",degrade:"Degradê",pixie:"Pixie",ondasLongas:"Ondas longas",coqueAlto:"Coque alto"};
export const ROTULOS_ESTAMPA = {lisa:"Lisa",listrada:"Listrada",xadrez:"Xadrez (flanela)",riscas:"Riscas finas",camuflada:"Camuflada",
  bolinhas:"Bolinhas",vichy:"Xadrez vichy",piedPoule:"Pied-de-poule",floral:"Floral",tieDye:"Tie-dye",geometrica:"Geométrica",listraLarga:"Listras largas"} as const;
export const ROTULOS_CALCA: Record<CorCalca,string> = {padrao:"Da peça",jeans:"Jeans médio",jeansClaro:"Jeans claro",jeansEscuro:"Jeans escuro",preta:"Preta",caqui:"Cáqui",bege:"Bege",
  cinza:"Cinza",marinho:"Marinho",marrom:"Marrom",verdeMilitar:"Verde militar",vinho:"Vinho",terracota:"Terracota",branca:"Branca"};
export const ROTULOS_CALCADO = {padrao:"Do estilo",botina:"Botina de segurança",tenis:"Tênis",casual:"Sapatênis",social:"Sapato social"} as const;
export type CampoProporcao = keyof typeof PROPORCOES_ESTUDIO;
export type TravasAvatar = {rosto:boolean;cabelo:boolean;roupa:boolean};

/** Guarda-roupa peça por peça. Vestidos e macacão ocupam as partes de cima e de baixo. */
export const PECAS_CIMA = ["camiseta","regata","mangaLonga","polo","camisaSocial","moletom","jaqueta","vestido","vestidoLongo","macacao"] as const;
export type PecaCima=(typeof PECAS_CIMA)[number];
export const PECAS_INTEIRAS:readonly PecaCima[] = ["vestido","vestidoLongo","macacao"];
export const ROTULOS_CIMA:Record<PecaCima,string> = {camiseta:"Camiseta",regata:"Regata",mangaLonga:"Manga longa",polo:"Polo",camisaSocial:"Camisa social",
  moletom:"Moletom",jaqueta:"Jaqueta",vestido:"Vestido",vestidoLongo:"Vestido longo",macacao:"Macacão de obra"};
export const PECAS_BAIXO = ["calca","jeans","legging","bermuda","short","saia","saiaLonga"] as const;
export type PecaBaixo=(typeof PECAS_BAIXO)[number];
export const ROTULOS_BAIXO:Record<PecaBaixo,string> = {calca:"Calça",jeans:"Calça jeans",legging:"Legging",bermuda:"Bermuda",short:"Short",saia:"Saia",saiaLonga:"Saia longa"};
/** Estilos prontos viram um conjunto de peças; a pessoa pode trocar cada peça depois. */
export const CONJUNTOS_ESTILO:Record<(typeof ROUPAS_ESTUDIO)[number],{cima:PecaCima;baixo:PecaBaixo}> = {
  funcao:{cima:"camiseta",baixo:"calca"},casual:{cima:"camiseta",baixo:"jeans"},social:{cima:"camisaSocial",baixo:"calca"},
  esportivo:{cima:"regata",baixo:"bermuda"},obra:{cima:"camiseta",baixo:"calca"},
};
export type AvatarConfigEstudio=Omit<AvatarConfig,"corOlhos"|"batom">&{
  batom?:keyof typeof BATONS_ESTUDIO;
  /** "nenhuma" tira a peça mesmo quando um look pronto traria uma. */
  pecaCima?:PecaCima|"nenhuma";
  pecaBaixo?:PecaBaixo|"nenhuma";
  intimaCima?:IntimaCima;
  intimaBaixo?:IntimaBaixo;
  corIntima?:CorIntima;
  tatuagens?:string;
  corTinta?:CorTinta;
  objeto?:Objeto;
  colete?:boolean;
  corOlhos:keyof typeof CORES_OLHOS;
  estiloRoupa?:(typeof ROUPAS_ESTUDIO)[number];
  corRoupa?:(typeof CORES_ESTUDIO)[number];
  estampa?:Estampa;
  corCalca?:CorCalca;
  calcado?:Calcado;
  corCalcado?:CorCalcado;
  tecidoCima?:Tecido;
  tecidoBaixo?:Tecido;
  estampaBaixo?:Estampa;
  expressoesVivas?:"nao";
};

/** Peças vestidas: as escolhas de peça mandam; sem elas, o estilo pronto antigo vira um conjunto. */
export function pecasAvatar(c:Pick<AvatarConfigEstudio,"estiloRoupa"|"pecaCima"|"pecaBaixo">){
  const conjunto=c.estiloRoupa?CONJUNTOS_ESTILO[c.estiloRoupa]:undefined;
  const cima=c.pecaCima==="nenhuma"?undefined:c.pecaCima??conjunto?.cima;
  const inteira=!!cima&&PECAS_INTEIRAS.includes(cima);
  const baixo:PecaBaixo|undefined=inteira||c.pecaBaixo==="nenhuma"?undefined:c.pecaBaixo??conjunto?.baixo??(cima?"calca":undefined);
  return {cima,baixo,inteira};
}

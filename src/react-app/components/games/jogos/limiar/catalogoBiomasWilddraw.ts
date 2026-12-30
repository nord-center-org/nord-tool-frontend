type MetadadosBioma = {
  id: string;
  asset: string;
  nome: string;
  ambiente: string;
  nevoa: string;
  fundo: string;
  detalhe: string;
};

const CATALOGO_WILDDRAW = [
  {id:"jardim",asset:"jardim-ruinas",nome:"Jardim das Ruínas",ambiente:"Pedra antiga e vegetação",nevoa:"#799171",fundo:"#182724",detalhe:"#dbcda1"},
  {id:"geada",asset:"estufas-geada",nome:"Estufas de Geada",ambiente:"Vidro, metal e gelo",nevoa:"#759ca8",fundo:"#152934",detalhe:"#c6dce0"},
  {id:"eclipse",asset:"ruinas-eclipse",nome:"Ruínas do Eclipse",ambiente:"Penumbra e monólitos",nevoa:"#746684",fundo:"#231d32",detalhe:"#cec0dc"},
  {id:"brejo-sinos",asset:"brejo-sinos",nome:"Brejo dos Sinos",ambiente:"Passarelas de madeira sobre água escura",nevoa:"#667e63",fundo:"#172721",detalhe:"#c2cfa0"},
  {id:"costa-afundada",asset:"costa-afundada",nome:"Costa Afundada",ambiente:"Um casco partido encalhado entre recifes e marés",nevoa:"#658f91",fundo:"#17303a",detalhe:"#cbdfd0"},
  {id:"mina-ambar",asset:"mina-ambar",nome:"Mina de Âmbar",ambiente:"Trilhos entram por uma encosta de minério âmbar",nevoa:"#94744e",fundo:"#2f211e",detalhe:"#f1cd91"},
  {id:"desfiladeiro-sal",asset:"desfiladeiro-sal",nome:"Desfiladeiro de Sal",ambiente:"Lajes claras, crostas de sal e um arco erodido",nevoa:"#a59a8e",fundo:"#41363a",detalhe:"#efe3c7"},
  {id:"forja-submersa",asset:"forja-submersa",nome:"Forja Submersa",ambiente:"Caldeiras e válvulas cortam canais alagados",nevoa:"#677f7b",fundo:"#182b2d",detalhe:"#e2bd92"},
  {id:"picos-vidro",asset:"picos-vidro",nome:"Picos de Vidro",ambiente:"Espigões azulados em ilhotas partidas",nevoa:"#7e9aa9",fundo:"#243341",detalhe:"#cce6f0"},
  {id:"deserto-cinza",asset:"deserto-cinza",nome:"Deserto de Cinza",ambiente:"Dunas de pó engolem as ruínas de uma torre",nevoa:"#857b78",fundo:"#2f2529",detalhe:"#ddc6b1"},
  {id:"falesias-cobre",asset:"falesias-cobre",nome:"Falésias de Cobre",ambiente:"Um elevador de madeira liga patamares minerais",nevoa:"#8e7767",fundo:"#302620",detalhe:"#eac099"},
  {id:"biblioteca-viva",asset:"biblioteca-viva",nome:"Biblioteca Viva",ambiente:"Raízes invadem estantes em torno de um átrio",nevoa:"#827365",fundo:"#302720",detalhe:"#e5c7a1"},
  {id:"campo-esporos",asset:"campo-esporos",nome:"Campo de Esporos",ambiente:"Copas de fungo cobrem encostas úmidas",nevoa:"#786989",fundo:"#2e2135",detalhe:"#e9b9dc"},
  {id:"bosque-invertido",asset:"bosque-invertido",nome:"Bosque Invertido",ambiente:"Árvores suspensas crescem sob uma laje flutuante",nevoa:"#657b74",fundo:"#1b2c2b",detalhe:"#d0dfb3"},
  {id:"bastilha-trovao",asset:"bastilha-trovao",nome:"Bastilha do Trovão",ambiente:"Torres negras e para-raios sob um céu carregado",nevoa:"#727d9f",fundo:"#1e2537",detalhe:"#d1d7eb"},
  {id:"recife-madreperola",asset:"recife-madreperola",nome:"Recife de Madrepérola",ambiente:"Corais em leque rodeiam uma concha aberta",nevoa:"#6f9e9b",fundo:"#19363f",detalhe:"#f1d7cf"},
  {id:"salao-espelhos",asset:"salao-espelhos",nome:"Salão dos Espelhos",ambiente:"Pórticos dourados se desenham sobre um piso polido",nevoa:"#8a8797",fundo:"#30283c",detalhe:"#eddaae"},
  {id:"pomar-celeste",asset:"pomar-celeste",nome:"Pomar Celeste",ambiente:"Pomares em terraços por onde desce uma cascata",nevoa:"#819369",fundo:"#25352b",detalhe:"#e5dab4"},
  {id:"vale-ossadas",asset:"vale-ossadas",nome:"Vale das Ossadas",ambiente:"Um esqueleto colossal aflora entre areia e pedra",nevoa:"#9b8265",fundo:"#3e2f26",detalhe:"#ead5b4"},
  {id:"cratera-rubra",asset:"cratera-rubra",nome:"Cratera Rubra",ambiente:"Fendas incandescentes cortam uma caldeira de basalto",nevoa:"#9b6254",fundo:"#382126",detalhe:"#f3b095"},
] as const satisfies readonly MetadadosBioma[];

export type BiomaLimiar = (typeof CATALOGO_WILDDRAW)[number]["id"];
export type BiomaDoHub = MetadadosBioma & { id: BiomaLimiar; jogavel: BiomaLimiar };
export const BIOMAS_WILDDRAW: readonly BiomaDoHub[] = CATALOGO_WILDDRAW.map(b=>({...b,jogavel:b.id}));
export const BIOMAS_JOGAVEIS: readonly BiomaLimiar[] = CATALOGO_WILDDRAW.map(b=>b.id);
export const BIOMAS_WILDDRAW_LEGADOS = ["jardim","geada","eclipse"] as const;

export function ehBiomaWilddraw(v:unknown):v is BiomaLimiar {
  return typeof v==="string" && BIOMAS_JOGAVEIS.some(id=>id===v);
}
export function sortearBiomaWilddraw(acaso=Math.random):BiomaLimiar{
  return BIOMAS_JOGAVEIS[Math.min(BIOMAS_JOGAVEIS.length-1,Math.max(0,Math.floor(acaso()*BIOMAS_JOGAVEIS.length)))]??"jardim";
}

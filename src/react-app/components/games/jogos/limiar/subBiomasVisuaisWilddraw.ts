import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

export type FamiliaSubBiomaWilddraw="jardim"|"geada"|"eclipse"|"brejo-sinos"|"costa-afundada"|"mina-ambar"|"desfiladeiro-sal"|"forja-submersa"|"picos-vidro"|"deserto-cinza"|"falesias-cobre"|"biblioteca-viva"|"campo-esporos"|"bosque-invertido"|"bastilha-trovao"|"recife-madreperola"|"salao-espelhos"|"pomar-celeste"|"vale-ossadas"|"cratera-rubra";
export type MotivoSubBiomaWilddraw="fonte-das-heras"|"pomar-dos-selos"|"oratorio-das-frondas"|"estufa-de-orvalho"|"agulhas-de-cristal"|"mirante-do-gelo"|"jardim-de-geada"|"astrolabio-de-basaltos"|"portal-das-luas"|"altar-da-penumbra"|"sino-entre-raizes"|"palafita-dos-juncos"|"farol-do-pantano"|"farol-dos-naufragos"|"proa-esquecida"|"santuario-das-conchas"|"sino-do-eclipse"|"marinha-dos-sinos"|"carro-do-prospector"|"extrator-de-resina"|"grua-dos-estratos"|"ponte-de-sal"|"termometro-das-dunas"|"coroa-salina"|"valvula-do-abismo"|"prensa-de-cobre"|"chamine-de-vapor"|"mina-de-sal-ambar"|"fundicao-de-ambar"|"prisma-rachado"|"observatorio-do-reflexo"|"vidraria-dos-espigoes"|"moinho-das-cinzas"|"cisterna-da-duna"|"incensario-esquecido"|"torre-do-guincho"|"ponte-das-roldanas"|"galeria-do-veio"|"prisma-de-cobre"|"fornalha-de-cinzas"|"mesa-cartografa"|"portal-dos-livros"|"prensa-das-folhas"|"fonte-de-lamelas"|"leque-micelial"|"lampiao-de-esporos"|"arcada-das-raizes"|"ninho-do-pendulo"|"arvore-do-avesso"|"livro-micelial"|"bosque-micelial"|"catavento-da-tormenta"|"pluviometro-da-muralha"|"arco-dos-raios"|"oraculo-de-nacar"|"arco-das-gorgonias"|"anfora-da-mare"|"biombo-dos-azougues"|"lustre-dos-prismas"|"camarim-esquecido"|"farol-da-tormenta"|"espelho-de-nacar"|"espargidor-celeste"|"prensa-do-pomar"|"campanario-das-flores"|"torre-de-vertebras"|"costela-do-colosso"|"altar-das-escapulas"|"braseiro-da-cratera"|"olho-da-fumarola"|"portal-de-obsidiana"|"pomar-das-ossadas"|"ossario-rubro";
export type LocalSubBiomaWilddraw={x:number;y:number;rx:number;ry:number;giro:number;escala:number;secundario:boolean};
export type SubBiomaVisualWilddraw={familia:FamiliaSubBiomaWilddraw;motivo:MotivoSubBiomaWilddraw;hibrido:boolean;titulo:string;locais:LocalSubBiomaWilddraw[]};
const motivos={
  jardim:["fonte-das-heras","pomar-dos-selos","oratorio-das-frondas"],
  geada:["estufa-de-orvalho","agulhas-de-cristal","mirante-do-gelo"],
  eclipse:["astrolabio-de-basaltos","portal-das-luas","altar-da-penumbra"],
  "brejo-sinos":["sino-entre-raizes","palafita-dos-juncos","farol-do-pantano"],
  "costa-afundada":["farol-dos-naufragos","proa-esquecida","santuario-das-conchas"],
  "mina-ambar":["carro-do-prospector","extrator-de-resina","grua-dos-estratos"],
  "desfiladeiro-sal":["ponte-de-sal","termometro-das-dunas","coroa-salina"],
  "forja-submersa":["valvula-do-abismo","prensa-de-cobre","chamine-de-vapor"],
  "picos-vidro":["prisma-rachado","observatorio-do-reflexo","vidraria-dos-espigoes"],
  "deserto-cinza":["moinho-das-cinzas","cisterna-da-duna","incensario-esquecido"],
  "falesias-cobre":["torre-do-guincho","ponte-das-roldanas","galeria-do-veio"],
  "biblioteca-viva":["mesa-cartografa","portal-dos-livros","prensa-das-folhas"],
  "campo-esporos":["fonte-de-lamelas","leque-micelial","lampiao-de-esporos"],
  "bosque-invertido":["arcada-das-raizes","ninho-do-pendulo","arvore-do-avesso"],
  "bastilha-trovao":["catavento-da-tormenta","pluviometro-da-muralha","arco-dos-raios"],
  "recife-madreperola":["oraculo-de-nacar","arco-das-gorgonias","anfora-da-mare"],
  "salao-espelhos":["biombo-dos-azougues","lustre-dos-prismas","camarim-esquecido"],
  "pomar-celeste":["espargidor-celeste","prensa-do-pomar","campanario-das-flores"],
  "vale-ossadas":["torre-de-vertebras","costela-do-colosso","altar-das-escapulas"],
  "cratera-rubra":["braseiro-da-cratera","olho-da-fumarola","portal-de-obsidiana"],
} as const;
const titulos:Record<MotivoSubBiomaWilddraw,string>={
  "fonte-das-heras":"Fonte das Heras","pomar-dos-selos":"Pomar dos Selos","oratorio-das-frondas":"Oratório das Frondas",
  "estufa-de-orvalho":"Estufa de Orvalho","agulhas-de-cristal":"Agulhas de Cristal","mirante-do-gelo":"Mirante do Gelo","jardim-de-geada":"Jardim de Geada",
  "astrolabio-de-basaltos":"Astrolábio de Basaltos","portal-das-luas":"Portal das Luas","altar-da-penumbra":"Altar da Penumbra",
  "sino-entre-raizes":"Sino entre Raízes","palafita-dos-juncos":"Palafita dos Juncos","farol-do-pantano":"Farol do Pântano",
  "farol-dos-naufragos":"Farol dos Náufragos","proa-esquecida":"Proa Esquecida","santuario-das-conchas":"Santuário das Conchas",
  "sino-do-eclipse":"Sino do Eclipse","marinha-dos-sinos":"Marinha dos Sinos",
  "carro-do-prospector":"Carro do Prospector","extrator-de-resina":"Extrator de Resina","grua-dos-estratos":"Grua dos Estratos",
  "ponte-de-sal":"Ponte de Sal","termometro-das-dunas":"Termômetro das Dunas","coroa-salina":"Coroa Salina",
  "valvula-do-abismo":"Válvula do Abismo","prensa-de-cobre":"Prensa de Cobre","chamine-de-vapor":"Chaminé de Vapor",
  "mina-de-sal-ambar":"Mina de Sal Âmbar","fundicao-de-ambar":"Fundição de Âmbar",
  "prisma-rachado":"Prisma Rachado","observatorio-do-reflexo":"Observatório do Reflexo","vidraria-dos-espigoes":"Vidraria dos Espigões",
  "moinho-das-cinzas":"Moinho das Cinzas","cisterna-da-duna":"Cisterna da Duna","incensario-esquecido":"Incensário Esquecido",
  "torre-do-guincho":"Torre do Guincho","ponte-das-roldanas":"Ponte das Roldanas","galeria-do-veio":"Galeria do Veio",
  "prisma-de-cobre":"Prisma de Cobre","fornalha-de-cinzas":"Fornalha de Cinzas",
  "mesa-cartografa":"Mesa Cartógrafa","portal-dos-livros":"Portal dos Livros","prensa-das-folhas":"Prensa das Folhas",
  "fonte-de-lamelas":"Fonte de Lamelas","leque-micelial":"Leque Micelial","lampiao-de-esporos":"Lampião de Esporos",
  "arcada-das-raizes":"Arcada das Raízes","ninho-do-pendulo":"Ninho do Pêndulo","arvore-do-avesso":"Árvore do Avesso",
  "livro-micelial":"Livro Micelial","bosque-micelial":"Bosque Micelial",
  "catavento-da-tormenta":"Catavento da Tormenta","pluviometro-da-muralha":"Pluviômetro da Muralha","arco-dos-raios":"Arco dos Raios",
  "oraculo-de-nacar":"Oráculo de Nácar","arco-das-gorgonias":"Arco das Gorgônias","anfora-da-mare":"Ânfora da Maré",
  "biombo-dos-azougues":"Biombo dos Azougues","lustre-dos-prismas":"Lustre dos Prismas","camarim-esquecido":"Camarim Esquecido",
  "farol-da-tormenta":"Farol da Tormenta","espelho-de-nacar":"Espelho de Nácar",
  "espargidor-celeste":"Espargidor Celeste","prensa-do-pomar":"Prensa do Pomar","campanario-das-flores":"Campanário das Flores",
  "torre-de-vertebras":"Torre de Vértebras","costela-do-colosso":"Costela do Colosso","altar-das-escapulas":"Altar das Escápulas",
  "braseiro-da-cratera":"Braseiro da Cratera","olho-da-fumarola":"Olho da Fumarola","portal-de-obsidiana":"Portal de Obsidiana",
  "pomar-das-ossadas":"Pomar das Ossadas","ossario-rubro":"Ossário Rubro",
};

/** Sorteio puramente visual. A semente e a família de combate continuam intactas. */
export function subBiomaVisualWilddraw(campo:CampoPartidaWilddraw,bioma:string):SubBiomaVisualWilddraw|undefined{
  if(bioma!=="jardim"&&bioma!=="geada"&&bioma!=="eclipse"&&bioma!=="brejo-sinos"&&bioma!=="costa-afundada"&&bioma!=="mina-ambar"&&bioma!=="desfiladeiro-sal"&&bioma!=="forja-submersa"&&bioma!=="picos-vidro"&&bioma!=="deserto-cinza"&&bioma!=="falesias-cobre"&&bioma!=="biblioteca-viva"&&bioma!=="campo-esporos"&&bioma!=="bosque-invertido"&&bioma!=="bastilha-trovao"&&bioma!=="recife-madreperola"&&bioma!=="salao-espelhos"&&bioma!=="pomar-celeste"&&bioma!=="vale-ossadas"&&bioma!=="cratera-rubra")return undefined;
  const familia=bioma, a=campo.acaso;
  const hibrido=a(95001)<.075;
  const motivo=hibrido?(familia==="jardim"||familia==="geada"?"jardim-de-geada":familia==="costa-afundada"?"marinha-dos-sinos":familia==="mina-ambar"||familia==="desfiladeiro-sal"?"mina-de-sal-ambar":familia==="forja-submersa"?"fundicao-de-ambar":familia==="picos-vidro"||familia==="falesias-cobre"?"prisma-de-cobre":familia==="deserto-cinza"?"fornalha-de-cinzas":familia==="biblioteca-viva"||familia==="campo-esporos"?"livro-micelial":familia==="bosque-invertido"?"bosque-micelial":familia==="bastilha-trovao"?"farol-da-tormenta":familia==="recife-madreperola"||familia==="salao-espelhos"?"espelho-de-nacar":familia==="pomar-celeste"?"pomar-das-ossadas":familia==="vale-ossadas"||familia==="cratera-rubra"?"ossario-rubro":"sino-do-eclipse"):motivos[familia][Math.floor(a(95002)*motivos[familia].length)];
  const locais:LocalSubBiomaWilddraw[]=[];
  for(const [i,lado] of [-1,1].entries()){
    const escala=(i===0?1:.78)+a(95010+i)*.16;
    // A margem lateral tem paisagem sólida já existente, mas é inalcançável pelos peões.
    // Nunca inventamos colisões: cada footprint fica inteiramente além de x=0 ou x=28.
    const rx=.95*escala,ry=2.03*escala,x=lado<0?-rx-.12:28+rx+.12;
    const ordem=[4,7.5,11.2,14].map((_,j)=>[4,7.5,11.2,14][(j+Math.floor(a(95015+i)*4))%4]+(a(95025+i*4+j)-.5)*.48);
    const y=ordem.find(y=>[-rx,0,rx].every(dx=>[-ry,0,ry].every(dy=>{
      const px=x+dx,py=y+dy;
      return campo.solo(px,py,.2)===undefined&&(campo.aberto||Math.abs(campo.secao(px,py).banda)>campo.margem+.34);
    })));
    if(y!==undefined)locais.push({x,y,rx,ry,giro:(lado===-1?Math.PI/2:-Math.PI/2)+(a(95050+i)-.5)*.14,escala,secundario:i===1});
  }
  return {familia,motivo,hibrido,titulo:titulos[motivo],locais};
}

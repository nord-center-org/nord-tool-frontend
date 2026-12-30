import type {CampoPartidaWilddraw} from "./campoPartidaWilddraw.ts";
import {subBiomaVisualWilddraw,type FamiliaSubBiomaWilddraw,type SubBiomaVisualWilddraw} from "./subBiomasVisuaisWilddraw.ts";
import type {ClasseBestiario} from "./bestiarioJardim.ts";

type Ar={nome:string;tipo:"bruma"|"poeira"|"neve"|"esporos"|"embers"|"polen"|"mare"|"cristal";cor:string};
type Variante={flora:string;tom:string;clima:Ar};
const eco=(flora:string,tom:string,nome:string,tipo:Ar["tipo"],cor:string):Variante=>({flora,tom,clima:{nome,tipo,cor}});
// Variantes na mesma ordem dos motivos arquitetonicos do sub-bioma. Flora,
// fauna e ar compartilham o seed, mas cada qual usa uma trilha de sorteio propria.
const familias={
 jardim:[eco("Heras de orvalho","#829653","Bruma do claustro","bruma","#c9e4b8"),eco("Frondas de fruto dourado","#a5a653","Pólen dos selos","polen","#f1d783"),eco("Samambaias profundas","#516c44","Orvalho das ruínas","mare","#acd5c3")],
 geada:[eco("Pinheiros de geada","#bdd9dc","Nevasca mansa","neve","#e5f6ff"),eco("Brotações cristalinas","#72b4d0","Cristais ao vento","cristal","#a3f4ff"),eco("Coníferas azuladas","#688eb0","Névoa glacial","bruma","#bcdafb")],
 eclipse:[eco("Raízes de basalto","#68517c","Poeira astral","poeira","#ba9bcc"),eco("Flores das luas","#a98bb8","Fragmentos lunares","cristal","#ded0fa"),eco("Frondas de penumbra","#513b69","Véu da penumbra","bruma","#aa83bd")],
 "brejo-sinos":[eco("Juncos e raízes úmidas","#58794e","Bruma dos sinos","bruma","#a3bd8e"),eco("Taboas douradas","#a1a461","Esporos do pântano","esporos","#bdde86"),eco("Samambaias encharcadas","#366d59","Garoa do farol","mare","#a5d8c7")],
 "costa-afundada":[eco("Gramíneas salinas","#86956c","Brisa salgada","mare","#b7e4e2"),eco("Ervas dos naufrágios","#7c927b","Névoa costeira","bruma","#b5cbd9"),eco("Algas e conchas verdes","#6eae96","Luz de maré","cristal","#a8faf2")],
 "mina-ambar":[eco("Líquens de resina","#b69a53","Pó de âmbar","poeira","#ebbd73"),eco("Brotações fossilizadas","#a77450","Faíscas de resina","embers","#ffc479"),eco("Musgo dos estratos","#8c7a48","Bruma mineral","bruma","#cca984")],
 "desfiladeiro-sal":[eco("Crosta salina viva","#c9ab9b","Cristais de sal","cristal","#fff1dd"),eco("Ervas das dunas","#a79178","Vento salino","poeira","#e2ccba"),eco("Líquens de pedra branca","#d4c1aa","Névoa de sal","bruma","#ead8cf")],
 "forja-submersa":[eco("Algas ferruginosas","#75948b","Vapor das válvulas","bruma","#c4d9cf"),eco("Líquens de cobre","#a77d52","Faíscas da prensa","embers","#ffcb80"),eco("Musgo das caldeiras","#667d79","Gotas de vapor","mare","#9fe3e4")],
 "picos-vidro":[eco("Cristais e musgo azul","#9ed3dd","Fragmentos prismáticos","cristal","#cdffff"),eco("Coníferas de vidro","#7faec8","Neve do observatório","neve","#e3f3ff"),eco("Líquens dos espigões","#5f8da9","Bruma refletida","bruma","#b0d9f0")],
 "deserto-cinza":[eco("Ervas carbonizadas","#8b8277","Vento de cinzas","poeira","#d1bbb1"),eco("Brotações das cisternas","#817961","Pó das dunas","poeira","#d7bc9b"),eco("Líquens braseados","#806054","Brasas do incensário","embers","#f7af7e")],
 "falesias-cobre":[eco("Líquens de pátina","#6a9b81","Poeira de cobre","poeira","#dec39d"),eco("Ramagens dos guinchos","#a0956b","Bruma oxidada","bruma","#b2d6b8"),eco("Musgo de veio mineral","#9c795c","Faíscas do veio","embers","#ecb986")],
 "biblioteca-viva":[eco("Heras das estantes","#7b8e55","Pó de pergaminho","poeira","#e0cf9e"),eco("Frondas do portal","#a5a166","Pólen dos livros","polen","#e8d68f"),eco("Raízes de papel vivo","#67794e","Bruma do acervo","bruma","#c6d1a4")],
 "campo-esporos":[eco("Lamelas rosadas","#ba88b6","Esporos da fonte","esporos","#f0c6e5"),eco("Micélio violeta","#8c6fae","Névoa micelial","bruma","#c7a7df"),eco("Cogumelos luminosos","#c69bc8","Pólen dos lampiões","polen","#f7d2bb")],
 "bosque-invertido":[eco("Heras suspensas","#6f9986","Bruma das raízes","bruma","#b8e2cd"),eco("Frondas pendulares","#abc491","Pólen invertido","polen","#d9efac"),eco("Brotos do avesso","#4c8c79","Orvalho ascendente","mare","#a6dfd7")],
 "bastilha-trovao":[eco("Samambaias da muralha","#7289b2","Poeira da tormenta","poeira","#acbee1"),eco("Líquens encharcados","#8496ac","Garoa do pluviômetro","mare","#addcef"),eco("Brotos elétricos","#95b7cc","Faíscas dos raios","cristal","#d5e7ff")],
 "recife-madreperola":[eco("Corais de nácar","#d8bcb8","Luz de nácar","cristal","#f3ebee"),eco("Gorgônias rosadas","#d2a3b4","Brisa coralina","mare","#a9eadb"),eco("Algas das ânforas","#9db4a7","Névoa da maré","bruma","#c2e2e2")],
 "salao-espelhos":[eco("Líquens de azougue","#9985ba","Reflexos de azougue","cristal","#e1caed"),eco("Flores prismáticas","#c9a6c7","Pólen dos prismas","polen","#f5dfae"),eco("Heras de camarim","#7f668e","Véu dos espelhos","bruma","#c3a9d9")],
 "pomar-celeste":[eco("Brotações celestes","#a7bc77","Orvalho do pomar","mare","#d6efcc"),eco("Frutos dourados","#c5b769","Pólen da prensa","polen","#f4df87"),eco("Flores do campanário","#91b97d","Bruma floral","bruma","#d7eeb5")],
 "vale-ossadas":[eco("Líquens de vértebra","#b6ab83","Poeira fossilífera","poeira","#e6d2ad"),eco("Ervas das costelas","#a19161","Vento das ossadas","poeira","#c8b78d"),eco("Musgo das escápulas","#b4b18a","Bruma calcária","bruma","#e3d3b8")],
 "cratera-rubra":[eco("Líquens de obsidiana","#a06058","Brasas da cratera","embers","#ffab71"),eco("Brotos de fumarola","#af7964","Vapor rubro","bruma","#e9a493"),eco("Cristais vulcânicos","#995650","Cinzas de obsidiana","poeira","#dba095")],
} satisfies Record<FamiliaSubBiomaWilddraw,readonly [Variante,Variante,Variante]>;
const parceiros:Record<FamiliaSubBiomaWilddraw,FamiliaSubBiomaWilddraw>={jardim:"geada",geada:"jardim",eclipse:"brejo-sinos","brejo-sinos":"eclipse","costa-afundada":"brejo-sinos","mina-ambar":"desfiladeiro-sal","desfiladeiro-sal":"mina-ambar","forja-submersa":"mina-ambar","picos-vidro":"falesias-cobre","deserto-cinza":"forja-submersa","falesias-cobre":"picos-vidro","biblioteca-viva":"campo-esporos","campo-esporos":"biblioteca-viva","bosque-invertido":"campo-esporos","bastilha-trovao":"costa-afundada","recife-madreperola":"salao-espelhos","salao-espelhos":"recife-madreperola","pomar-celeste":"vale-ossadas","vale-ossadas":"cratera-rubra","cratera-rubra":"vale-ossadas"};
export type EcossistemaSubBiomaWilddraw={visual:SubBiomaVisualWilddraw;indice:number;flora:string;tom:string;tomSecundario?:string;familiaSecundaria?:FamiliaSubBiomaWilddraw;altura:number;forma:number;densidade:number;clima:Ar;faunaSimples:number;faunaForte:number};
const cache=new WeakMap<CampoPartidaWilddraw,Map<string,EcossistemaSubBiomaWilddraw>>();
export function ecossistemaSubBiomaWilddraw(campo:CampoPartidaWilddraw,bioma:string):EcossistemaSubBiomaWilddraw|undefined{
 let mapa=cache.get(campo);if(!mapa){mapa=new Map();cache.set(campo,mapa);}const anterior=mapa.get(bioma);if(anterior)return anterior;
 const visual=subBiomaVisualWilddraw(campo,bioma);if(!visual)return;const i=Math.floor(campo.acaso(95002)*3),p=familias[visual.familia][i],p2=familias[parceiros[visual.familia]][(i+1)%3];
 const perfil:EcossistemaSubBiomaWilddraw={visual,indice:i,flora:visual.hibrido?p.flora+" e "+p2.flora.toLowerCase():p.flora,tom:p.tom,tomSecundario:visual.hibrido?p2.tom:undefined,familiaSecundaria:visual.hibrido?parceiros[visual.familia]:undefined,altura:[.88,1,.94][i],forma:i,densidade:[.86,1,.73][i],clima:visual.hibrido?{...p2.clima,nome:p.clima.nome+" · "+p2.clima.nome.toLowerCase()}:p.clima,faunaSimples:i,faunaForte:(i+1)%3};mapa.set(bioma,perfil);return perfil;
}
/** Fauna continua exclusiva da familia. Dominancia nao elimina as variantes raras. */
export function varianteEcossistemaWilddraw(classe:ClasseBestiario,original:number,perfil:EcossistemaSubBiomaWilddraw|undefined,rng:()=>number){if(!perfil||(classe!=="simples"&&classe!=="forte"))return original;const preferida=classe==="simples"?perfil.faunaSimples:perfil.faunaForte,r=rng(),p=perfil.visual.hibrido?.43:.62,q=.86;return r<p?preferida:r<q?(preferida+1)%3:(preferida+2)%3;}

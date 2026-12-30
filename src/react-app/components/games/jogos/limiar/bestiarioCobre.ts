import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_COBRE=[
 {id:"cabra-da-beirada",nome:"Cabra da Beirada",classe:"simples",marca:"Cascos de escalada",descricao:"Os cascos fendidos se agarram a degraus estreitos, sob chifres retos e escuros."},
 {id:"percevejo-azinhavre",nome:"Percevejo de Azinhavre",classe:"simples",marca:"Escudo hexagonal",descricao:"As bordas verdes da carapaça contrastam com a placa cor de cobre."},
 {id:"andorinha-de-corda",nome:"Andorinha de Corda",classe:"simples",marca:"Cauda entrançada",descricao:"Cauda bifurcada, asas finas e nós presos às penas.",flutua:true},
 {id:"porco-espinho-de-patina",nome:"Porco-espinho de Pátina",classe:"forte",marca:"Espinhos lamelares",descricao:"Lâminas de cobre sobem em leque, do focinho baixo até a cauda."},
 {id:"lagarto-da-laje",nome:"Lagarto da Laje",classe:"forte",marca:"Ventosas nos dedos",descricao:"O ventre chato e os discos dos dedos deixam o lagarto se agarrar nas faces verticais."},
 {id:"burro-do-montacargas",nome:"Burro do Monta-cargas",classe:"forte",marca:"Alforjes suspensos",descricao:"Carrega duas cestas de minério e uma roldana no arreio."},
 {id:"vespa-do-cabo",nome:"Vespa do Cabo",classe:"distancia",marca:"Bainha do ferrão",descricao:"Pequenas lâminas em torno do ferrão se abrem de frente para a vítima.",flutua:true},
 {id:"condor-da-cornija",nome:"Condor da Cornija",classe:"elite",marca:"Pontas de cobre escurecido",descricao:"As asas abertas mostram penas longas de metal e um colar de lã pálida."},
 {id:"pastora-do-contrapeso",nome:"Pastora do Contrapeso",classe:"suporte",marca:"Prumos no cajado",descricao:"Três prumos acompanham o ritmo do cajado e fortalecem o grupo."},
 {id:"aranha-do-guindaste",nome:"Aranha do Guindaste",classe:"subchefe",marca:"Lança de madeira",descricao:"A lança presa ao corpo de seis pernas sustenta um gancho entre dois tambores."},
 {id:"tita-do-elevador",nome:"Titã do Elevador",classe:"chefe",marca:"Gaiola de carga no peito",descricao:"O gigante tem uma cabine entre as costelas e dois contrapesos nos ombros."},
] as const satisfies readonly FichaBestiario[];
export type IdMobCobre=(typeof BESTIARIO_COBRE)[number]["id"];

import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_RECIFE=[
 {id:"lesma-de-leque",nome:"Lesma de Leque",classe:"simples",marca:"Manto ondulado",descricao:"Os leques cor de rosa acompanham as dobras do manto rente ao chão."},
 {id:"eremita-de-nacre",nome:"Eremita de Nácar",classe:"simples",marca:"Concha nervurada",descricao:"Uma concha iridescente cobre o dorso; as pinças têm tamanhos diferentes."},
 {id:"sifao-de-vela",nome:"Sifão de Vela",classe:"simples",marca:"Vela rosada",descricao:"Sob a bóia azul pendem filamentos finos que acompanham a corrente.",flutua:true},
 {id:"ourico-abobada",nome:"Ouriço Abóbada",classe:"forte",marca:"Espinhos inclinados",descricao:"A abóbada mineral é sustentada por oito patas curtas."},
 {id:"moreia-de-porcelana",nome:"Moreia de Porcelana",classe:"forte",marca:"Louça manchada",descricao:"A moreia ergue a cabeça sobre o corpo enrolado como porcelana azul."},
 {id:"tartaruga-de-gorgonia",nome:"Tartaruga de Gorgônia",classe:"forte",marca:"Jardim no casco",descricao:"Ramos rosados nascem das placas arredondadas do casco."},
 {id:"raia-de-perolas",nome:"Raia de Pérolas",classe:"distancia",marca:"Fileiras de pérolas",descricao:"As pérolas ficam presas em fileiras sob as duas nadadeiras.",flutua:true},
 {id:"corcel-das-mares",nome:"Corcel das Marés",classe:"elite",marca:"Cauda em espiral",descricao:"Uma crista curta acompanha o focinho alongado e as costelas segmentadas.",flutua:true},
 {id:"anemona-do-canto",nome:"Anêmona do Canto",classe:"suporte",marca:"Corola luminosa",descricao:"As pontas claras da corola cercam o núcleo que sinaliza o reforço."},
 {id:"polvo-da-anfora",nome:"Polvo da Ânfora",classe:"subchefe",marca:"Ânfora quebrada",descricao:"O polvo se abriga numa peça de cerâmica rachada e mostra as ventosas dos tentáculos."},
 {id:"matriarca-do-recife",nome:"Matriarca do Recife",classe:"chefe",marca:"Concha em leque",descricao:"Uma pérola grande repousa entre as valvas sobre seis patas cobertas de coral."},
] as const satisfies readonly FichaBestiario[];
export type IdMobRecife=typeof BESTIARIO_RECIFE[number]["id"];
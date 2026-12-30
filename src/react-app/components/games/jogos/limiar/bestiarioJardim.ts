export const CLASSES_BESTIARIO={
  simples:"Simples",forte:"Forte",distancia:"À distância",elite:"Elite",
  suporte:"Suporte",subchefe:"Subchefe",chefe:"Chefe final",
} as const;
export type ClasseBestiario=keyof typeof CLASSES_BESTIARIO;
export type FichaBestiario={id:string;nome:string;classe:ClasseBestiario;porte?:number;flutua?:boolean;marca:string;descricao:string};
export const BESTIARIO_JARDIM=[
  {id:"broto",nome:"Broto Andarilho",classe:"simples",porte:.74,marca:"Coroa de folhas",descricao:"Uma raiz que tomou vida. Folhas largas e raízes finas dão a ele um perfil leve."},
  {id:"besouro",nome:"Besouro de Musgo",classe:"simples",porte:.86,marca:"Carapaça em duas placas",descricao:"A carapaça tem uma emenda dourada e seis patas baixas que se confundem com as raízes do jardim."},
  {id:"cao",nome:"Cão das Heras",classe:"simples",porte:1.08,marca:"Quadrúpede ágil",descricao:"Peito estreito, focinho comprido e espinhos de hera acompanham o dorso arqueado."},
  {id:"golem",nome:"Pedreiro Partido",classe:"forte",porte:1.75,marca:"Punhos de cantaria",descricao:"Blocos gastos das ruínas formam o corpo. A luz do núcleo vaza pelas juntas abertas."},
  {id:"javali",nome:"Javali de Cardo",classe:"forte",porte:1.41,marca:"Presas e crista espinhosa",descricao:"Baixo e largo, com presas curvas, placas de casca e uma crista de cardos secos."},
  {id:"mandragora",nome:"Mandrágora Anciã",classe:"forte",porte:1.62,marca:"Raízes em forma de garras",descricao:"Um tronco encurvado sustentado por raízes grossas, com braços de forquilha e fungos nos ombros."},
  {id:"mariposa",nome:"Mariposa de Esporos",classe:"distancia",porte:1.27,marca:"Asas claras e olhos nas pontas",descricao:"Asas membranosas marcam sua presença de longe. O abdômen reúne os esporos que ela lança."},
  {id:"guarda",nome:"Guarda da Hera",classe:"elite",porte:1.9,marca:"Elmo, escudo e manto",descricao:"Armadura escura, elmo com fendas e um escudo de bronze rachado. A hera toma só um dos ombros."},
  {id:"cantor",nome:"Cantor das Raízes",classe:"suporte",porte:1.47,marca:"Lanterna com três runas",descricao:"A lanterna distingue o suporte e indica reforços de velocidade, resistência ou força para os outros inimigos."},
  {id:"mantis",nome:"Louva-a-Deus do Claustro",classe:"subchefe",porte:2.16,marca:"Lâminas curvas e postura alta",descricao:"Quatro pernas sustentam um torso erguido. As duas foices de quitina desenham um arco acima da cabeça."},
  {id:"cervo",nome:"Cervo da Coroa Morta",classe:"chefe",porte:2.78,marca:"Galhada de ruína viva",descricao:"Um cervo colossal carrega pedras quebradas entre os galhos. O peito se abre ao redor de um coração âmbar."},
] as const satisfies readonly FichaBestiario[];
export type MobJardim=typeof BESTIARIO_JARDIM[number];
export type IdMobJardim=MobJardim["id"];

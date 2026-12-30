import { acasoWilddraw } from "./biomaProceduralWilddraw.ts";

const lugaresPorBioma:Record<string,readonly string[]>={
  jardim:["Pátio","Pórtico","Santuário","Pomar","Claustro","Viela","Jardim","Cripta"],
  geada:["Estufa","Mirante","Conservatório","Bastião","Pavilhão","Observatório","Passagem","Galeria"],
  eclipse:["Altar","Ossário","Câmara","Torre","Abóbada","Santuário","Pátio","Portão"],
  "brejo-sinos":["Campanário","Dique","Capela","Passarela","Brejo","Travessia","Margem","Ilhota"],
  "costa-afundada":["Cais","Farol","Ancoradouro","Doca","Atracadouro","Enseada","Quebra-mar","Recanto"],
  "mina-ambar":["Galeria","Escavação","Mina","Câmara","Túnel","Corredor","Gruta","Poço"],
  "desfiladeiro-sal":["Garganta","Escarpa","Arco","Barranco","Fenda","Planície","Desfiladeiro","Corredor"],
  "forja-submersa":["Caldeira","Fundição","Oficina","Forja","Duto","Casa","Coluna","Canal"],
  "picos-vidro":["Agulha","Crista","Mirante","Cume","Ponte","Geleira","Passo","Abismo"],
  "deserto-cinza":["Duna","Estrada","Marco","Oásis","Ruína","Torre","Campina","Travessia"],
  "falesias-cobre":["Falésia","Guincho","Ponte","Patamar","Trilha","Queda","Crista","Muralha"],
  "biblioteca-viva":["Arquivo","Estante","Átrio","Sala","Alcova","Escadaria","Pátio","Saguão"],
  "campo-esporos":["Clareira","Prado","Bosque","Colina","Campos","Cova","Várzea","Mirante"],
  "bosque-invertido":["Arvoredo","Copa","Sombra","Cânion","Câmara","Gruta","Passagem","Aldeia"],
  "bastilha-trovao":["Bastião","Vigia","Fortaleza","Torre","Guarita","Ponte","Pátio","Portão"],
  "recife-madreperola":["Arrecife","Enseada","Maré","Costa","Piscina","Abrigo","Arco","Gruta"],
  "salao-espelhos":["Salão","Corredor","Galeria","Câmara","Átrio","Alcova","Palácio","Escadaria"],
  "pomar-celeste":["Pomar","Terraço","Cascata","Pérgola","Jardim","Campina","Passarela","Quintal"],
  "vale-ossadas":["Vale","Ossário","Sepultura","Espinhaço","Monte","Ponte","Covil","Cripta"],
  "cratera-rubra":["Caldeirão","Cratera","Caldeira","Ravina","Garganta","Chaminé","Gargalo","Portal"],
};
const marcas:Record<string,readonly string[]>={
  jardim:["das Heras","do Arco Velho","das Raízes","dos Muros Perdidos"],
  geada:["do Inverno","do Vidro Gelado","das Flores de Gelo","da Neve Silenciosa"],
  eclipse:["da Lua Velada","dos Monólitos","da Luz Partida","das Sombras Longas"],
  "brejo-sinos":["dos Sinos Afogados","das Águas Escuras","do Junco"],
  "costa-afundada":["dos Cascos","da Maré Alta","da Baía Perdida"],
  "mina-ambar":["dos Veios Dourados","da Galeria Antiga","do Âmbar"],
  "desfiladeiro-sal":["das Lajes Brancas","do Sal Eterno","da Pedra Clara"],
  "forja-submersa":["das Caldeiras","do Ferro Afogado","da Fumaça Fria"],
  "picos-vidro":["das Agulhas Azuis","dos Cristais","do Vidro Partido"],
  "deserto-cinza":["das Dunas Cinzentas","do Vento Seco","da Torre Sepulta"],
  "falesias-cobre":["das Falésias","do Minério Rubro","das Tábuas Velhas"],
  "biblioteca-viva":["dos Tomos Verdes","das Estantes","das Páginas Vivas"],
  "campo-esporos":["dos Fungos Luminosos","dos Esporos","das Copas Úmidas","da Névoa Violeta"],
  "bosque-invertido":["das Raízes Suspensas","do Bosque Invertido","das Folhas Altas"],
  "bastilha-trovao":["do Trovão","da Torre Negra","da Tormenta"],
  "recife-madreperola":["das Conchas","dos Corais","da Madrepérola"],
  "salao-espelhos":["dos Reflexos","dos Portais Dourados","do Salão Partido"],
  "pomar-celeste":["da Cascata Alta","do Pomar","das Frutas Celestes"],
  "vale-ossadas":["das Ossadas","do Gigante Antigo","das Costelas Brancas"],
  "cratera-rubra":["da Brasa","da Cratera","da Pedra Rubra"],
};
const complementosDoBioma:Record<string,readonly string[]>={
  jardim:["entre as Videiras","da Pedra Verde","além da Fonte","do Sino Partido","sem Guardião"],
  geada:["sob o Granizo","da Última Vela","do Degelo","das Janelas Brancas","à Luz Fria"],
  eclipse:["sob a Lua Negra","dos Sete Sinos","além da Penumbra","da Coroa Oculta","da Noite sem Fim"],
  "brejo-sinos":["dos Juncos Baixos","da Lama Fria","sob a Névoa","dos Pregões Perdidos","da Última Badalada"],
  "costa-afundada":["dos Náufragos","de Porto Velho","da Corrente Fria","das Âncoras","da Espuma Cinzenta"],
  "mina-ambar":["do Filão Perdido","dos Mineiros","de Candeias","do Veio Quente","da Rocha de Mel"],
  "desfiladeiro-sal":["do Vento Branco","do Leito Seco","das Pedras Rachadas","da Maré Antiga","do Sol Pálido"],
  "forja-submersa":["do Fole Quieto","da Bigorna Negra","dos Dutos Fraturados","sob Pressão","da Cinza Molhada"],
  "picos-vidro":["da Vertigem","dos Estilhaços","da Face Azul","do Céu Branco","dos Gumes de Gelo"],
  "deserto-cinza":["dos Pés Perdidos","da Areia Fria","sob Cinzas","da Estrela Pálida","da Seca Longa"],
  "falesias-cobre":["do Elevador Antigo","sobre o Vazio","dos Cabos de Ferro","do Horizonte Rubro","do Corte Fundo"],
  "biblioteca-viva":["dos Manuscritos","da Tinta Verde","das Letras Soterradas","das Raízes Letradas","do Último Leitor"],
  "campo-esporos":["das Sombras de Fungos","da Chuva de Esporos","das Copas Roxas","dos Fungos de Vidro","da Névoa Doce"],
  "bosque-invertido":["do Céu Soterrado","da Semente Alta","das Folhas ao Avesso","dos Troncos Pendentes","do Chão Distante"],
  "bastilha-trovao":["da Centelha","da Guarda da Chuva","dos Raios Brancos","da Bandeira Queimada","da Luz Súbita"],
  "recife-madreperola":["da Maré Clara","dos Jardins Submersos","das Pérolas Vazias","da Barca de Sal","da Espuma Rosa"],
  "salao-espelhos":["dos Dois Rostos","da Luz Dobrada","sem Reflexo","das Molduras Vazias","dos Espelhos Cegos"],
  "pomar-celeste":["dos Frutos Verdes","da Chuva Alta","das Sementes de Luz","do Vento Doce","entre as Nuvens"],
  "vale-ossadas":["da Besta Sepulta","dos Corvos","da Areia de Osso","dos Gigantes Mortos","do Crânio Quebrado"],
  "cratera-rubra":["da Pedra em Brasa","das Cinzas Vivas","da Rocha Incandescente","do Gume Negro","das Fendas Fumegantes"],
};

export function nomeCapituloWilddraw(bioma:string,semente:number){
  const grupo=[...(marcas[bioma]??marcas.jardim),...(complementosDoBioma[bioma]??complementosDoBioma.jardim)];
  const lugares=lugaresPorBioma[bioma]??lugaresPorBioma.jardim;
  const tempero=[...bioma].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,17);
  const r=acasoWilddraw(semente^tempero^0x47ca2bd3);
  // A progressão percorre os 8 tipos de lugar, mesmo que a semente dos
  // próximos terrenos preserve um padrão nos bits mais altos.
  const pos=((semente^tempero)>>>0)%lugares.length;
  const lugar=lugares[pos], complementos=grupo.filter(c=>!c.toLocaleLowerCase("pt-BR").includes(lugar.toLocaleLowerCase("pt-BR")));
  const escolhas=complementos.length?complementos:grupo;
  return lugar+" "+escolhas[Math.floor(r()*escolhas.length)];
}

export function gerarAmostrasNomesWilddraw(bioma:string,semente:number,anteriores:readonly string[]=[]){
  const r=acasoWilddraw(semente);
  const vistos=new Set(anteriores), tipos=new Set<string>(), finais=new Set<string>(), amostras:string[]=[];
  for(let i=0;amostras.length<6&&i<320;i++){
    const nome=nomeCapituloWilddraw(bioma,Math.floor(r()*0x100000000)), tipo=nome.split(" ")[0];
    const final=nome.slice(tipo.length+1);
    if(tipos.has(tipo)||vistos.has(nome)||(i<250&&finais.has(final)))continue;
    tipos.add(tipo);vistos.add(nome);finais.add(final);amostras.push(nome);
  }
  return amostras;
}

export const formatarCapituloWilddraw=(andar:number)=>String(andar).padStart(2,"0");

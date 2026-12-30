export type TipoCampoWilddraw="claustro"|"riacho"|"desfiladeiro"|"terraços";
type MarcoCampo="arcada"|"estufa"|"obeliscos"|"sinos"|"nau"|"mina"|"arcoSal"|"caldeira"|"vidro"|"torreCinza"|"elevador"|"estantes"|"fungos"|"raizes"|"bastilha"|"coral"|"espelhos"|"pomar"|"ossadas"|"cratera";
type Perfil={
  terra:string;musgo:string;pedra:string;mort:string;agua:string;brilho:string;
  folhas:readonly [string,string,string];luz:string;marco:MarcoCampo;piso:string;
  traçados:readonly TipoCampoWilddraw[];
  aguaTipo:"rio"|"gelo"|"magma"|"poeira";
};
function perfil(marco:MarcoCampo,piso:string,traçados:readonly TipoCampoWilddraw[],tons:readonly [string,string,string,string,string,string,string,string,string,string],aguaTipo:Perfil["aguaTipo"]="rio"):Perfil{
  const [terra,musgo,pedra,mort,agua,brilho,baixo,medio,alto,luz]=tons;
  return {marco,piso,traçados,terra,musgo,pedra,mort,agua,brilho,folhas:[baixo,medio,alto],luz,aguaTipo};
}
export const PERFIS_CAMPO_WILDDRAW={
  jardim:perfil("arcada","Lajes antigas e musgo",["claustro","riacho","terraços"],["#5d6533","#808e3f","#b5a58a","#555040","#146764","#7fcfbd","#526739","#6f793e","#333e2a","#fae4a8"]),
  geada:perfil("estufa","Vidro gelado e pedra úmida",["terraços","riacho","desfiladeiro"],["#506171","#a0b8c3","#a1b5be","#4f6476","#284f72","#a5d8ff","#3d6271","#638d94","#4c657a","#c9edff"],"gelo"),
  eclipse:perfil("obeliscos","Pedra violeta e runas",["claustro","desfiladeiro","riacho"],["#4a3e4f","#69607b","#947f9f","#3e3453","#3b2c63","#a17cc2","#545069","#706076","#46364e","#e6a6d9"]),
  "brejo-sinos":perfil("sinos","Madeira antiga e brejo",["riacho","terraços","riacho"],["#464e35","#68764a","#8c7758","#393e31","#203f37","#76b89b","#293b2d","#4d6946","#6b7845","#d9c280"]),
  "costa-afundada":perfil("nau","Areia molhada e casco de carvalho",["riacho","terraços","desfiladeiro"],["#837a55","#98956d","#b2ac92","#3e5758","#176072","#7accd6","#455e57","#50716c","#65867c","#ffe3ac"]),
  "mina-ambar":perfil("mina","Cascalho e trilhos de mina",["desfiladeiro","terraços","claustro"],["#66513d","#896747","#bd9568","#4d382e","#593e2a","#e69b42","#6f4a30","#885737","#aa6a38","#ffc35b"],"poeira"),
  "desfiladeiro-sal":perfil("arcoSal","Lajes claras e crostas de sal",["desfiladeiro","terraços","claustro"],["#9a8279","#b69d91","#e2d2c0","#65585c","#6d6e84","#c3d1e0","#8d8079","#aa968c","#c1afa0","#fff1d5"],"poeira"),
  "forja-submersa":perfil("caldeira","Metal oxidado e canais",["riacho","terraços","desfiladeiro"],["#455457","#677573","#929787","#363e42","#285d64","#6cadad","#526565","#667575","#7c8575","#ffb46e"]),
  "picos-vidro":perfil("vidro","Gelo azul e cristal",["desfiladeiro","terraços","riacho"],["#587286","#8cabc6","#c2d7e7","#43586b","#254b71","#8bdfef","#476b8a","#5893aa","#90bfd4","#c8fbff"],"gelo"),
  "deserto-cinza":perfil("torreCinza","Cinzas e lajes escurecidas",["claustro","desfiladeiro","terraços"],["#68605b","#898078","#aca097","#4a4146","#442f3d","#9b6476","#595353","#776d69","#948277","#ddbaa2"],"poeira"),
  "falesias-cobre":perfil("elevador","Estratos de cobre e vigas de madeira",["terraços","desfiladeiro","riacho"],["#82543d","#ac7656","#bc8c66","#4b342f","#525952","#8ae0b5","#5b6956","#799472","#ad965f","#f6bd86"]),
  "biblioteca-viva":perfil("estantes","Piso de átrio, raízes e madeira",["claustro","terraços","riacho"],["#625844","#82764d","#b1a581","#4a453c","#43594d","#a6b777","#4b5743","#626d46","#7c7545","#ffe09a"]),
  "campo-esporos":perfil("fungos","Solo úmido e colônias de fungos",["claustro","riacho","terraços"],["#5c4d66","#8c6385","#9a839b","#47384e","#3d486d","#bd9ebd","#6c5575","#9d6b98","#b983aa","#ffd0e4"]),
  "bosque-invertido":perfil("raizes","Raízes grossas e troncos entrelaçados",["terraços","desfiladeiro","claustro"],["#476355","#6c8668","#a0987b","#38544b","#2e6865","#a0ddba","#355449","#58795a","#7d9364","#ddedaa"]),
  "bastilha-trovao":perfil("bastilha","Basalto molhado e estruturas de ferro",["desfiladeiro","claustro","terraços"],["#414d65","#566680","#8189a1","#343d58","#303967","#99b2f6","#3c455e","#4f5a78","#64728f","#d2e5ff"]),
  "recife-madreperola":perfil("coral","Conchas, calcário e corais",["riacho","terraços","riacho"],["#8c8f7c","#a7a68d","#ddc6b4","#475e66","#1c7080","#91e1d4","#b77c85","#da9ea4","#e4beb3","#ffe3e0"]),
  "salao-espelhos":perfil("espelhos","Piso polido e molduras douradas",["claustro","terraços","desfiladeiro"],["#686176","#8d8295","#c4b5b7","#50465d","#493d65","#baa8e5","#735c76","#8b738f","#ab8faa","#ffdfaa"]),
  "pomar-celeste":perfil("pomar","Terraços cultivados e cascatas",["terraços","riacho","claustro"],["#697449","#96a372","#b5aa80","#4b573d","#438184","#c6eadf","#53734e","#88a66e","#a8b87c","#fff0ae"]),
  "vale-ossadas":perfil("ossadas","Areia seca e ossos fósseis",["claustro","desfiladeiro","terraços"],["#927758","#af956e","#ccb795","#634d3c","#69483b","#c68e6e","#7b6952","#9a8364","#ad9376","#fff0c7"],"poeira"),
  "cratera-rubra":perfil("cratera","Basalto negro e lava",["desfiladeiro","riacho","terraços"],["#503e41","#775048","#946967","#3d2b32","#7a2517","#ff9261","#584042","#74434b","#906055","#ffad76"],"magma"),
} as const;
export const perfilCampoWilddraw=(bioma:string):Perfil=>Object.prototype.hasOwnProperty.call(PERFIS_CAMPO_WILDDRAW,bioma)
  ?PERFIS_CAMPO_WILDDRAW[bioma as keyof typeof PERFIS_CAMPO_WILDDRAW]:PERFIS_CAMPO_WILDDRAW.jardim;

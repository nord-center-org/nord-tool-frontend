import type {CapituloWilddraw} from "./campanhaWilddraw.ts";
import {nomeDoCapituloSalvoWilddraw} from "./campanhaWilddraw.ts";
import {BIOMAS_WILDDRAW,type BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
import {FICHAS_BESTIARIO} from "./catalogosBestiario.ts";
import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";
import {criarObjetivoCapituloWilddraw,resumoCapituloObjetivoWilddraw} from "../../../../utils/games/objetivoCapituloWilddraw.ts";

/** Dados estritamente narrativos. O motor, campanha, sementes e recompensas não os consultam. */
export const ORIGENS_WILDDRAW=[
 {id:"vigia",nome:"Vigia exilado",brasao:"torre",resumo:"Perdeu sua ordem ao testemunhar o primeiro portal se partir.",voz:"Você conhece o peso de juramentos quebrados. A fenda repete a marca da sua antiga ordem."},
 {id:"cartografo",nome:"Cartógrafo do Véu",brasao:"bussola",resumo:"Desenhou caminhos que os mapas comuns não podiam mostrar.",voz:"Nos seus mapas, esta passagem deveria estar fechada. Alguém deslocou a fronteira entre os mundos."},
 {id:"descendente",nome:"Descendente das ruínas",brasao:"folha",resumo:"Cresceu entre vestígios de uma civilização cujo nome se perdeu.",voz:"As inscrições lembram histórias contadas na sua infância. Não eram lendas, eram avisos."},
 {id:"peregrino",nome:"Peregrino sem reino",brasao:"lanterna",resumo:"Viajou por reinos distantes protegendo quem não tinha onde voltar.",voz:"Você já viu aldeias desaparecerem. Desta vez, há alguém do outro lado esperando que a passagem retorne."},
] as const;
export type OrigemWilddraw=typeof ORIGENS_WILDDRAW[number]["id"];
export type EscolhaArcoWilddraw="selar"|"investigar";
export type DiarioWilddraw={origem?:OrigemWilddraw;arcosLidos:number[];capitulosLidos:number[];capitulosPulados:number[];fechosLidos:number[];pistas:number[];decisoes:Record<string,EscolhaArcoWilddraw>};
type StorageNarrativa=Pick<Storage,"getItem"|"setItem">|null|undefined;
const vazio=():DiarioWilddraw=>({arcosLidos:[],capitulosLidos:[],capitulosPulados:[],fechosLidos:[],pistas:[],decisoes:{}});
const chave=(dono:number|undefined,raiz:number)=>`@NordGames:wilddraw:diario-v1:${dono??"visitante"}:${raiz>>>0}`;
const validoPositivo=(n:unknown):n is number=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=1;
const origemValida=(x:unknown):x is OrigemWilddraw=>ORIGENS_WILDDRAW.some(o=>o.id===x);
const escolhaValida=(x:unknown):x is EscolhaArcoWilddraw=>x==="selar"||x==="investigar";
function normalizar(valor:unknown):DiarioWilddraw{
 if(!valor||typeof valor!=="object")return vazio();
 const v=valor as Partial<DiarioWilddraw>,decisoes:DiarioWilddraw["decisoes"]={};
 if(v.decisoes&&typeof v.decisoes==="object")for(const [n,x] of Object.entries(v.decisoes))if(validoPositivo(Number(n))&&escolhaValida(x))decisoes[n]=x;
 const ids=(a:unknown)=>Array.isArray(a)?[...new Set(a.filter(validoPositivo))].sort((x,y)=>x-y):[];
 return {origem:origemValida(v.origem)?v.origem:undefined,arcosLidos:ids(v.arcosLidos),capitulosLidos:ids(v.capitulosLidos),capitulosPulados:ids(v.capitulosPulados),fechosLidos:ids(v.fechosLidos),pistas:ids(v.pistas),decisoes};
}
export function lerDiarioWilddraw(storage:StorageNarrativa,dono:number|undefined,raiz:number):DiarioWilddraw{
 if(!dono||!storage)return vazio();
 try{return normalizar(JSON.parse(storage.getItem(chave(dono,raiz))??"null"));}catch{return vazio();}
}
export function salvarDiarioWilddraw(storage:StorageNarrativa,dono:number|undefined,raiz:number,diario:DiarioWilddraw):DiarioWilddraw{
 const local=normalizar(diario),salvo=lerDiarioWilddraw(storage,dono,raiz);
 const novo:DiarioWilddraw={origem:salvo.origem??local.origem,arcosLidos:[...new Set([...salvo.arcosLidos,...local.arcosLidos])].sort((a,b)=>a-b),
   capitulosLidos:[...new Set([...salvo.capitulosLidos,...local.capitulosLidos])].sort((a,b)=>a-b),
   capitulosPulados:[...new Set([...salvo.capitulosPulados,...local.capitulosPulados])].sort((a,b)=>a-b),
   fechosLidos:[...new Set([...salvo.fechosLidos,...local.fechosLidos])].sort((a,b)=>a-b),
   pistas:[...new Set([...salvo.pistas,...local.pistas])].sort((a,b)=>a-b),decisoes:{...local.decisoes,...salvo.decisoes}};
 if(dono&&storage)try{storage.setItem(chave(dono,raiz),JSON.stringify(novo));}catch{/* continua em memória */}
 return novo;
}
export function escolherOrigemWilddraw(diario:DiarioWilddraw,origem:OrigemWilddraw):DiarioWilddraw{
 return origemValida(origem)&&!diario.origem?{...diario,origem}:diario;
}
export function lembrarArcoWilddraw(d:DiarioWilddraw,arco:number):DiarioWilddraw{
 return validoPositivo(arco)&&!d.arcosLidos.includes(arco)?{...d,arcosLidos:[...d.arcosLidos,arco]}:d;
}
export function revelarPistaWilddraw(d:DiarioWilddraw,capitulo:number):DiarioWilddraw{
 return validoPositivo(capitulo)&&!d.pistas.includes(capitulo)?{...d,pistas:[...d.pistas,capitulo]}:d;
}
function misturar(a:number,b:number,c=0){
 let x=(a^Math.imul((b>>>0)+1,0x9e3779b1)^Math.imul(c+1,0x85ebca77))>>>0;
 x^=x>>>16;x=Math.imul(x,0x7feb352d)>>>0;x^=x>>>15;x=Math.imul(x,0x846ca68b)>>>0;return (x^(x>>>16))>>>0;
}
const ARCOS=[
 {nome:"O Juramento Partido",misterio:"A ruptura repete um selo que não deveria existir em mais de um mundo.",sinal:"o selo incompleto",fim:"descobrir quem dividiu o primeiro selo"},
 {nome:"Ecos do Outro Lado",misterio:"Os portais transmitem vozes de pessoas que nunca atravessaram.",sinal:"o eco sem dono",fim:"identificar a voz que pede passagem"},
 {nome:"A Coroa do Vazio",misterio:"Cada guardião recebe a mesma ordem, escrita por uma mão desconhecida.",sinal:"a coroa rachada",fim:"interromper a ordem que prende os guardiões"},
 {nome:"O Mapa que Sangra",misterio:"O traçado das fendas muda sempre que um novo nome surge no mapa.",sinal:"o mapa ferido",fim:"descobrir o nome oculto entre os traçados"},
 {nome:"Cinzas do Primeiro Véu",misterio:"Restos de uma passagem antiga apontam para uma travessia deliberada.",sinal:"a cinza em espiral",fim:"reconstruir o caminho antes que desapareça"},
 {nome:"A Vigília das Sete Portas",misterio:"Uma série de portais abre na ordem de uma vigília esquecida.",sinal:"o círculo de sete marcas",fim:"romper a sequência das portas"},
 {nome:"As Palavras Sepultadas",misterio:"Os guardiões esquecem a própria origem enquanto obedecem à corrupção.",sinal:"o nome riscado",fim:"recuperar a lembrança que resta"},
 {nome:"O Amanhã dos Mortos",misterio:"O mundo do outro lado começa a se lembrar de um futuro que nunca aconteceu.",sinal:"o relógio invertido",fim:"separar o futuro falso da travessia real"},
] as const;
export type ArcoWilddraw={numero:number;inicio:number;fim:number;etapa:number;duracao:number;nome:string;misterio:string;sinal:string;fimNarrativo:string};
/** Blocos de 18 capítulos, com três arcos de tamanho variável. Acesso O(1), inclusive em capítulos altos. */
export function arcoDoCapituloWilddraw(raiz:number,capitulo:number):ArcoWilddraw{
 const n=validoPositivo(capitulo)?capitulo:1,bloco=Math.floor((n-1)/18),offset=(n-1)%18;
 const a=4+misturar(raiz,bloco,11)%5,b=4+misturar(raiz,bloco,12)%(Math.min(8,14-a)-3),c=18-a-b;
 const duracoes=[a,b,c],indice=offset<a?0:offset<a+b?1:2,antes=indice===0?0:indice===1?a:a+b;
 const numero=bloco*3+indice+1,inicio=bloco*18+antes+1,fim=Math.min(Number.MAX_SAFE_INTEGER,inicio+duracoes[indice]-1);
 const tema=ARCOS[bloco===0&&indice===0?0:(misturar(raiz,bloco,99)+indice)%ARCOS.length];
 return {numero,inicio,fim,etapa:n-inicio+1,duracao:fim-inicio+1,nome:tema.nome,misterio:tema.misterio,sinal:tema.sinal,fimNarrativo:tema.fim};
}
export function decidirArcoWilddraw(d:DiarioWilddraw,raiz:number,capituloFecho:number,progresso:number,escolha:EscolhaArcoWilddraw):DiarioWilddraw{
 const arco=arcoDoCapituloWilddraw(raiz,capituloFecho);
 if(!escolhaValida(escolha)||!validoPositivo(progresso)||progresso<=arco.fim||capituloFecho!==arco.fim||d.decisoes[arco.numero])return d;
 return {...d,decisoes:{...d.decisoes,[arco.numero]:escolha}};
}
type MundoNarrativo={aliado:string;titulo:string;guardiao:string;motivo:string;pista:string;pedido:string;simbolo:"folha"|"gelo"|"sino"|"ruina"|"mar"|"gema"|"fogo"|"livro"|"fungo"|"raio"|"espelho"|"osso"};
const mundo=(aliado:string,titulo:string,guardiao:string,motivo:string,pista:string,pedido:string,simbolo:MundoNarrativo["simbolo"]):MundoNarrativo=>({aliado,titulo,guardiao,motivo,pista,pedido,simbolo});
export const MUNDOS_NARRATIVOS_WILDDRAW:Readonly<Record<BiomaLimiar,MundoNarrativo>>={
 jardim:mundo("Eira Valefolha","zeladora das ruínas","Sentinela das Heras","As raízes crescem para dentro de um arco que antes não levava a lugar algum.","Uma muda brota de pedra onde o selo da passagem foi gravado duas vezes.","Proteja o último caminho do jardim e alcance a Sentinela.", "folha"),
 geada:mundo("Bran Vidral","artífice das estufas","Vigia das Estufas","A neve forma desenhos que se movem contra o vento.","Entre dois vidros congelados está presa uma sombra que não pertence a este reino.","Resista ao frio e alcance o guardião das estufas.", "gelo"),
 eclipse:mundo("Neris Véu-Cinzento","leitora dos monólitos","Custódio do Eclipse","As sombras projetam uma segunda noite quando os portais abrem.","O monólito central tem uma inscrição legível apenas quando a luz se apaga.","Atravesse a penumbra e enfrente o custódio corrompido.", "ruina"),
 "brejo-sinos":mundo("Ivo dos Badalos","barqueiro e sineiro","Guardião dos Sinos","Os sinos chamam viajantes que não se encontram nas margens.","Uma corda sem badalo vibra na direção de uma passagem fechada.","Siga os sinos, sobreviva ao brejo e confronte o guardião.", "sino"),
 "costa-afundada":mundo("Mara Salmar","capitã das marés","Vigia do Naufrágio","O mar devolve peças de navios que ainda não foram construídos.","Uma bússola quebrada aponta para um reflexo impossível no casco partido.","Atravesse as ruínas marítimas e alcance o vigia.", "mar"),
 "mina-ambar":mundo("Torin Âmbar","lapidador das galerias","Mestre das Profundezas","Cristais registram vozes que não foram pronunciadas na mina.","A mesma marca de portal reaparece gravada nos trilhos e no âmbar.","Repila as hordas nas galerias e encontre o mestre corrompido.", "gema"),
 "desfiladeiro-sal":mundo("Sira do Assobio","guia das ravinas","Vigia do Desfiladeiro","O vento repete o nome dos viajantes antes de sua chegada.","Um arco erodido guarda uma marca de outro reino entre as crostas de sal.","Sobreviva às ravinas e derrote seu vigia.", "ruina"),
 "forja-submersa":mundo("Daro Folegrave","mestre das caldeiras","Sentinela da Forja","A água ferve em torno de máquinas apagadas desde a ruína.","Uma válvula marcada com runas abre para uma câmara sem paredes.","Suporte o calor, atravesse a forja e alcance o sentinela.", "fogo"),
 "picos-vidro":mundo("Vela do Prisma","talhadora de vidro","Guardião dos Espigões","Os cristais refletem paisagens que não existem ao redor.","Um fragmento reflete um guardião ainda livre da corrupção.","Vença as ameaças nos picos e confronte seu guardião.", "gema"),
 "deserto-cinza":mundo("Samir Cinzaviva","guardador das histórias","Vigia da Torre Enterrada","As cinzas se movem como se recordassem passos que já sumiram.","A areia recobre e revela a mesma inscrição a cada sopro.","Resista às hordas da cinza e alcance a torre.", "fogo"),
 "falesias-cobre":mundo("Helma da Cornija","mestra dos contrapesos","Custódio das Falésias","A corda dos elevadores se estende para um vazio que não tem profundidade.","Um gancho carrega uma chave de metal que não se conhece neste reino.","Vença a travessia e enfrente o custódio das alturas.", "gema"),
 "biblioteca-viva":mundo("Ari dos Fólios","arquivista das raízes","Guardião do Arquivo","Livros acrescentam páginas todas as vezes que um portal se rompe.","Uma anotação na margem descreve a chegada do viajante antes que ela acontecesse.","Proteja a memória do arquivo enfrentando seu guardião.", "livro"),
 "campo-esporos":mundo("Mila Micélio","curandeira das copas","Vigia da Catedral Fúngica","Os cogumelos crescem em círculos que imitam os portais.","Uma trama de micélio reproduz a ordem de abertura das fendas.","Sobreviva ao campo e confronte o vigia da catedral.", "fungo"),
 "bosque-invertido":mundo("Orun Raizalta","andarilho das copas","Ancião do Bosque","Raízes suspensas procuram terra em mundos que já se separaram.","Uma semente cai para cima na direção da ruptura.","Atravesse o bosque e liberte seu ancião da corrupção.", "folha"),
 "bastilha-trovao":mundo("Runa Calhaviva","engenheira do trovão","Regente da Bastilha","O trovão chega antes dos relâmpagos e repete um chamado antigo.","O para-raios apagado vibra sempre que uma fenda se abre.","Sobreviva à tempestade e confronte o regente.", "raio"),
 "recife-madreperola":mundo("Luma Nácar","zeladora do coral","Matriarca do Recife","As conchas guardam ecos de mares de outros reinos.","Uma pérola exibe a marca de uma passagem quando submersa.","Vença as criaturas do recife e alcance a matriarca.", "mar"),
 "salao-espelhos":mundo("Éloi Azougue","zelador da galeria","Vigia dos Espelhos","Os reflexos deixam os corpos antes de os viajantes moverem um pé.","Um espelho reflete a passagem fechada e aberta ao mesmo tempo.","Atravesse a galeria e confronte seu vigia.", "espelho"),
 "pomar-celeste":mundo("Nara Marmeleiro","jardineira dos terraços","Custódio do Aqueduto","As águas sobem para árvores que crescem em outro céu.","Uma folha carrega a sombra de um fruto que ainda não nasceu.","Vença as ameaças nos terraços e alcance seu custódio.", "folha"),
 "vale-ossadas":mundo("Bram do Ossário","arqueólogo do leito seco","Colosso das Ossadas","Os ossos repetem o contorno de criaturas que ainda estão vivas.","Uma costela tem inscrições iguais às runas descobertas em outro mundo.","Enfrente as hordas do vale e alcance o colosso.", "osso"),
 "cratera-rubra":mundo("Zara Fumarola","forjadora da escória","Ancião da Cratera","As chamas da caldeira repetem o desenho de um portal antigo.","Uma pedra incandescente permanece fria ao toque e mostra uma marca impossível.","Vença as ondas da cratera e confronte o ancião.", "fogo"),
};
/** Marca leitura ou dispensa apenas após a ação explícita no livro. X não registra nada. */
export function lembrarCapituloWilddraw(d:DiarioWilddraw,c:CapituloWilddraw,acao:"ler"|"pular"){
 if(!validoPositivo(c.capitulo))return d;
 const chave=acao==="ler"?"capitulosLidos":"capitulosPulados";
 return lembrarArcoWilddraw(d[chave].includes(c.capitulo)?d:{...d,[chave]:[...d[chave],c.capitulo]},arcoDoCapituloWilddraw(c.raiz,c.capitulo).numero);
}
/** O mapa é o mesmo usado por iniciarAndar: no terreno procedural, só lagos são preservados, portanto não há barreiras de pedra adicionais. */
export function objetivoNarrativoWilddraw(c:CapituloWilddraw){
 const mapa=mapaDaPartidaWilddraw({sementeTerreno:c.raiz,andar:c.capitulo,andarCenario:c.capitulo,bioma:c.bioma,campoWilddraw:true,qualidadeCampoV2:c.qualidadeCampoV2});
 const pontos=mapa?.pontos??Array.from({length:240},(_,i)=>({x:2+(i%20)*1.23,y:2+Math.floor(i/20)*1.24}));
 const obj=criarObjetivoCapituloWilddraw(c.capitulo,c.raiz,c.bioma,{centro:mapa?.centro??{x:14,y:9},pontos,livre:p=>!mapa||mapa.anda(p.x,p.y,.50)},c.objetivosBiomaV1);
 const resumo=resumoCapituloObjetivoWilddraw(obj,0);
 return {tipo:obj.tipo,titulo:obj.titulo,objeto:obj.objeto,quantidade:obj.alvos.length,tarefa:resumo.tarefa,contador:resumo.contador,...(resumo.formato?{formato:resumo.formato}:{})};
}
/** O encerramento só existe se o capítulo seguinte estiver efetivamente liberado. */
export function fechoCapituloWilddraw(c:CapituloWilddraw,ultimo:number,d:DiarioWilddraw){
 if(!validoPositivo(c.capitulo)||!validoPositivo(ultimo)||c.capitulo>=ultimo)return undefined;
 const m=MUNDOS_NARRATIVOS_WILDDRAW[c.bioma],a=arcoDoCapituloWilddraw(c.raiz,c.capitulo);
 const objetivo=objetivoNarrativoWilddraw(c);
 const chefe=FICHAS_BESTIARIO[c.bioma]?.find(f=>f.classe==="chefe")?.nome??m.guardiao;
 const consequencia=objetivo.tipo==="resgate"?`${objetivo.objeto} foram libertados e puderam atravessar em segurança.`:objetivo.tipo==="defesa"?`A defesa de ${objetivo.objeto} foi concluída.`:objetivo.tipo==="exploracao"?`${objetivo.objeto} foram alcançados e o caminho foi revelado.`:"A horda foi vencida e a travessia finalmente se abriu.";
 return {capitulo:c.capitulo,bioma:c.bioma,aliado:m.aliado,chefe,objetivo,arco:a,novo:!d.fechosLidos.includes(c.capitulo),final:a.fim===c.capitulo,
 texto:`${m.aliado} observa o portal perder o brilho hostil. ${consequencia} Após a queda de ${chefe}, a passagem respondeu ao juramento do viajante.`,
 pista:a.fim===c.capitulo?`O fragmento do arco está livre. Agora é possível decidir como lidar com ${a.sinal}.`:`A margem da fenda revelou ${a.sinal}. O próximo mundo guarda outra parte da resposta.`};
}
export function lembrarFechoWilddraw(d:DiarioWilddraw,c:CapituloWilddraw,ultimo:number){
 return fechoCapituloWilddraw(c,ultimo,d)&&!d.fechosLidos.includes(c.capitulo)?{...d,fechosLidos:[...d.fechosLidos,c.capitulo]}:d;
}
const etapas=[
 "Um primeiro sinal do rompimento apareceu. O portal precisa ser alcançado antes que sua borda se desfaça.",
 "As pistas se conectam. Há uma ordem por trás das criaturas que cercam a passagem.",
 "A corrupção se espalha. O caminho até o guardião está cada vez mais estreito.",
] as const;
export function historiaCapituloWilddraw(c:CapituloWilddraw,nome:string,diario:DiarioWilddraw,capitulos:readonly CapituloWilddraw[]=[]){
 const arco=arcoDoCapituloWilddraw(c.raiz,c.capitulo),base=MUNDOS_NARRATIVOS_WILDDRAW[c.bioma]??MUNDOS_NARRATIVOS_WILDDRAW.jardim;
 const fichas=FICHAS_BESTIARIO[c.bioma],guardiao=fichas?.find(f=>f.classe==="chefe")?.nome??base.guardiao,subchefe=fichas?.find(f=>f.classe==="subchefe")?.nome;
 const m={...base,guardiao},missao=objetivoNarrativoWilddraw(c);
 const bioma=BIOMAS_WILDDRAW.find(b=>b.id===c.bioma)??BIOMAS_WILDDRAW[0],n=nome.trim()||"Arqueiro",origem=ORIGENS_WILDDRAW.find(o=>o.id===diario.origem);
 const visitas=capitulos.filter(k=>k.raiz===c.raiz&&k.bioma===c.bioma&&k.capitulo<c.capitulo).length;
 const anterior=arco.numero>1?diario.decisoes[arco.numero-1]:undefined;
 const consequencia=anterior==="investigar"?"A decisão anterior preservou um eco da passagem. O aliado recebeu uma mensagem com uma frase incompleta.":anterior==="selar"?"O selo anterior interrompeu o eco. O novo caminho abriu sem aviso, e a resistência local prepara uma vigília.":"Nenhuma decisão anterior mudou o caminho desta história.";
 const final=arco.etapa===arco.duracao;
 const capitulo=nomeDoCapituloSalvoWilddraw(c);
 const falas=[
 {voz:m.aliado,texto:visitas?`Você voltou, ${n}. A passagem não esqueceu o que vimos na última travessia. ${m.motivo}`:`Forasteiro, meu nome é ${m.aliado}. ${m.motivo} As criaturas guardavam este lugar muito antes da corrupção.`},
 {voz:n,texto:origem?origem.voz:"A passagem está se partindo. Precisamos descobrir o que a sustenta antes que outro mundo se perca."},
 {voz:m.aliado,texto:c.capitulo===1?`O selo da passagem se partiu diante de nós. Sobreviva à corrupção e confronte ${guardiao}; cada guardião liberto deixa uma nova pista do primeiro juramento.`:final?`Chegou a última travessia deste arco. ${arco.misterio} ${m.pedido}`:`${etapas[Math.min(2,Math.floor((arco.etapa-1)*3/arco.duracao))]} ${m.pedido}`},
 ];
 const pista=`${m.pista} A forma lembra ${arco.sinal}. Talvez indique como ${arco.fimNarrativo}.`;
 return {arco,bioma,mundo:m,capitulo,origem,consequencia,visitas,falas,pista,missao,subchefe,objetivo:`${missao.tarefa}. Enfrente ${subchefe?subchefe+" e ":""}o guardião corrompido, ${guardiao}. ${final?"Ao concluir, decida o destino narrativo do fragmento.":"A travessia revela outra pista do arco."}`,final};
}
/** O jogar abre direto em replays ou arcos já lidos; a leitura não impede jogar. */
export function deveApresentarArcoWilddraw(c:CapituloWilddraw,ultimo:number,d:DiarioWilddraw){
 return c.capitulo===ultimo&&!d.capitulosLidos.includes(c.capitulo)&&!d.capitulosPulados.includes(c.capitulo);
}
export function arcoComDecisaoPendenteWilddraw(c:CapituloWilddraw,ultimo:number,d:DiarioWilddraw){
 const arco=arcoDoCapituloWilddraw(c.raiz,c.capitulo);
 if(ultimo>arco.fim&&!d.decisoes[arco.numero])return arco;
 if(arco.numero>1){const anterior=arcoDoCapituloWilddraw(c.raiz,arco.inicio-1);if(ultimo>anterior.fim&&!d.decisoes[anterior.numero])return anterior;}
 return undefined;
}

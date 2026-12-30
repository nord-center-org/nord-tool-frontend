/** Direção de cada demonstração: elenco, enquadramento e métrica dedicada. Coordenadas locais ao arqueiro. */
import type {BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
import type {ClasseBestiario} from "./bestiarioJardim.ts";
export type IndicadorPrevia="dano"|"vida"|"vidaMax"|"cadencia"|"distancia"|"defesa"|"abates"|"tiros"|"efeitos"|"familiares"|"orbitas"|"guia"|"coletas"|"controle"|"criticos"|"ricochetes";
export type ModeloAlvoPrevia={dx:number;dy:number;classe:ClasseBestiario;variante:number;vida:number};
const a=(dx:number,dy:number,classe:ClasseBestiario="simples",variante=0,vida=3500):ModeloAlvoPrevia=>({dx,dy,classe,variante,vida});
type CenaPoder={id:string;bioma:BiomaLimiar;contexto:string;observar:string;alvos:ModeloAlvoPrevia[];zoom:number;cameraX:number;cameraY:number;indicador:IndicadorPrevia};
// Sets reais do jogo, escolhidos pela natureza do efeito. A comparação conserva o mesmo set.
const sets:Readonly<Partial<Record<BiomaLimiar,readonly string[]>>>={
 "geada":["raizfund","inverno","gelo","pgelo","tgelo","ogelo","frascos","refúgio"],
 "eclipse":["umbral","regente","constelacao","silencio","retorno","acordo","espectro","dança","lacerto","lferido","lpoção","duplo","triagem","labate"],
 "forja-submersa":["bigorna","titã","solalto","brasa","pbrasa","tbrasa","obrasa","têmpera","trilha","rocha","golpebaixo","frascofuria","cometa"],
 "mina-ambar":["trindade","tormenta","raio","praio","traio","oraio","coleciona","dado","faroleiro","coro","raçafam"],
 "picos-vidro":["quartzo","meridiano","espelho","veloz","rompe","frente","orbprisma","orbconst","trama","luaalta","longa","eclipse","escrita"],
 "campo-esporos":["fungo","veneno","pveneno","tveneno","oveneno","respira","ocura","nutre","pomos","recolhe","seda","recipiente","fonte","sangue","orvalho"],
 "desfiladeiro-sal":["colibri","asa","leque","olho","colado","reflete","ventania","brisa","fratura","tresceu","chuva","quedaabate","tras","vinculo","janela"],
 "brejo-sinos":["mare","limpa","peteco","sequência","ramo"],
};
const biomaPoder=(id:string):BiomaLimiar=>(Object.keys(sets).find(k=>sets[k as BiomaLimiar]?.includes(id)) as BiomaLimiar|undefined)??"jardim";
const c=(id:string,contexto:string,observar:string,indicador:IndicadorPrevia,zoom:number,cameraX:number,cameraY:number,...alvos:ModeloAlvoPrevia[]):CenaPoder=>({id,bioma:biomaPoder(id),contexto,observar,alvos,zoom,cameraX,cameraY,indicador});
const ROTEIROS=[
 // 01–10. Cada enquadramento apresenta exatamente o efeito, não uma animação ilustrativa.
 c("quartzo","Duelo de precisão","O dano de cada flecha aumenta; compare o mesmo guardião.", "dano",2.30,1.25,0,a(3.15,0,"forte",0)),
 c("trindade","O juramento dos três talismãs","Vida, força e ritmo crescem; observe as três runas orbitando.", "vidaMax",2.65,.9,0,a(2.5,.1,"forte",1)),
 c("espelho","Duas salvas no mesmo corredor","As duas rajadas partem do mesmo arqueiro em cadência real.", "tiros",2.12,1.5,0,a(3.9,0,"forte",2),a(4.25,.72,"simples",1)),
 c("erosao","Areia corrosiva a curta distância","A vítima dentro da área é marcada e sofre dano; a de fora não.", "dano",2.15,.8,0,a(1.15,.1,"simples",2),a(4.25,1.1,"forte",0)),
 c("meridiano","Linha de tiro carregada","Veja o feixe contínuo atravessar o corredor de criaturas.", "dano",1.65,2.6,0,a(3.3,0,"simples",1),a(5,0,"forte",1),a(6.5,0,"forte",2)),
 c("raizfund","Vigor ancestral","A barra máxima aumenta e as raízes crescem junto do arqueiro.", "vidaMax",2.7,.7,.1,a(2.35,-.5,"simples",0)),
 c("umbral","Primeiro golpe contra o escudo","Uma criatura avança de perto; o primeiro dano é bloqueado.", "defesa",2.60,.5,0,a(2.8,.6,"forte",1)),
 c("regente","Grifo de cristal em serviço","O familiar conjurado realiza seu próprio disparo no alvo.", "familiares",2.2,1.15,-.15,a(3.3,.4,"forte",2)),
 c("constelacao","Queda sobre o aglomerado","Observe a pedra descer e a onda alcançar as criaturas vizinhas.", "efeitos",1.75,1.65,0,a(3.35,0,"forte",0),a(4.1,.55,"simples",1),a(3.8,-.75,"simples",2)),
 c("espectro","Lâminas à distância","A lâmina parte do arqueiro e corta o inimigo marcado.", "efeitos",2.05,1.45,0,a(3.6,-.35,"forte",1),a(4.25,.3,"simples",0)),
 // 11–20.
 c("trama","O vínculo das luas","Fios unem as órbitas enquanto elas atravessam ameaças próximas.", "orbitas",2.7,.1,0,a(1.25,0,"simples",0),a(-1.4,.6,"simples",1),a(.3,-1.5,"forte",2)),
 c("bigorna","Impacto concentrado","Um tiro pesado contra a criatura blindada evidencia a potência.", "dano",2.35,1.2,0,a(3.0,0,"forte",2)),
 c("titã","Fôlego sob peso de pedra","Arqueiro reforçado, maior vida e passada mais curta.", "vidaMax",2.45,.6,0,a(2.55,.5,"forte",0)),
 c("vinculo","Disparar sem parar de correr","A caminhada lateral mantém a cadência em comparação ao ataque sem o vínculo.", "tiros",2,-.15,0,a(3.4,-1.3,"simples",1),a(3.8,1.2,"forte",1)),
 c("janela","Passada veloz sob ataque","A direção muda durante a corrida; observe distância e cadência.", "distancia",2.02,.35,-.2,a(2.8,-1.4,"distancia",0),a(4.1,1.1,"simples",2)),
 c("olho","Perseguição guiada","A flecha corrige o rumo em direção à criatura em deslocamento.", "dano",1.95,1.4,0,a(3.2,-1.6,"simples",2),a(4.8,1,"forte",0)),
 c("leque","Três faixas de ataque","Disparos diagonais cobrem os alvos de flanco.", "tiros",1.76,1.8,0,a(3.4,0,"forte",1),a(3.1,1.85,"simples",1),a(3.1,-1.85,"simples",2)),
 c("eclipse","Halo atravessando a fileira","O anel atravessa vários inimigos no mesmo pulso.", "dano",1.82,2.3,0,a(2.5,0,"simples",0),a(3.8,.15,"forte",1),a(5,.28,"simples",1)),
 c("fratura","A flecha cruza o bloco","A pedra entre arqueiro e alvo não interrompe o disparo.", "dano",1.72,2.05,0,a(5.4,0,"forte",0)),
 c("colibri","Passos leves e ágeis","Veja o arqueiro reduzido correndo e desviando de ataque próximo.", "distancia",2.35,.05,-.35,a(2.2,-.75,"simples",1),a(3.5,.8,"distancia",1)),
 // 21–30.
 c("mare","Travessia encharcada","Compare a distância real percorrida sob a lentidão da água.", "distancia",2.0,.1,-.5,a(3.2,-1.8,"simples",2)),
 c("silencio","Inimigos desacelerados no círculo","Criaturas avançam de fora para dentro; veja a velocidade diminuir.", "controle",1.9,.3,.05,a(2.55,0,"simples",0),a(3.4,1.2,"forte",1),a(-2.9,-.7,"simples",2)),
 c("retorno","O golpe fatal e a volta das cinzas","O arqueiro cai a 1 de vida, recebe o golpe e retorna com vida restaurada.", "vida",2.7,.15,0,a(3.1,.2,"forte",2)),
 c("solalto","Brasa refinada no alvo","Observe fogo persistente e dano de queimadura reforçado.", "dano",2.1,1.25,0,a(3.3,0,"forte",0),a(4.7,.6,"simples",2)),
 c("tormenta","Faíscas entre alvos vizinhos","Uma descarga se propaga por três criaturas próximas.", "dano",1.85,1.55,0,a(3,0,"simples",1),a(3.8,.9,"forte",2),a(4.8,.1,"suporte",0)),
 c("fungo","Névoa que persiste","Esporos permanecem no alvo depois do impacto.", "dano",2.15,1.3,0,a(3.3,0,"forte",1),a(4.6,1.1,"simples",0)),
 c("inverno","Congelamento e cristais","O alvo em movimento é imobilizado e ganha lanças de gelo.", "controle",2.12,1.25,0,a(3.65,.3,"simples",2),a(4.45,-1.1,"forte",2)),
 c("faroleiro","Vaga-lume em ataque","O prisma emite um projétil luminoso próprio.", "familiares",2.18,1.1,-.15,a(3.55,0,"distancia",0)),
 c("coro","O familiar passa a cantar em cadência","A coruja de apoio ataca mais depressa e com maior força.", "efeitos",2.25,1.05,0,a(3.2,.3,"forte",2),a(4.4,-.35,"simples",0)),
 c("tresceu","Impacto chama a pedra peregrina","Uma flecha aciona o meteoro; veja as duas famílias de efeitos.", "efeitos",1.76,1.8,0,a(3.7,.2,"forte",1),a(4.3,.85,"simples",1)),
 // 31–40.
 c("chuva","Duas pedras descem juntas","Com Pedras Peregrinas, um impacto ativa meteoros gêmeos.", "dano",1.7,1.5,0,a(3.5,0,"forte",2),a(4.3,-.65,"simples",2),a(3.2,1.1,"simples",0)),
 c("orbprisma","Duas órbitas prismáticas","Dois prismas giram e acertam inimigos ao redor.", "orbitas",2.72,0,0,a(1.45,0,"simples",0),a(-1.35,.45,"simples",2)),
 c("orbconst","Quatro luas em redor","O quarteto mantém a zona circular de colisão.", "orbitas",2.55,0,0,a(1.4,0,"forte",0),a(0,1.45,"simples",1),a(-1.35,0,"forte",2),a(0,-1.45,"simples",2)),
 c("escrita","Lâmina recebe fogo e gelo","Os elementos herdados aparecem no fio e nos alvos atingidos.", "dano",2.04,1.3,0,a(3.3,.3,"forte",1),a(4,-.2,"simples",2)),
 c("têmpera","Aço temperado","A lâmina de apoio ganha potência e faíscas no corte.", "dano",2.1,1.25,0,a(3.65,.05,"forte",2),a(4.2,.6,"simples",1)),
 c("duplo","Duas lâminas em ataque","Veja a segunda lâmina em sentido oposto e o dano ampliado.", "dano",2.0,1.4,.1,a(3.35,-.4,"forte",0),a(3.85,.4,"simples",0)),
 c("acordo","Guardião derrotado, guia revelado","Abata o guardião e veja surgir o Guia do Ônus.", "guia",1.9,1.4,0,a(2.5,0,"chefe",0,1)),
 c("sequência","O abate fortalece o próximo ataque","Após derrubar uma criatura, o dano contra a segunda aumenta.", "dano",1.98,1.4,0,a(2.7,0,"simples",0,1),a(4.1,.3,"forte",2)),
 c("coleciona","O coração vira força de âmbar","Aproxime-se da coleta e veja a gema e o dano subsequente.", "dano",2.35,.7,0,a(3.0,.3,"forte",1)),
 c("imóvel","O voto de permanecer parado","Disparos consecutivos sem mover ganham força e ritmo.", "tiros",2.45,1.0,0,a(2.65,0,"forte",2)),
 // 41–50.
 c("colado","A espiral em curto alcance","O ataque rápido ganha dano perto da criatura.", "tiros",2.65,.65,0,a(1.5,0,"forte",0)),
 c("asa","Um disparo crítico visível","A cadência de críticos cresce e as penas iluminam o impacto.", "criticos",2.15,1.15,0,a(3.0,-.2,"simples",0),a(4.4,.5,"forte",2)),
 c("veloz","Rajada de luz veloz","Compare a quantidade real de disparos no mesmo intervalo.", "tiros",2.2,1.3,0,a(3.3,.0,"forte",1)),
 c("brisa","Vento durante a passada","A velocidade e cadência melhoram em deslocamento lateral.", "distancia",2.0,.2,-.3,a(3.9,-.7,"simples",2),a(3.1,1.25,"distancia",0)),
 c("frente","Duas pontas frontais","Pulsos vizinhos atingem as ameaças diante do jogador.", "tiros",2.0,1.55,0,a(3.4,-.18,"simples",0),a(3.4,.55,"forte",1)),
 c("cometa","O cometa perfura a coluna","Um pulso carregado cruza uma linha de criaturas.", "dano",1.78,2.05,0,a(2.8,0,"simples",1),a(4.0,0,"forte",2),a(5.4,0,"forte",0)),
 c("rompe","Quartzo atravessa inimigos alinhados","Veja a mesma flecha continuar após o primeiro impacto.", "dano",1.76,2,0,a(2.6,0,"simples",2),a(4.05,0,"forte",1),a(5.45,0,"forte",2)),
 c("ramo","Fragmentos laterais após o impacto","Do ponto do contato surgem duas farpas e alcançam outros alvos.", "tiros",1.95,1.7,0,a(2.9,0,"forte",0),a(4.1,-.85,"simples",1),a(4.1,.85,"simples",2)),
 c("reflete","Fios saltam entre criaturas","A energia ricocheteia pelos três alvos em distâncias diferentes.", "ricochetes",1.9,1.4,0,a(2.8,0,"simples",1),a(3.9,-.9,"forte",1),a(4.7,.8,"simples",2)),
 c("limpa","Elixir contra chuva inimiga","Projéteis existentes desaparecem quando o coração do elixir é coletado.", "efeitos",1.86,1.1,0,a(2.3,-.6,"distancia",0),a(3.15,1.1,"suporte",0)),
 // 51–60.
 c("dado","Sorte no corpo a corpo","O ataque chega, mas a esquiva ativa as estrelas da ficha.", "defesa",2.55,.45,0,a(3.1,.5,"forte",1)),
 c("ventania","Vendaval em deslocamento","Durante a corrida, sopros periódicos afastam as ameaças próximas.", "efeitos",1.85,.4,-.25,a(2.2,-.8,"simples",0),a(1.9,1.1,"forte",0)),
 c("nutre","Coração que amplia a vida","A coleta aumenta permanentemente o teto de vida nesta amostra.", "vidaMax",2.7,.5,0,a(2.75,.2,"simples",2)),
 c("fonte","Fonte em meio ao combate","Veja cura imediata e vigor máximo ampliado.", "vidaMax",2.8,.35,0,a(2.2,.6,"simples",1)),
 c("recipiente","Cura reforçada ao coletar","O frasco vital amplia a vida recebida do coração.", "vida",2.7,.45,0,a(2.8,-.1,"forte",0)),
 c("refúgio","Protegido após o golpe","A seda envolve o arqueiro ao tomar dano e oferece proteção breve.", "defesa",2.65,.45,0,a(2.7,.75,"forte",2)),
 c("frascos","Elixir e escudo temporal","A coleta envolve o arqueiro; um inimigo tenta golpeá-lo dentro da janela.", "defesa",2.62,.4,0,a(2.2,-.35,"simples",1)),
 c("pomos","A recompensa adicional do abate","Uma criatura abatida gera o item da Colheita com espigas.", "coletas",2.2,1.05,0,a(2.65,0,"simples",1,1),a(4.1,.5,"forte",0)),
 c("brasa","Fogo aplicado por flecha","O primeiro impacto acende a criatura e causa dano ao longo do tempo.", "dano",2.32,1.0,0,a(2.95,.15,"forte",2)),
 c("raio","Cadeia de faíscas","O selo elétrico atravessa criaturas próximas do impacto.", "dano",1.94,1.5,0,a(3.0,0,"simples",2),a(3.75,.8,"forte",1),a(4.4,-.35,"suporte",0)),
 // 61–70.
 c("veneno","Névoa persistente no inimigo","Veja a nuvem violeta e sua corrosão após o impacto.", "dano",2.38,1.05,0,a(3.1,0,"forte",0)),
 c("gelo","Selo congela o perseguidor","O alvo se aproxima e a flecha o detém.", "controle",2.32,1.1,0,a(3.6,.1,"simples",1)),
 c("peteco","Coruja lança salvas","O familiar voa ao redor e dispara no alvo de treino.", "familiares",2.42,.9,-.1,a(3.1,.35,"forte",2)),
 c("raçafam","Ordem fortalece a coruja","Com o mesmo familiar de apoio, o ataque fica mais forte.", "dano",2.42,.9,-.15,a(3.2,-.25,"forte",1)),
 c("luaalta","Luas reforçadas em volta","As órbitas de apoio acertam ameaças e causam mais dano.", "dano",2.72,0,0,a(1.35,.0,"forte",0),a(-.8,1.3,"simples",1)),
 c("triagem","Entrada com lâminas de proteção","As espadas aparecem no instante real de entrada e atingem quem estiver perto.", "efeitos",2.65,0,0,a(1.45,0,"simples",0),a(-1.4,.65,"simples",2),a(.3,-1.5,"forte",1)),
 c("dança","Ponte de lâminas no combate","A lâmina periódica age a partir do arqueiro e atinge os mobs em linha.", "efeitos",1.96,1.35,0,a(3.5,0,"forte",2),a(4.2,.55,"simples",1)),
 c("golpebaixo","Força com pouca vida","Com o arqueiro ferido, as flechas ganham força e possibilidade crítica.", "dano",2.3,1.1,0,a(3.25,0,"forte",0)),
 c("rocha","O fragmento eleva a potência","O mesmo alvo recebe dano maior com Fragmento de Força.", "dano",2.38,1.0,0,a(2.9,.4,"forte",1)),
 c("pulso","Ritmo de folha no arco","A cadência cresce com a folha e os disparos se sucedem.", "tiros",2.42,.95,0,a(2.9,-.2,"simples",0)),
 // 71–80.
 c("seda","Calçado que acelera o passo","Compare o percurso executado com as mesmas entradas.", "distancia",2.0,.1,-.45,a(3.2,-1.2,"simples",2)),
 c("sangue","Vida máxima ampliada","Observe a joia de vida e o novo limite do arqueiro.", "vidaMax",2.9,.35,0,a(2.6,.25,"forte",0)),
 c("orvalho","Gota de cura imediata","A vida inicial baixa é restaurada e a onda de orvalho sobe.", "vida",2.8,.3,0,a(2.75,-.2,"simples",1)),
 c("fechadura","Defesa converte o dano em força","O golpe ativa as placas e o arqueiro retorna com ataque reforçado.", "dano",2.55,.8,0,a(3.05,.4,"forte",2)),
 c("sentinela","Contra um colosso verdadeiro","O dano aumentado contra chefes é demonstrado na criatura grande.", "dano",1.94,1.25,0,a(3.3,0,"chefe",0)),
 c("longa","Luz para o alvo distante","O horizonte intensifica o disparo longe do arqueiro.", "dano",1.62,2.25,0,a(5.8,0,"forte",0)),
 c("frascofuria","Elixir acelera a ofensiva","Depois da coleta, a cadência e o crítico temporário aumentam.", "tiros",2.18,1.0,0,a(2.8,0,"forte",1)),
 c("quina","Ricochete no limite do campo","A flecha toca a borda e volta; lascas aparecem no ponto real.", "ricochetes",2.0,1.35,0,a(3.5,0,"simples",0),a(-1.1,2,"forte",2),a(-1,-3.5,"simples",2)),
 c("tras","Ataque em sentidos opostos","Uma criatura atrás do arqueiro recebe a segunda flecha.", "tiros",1.75,0,0,a(3.0,0,"forte",0),a(-3.2,.12,"forte",2)),
 c("trilha","Fogo nas pegadas","O percurso deixa brasas que ferem criaturas dentro da trilha.", "efeitos",2.12,.15,-.4,a(1.0,-1.7,"simples",0),a(1.4,.9,"simples",2)),
 // 81–90.
 c("respira","Recuperação automática em vida baixa","O fôlego se recupera periodicamente sem consumir elixir.", "vida",2.8,.4,0,a(2.65,.8,"forte",0)),
 c("recolhe","Energia do inimigo abatido","Após o abate, gotas verdes retornam ao arqueiro ferido.", "vida",2.2,1.1,0,a(2.65,0,"simples",2,1),a(4.05,.4,"forte",1)),
 c("pbrasa","Draco Rubro em ação","O familiar de brasa dispara com rastro próprio.", "familiares",2.32,1.05,-.1,a(3.2,.2,"forte",2)),
 c("praio","Vespa Dourada em ação","O familiar elétrico envia uma descarga rápida ao alvo.", "familiares",2.38,.9,-.1,a(3.05,-.35,"distancia",0)),
 c("pveneno","Morcego Violeta em ação","O familiar de névoa projeta a esfera tóxica.", "familiares",2.4,1.0,-.05,a(3.1,.45,"forte",0)),
 c("pgelo","Libélula Polar em ação","O disparo gelado viaja do familiar até a criatura.", "familiares",2.45,.95,-.1,a(3.1,-.2,"simples",1)),
 c("quedaabate","A pedra abandona a vítima caída","O abate chama um meteoro sobre outra criatura que está viva.", "efeitos",1.75,1.65,0,a(2.6,0,"simples",1,1),a(4.2,.7,"forte",2),a(4.6,-.7,"simples",0)),
 c("tbrasa","Elixir de meteorito rubro","A coleta invoca a pedra de brasa e afeta os alvos próximos.", "efeitos",1.96,.55,0,a(1.65,0,"forte",1),a(-1.6,.7,"simples",2)),
 c("traio","Elixir de meteorito dourado","A queda elétrica se propaga entre criaturas perto do arqueiro.", "efeitos",1.96,.45,0,a(1.7,-.3,"simples",0),a(1.8,1,"forte",2)),
 c("tveneno","Elixir de meteorito violeta","Veja o meteorito de névoa e a nuvem tóxica sobre os inimigos.", "efeitos",1.92,.5,0,a(1.75,.55,"forte",0),a(-1.5,-.4,"simples",1)),
 // 91–100.
 c("tgelo","Elixir de meteorito polar","O meteoro gelado congela criaturas ao redor.", "efeitos",1.96,.4,0,a(1.8,0,"simples",2),a(.45,-1.8,"forte",1)),
 c("obrasa","Luas de ferrugem giram com brasa","As duas luas queimam criaturas próximas durante a órbita.", "orbitas",2.72,.05,0,a(1.35,0,"simples",0),a(-1.35,.6,"forte",2)),
 c("oraio","Luas de âmbar elétricas","O par de luas aplica faíscas ao tocar os alvos.", "orbitas",2.7,.05,0,a(0,1.4,"simples",1),a(1.4,-.2,"forte",0)),
 c("oveneno","Luas de jacarandá em névoa","As órbitas deixam veneno após contato com a criatura.", "orbitas",2.7,.05,0,a(-1.4,.0,"simples",2),a(1.25,-.55,"forte",1)),
 c("ogelo","Luas de geada glaciais","Os cristais orbitais congelam quem cruza seu caminho.", "orbitas",2.68,.05,0,a(1.4,.1,"forte",2),a(-.8,1.2,"simples",0)),
 c("ocura","Luas de sálvia curativas","O arqueiro ferido volta a recuperar vida quando as luas atingem criaturas.", "vida",2.7,.0,0,a(1.35,0,"simples",1),a(-1.3,-.55,"forte",0)),
 c("lacerto","Lâmina surge ao disparar","O ataque aciona uma lâmina que parte do arqueiro e termina no alvo.", "efeitos",2.05,1.4,0,a(3.4,.2,"forte",1),a(4.3,.6,"simples",2)),
 c("lpoção","Elixir abre um leque de lâminas","A coleta lança lâminas para os inimigos ao redor do jogador.", "efeitos",1.98,.25,0,a(1.9,0,"forte",2),a(-1.6,-.5,"simples",0),a(.2,1.9,"simples",1)),
 c("labate","A primeira morte chama a lâmina","A criatura abatida ativa uma lâmina de área e atinge a vizinha.", "efeitos",2.0,1.35,0,a(2.8,0,"simples",0,1),a(3.3,.75,"forte",1),a(4.5,-.35,"simples",2)),
 c("lferido","O golpe chama defesa cortante","Após ser atingido, o arqueiro invoca lâminas contra o agressor.", "efeitos",2.55,.35,0,a(2.7,.8,"forte",2)),
] as const;
export const CENAS_PODER_WILDDRAW:Readonly<Record<string,CenaPoder>>=Object.fromEntries(ROTEIROS.map(r=>[r.id,r]));
export function cenaPoderWilddraw(id:string){return CENAS_PODER_WILDDRAW[id];}

import type { GanchosMotor, MotorJogo, VagaJogo } from "../comum/MolduraPartida";

/** Cria o motor de um jogo (carregado sob demanda): usado pelo celular para desenhar o jogo que roda na tela. */
export type FabricaMotor = (caixa: HTMLDivElement, vagas: VagaJogo[], modo: string, cenario: string, ganchos: GanchosMotor) => MotorJogo;

export async function fabricaDoMotor(jogo: string): Promise<FabricaMotor | null> {
  switch (jogo) {
    case "bombas": {
      const m = await import("./bombas/motorBombas");
      return (c, v, modo, cen, g) => m.criarMotorBombas(c, v, modo as Parameters<typeof m.criarMotorBombas>[2], cen as Parameters<typeof m.criarMotorBombas>[3], g);
    }
    case "hexagonos": {
      const m = await import("./hexagonos/motorHexagonos");
      return (c, v, modo, cen, g) => m.criarMotorHexagonos(c, v, modo as Parameters<typeof m.criarMotorHexagonos>[2], cen as Parameters<typeof m.criarMotorHexagonos>[3], g);
    }
    case "encaixe": {
      const m = await import("./encaixe/motorEncaixe");
      return (c, v, modo, cen, g) => m.criarMotorEncaixe(c, v, modo as Parameters<typeof m.criarMotorEncaixe>[2], cen as Parameters<typeof m.criarMotorEncaixe>[3], g);
    }
    case "duelo": {
      const m = await import("./duelo/motorDuelo");
      return (c, v, modo, cen, g) => m.criarMotorDuelo(c, v, modo as Parameters<typeof m.criarMotorDuelo>[2], cen as Parameters<typeof m.criarMotorDuelo>[3], g);
    }
    case "naval": {
      const m = await import("./naval/motorNaval");
      return (c, v, modo, cen, g) => m.criarMotorNaval(c, v, modo as Parameters<typeof m.criarMotorNaval>[2], cen as Parameters<typeof m.criarMotorNaval>[3], g);
    }
    case "caos": {
      const m = await import("./caos/motorCaos");
      return (c, v, modo, cen, g) => m.criarMotorCaos(c, v, modo as Parameters<typeof m.criarMotorCaos>[2], cen as Parameters<typeof m.criarMotorCaos>[3], g);
    }
    case "chefao": {
      const m = await import("./chefao/motorChefao");
      return (c, v, modo, cen, g) => m.criarMotorChefao(c, v, modo as Parameters<typeof m.criarMotorChefao>[2], cen as Parameters<typeof m.criarMotorChefao>[3], g);
    }
    case "ritmo": {
      const m = await import("./ritmo/motorRitmo");
      return (c, v, modo, cen, g) => m.criarMotorRitmo(c, v, modo as Parameters<typeof m.criarMotorRitmo>[2], cen as Parameters<typeof m.criarMotorRitmo>[3], g);
    }
    case "cozinha": {
      const m = await import("./cozinha/motorCozinha");
      return (c, v, modo, cen, g) => m.criarMotorCozinha(c, v, modo as Parameters<typeof m.criarMotorCozinha>[2], cen as Parameters<typeof m.criarMotorCozinha>[3], g);
    }
    case "fps": {
      const m = await import("./fps/motorFps");
      return (c, v, modo, cen, g) => m.criarMotorFps(c, v, modo as Parameters<typeof m.criarMotorFps>[2], cen as Parameters<typeof m.criarMotorFps>[3], g);
    }
    case "tanques": {
      const m = await import("./tanques/motorTanques");
      return (c, v, modo, cen, g) => m.criarMotorTanques(c, v, modo as Parameters<typeof m.criarMotorTanques>[2], cen as Parameters<typeof m.criarMotorTanques>[3], g);
    }
    case "kart": {
      const m = await import("./kart/motorKart");
      return (c, v, modo, cen, g) => m.criarMotorKart(c, v, modo as Parameters<typeof m.criarMotorKart>[2], cen as Parameters<typeof m.criarMotorKart>[3], g);
    }
    case "mineracao": {
      const m = await import("./mineracao/motorMineracao");
      return (c, v, modo, cen, g) => m.criarMotorMineracao(c, v, modo as Parameters<typeof m.criarMotorMineracao>[2], cen as Parameters<typeof m.criarMotorMineracao>[3], g);
    }
    case "pescaria": {
      const m = await import("./pescaria/motorPescaria");
      return (c, v, modo, cen, g) => m.criarMotorPescaria(c, v, modo as Parameters<typeof m.criarMotorPescaria>[2], cen as Parameters<typeof m.criarMotorPescaria>[3], g);
    }
    case "defesa": {
      const m = await import("./defesa/motorDefesa");
      return (c, v, modo, cen, g) => m.criarMotorDefesa(c, v, modo as Parameters<typeof m.criarMotorDefesa>[2], cen as Parameters<typeof m.criarMotorDefesa>[3], g);
    }
    case "limiar": {
      const m = await import("./limiar/motorLimiar");
      return (c,v,modo,bioma,g) => m.criarMotorLimiar(c,v,modo as Parameters<typeof m.criarMotorLimiar>[2],bioma as Parameters<typeof m.criarMotorLimiar>[3],g);
    }
    case "torres": {
      const m = await import("./torres/motorTorres");
      return (c, v, modo, cen, g) => m.criarMotorTorres(c, v, modo as Parameters<typeof m.criarMotorTorres>[2], cen as Parameters<typeof m.criarMotorTorres>[3], g);
    }
    case "espacial": {
      const m = await import("./espacial/motorEspacial");
      return (c, v, modo, cen, g) => m.criarMotorEspacial(c, v, modo as Parameters<typeof m.criarMotorEspacial>[2], cen as Parameters<typeof m.criarMotorEspacial>[3], g);
    }
    case "coroa": {
      const m = await import("./coroa/motorCoroa");
      return (c, v, modo, cen, g) => m.criarMotorCoroa(c, v, modo as Parameters<typeof m.criarMotorCoroa>[2], cen as Parameters<typeof m.criarMotorCoroa>[3], g);
    }
    case "masmorra": {
      const m = await import("./masmorra/motorMasmorra");
      return (c, v, modo, cen, g) => m.criarMotorMasmorra(c, v, modo as Parameters<typeof m.criarMotorMasmorra>[2], cen as Parameters<typeof m.criarMotorMasmorra>[3], g);
    }
    case "horda": {
      const m = await import("./horda/motorHorda");
      return (c, v, modo, cen, g) => m.criarMotorHorda(c, v, modo as Parameters<typeof m.criarMotorHorda>[2], cen as Parameters<typeof m.criarMotorHorda>[3], g);
    }
    case "reliquia": {const m=await import("./reliquia/MotorReliquia");return(c,v,modo,arena,g)=>m.criarMotorReliquia(c,v,modo as "versus"|"coop"|"copa",arena as "templo"|"canyon"|"ponte",g)}
    case "tycoon": {const m=await import("./tycoon/MotorTycoon");return(c,v,modo,_cen,g)=>m.criarMotorTycoon(c,v,modo as "tabuleiro"|"speed"|"alianca",g)}
    case "run": { const m=await import("./runGun/MotorRun"); return (c,v,modo,fase,g)=>m.criarMotorRun(c,v,modo as "copa"|"campanha",fase as "costa"|"ferrovia"|"fortaleza",g); }
    case "fighter": {
      const m = await import("./fighter/MotorFight");
      return (c, v, modo, arena, g) => m.criarMotorFight(c, v, modo as "versus" | "copa", arena as "vulcao" | "glaciar" | "industria", g);
    }
    case "futebol": {
      const m = await import("./futebol/MotorFutebol");
      return (c, v, modo, campo, g) => m.criarMotorFutebol(c, v, modo as "partida" | "copa", campo as "gramado" | "society" | "praia", g);
    }
    case "parkour": {
      const m = await import("./parkour/MotorParkour");
      return (c, v, modo, curso, g) => m.criarMotorParkour(c, v, modo as "corrida" | "copa" | "coop", curso as "templo" | "canyon" | "fabrica", g);
    }
    case "micro": {
      const m = await import("./micro/MotorMicro");
      return (c, v, modo, pista, g) => m.criarMotorMicro(c, v, modo as "voltas" | "copa", pista as import("@/react-app/utils/games/microCorrida").PistaMicro, g);
    }
    case "arkanoid": {
      const m = await import("./arkanoid/motorArkanoid");
      return (c, v, modo, _cen, g) => m.criarMotorArkanoid(c, v, modo as "duelo" | "muralha" | "copa", g);
    }
    case "batata": {
      const m = await import("./batata/motorBatata");
      return (c, v, _modo, _cen, g) => m.criarMotorBatata(c, v, g);
    }
    case "truco": {
      const m = await import("./truco/motorTruco");
      return (c, v, modo, cen, g) => m.criarMotorTruco(c, v, modo as "paulista" | "mineiro" | "rapido", g, cen);
    }
    case "domino": {
      const m = await import("./domino/motorDomino");
      return (c, v, modo, cen, g) => m.criarMotorDomino(c, v, modo as "individual" | "duplas" | "rapido", g,cen);
    }
    case "cartas": {
      const m = await import("./cartas/motorCartas");
      return (c, v, modo, cen, g) => m.criarMotorCartas(c, v, modo as Parameters<typeof m.criarMotorCartas>[2], cen as Parameters<typeof m.criarMotorCartas>[3], g);
    }
    default:
      return null;
  }
}

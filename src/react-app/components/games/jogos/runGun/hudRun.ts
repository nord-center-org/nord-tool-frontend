import { nomeCompactoVagaJogo, nomeDaVagaJogo } from "../../../../utils/games/nomesPartida.ts";
import { multiplicadorRun, RUN_COMBO_TICKS, RUN_TPS, type NaveRun } from "../../../../utils/games/runGun.ts";

type VagaHudRun = Parameters<typeof nomeDaVagaJogo>[0];
type ComboRun = Pick<NaveRun, "combo" | "comboAte">;

/** Somente apresentação. A contagem lê o estado atual; nunca avança o relógio ou muda o combo. */
export function comboHudRun(p: ComboRun, passo: number) {
  const restante = Math.min(RUN_COMBO_TICKS, Math.max(0, (p.comboAte ?? 0) - passo));
  const ativo = restante > 0 && (p.combo ?? 0) > 0;
  return { multiplicador: ativo ? multiplicadorRun(p.combo ?? 0) : 1,
    restante: ativo ? Math.ceil(restante / RUN_TPS) : 0,
    fracao: ativo ? Math.min(1, restante / RUN_COMBO_TICKS) : 0 };
}

export function rotuloHudRun(vagas: VagaHudRun, id: number, largura: number, x: number) {
  const maximo = Math.min(Math.max(1, largura - 8), Math.max(38, Math.min(110, largura * .20)));
  const centro = Math.max(maximo / 2 + 4, Math.min(largura - maximo / 2 - 4, x));
  return { nome: nomeCompactoVagaJogo(vagas, id), completo: nomeDaVagaJogo(vagas, id), maximo, centro };
}

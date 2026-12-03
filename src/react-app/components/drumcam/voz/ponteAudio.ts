/**
 * Ponte entre o Estúdio e a Sala de Voz (componentes separados, que podem nem estar na tela ao mesmo tempo):
 * o Estúdio publica a mixagem dele para ir na call, e a Sala de Voz publica o áudio de cada participante para o
 * Estúdio gravar (no mestre e numa trilha só de cada um).
 */
let faixaEstudio: MediaStream | null = null;
const ouvintes = new Set<(stream: MediaStream | null) => void>();

/** Liga/desliga a mixagem do Estúdio como fonte enviada à Sala de Voz. */
export function publicarFaixaDoEstudio(stream: MediaStream | null) {
  faixaEstudio = stream;
  ouvintes.forEach(f => f(stream));
}

export function observarFaixaDoEstudio(ouvir: (stream: MediaStream | null) => void) {
  ouvintes.add(ouvir);
  ouvir(faixaEstudio);
  return () => { ouvintes.delete(ouvir); };
}

/** Um participante da Sala de Voz com o áudio que chega dele (ou o próprio microfone, para quem está aqui). */
export interface ParticipanteDaCall { id: string; nome: string; stream: MediaStream }

let participantes: ParticipanteDaCall[] = [];
const ouvintesDaCall = new Set<(lista: ParticipanteDaCall[]) => void>();

export function publicarParticipantes(lista: ParticipanteDaCall[]) {
  participantes = lista;
  ouvintesDaCall.forEach(f => f(lista));
}

export function observarParticipantes(ouvir: (lista: ParticipanteDaCall[]) => void) {
  ouvintesDaCall.add(ouvir);
  ouvir(participantes);
  return () => { ouvintesDaCall.delete(ouvir); };
}

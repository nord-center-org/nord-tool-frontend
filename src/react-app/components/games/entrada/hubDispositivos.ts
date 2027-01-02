/**
 * Hub de dispositivos, etapa 28 do plano NordGames: identidade estável por sessão para cada controle, curva de
 * resposta dos eixos e zona morta com reescala. Hoje a entrada acha o controle pelo índice do navegador
 * ({@code Gamepad.index}), que muda quando um controle desconecta e volta. Aqui cada controle ganha um token que
 * a vaga guarda; se dois controles trocam de índice, a vaga segue o token e não troca de pessoa.
 *
 * O {@code Gamepad.id} diz o modelo, não o aparelho. Por isso um controle que volta só herda a vaga quando não há
 * dúvida: é o único daquele modelo na sessão e só um daquele modelo apareceu. Com dois controles iguais, quem volta
 * fica sem vaga ({@code pendente}) até alguém apertar um botão nele na hora de escolher a vaga.
 */
export interface PadVisto { index: number; id: string; connected: boolean; mapping?: string; axes?: readonly unknown[]; buttons?: readonly unknown[] }
export type CurvaResposta = "linear" | "suave" | "forte";

/** Expoente de cada curva: suave dá precisão perto do centro, forte responde rápido. */
export const EXPOENTE_CURVA: Readonly<Record<CurvaResposta, number>> = { linear: 1, suave: 1.8, forte: 0.65 };
export const ZONA_MORTA_PADRAO = 0.15;

/** Número vindo do controle ou das preferências: fora do intervalo ou não finito vira o valor seguro. */
function limitar(valor: number, min: number, max: number, seInvalido: number): number {
  return Number.isFinite(valor) ? Math.max(min, Math.min(max, valor)) : seInvalido;
}

/** A preferência salva pode trazer qualquer coisa; só as três curvas conhecidas passam. */
function curvaValida(curva: unknown): CurvaResposta {
  return curva === "suave" || curva === "forte" ? curva : "linear";
}

/** Zona morta com reescala (o eixo sai do 0 logo depois da zona, sem salto) e a curva escolhida. Pura. */
export function aplicarCurva(valor: number, zonaMorta = ZONA_MORTA_PADRAO, curva: CurvaResposta = "linear"): number {
  if (!Number.isFinite(valor)) return 0;
  const v = Math.max(-1, Math.min(1, valor)), z = limitar(zonaMorta, 0, 0.9, ZONA_MORTA_PADRAO), m = Math.abs(v);
  if (m <= z) return 0;
  return Math.sign(v) * Math.pow((m - z) / (1 - z), EXPOENTE_CURVA[curvaValida(curva)]);
}

/** Mesmo tratamento para um analógico inteiro, pela distância ao centro (a zona morta fica redonda, não quadrada). */
export function aplicarCurvaEixos(x: number, y: number, zonaMorta = ZONA_MORTA_PADRAO, curva: CurvaResposta = "linear"): [number, number] {
  // Cada eixo é limpo antes da distância: Infinity em um deles daria NaN no outro.
  x = limitar(x, -1, 1, 0); y = limitar(y, -1, 1, 0);
  const m = Math.hypot(x, y);
  if (!(m > 0)) return [0, 0];
  const nova = aplicarCurva(Math.min(1, m), zonaMorta, curva);
  return [x / m * nova, y / m * nova];
}

interface Registro { token: string; index: number; id: string; conectado: boolean; pendente: boolean; geracao: number; layout: string }
const layoutDoPad = (p: PadVisto) => JSON.stringify([p.mapping ?? "", p.axes?.length ?? 0, p.buttons?.length ?? 0]);

export class HubDispositivos {
  private registros: Registro[] = [];
  private proximo = 1;
  private readonly vagas = new Map<string, number>();

  /** Chame com a lista de {@code navigator.getGamepads()} a cada quadro (ou nos eventos de conexão). */
  atualizar(pads: readonly (PadVisto | null)[]) {
    const vistos = pads.filter((p): p is PadVisto => !!p && p.connected);
    const usados = new Set<string>();
    // 1º: mesmo índice e mesmo modelo, ainda conectado: é o mesmo controle.
    for (const p of vistos) {
      const r = this.registros.find(x => x.conectado && x.index === p.index && x.id === p.id && !usados.has(x.token));
      if (r) {
        const layout = layoutDoPad(p);
        if (r.layout !== layout) { r.layout = layout; r.geracao++; }
        usados.add(r.token);
      }
    }
    for (const r of this.registros) if (r.conectado && !usados.has(r.token)) r.conectado = false;
    // 2º: controle novo no navegador. Só é "o mesmo que caiu" quando não há dúvida: um só registro daquele modelo
    // na sessão, desconectado, e um só daquele modelo aparecendo agora. Senão ganha token novo, sem vaga.
    const novos = vistos.filter(p => !this.registros.some(x => x.conectado && x.index === p.index && x.id === p.id));
    for (const p of novos) {
      const domodelo = this.registros.filter(x => x.id === p.id);
      const aparecendo = novos.filter(q => q.id === p.id).length;
      const voltando = domodelo.length === 1 && !domodelo[0].conectado && aparecendo === 1 ? domodelo[0] : null;
      if (voltando) { voltando.index = p.index; voltando.conectado = true; voltando.geracao++; voltando.layout = layoutDoPad(p); }
      else this.registros.push({ token: `controle-${this.proximo++}`, index: p.index, id: p.id, conectado: true, pendente: domodelo.some(x => !x.conectado), geracao: 1, layout: layoutDoPad(p) });
    }
  }

  desconectar(index:number,id:string){
    const r=this.registros.find(x=>x.conectado&&x.index===index&&x.id===id);if(r)r.conectado=false;
  }

  /** Confirma manualmente uma reconexão ambígua de mesmo modelo, sem trocar duas vagas vivas. */
  reivindicar(antigo: string, novo: string): boolean {
    const a = this.registros.find(x => x.token === antigo), n = this.registros.find(x => x.token === novo);
    if (!a || !n || a.conectado || !n.conectado || !n.pendente || a.id !== n.id || this.vagas.has(novo)) return false;
    this.registros = this.registros.filter(x => x !== a);
    n.token = antigo; n.pendente = false; n.geracao = a.geracao + 1;
    return true;
  }
  /** No lobby, um controle sem identidade anterior confirmada pode entrar como novo. */
  liberarPendente(token: string) {
    const r = this.registros.find(x => x.token === token && x.conectado);
    if (r) r.pendente = false;
  }

  /** Token do controle que está agora no índice do navegador. */
  tokenDoIndice(index: number): string | null { return this.registros.find(r => r.conectado && r.index === index)?.token ?? null; }
  /** Índice atual do controle do token; null se ele está desconectado. */
  indiceDoToken(token: string): number | null { const r = this.registros.find(x => x.token === token); return r?.conectado ? r.index : null; }
  /** Identidade da conexão muda mesmo se o navegador reutilizar o índice. */
  conexaoDoIndice(index: number): string | null { const r = this.registros.find(x => x.conectado && x.index === index); return r && !r.pendente ? r.token + ":" + r.geracao : null; }
  /** Prende o controle a uma vaga. Um controle fica em uma vaga só. */
  definirVaga(token: string, vaga: number) {
    for (const [t, v] of this.vagas) if (v === vaga) this.vagas.delete(t);
    this.vagas.set(token, vaga);
    const r = this.registros.find(x => x.token === token);
    if (r) r.pendente = false;
  }
  vagaDoToken(token: string): number | null { return this.vagas.get(token) ?? null; }
  /** Vaga de quem está no índice agora (o que a entrada precisa por quadro). */
  vagaDoIndice(index: number): number | null { const t = this.tokenDoIndice(index); return t ? this.vagaDoToken(t) : null; }
  conectados(): { token: string; index: number; id: string; pendente: boolean }[] {
    return this.registros.filter(r => r.conectado).map(({ token, index, id, pendente }) => ({ token, index, id, pendente }));
  }
  /** Controles que voltaram sem dúvida resolvida: esperam um botão apertado na escolha de vaga. */
  pendentes(): string[] { return this.registros.filter(r => r.conectado && r.pendente).map(r => r.token); }
}

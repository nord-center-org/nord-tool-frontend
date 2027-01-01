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
export interface PadVisto { index: number; id: string; connected: boolean }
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

interface Registro { token: string; index: number; id: string; conectado: boolean; pendente: boolean }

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
      if (r) usados.add(r.token);
    }
    for (const r of this.registros) if (r.conectado && !usados.has(r.token)) r.conectado = false;
    // 2º: controle novo no navegador. Só é "o mesmo que caiu" quando não há dúvida: um só registro daquele modelo
    // na sessão, desconectado, e um só daquele modelo aparecendo agora. Senão ganha token novo, sem vaga.
    const novos = vistos.filter(p => !this.registros.some(x => x.conectado && x.index === p.index && x.id === p.id));
    for (const p of novos) {
      const domodelo = this.registros.filter(x => x.id === p.id);
      const aparecendo = novos.filter(q => q.id === p.id).length;
      const voltando = domodelo.length === 1 && !domodelo[0].conectado && aparecendo === 1 ? domodelo[0] : null;
      if (voltando) { voltando.index = p.index; voltando.conectado = true; }
      else this.registros.push({ token: `controle-${this.proximo++}`, index: p.index, id: p.id, conectado: true, pendente: domodelo.length > 0 });
    }
  }

  /** O evento de desconexão fecha o registro mesmo se a troca ocorrer entre duas amostras. */
  desconectar(index:number,id:string){const r=this.registros.find(x=>x.conectado&&x.index===index&&x.id===id);if(r)r.conectado=false;}

  /** Token do controle que está agora no índice do navegador. */
  tokenDoIndice(index: number): string | null { return this.registros.find(r => r.conectado && r.index === index)?.token ?? null; }
  /** Índice atual do controle do token; null se ele está desconectado. */
  indiceDoToken(token: string): number | null { const r = this.registros.find(x => x.token === token); return r?.conectado ? r.index : null; }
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

/** Sessao da partida: os indices do navegador sao usados apenas na escolha inicial da vaga. */
export class RoteadorDispositivos {
  readonly hub:HubDispositivos;constructor(hub=new HubDispositivos()){this.hub=hub;}
  private pedidos=new Map<number,{indice:number;pedidoToken?:string;token:string|null}>();
  private automatico:string|null=null;
  private preferencia:string|undefined;
  atualizar(pads:readonly (PadVisto|null)[],pedidos:readonly {vaga:number;indice:number;token?:string}[]){
    this.hub.atualizar(pads);
    for(const [vaga,r] of this.pedidos){if(!pedidos.some(p=>p.vaga===vaga&&(p.token?p.token===r.pedidoToken:p.indice===r.indice&&!r.pedidoToken)))this.pedidos.delete(vaga);}
    const usados=new Set([...this.pedidos.values()].map(p=>p.token).filter((t):t is string=>t!==null));
    for(const p of pedidos){if(this.pedidos.has(p.vaga))continue;const t=p.token??this.hub.tokenDoIndice(p.indice);const token=t&&!usados.has(t)?t:null;this.pedidos.set(p.vaga,{indice:p.indice,pedidoToken:p.token,token});if(token){usados.add(token);if(this.automatico===token)this.automatico=null;this.hub.definirVaga(token,p.vaga);}}
  }
  indice(vaga:number){const t=this.pedidos.get(vaga)?.token;return t?this.hub.indiceDoToken(t):null;}
  liberarAutomatico(){this.automatico=null;}
  tokenAutomatico(t:string){return this.automatico===t;}
  aguardandoRetorno(){return [...this.pedidos.keys()].some(v=>this.indice(v)===null);}
  tokenOcupado(t:string){return this.automatico===t||[...this.pedidos.values()].some(p=>p.token===t);}
  ocupados(){return [...this.pedidos.keys()].map(v=>this.indice(v)).filter((i):i is number=>i!==null);}
  livres(){const ocupados=new Set([...this.pedidos.values()].map(p=>p.token));return this.hub.conectados().filter(p=>!ocupados.has(p.token)&&!p.pendente);}
  escolherAutomatico(preferencia:string,escolher:(indices:number[])=>number|null){
    if(this.preferencia!==preferencia){this.automatico=null;this.preferencia=preferencia;}
    if(this.automatico)return this.hub.indiceDoToken(this.automatico);
    if([...this.pedidos.keys()].some(v=>this.indice(v)===null))return null;
    const livres=this.livres(),escolhido=escolher(livres.map(p=>p.index));const p=livres.find(p=>p.index===escolhido);
    if(p)this.automatico=p.token;return p?.index??null;
  }
  /** Retorno ambiguo: so a escolha explicita de uma vaga desconectada permite associar outro controle. */
  reatribuir(vaga:number,token:string){
    const pedido=this.pedidos.get(vaga);if(!pedido||this.indice(vaga)!==null||this.hub.indiceDoToken(token)===null||token===this.automatico||[...this.pedidos.values()].some(p=>p.token===token))return false;
    pedido.token=token;this.hub.definirVaga(token,vaga);return true;
  }
  reatribuirAutomatico(token:string){if(!this.automatico||this.hub.indiceDoToken(this.automatico)!==null||this.hub.indiceDoToken(token)===null||[...this.pedidos.values()].some(p=>p.token===token))return false;this.automatico=token;return true;}
  estado(){const reservados=new Set([...this.pedidos.values()].map(p=>p.token));return {automaticoDesconectado:this.automatico!==null&&this.hub.indiceDoToken(this.automatico)===null,desconectadas:[...this.pedidos.keys()].filter(v=>this.indice(v)===null),disponiveis:this.hub.conectados().filter(p=>!reservados.has(p.token)&&p.token!==this.automatico)};}
}

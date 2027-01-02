import {promocaoValida,vagaEspectadora} from "@/react-app/utils/games/espectador";
import {contratoConfere,mesmaIdentidadeSala,ERRO_CONTRATO,type ContratoSala} from "@/react-app/utils/games/contratoSala";
import { API_BASE } from "@/react-app/config/api";
import { salasService, type GameSala } from "@/react-app/services/GamesService";
import { esperaDaTentativa, urlDoSocket } from "@/react-app/utils/games/sala";

export type EstadoConexao = "conectando" | "conectado" | "reconectando" | "fechada";

export interface MensagemSala { t: string; [chave: string]: unknown }

const PING_MS = 20_000;
const MAX_TENTATIVAS = 12;

/**
 * Conexão com uma sala de Games. Se cair (wi-fi, tela apagada), pede um bilhete novo pelo código e volta sozinha
 * para a mesma vaga; só desiste quando a sala fecha ou depois de várias tentativas.
 */
export class ClienteSala {
  private ws: WebSocket | null = null;
  private tentativas = 0;
  private ping: number | undefined;
  private saudacao: number | undefined;
  private pronto=false;
  private contratoConhecido:ContratoSala|undefined;
  private espera: number | undefined;
  private encerrado = false;
  ingresso: GameSala;
  private readonly aoMensagem: (m: MensagemSala) => void;
  private readonly aoEstado: (e: EstadoConexao, motivo?: string, falhaReconexao?: boolean) => void;

  constructor(ingresso: GameSala, aoMensagem: (m: MensagemSala) => void, aoEstado: (e: EstadoConexao, motivo?: string, falhaReconexao?: boolean) => void) {
    this.ingresso = ingresso;
    this.aoMensagem = aoMensagem;
    this.aoEstado = aoEstado;
    this.abrir();
  }

  private abrir() {
    if (this.ingresso.vaga >= (this.ingresso.jogo.startsWith("sn-") ? 17 : 20) || !mesmaIdentidadeSala(this.ingresso, this.ingresso) || !contratoConfere(this.contratoConhecido, this.ingresso.contrato, this.ingresso.jogo)) {
      this.fechar();
      // O chamador registra a instância logo após o construtor retornar.
      queueMicrotask(() => this.aoEstado("fechada", ERRO_CONTRATO));
      return;
    }
    this.aoEstado(this.tentativas ? "reconectando" : "conectando");
    const ws = new WebSocket(urlDoSocket(API_BASE, window.location.origin, this.ingresso.bilhete));
    this.ws=ws;this.pronto=false;
    ws.onopen=()=>{
      if(this.ws!==ws||this.encerrado)return;
      window.clearTimeout(this.saudacao);
      this.saudacao=window.setTimeout(()=>{if(this.ws===ws&&!this.pronto&&!this.encerrado)ws.close();},8000);
    };
    ws.onmessage = ev => {
      if (this.ws !== ws || this.encerrado) return;
      let m: MensagemSala | null = null;
      try { m = JSON.parse(String(ev.data)) as MensagemSala; } catch { /* mensagem estragada: ignora */ }
      if (!m || typeof m.t !== "string") return;
      if(m.t==="sala"){
        if(!mesmaIdentidadeSala(this.ingresso,{codigo:m.codigo,jogo:m.jogo,vaga:m.vaga})||!contratoConfere(this.ingresso.contrato,m.contrato,this.ingresso.jogo)){this.fechar();this.aoEstado("fechada",ERRO_CONTRATO);return;}
        if(this.pronto)return;
        this.contratoConhecido=(m.contrato??this.ingresso.contrato) as ContratoSala|undefined;
        this.pronto=true;this.tentativas=0;window.clearTimeout(this.saudacao);window.clearInterval(this.ping);
        this.aoEstado("conectado");
        this.ping=window.setInterval(()=>this.enviar({t:"ping"}),PING_MS);
      }else if(!this.pronto&&m.t!=="fechada")return;
      if (m.t === "fechada") {
        this.fechar();
        this.aoEstado("fechada", typeof m.motivo === "string" ? m.motivo : undefined);
      }
      if(!this.ingresso.jogo.startsWith("sn-") && vagaEspectadora(this.ingresso.vaga) && promocaoValida(m)){
        this.ingresso={...this.ingresso,vaga:Number(m.vaga),espectador:false};
      }
      this.aoMensagem(m);
    };
    ws.onclose = ev => {
      if(this.ws!==ws||this.encerrado)return;
      this.pronto=false;window.clearTimeout(this.saudacao);window.clearInterval(this.ping);
      if (ev.reason === "Conectado em outro aparelho" || ev.reason === "Saiu da sala") {
        this.encerrado = true;
        this.aoEstado("fechada", ev.reason);
        return;
      }
      this.reconectar();
    };
  }

  private reconectar() {
    if (this.tentativas >= MAX_TENTATIVAS) {
      this.encerrado = true;
      this.aoEstado("fechada", "Não deu para reconectar", true);
      return;
    }
    this.aoEstado("reconectando");
    this.espera = window.setTimeout(async () => {
      this.tentativas++;
      try {
        const novo = await salasService.entrar(this.ingresso.codigo,this.ingresso.espectador===true||vagaEspectadora(this.ingresso.vaga));
        if (!novo) throw new Error("sem ingresso");
        if(this.encerrado)return;
        if(!mesmaIdentidadeSala(this.ingresso,novo)||!contratoConfere(this.contratoConhecido,novo.contrato,novo.jogo)){this.fechar();this.aoEstado("fechada",ERRO_CONTRATO);return;}
        this.ingresso=novo;this.abrir();
      } catch (e) {
        if (this.encerrado) return;
        // Sala que não existe mais não volta.
        if (String((e as Error)?.message ?? "").includes("não encontrada")) {
          this.encerrado = true;
          this.aoEstado("fechada", "A sala foi encerrada");
        } else if (!this.encerrado) {
          this.reconectar();
        }
      }
    }, esperaDaTentativa(this.tentativas));
  }

  enviar(m: MensagemSala) {
    if((this.ingresso.espectador===true||vagaEspectadora(this.ingresso.vaga))&&(m.t==="entrada"||m.t==="sinal"))return;
    if (!this.encerrado&&this.pronto&&this.ws?.readyState===WebSocket.OPEN) this.ws.send(JSON.stringify(m));
  }

  fechar(avisar?: MensagemSala) {
    if (avisar) this.enviar(avisar);
    this.encerrado = true;
    window.clearInterval(this.ping);
    window.clearTimeout(this.espera);window.clearTimeout(this.saudacao);this.pronto=false;
    this.ws?.close();
    this.ws = null;
  }
}

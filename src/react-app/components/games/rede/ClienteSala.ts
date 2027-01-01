import {promocaoValida,vagaEspectadora} from "@/react-app/utils/games/espectador";
import {contratoConfere,mesmaIdentidadeSala,ERRO_CONTRATO,type ContratoSala} from "@/react-app/utils/games/contratoSala";
import {criarMedidorLatenciaWilddraw} from "@/react-app/utils/games/previsaoRedeWilddraw";
import { API_BASE } from "@/react-app/config/api";
import { salasService, type GameSala } from "@/react-app/services/GamesService";
import { esperaDaTentativa, urlDoSocket } from "@/react-app/utils/games/sala";
import { salaAnfitriaoWilddraw } from "@/react-app/utils/games/salaPrivacidade";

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
  private sequenciaWilddraw=0;
  private readonly medidorWilddraw=criarMedidorLatenciaWilddraw();
  private espera: number | undefined;
  private encerrado = false;
  private readonly donoWilddraw=Symbol("sala");
  ingresso: GameSala;
  private readonly aoMensagem: (m: MensagemSala) => void;
  private readonly aoEstado: (e: EstadoConexao, motivo?: string) => void;

  constructor(ingresso: GameSala, aoMensagem: (m: MensagemSala) => void, aoEstado: (e: EstadoConexao, motivo?: string) => void, private readonly aoLatenciaWilddraw?:(latencia:number|null)=>void) {
    this.ingresso = ingresso;
    this.aoMensagem = aoMensagem;
    this.aoEstado = aoEstado;
    this.abrir();
  }

  private abrir() {
    if(this.ingresso.vaga>=20||!mesmaIdentidadeSala(this.ingresso,this.ingresso)||!contratoConfere(this.contratoConhecido,this.ingresso.contrato,this.ingresso.jogo)){this.fechar();this.aoEstado("fechada",ERRO_CONTRATO);return;}
    this.aoEstado(this.tentativas ? "reconectando" : "conectando");
    const ws = new WebSocket(urlDoSocket(API_BASE, window.location.origin, this.ingresso.bilhete));
    this.ws=ws;this.pronto=false;
    ws.onopen=()=>{
      if(this.ws!==ws||this.encerrado)return;
      window.clearTimeout(this.saudacao);
      this.saudacao=window.setTimeout(()=>{if(this.ws===ws&&!this.pronto&&!this.encerrado)ws.close();},8000);
    };
    ws.onmessage = ev => {
      if(this.ws!==ws||this.encerrado)return;
      let m: MensagemSala | null = null;
      try { m = JSON.parse(String(ev.data)) as MensagemSala; } catch { /* mensagem estragada: ignora */ }
      if (!m || typeof m.t !== "string" || this.ws!==ws || this.encerrado) return;
      if(m.t==="sala"){
        if(!mesmaIdentidadeSala(this.ingresso,{codigo:m.codigo,jogo:m.jogo,vaga:m.vaga})||!contratoConfere(this.ingresso.contrato,m.contrato,this.ingresso.jogo)){this.fechar();this.aoEstado("fechada",ERRO_CONTRATO);return;}
        if(this.pronto)return;
        this.contratoConhecido=(m.contrato??this.ingresso.contrato) as ContratoSala|undefined;
        this.pronto=true;this.tentativas=0;window.clearTimeout(this.saudacao);window.clearInterval(this.ping);
        this.sequenciaWilddraw=0;this.medidorWilddraw.limpar();this.aoLatenciaWilddraw?.(null);
        if(m.anfitriao===true&&this.ingresso.anfitriao&&this.ingresso.jogo==="limiar")salaAnfitriaoWilddraw.confirmar(this.donoWilddraw,this.ingresso.codigo);
        this.aoEstado("conectado");
        if(this.ingresso.jogo==="limiar"){
          const medir=()=>{const agora=performance.now();this.aoLatenciaWilddraw?.(this.medidorWilddraw.valor(agora));this.enviar({t:"ping",n:this.medidorWilddraw.solicitar(agora)});};
          medir();this.ping=window.setInterval(medir,5000);
        }else this.ping=window.setInterval(()=>this.enviar({t:"ping"}),PING_MS);
      }else if(!this.pronto&&m.t!=="fechada")return;
      if(m.t==="pong"&&this.ingresso.jogo==="limiar"&&this.medidorWilddraw.receber(m.n,performance.now()))this.aoLatenciaWilddraw?.(this.medidorWilddraw.valor(performance.now()));
      if (m.t === "fechada") {
        salaAnfitriaoWilddraw.liberar(this.donoWilddraw);
        this.encerrado=true;this.pronto=false;window.clearInterval(this.ping);window.clearTimeout(this.espera);window.clearTimeout(this.saudacao);
        this.aoEstado("fechada", typeof m.motivo === "string" ? m.motivo : undefined);
      }
      if((this.ingresso.espectador===true||vagaEspectadora(this.ingresso.vaga))&&promocaoValida(m)){
        this.ingresso={...this.ingresso,vaga:Number(m.vaga),espectador:false};
      }
      this.aoMensagem(m);
    };
    ws.onclose = ev => {
      if (this.ws !== ws || this.encerrado) return;
      this.pronto=false;window.clearTimeout(this.saudacao);window.clearInterval(this.ping);this.medidorWilddraw.limpar();this.aoLatenciaWilddraw?.(null);
      salaAnfitriaoWilddraw.liberar(this.donoWilddraw);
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
      this.aoEstado("fechada", "Não deu para reconectar");
      return;
    }
    this.aoEstado("reconectando");
    this.espera = window.setTimeout(async () => {
      this.tentativas++;
      try {
        const novo = await salasService.entrar(this.ingresso.codigo,undefined,this.ingresso.espectador===true||vagaEspectadora(this.ingresso.vaga));
        if (!novo) throw new Error("sem ingresso");
        if(this.encerrado)return;
        if(!mesmaIdentidadeSala(this.ingresso,novo)||!contratoConfere(this.contratoConhecido,novo.contrato,novo.jogo)){this.fechar();this.aoEstado("fechada",ERRO_CONTRATO);return;}
        this.ingresso=novo;this.abrir();
      } catch (e) {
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
    if (!this.encerrado&&this.pronto&&this.ws?.readyState===WebSocket.OPEN) this.ws.send(JSON.stringify(this.ingresso.jogo==="limiar"&&m.t==="entrada"?{...m,n:this.sequenciaWilddraw++}:m));
  }

  /** Checkpoint casual em fragmentos pequenos; pula se o socket estiver congestionado. */
  enviarCheckpointWilddraw(mensagens:readonly MensagemSala[]){
    const ws=this.ws;if(this.encerrado||!this.pronto||this.ingresso.jogo!=="limiar"||!this.ingresso.anfitriao||ws?.readyState!==WebSocket.OPEN||ws.bufferedAmount>64*1024||mensagens.length>46)return false;
    const textos=mensagens.map(m=>JSON.stringify(m));
    if(textos.some(t=>t.length>48*1024)||textos.reduce((n,t)=>n+t.length,0)>1_200_000)return false;
    try{for(const t of textos)ws.send(t);return true;}catch{return false;}
  }

  fechar(avisar?: MensagemSala) {
    salaAnfitriaoWilddraw.liberar(this.donoWilddraw);
    if (avisar) this.enviar(avisar);
    this.encerrado = true;
    window.clearInterval(this.ping);
    window.clearTimeout(this.espera);window.clearTimeout(this.saudacao);this.pronto=false;
    this.ws?.close();
    this.ws = null;
  }
}

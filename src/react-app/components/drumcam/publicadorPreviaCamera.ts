/**
 * Publica uma prévia visual de baixa resolução apenas quando o servidor recebe um pedido de quem tem acesso.
 * Não cria outro getUserMedia, não inclui o áudio e não produz uma gravação.
 */
export class PublicadorPreviaCamera {
  private timer: ReturnType<typeof setInterval> | undefined;
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;

  constructor(private readonly fonte: () => MediaStream | null, private readonly enviar: (jpeg: string) => void) {}

  ativar(ativo: boolean) {
    if (!ativo) {
      this.parar();
      return;
    }
    if (this.timer !== undefined) return;
    this.video = document.createElement("video");
    this.video.muted = true;
    this.video.playsInline = true;
    this.canvas = document.createElement("canvas");
    this.timer = setInterval(() => this.quadro(), 625);
    this.quadro();
  }

  private quadro() {
    if (!this.video || !this.canvas) return;
    const origem = this.fonte();
    if (this.video.srcObject !== origem) {
      this.video.srcObject = origem;
      if (origem) void this.video.play().catch(() => undefined);
    }
    if (!origem?.getVideoTracks().some(t => t.readyState === "live") || this.video.readyState < 2) return;
    const { videoWidth, videoHeight } = this.video;
    if (videoWidth < 1 || videoHeight < 1) return;
    const escala = Math.min(1, 480 / Math.max(videoWidth, videoHeight));
    const largura = Math.max(1, Math.round(videoWidth * escala));
    const altura = Math.max(1, Math.round(videoHeight * escala));
    if (this.canvas.width !== largura) this.canvas.width = largura;
    if (this.canvas.height !== altura) this.canvas.height = altura;
    const contexto = this.canvas.getContext("2d");
    if (!contexto) return;
    try {
      contexto.drawImage(this.video, 0, 0, largura, altura);
      const jpeg = this.canvas.toDataURL("image/jpeg", 0.55).slice("data:image/jpeg;base64,".length);
      if (jpeg.startsWith("/9j/") && jpeg.length <= 160_000) this.enviar(jpeg);
    } catch {
      // A lente pode mudar entre a consulta e o drawImage; o próximo quadro se reconecta à fonte atual.
    }
  }

  parar() {
    if (this.timer !== undefined) clearInterval(this.timer);
    this.timer = undefined;
    if (this.video) {
      this.video.pause();
      this.video.srcObject = null;
    }
    this.video = null;
    this.canvas = null;
  }
}

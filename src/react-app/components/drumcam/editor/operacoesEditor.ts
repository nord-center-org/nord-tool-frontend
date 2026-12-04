/** Serializa gravações: o cancelamento acorda o exportador, que encerra o gravador antes de liberar nova tentativa. */
export class ExportacaoCancelada extends Error {
  constructor() { super("Exportação cancelada."); }
}

type OperacoesExportacao = {
  preparar: (sinal: AbortSignal) => Promise<void>;
  gravar: () => void;
  tocar: (sinal: AbortSignal) => Promise<void>;
  pausar: () => void;
  parar: () => Promise<Blob>;
};

function esperar<T>(tarefa: Promise<T>, sinal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const cancelar = () => reject(new ExportacaoCancelada());
    const limpar = () => sinal.removeEventListener("abort", cancelar);
    tarefa.then(v => { limpar(); resolve(v); }, e => { limpar(); reject(e); });
    if (sinal.aborted) cancelar();
    else sinal.addEventListener("abort", cancelar, { once: true });
  });
}

export class ExportacaoEditor {
  private atual: { controle: AbortController; concluir: () => void } | null = null;
  get sinal() { return this.atual?.controle.signal; }
  concluir() { this.atual?.concluir(); }
  cancelar() { this.atual?.controle.abort(); }

  async rodar(op: OperacoesExportacao): Promise<Blob> {
    if (this.atual) throw new Error("Já existe uma exportação em andamento.");
    const controle = new AbortController();
    const sinal = controle.signal;
    let concluir = () => {};
    const terminou = new Promise<void>(resolve => { concluir = resolve; });
    this.atual = { controle, concluir };
    let gravando = false;
    try {
      await esperar(op.preparar(sinal), sinal);
      if (sinal.aborted) throw new ExportacaoCancelada();
      op.gravar();
      gravando = true;
      await esperar(op.tocar(sinal), sinal);
      await esperar(terminou, sinal);
      gravando = false; // O único dono do gravador é este ciclo.
      const blob = await op.parar();
      if (sinal.aborted) throw new ExportacaoCancelada();
      return blob;
    } finally {
      try {
        try { op.pausar(); }
        finally { if (gravando) await op.parar().catch(() => undefined); }
      } finally {
        this.atual = null;
      }
    }
  }
}

/** Uma escrita antiga nunca pode terminar depois da versão mais nova, nem bloquear uma nova tentativa. */
export class SalvamentoEditor<T> {
  private pendente: { valor: T; tarefa: Promise<void> } | null = null;
  private salvo: T | undefined;

  private readonly escrever: (valor: T) => Promise<void>;
  constructor(escrever: (valor: T) => Promise<void>) { this.escrever = escrever; }

  guardar(valor: T): Promise<void> {
    if (this.pendente?.valor === valor) return this.pendente.tarefa;
    if (!this.pendente && this.salvo === valor) return Promise.resolve();
    const anterior = this.pendente?.tarefa.catch(() => undefined) ?? Promise.resolve();
    const tarefa = anterior.then(() => this.escrever(valor)).then(() => { this.salvo = valor; }).finally(() => {
      if (this.pendente?.tarefa === tarefa) this.pendente = null;
    });
    this.pendente = { valor, tarefa };
    return tarefa;
  }
}

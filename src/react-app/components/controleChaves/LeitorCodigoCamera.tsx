import { useEffect, useRef, useState } from 'react';
import { leitorDisponivel, type ConstrutorDetector } from './camera';

interface Props {
  onLido: (texto: string) => void;
  onCancelar: () => void;
}

/** Câmera traseira lendo QR com a API nativa do navegador; para assim que lê um código. */
export default function LeitorCodigoCamera({ onLido, onCancelar }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [erro, setErro] = useState<string | null>(leitorDisponivel() ? null : 'Este navegador não lê QR pela câmera. Digite o código.');

  useEffect(() => {
    if (!leitorDisponivel()) return;
    let fluxo: MediaStream | null = null;
    let timer = 0;
    let ativo = true;
    const Detector = (window as unknown as { BarcodeDetector: ConstrutorDetector }).BarcodeDetector;
    const detector = new Detector({ formats: ['qr_code'] });
    const procurar = async () => {
      if (!ativo || !video.current) return;
      try {
        const achados = await detector.detect(video.current);
        const texto = achados[0]?.rawValue?.trim();
        if (texto) { ativo = false; onLido(texto); return; }
      } catch {
        // Quadro ainda não pronto: tenta de novo.
      }
      timer = window.setTimeout(procurar, 300);
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(async s => {
        fluxo = s;
        if (!ativo || !video.current) return;
        video.current.srcObject = s;
        await video.current.play();
        void procurar();
      })
      .catch(() => setErro('Não foi possível abrir a câmera. Confira a permissão do navegador ou digite o código.'));
    return () => {
      ativo = false;
      window.clearTimeout(timer);
      fluxo?.getTracks().forEach(t => t.stop());
    };
  }, [onLido]);

  return (
    <div className="space-y-3">
      {erro ? (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">{erro}</p>
      ) : (
        <>
          <video ref={video} muted playsInline className="aspect-square w-full rounded-xl bg-slate-900 object-cover" aria-label="Imagem da câmera" />
          <p className="text-sm text-slate-500">Aponte para a etiqueta da chave ou para o QR do comprovante.</p>
        </>
      )}
      <button type="button" onClick={onCancelar} className="w-full rounded-xl border border-slate-200 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Voltar a digitar</button>
    </div>
  );
}

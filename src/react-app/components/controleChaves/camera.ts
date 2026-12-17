interface CodigoDetectado { rawValue: string }
interface DetectorDeCodigo { detect(fonte: HTMLVideoElement): Promise<CodigoDetectado[]> }
export type ConstrutorDetector = new (opcoes?: { formats?: string[] }) => DetectorDeCodigo;

/** BarcodeDetector é do navegador (Chrome no Android, por exemplo); sem ele, só digitando. */
export const leitorDisponivel = (): boolean =>
  typeof window !== 'undefined' && 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia;

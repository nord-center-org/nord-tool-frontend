
export const MOTIVOS_DERROTA_WILDDRAW=["impacto","corte","perfuracao","magia","brasa","gelo","faísca","névoa","persistente","ambiente"] as const;
export type MotivoDerrotaWilddraw=typeof MOTIVOS_DERROTA_WILDDRAW[number];
export type DerrotaVisualWilddraw={id:number;motivo:MotivoDerrotaWilddraw;dx:number;dy:number};

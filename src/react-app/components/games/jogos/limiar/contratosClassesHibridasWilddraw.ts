
export const CLASSES_HIBRIDAS_WILDDRAW={
 viajante:{nome:"Viajante",curto:"Viajante"},arco:{nome:"Arqueiro do Vento",curto:"Arqueiro"},guardiao:{nome:"Guardião do Véu",curto:"Guardião"},andarilho:{nome:"Andarilho Rúnico",curto:"Andarilho"},vigia:{nome:"Vigia dos Laços",curto:"Vigia"},
 "arco-guardiao":{nome:"Sentinela do Vento",curto:"Sentinela"},"arco-andarilho":{nome:"Caçador Rúnico",curto:"Caçador Rúnico"},"arco-vigia":{nome:"Vigia do Vento",curto:"Vigia do Vento"},
 "guardiao-andarilho":{nome:"Guardião Rúnico",curto:"Guardião Rúnico"},"guardiao-vigia":{nome:"Protetor dos Laços",curto:"Protetor"},"andarilho-vigia":{nome:"Invocador Rúnico",curto:"Invocador"},
 convergente:{nome:"Convergente do Véu",curto:"Convergente"},
} as const;
export type ClasseHibridaIdWilddraw=keyof typeof CLASSES_HIBRIDAS_WILDDRAW;

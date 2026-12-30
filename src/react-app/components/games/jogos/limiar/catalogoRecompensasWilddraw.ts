import type {FichaEquipamento} from "./tiposEquipamentoWilddraw.ts";
// Recompensas de campanha, distintas das peças exclusivas de elite/chefe.
export const EQUIPAMENTOS_RECOMPENSA:readonly FichaEquipamento[]=[
  {id:"amuleto-travessia",nome:"Amuleto da travessia",tipo:"amuleto",descricao:"Uma lembrança dos capítulos concluídos, gravada nas oficinas de viagem.",atributos:{vida:4,resistencia:1},raridade:"comum"},
  {id:"anel-merito",nome:"Anel do mérito",tipo:"anel",descricao:"Aro de cobre lavrado entregue aos viajantes que concluem uma jornada.",atributos:{dano:1,critico:1},raridade:"comum"},
  {id:"anel-abrigado",nome:"Anel do abrigo",tipo:"anel",descricao:"Pedra polida e aro de metal simples, oferecidos pelo guia após a travessia.",atributos:{defesa:1,esquiva:1},raridade:"comum"},
];

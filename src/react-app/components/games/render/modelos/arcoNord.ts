import alta from "./arco-alta.glb?url";
import media from "./arco-media.glb?url";
import baixa from "./arco-baixa.glb?url";
import manifesto from "./arco-manifesto.json";
import type {RefModelo} from "./glbNord.ts";
if(manifesto.length!==3)throw Error("Manifesto do arco invalido");
export const ARCO_NORD=[{...manifesto[0],url:alta},{...manifesto[1],url:media},{...manifesto[2],url:baixa}] satisfies [RefModelo,RefModelo,RefModelo];
import {Group} from "three";
import type {IdMobRecife} from "./bestiarioRecife.ts";
import {lesmaLeque} from "./mobRecifeLesma.ts";
import {eremitaDeNacre} from "./mobRecifeEremita.ts";
import {sifaoDeVela} from "./mobRecifeSifao.ts";
import {ouricoAbobada} from "./mobRecifeOuri.ts";
import {moreiaDePorcelana} from "./mobRecifeMoreia.ts";
import {tartarugaDeGorgonia} from "./mobRecifeTartaruga.ts";
import {raiaDePerolas} from "./mobRecifeRaia.ts";
import {corcelDasMares} from "./mobRecifeCorcel.ts";
import {anemonaDoCanto} from "./mobRecifeAnemona.ts";
import {polvoDaAnfora} from "./mobRecifePolvo.ts";
import {matriarcaDoRecife} from "./mobRecifeMatriarca.ts";
const modelos={
 "lesma-de-leque":lesmaLeque,
 "eremita-de-nacre":eremitaDeNacre,
 "sifao-de-vela":sifaoDeVela,
 "ourico-abobada":ouricoAbobada,
 "moreia-de-porcelana":moreiaDePorcelana,
 "tartaruga-de-gorgonia":tartarugaDeGorgonia,
 "raia-de-perolas":raiaDePerolas,
 "corcel-das-mares":corcelDasMares,
 "anemona-do-canto":anemonaDoCanto,
 "polvo-da-anfora":polvoDaAnfora,
 "matriarca-do-recife":matriarcaDoRecife,
} satisfies Record<IdMobRecife,(g:Group)=>void>;
export function montarMobRecife(id:IdMobRecife){const g=new Group();g.name=id;modelos[id](g);return g;}

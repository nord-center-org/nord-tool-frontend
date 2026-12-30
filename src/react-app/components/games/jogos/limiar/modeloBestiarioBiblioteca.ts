import {Group} from "three";
import type {IdMobBiblioteca} from "./bestiarioBiblioteca.ts";
import {tracaFolio} from "./mobBibliotecaTraca.ts";
import {ratoLacre} from "./mobBibliotecaRato.ts";
import {sapoMataBorrao} from "./mobBibliotecaSapo.ts";
import {encadernadorRaiz} from "./mobBibliotecaEncadernador.ts";
import {javaliFechos} from "./mobBibliotecaJavali.ts";
import {caranguejoFichario} from "./mobBibliotecaCaranguejo.ts";
import {corvoTinteiro} from "./mobBibliotecaCorvo.ts";
import {indexadorCego} from "./mobBibliotecaIndexador.ts";
import {luminariaMargem} from "./mobBibliotecaLuminaria.ts";
import {leaoLombadas} from "./mobBibliotecaLeao.ts";
import {serpeArquivo} from "./mobBibliotecaSerpe.ts";
const modelos={
 "traca-folio":tracaFolio,"rato-lacre":ratoLacre,"sapo-mata-borrao":sapoMataBorrao,
 "encadernador-raiz":encadernadorRaiz,"javali-fechos":javaliFechos,"caranguejo-fichario":caranguejoFichario,
 "corvo-tinteiro":corvoTinteiro,"indexador-cego":indexadorCego,"luminaria-margem":luminariaMargem,
 "leao-lombadas":leaoLombadas,"serpe-arquivo":serpeArquivo,
} satisfies Record<IdMobBiblioteca,(g:Group)=>void>;
export function montarMobBiblioteca(id:IdMobBiblioteca){const g=new Group();g.name=id;modelos[id](g);return g;}

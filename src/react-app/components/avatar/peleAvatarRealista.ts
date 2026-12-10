import * as T from "three";

const g = (d: number, r: number) => Math.exp(-((d / r) ** 2));
const s = T.MathUtils.smoothstep;

/**
 * Albedo regional na pose de repouso. Multiplicadores RGB lineares, não cores
 * absolutas: os mesmos detalhes funcionam para todos os tons de pele e não
 * deslizam quando o usuário muda medidas ou levanta os braços.
 */
export function tonsPeleAvatar(pos: Float32Array): Float32Array {
  const tons = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    const x = Math.abs(pos[i]), y = pos[i + 1], z = pos[i + 2];
    const frente = s(z, .053, .105);
    const bochecha = frente * g(x - .051, .023) * g(y - 1.589, .020);
    const nariz = frente * g(x, .016) * g(y - 1.591, .018);
    const orelha = s(x, .063, .082) * g(y - 1.596, .033);
    const palpebra = frente * g(x - .034, .018) * g(y - 1.623, .012);
    const labio = frente * (1 - s(x, .014, .027)) * g(y - 1.550 - .002 * g(x - .009, .006), .008);
    const labiosSep = frente * (1 - s(x, .016, .025)) * g(y - 1.550, .0018) * .09;
    const zonaMaos = s(x, .160, .215) * g(y - 1.007, .058);
    const maos = zonaMaos * (.62 + .38 * g(y - .975, .026));
    const joelho = s(z, .015, .054) * g(x - .103, .049) * g(y - .481, .050);
    const calor = .31 * bochecha + .23 * nariz + .22 * orelha + .14 * maos + .09 * joelho;
    const escuro = labiosSep + .075 * palpebra + .040 * labio;
    tons[i] = (1 + .39 * calor + .10 * labio) * (1 - escuro);
    tons[i + 1] = (1 - .24 * calor - .22 * labio) * (1 - escuro);
    tons[i + 2] = (1 - .14 * calor - .12 * labio) * (1 - escuro);
  }
  return tons;
}

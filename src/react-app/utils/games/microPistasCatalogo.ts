type TipoTrecho = 'tunel' | 'ponte' | 'areia'
type Trecho = { inicio: number; fim: number; tipo: TipoTrecho }
type CoresPista = readonly [p1: string, p2: string, grama: string, externo: string, asfalto: string]
type Onda = readonly [harmonico: number, amplitude: number, fase: number]

/** Progressos já normalizados; a reta de largada (0) fica livre de setores. */
const tunel = (inicio: number, fim: number): Trecho => ({ inicio, fim, tipo: 'tunel' })
const ponte = (inicio: number, fim: number): Trecho => ({ inicio, fim, tipo: 'ponte' })
const areia = (inicio: number, fim: number): Trecho => ({ inicio, fim, tipo: 'areia' })

function pista(nome: string, [p1, p2, grama, externo, asfalto]: CoresPista, base: number, ondas: readonly Onda[], trechos: readonly Trecho[]) {
  return {
    nome, p1, p2, grama, externo, asfalto,
    raio: (a: number) => ondas.reduce((r, [n, amplitude, fase]) => r + amplitude * Math.cos(n * a + fase), base),
    trechos,
  }
}

/**
 * Ângulo em radianos; harmônicos inteiros mantêm raio e tangente contínuos no fechamento.
 * Todas as pistas cabem na faixa radial .23–.40 pelo limite da soma das amplitudes.
 * Perfis suaves preservam a faixa de rodagem existente; os setores não alteram o raio.
 */
export const PISTAS_NOVAS = {
  serra: pista('Serra da Neblina', ['#dfeeff', '#a579ff', '#304e49', '#152633', '#525563'], .316, [[2,.048,.35],[3,.012,1.9]], [tunel(.18,.33), ponte(.56,.66)]),
  dunas: pista('Dunas de Âmbar', ['#ffdb8a', '#fa785d', '#896735', '#372b27', '#54505a'], .315, [[2,.055,1.2],[1,.018,-.4]], [areia(.16,.31), areia(.61,.77)]),
  porto: pista('Porto das Lanternas', ['#ffc58c', '#67e8f9', '#31595e', '#172e3c', '#4b5568'], .318, [[1,.035,1.2],[2,.036,-.35],[3,.008,.9]], [ponte(.20,.36), tunel(.59,.72)]),
  cerrado: pista('Anel do Cerrado', ['#f9d875', '#a0ed88', '#536746', '#2c3a27', '#514f49'], .321, [[2,.038,2.9],[3,.016,-.4]], [areia(.22,.33), ponte(.69,.78)]),
  geleira: pista('Geleira Boreal', ['#d0f8ff', '#bdb4ff', '#516b7d', '#233653', '#50607f'], .320, [[1,.026,-1.9],[2,.037,.75]], [tunel(.24,.40), ponte(.65,.77)]),
  viaduto: pista('Viaduto da Meia-Noite', ['#4df5ff', '#f689ff', '#273c52', '#140f31', '#414261'], .322, [[2,.041,-1.3],[3,.012,1.4]], [ponte(.12,.28), tunel(.49,.62), ponte(.74,.87)]),
  pedreira: pista('Pedreira Rubra', ['#ffb3a1', '#facc72', '#764636', '#352426', '#5b4d53'], .310, [[2,.048,-2.2],[3,.014,.9]], [areia(.15,.24), tunel(.36,.54), areia(.69,.77)]),
  mangue: pista('Manguezal do Lume', ['#c9ef93', '#5fe4cc', '#305b48', '#203936', '#47575c'], .318, [[1,.029,-.8],[3,.027,1.7]], [ponte(.23,.38), areia(.58,.70)]),
  vulcao: pista('Cratera Vespertina', ['#ff977a', '#ffe18a', '#634448', '#342239', '#57454e'], .316, [[3,.034,.4],[2,.015,-1.1]], [tunel(.11,.23), areia(.39,.49), ponte(.64,.75)]),
  floresta: pista('Bosque dos Pinheiros', ['#d6f88a', '#68ebd8', '#365954', '#192b31', '#485258'], .321, [[1,.022,2.1],[2,.042,1.8]], [ponte(.32,.45), tunel(.65,.78)]),
  cidade: pista('Circuito da Aurora', ['#ffaccd', '#9fbcff', '#464764', '#25183a', '#575675'], .322, [[2,.043,.3],[4,.008,2.3]], [tunel(.13,.29), ponte(.48,.61)]),
  oceano: pista('Falésias do Atlântico', ['#8ff5ff', '#ffecac', '#326777', '#18394b', '#495c6e'], .319, [[2,.051,.82],[3,.012,3.0]], [ponte(.18,.33), areia(.49,.65), ponte(.72,.85)]),
  mina: pista('Vale da Mina', ['#ffdbae', '#ff9bd6', '#5c4d4a', '#282637', '#575561'], .314, [[1,.021,2.5],[3,.028,-.75]], [tunel(.21,.38), tunel(.58,.74)]),
  salina: pista('Salinas do Horizonte', ['#fff3d1', '#9ad7fb', '#757b84', '#394966', '#596577'], .319, [[2,.053,-.42],[3,.009,.2]], [areia(.15,.27), ponte(.45,.58), areia(.72,.85)]),
  laranjal: pista('Curvas do Laranjal', ['#ffca78', '#a6ef9a', '#506741', '#26392b', '#504d53'], .313, [[3,.035,-1.45],[2,.016,.9]], [areia(.24,.34), ponte(.60,.73)]),
  farol: pista('Farol do Cabo Norte', ['#ffb6ac', '#a4e7ff', '#49646d', '#213647', '#4a535f'], .319, [[1,.034,-.2],[2,.033,2.15]], [ponte(.13,.29), tunel(.52,.65), areia(.72,.82)]),
  lunar: pista('Estação Mare Tranquillitatis', ['#e8e6ff', '#ffa9d8', '#53566c', '#242a47', '#5b5d72'], .315, [[2,.045,-.9],[4,.010,1.7]], [areia(.16,.30), tunel(.41,.56), ponte(.70,.83)]),
} as const

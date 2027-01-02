//! Limpeza de cache e temporários, parte 1 (SPEC-40 E029): lista item a item o que está nas pastas de temporários e
//! caches da conta (sem pedir admin) e manda para a Lixeira do Windows só o que a pessoa marcou. Cada limpeza entra no
//! registro da ponte. Nada é apagado de vez: tudo volta pela Lixeira. Itens mexidos nas últimas 24 horas, atalhos e
//! junções ficam de fora, porque podem estar em uso ou apontar para outro lugar.

use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{Duration, Instant, SystemTime};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "limpeza";
const RECENTE: Duration = Duration::from_secs(24 * 3600);
const MAX_ITENS_GRUPO: usize = 2000;
const MAX_ARQUIVOS_CONTADOS: u64 = 200_000;
const MAX_LIMPAR: usize = 5000;
static RODANDO: Mutex<bool> = Mutex::new(false);

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Item {
    caminho: String,
    nome: String,
    pasta: bool,
    bytes: u64,
    arquivos: u64,
    /// Horas desde a mudança mais nova dentro do item.
    horas: u64,
    /// Mexido nas últimas 24 horas: fica de fora da limpeza.
    recente: bool,
}

#[derive(Serialize, Clone, Debug)]
pub struct Grupo {
    id: &'static str,
    nome: &'static str,
    explicacao: &'static str,
    pasta: String,
    itens: Vec<Item>,
    bytes: u64,
    /// A lista parou no limite de itens ou de arquivos contados.
    cortado: bool,
}

#[derive(Serialize, Clone, Debug, Default)]
pub struct Resultado {
    enviados: u64,
    bytes: u64,
    falhas: Vec<String>,
}

/// As pastas da conta que a parte 1 limpa, todas recriadas pelo Windows ou pelos programas quando precisam.
fn raizes() -> Vec<(&'static str, &'static str, &'static str, PathBuf)> {
    let mut v = vec![("temp", "Temporários da sua conta", "Arquivos que os programas deixam ao instalar ou abrir coisas. Podem sair.", std::env::temp_dir())];
    if let Some(local) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        v.push(("despejos", "Despejos de travamento", "Cópias da memória de programas que travaram. Só servem para suporte técnico.", local.join("CrashDumps")));
        v.push(("erros", "Relatórios de erro do Windows", "Relatórios já enviados ou na fila. O Windows cria de novo se precisar.", local.join(r"Microsoft\Windows\WER\ReportArchive")));
        v.push(("erros-fila", "Relatórios de erro na fila", "Relatórios que ainda não foram enviados.", local.join(r"Microsoft\Windows\WER\ReportQueue")));
        v.push(("shaders", "Cache de gráficos (DirectX)", "Sombreadores guardados pelos jogos e programas. Voltam a ser montados na próxima abertura.", local.join("D3DSCache")));
    }
    v
}

#[cfg(windows)]
pub(crate) fn e_juncao(m: &fs::Metadata) -> bool {
    use std::os::windows::fs::MetadataExt;
    m.file_type().is_symlink() || m.file_attributes() & 0x400 != 0
}

#[cfg(not(windows))]
pub(crate) fn e_juncao(m: &fs::Metadata) -> bool {
    m.file_type().is_symlink()
}

/// Tamanho, arquivos e a mudança mais nova, sem seguir atalhos nem junções.
pub(crate) fn medir(item: &Path, m: &fs::Metadata, orcamento: &mut u64) -> (u64, u64, SystemTime) {
    let mut novo = m.modified().unwrap_or(SystemTime::UNIX_EPOCH);
    if !m.is_dir() {
        *orcamento = orcamento.saturating_sub(1);
        return (m.len(), 1, novo);
    }
    let (mut bytes, mut arquivos) = (0, 0);
    let mut fila = vec![item.to_path_buf()];
    while let Some(pasta) = fila.pop() {
        let Ok(entradas) = fs::read_dir(&pasta) else { continue };
        for e in entradas.flatten() {
            if *orcamento == 0 {
                return (bytes, arquivos, novo);
            }
            let Ok(md) = e.path().symlink_metadata() else { continue };
            if e_juncao(&md) {
                continue;
            }
            if let Ok(t) = md.modified() {
                novo = novo.max(t);
            }
            if md.is_dir() {
                fila.push(e.path());
            } else {
                bytes += md.len();
                arquivos += 1;
                *orcamento -= 1;
            }
        }
    }
    (bytes, arquivos, novo)
}

fn horas_desde(t: SystemTime, agora: SystemTime) -> u64 {
    agora.duration_since(t).map_or(0, |d| d.as_secs() / 3600)
}

fn listar_grupo(id: &'static str, nome: &'static str, explicacao: &'static str, raiz: &Path, agora: SystemTime) -> Option<Grupo> {
    let entradas = fs::read_dir(raiz).ok()?;
    let mut g = Grupo { id, nome, explicacao, pasta: raiz.to_string_lossy().into_owned(), itens: Vec::new(), bytes: 0, cortado: false };
    let mut orcamento = MAX_ARQUIVOS_CONTADOS;
    for e in entradas.flatten() {
        if g.itens.len() >= MAX_ITENS_GRUPO || orcamento == 0 {
            g.cortado = true;
            break;
        }
        let Ok(m) = e.path().symlink_metadata() else { continue };
        if e_juncao(&m) {
            continue;
        }
        let (bytes, arquivos, novo) = medir(&e.path(), &m, &mut orcamento);
        let recente = agora.duration_since(novo).map_or(true, |d| d < RECENTE);
        g.bytes += bytes;
        g.itens.push(Item {
            caminho: e.path().to_string_lossy().into_owned(),
            nome: e.file_name().to_string_lossy().into_owned(),
            pasta: m.is_dir(),
            bytes,
            arquivos,
            horas: horas_desde(novo, agora),
            recente,
        });
    }
    g.itens.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    Some(g)
}

/// O item precisa ser filho direto de uma das pastas da lista, existir, não ser atalho nem junção e estar parado há
/// mais de 24 horas.
fn conferir(caminho: &str, raizes: &[PathBuf], agora: SystemTime) -> Result<(PathBuf, u64), String> {
    let item = PathBuf::from(caminho);
    let nome = item.file_name().ok_or("caminho sem nome")?.to_string_lossy().into_owned();
    if !item.is_absolute() || nome == "." || nome == ".." {
        return Err(format!("{caminho}: caminho inválido"));
    }
    let pai = item.parent().and_then(|p| fs::canonicalize(p).ok()).ok_or_else(|| format!("{nome}: a pasta não existe mais"))?;
    if !raizes.iter().any(|r| fs::canonicalize(r).map_or(false, |r| r == pai)) {
        return Err(format!("{nome}: fora das pastas de temporários"));
    }
    let m = item.symlink_metadata().map_err(|_| format!("{nome}: já não existe"))?;
    if e_juncao(&m) {
        return Err(format!("{nome}: é um atalho ou junção e fica de fora"));
    }
    let mut orcamento = MAX_ARQUIVOS_CONTADOS;
    let (bytes, _, novo) = medir(&item, &m, &mut orcamento);
    if agora.duration_since(novo).map_or(true, |d| d < RECENTE) {
        return Err(format!("{nome}: mexido nas últimas 24 horas, pode estar em uso"));
    }
    Ok((item, bytes))
}

/// Lista o que pode ser limpo (permissão `arq.ler`).
#[tauri::command]
pub async fn limpeza_listar(app: AppHandle) -> Result<Vec<Grupo>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(|| {
        let agora = SystemTime::now();
        raizes().into_iter().filter_map(|(id, nome, exp, r)| listar_grupo(id, nome, exp, &r, agora)).collect()
    })
    .await
    .map_err(|e| e.to_string())
}

/// Manda para a Lixeira só os itens marcados que passam na conferência (permissão `arq.lixeira`), e registra.
#[tauri::command]
pub async fn limpeza_limpar(app: AppHandle, caminhos: Vec<String>) -> Result<Resultado, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.lixeira")?;
    if caminhos.is_empty() || caminhos.len() > MAX_LIMPAR {
        return Err(format!("marque de 1 a {MAX_LIMPAR} itens"));
    }
    {
        let mut r = RODANDO.lock().unwrap_or_else(|e| e.into_inner());
        if *r {
            return Err("já tem uma limpeza rodando".into());
        }
        *r = true;
    }
    let feito = tauri::async_runtime::spawn_blocking(move || {
        let raizes: Vec<PathBuf> = raizes().into_iter().map(|(_, _, _, r)| r).collect();
        let (agora, inicio) = (SystemTime::now(), Instant::now());
        let mut r = Resultado::default();
        for c in caminhos {
            match conferir(&c, &raizes, agora).and_then(|(item, bytes)| crate::explorador_acoes::lixeira(&item).map(|_| bytes)) {
                Ok(bytes) => {
                    r.enviados += 1;
                    r.bytes += bytes;
                }
                Err(e) => r.falhas.push(e),
            }
            if inicio.elapsed() > Duration::from_secs(600) {
                r.falhas.push("a limpeza parou depois de 10 minutos; o resto ficou como estava".into());
                break;
            }
        }
        r
    })
    .await
    .map_err(|e| e.to_string());
    *RODANDO.lock().unwrap_or_else(|e| e.into_inner()) = false;
    let r = feito?;
    if r.enviados > 0 {
        let mb = r.bytes as f64 / 1_048_576.0;
        ponte::registrar(&pasta, MODULO, "arq.lixeira", format!("Mandou {} itens de temporários e caches ({mb:.0} MB) para a Lixeira", r.enviados), None)?;
    }
    Ok(r)
}

#[cfg(test)]
mod testes {
    use super::*;

    fn pasta_teste(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-limpeza-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(p.join("sub/mais")).unwrap();
        fs::write(p.join("a.tmp"), [0u8; 10]).unwrap();
        fs::write(p.join("sub/mais/b.log"), [0u8; 30]).unwrap();
        p
    }

    #[test]
    fn lista_item_a_item_e_marca_o_recente() {
        let p = pasta_teste("lista");
        let g = listar_grupo("t", "T", "", &p, SystemTime::now()).unwrap();
        assert_eq!(g.bytes, 40);
        assert_eq!(g.itens[0].nome, "sub");
        assert_eq!((g.itens[0].arquivos, g.itens[0].pasta, g.itens[0].recente), (1, true, true));
        let depois = SystemTime::now() + Duration::from_secs(25 * 3600);
        let g2 = listar_grupo("t", "T", "", &p, depois).unwrap();
        assert!(g2.itens.iter().all(|i| !i.recente && i.horas >= 24));
        fs::remove_dir_all(&p).unwrap();
    }

    #[test]
    fn so_limpa_filho_direto_parado_ha_24_horas() {
        let p = pasta_teste("conferir");
        let raizes = vec![p.clone()];
        let agora = SystemTime::now();
        let depois = agora + Duration::from_secs(25 * 3600);
        let a = p.join("a.tmp").to_string_lossy().into_owned();
        assert!(conferir(&a, &raizes, agora).unwrap_err().contains("24 horas"));
        assert_eq!(conferir(&a, &raizes, depois).unwrap().1, 10);
        let neto = p.join("sub/mais/b.log").to_string_lossy().into_owned();
        assert!(conferir(&neto, &raizes, depois).unwrap_err().contains("fora das pastas"));
        assert!(conferir("relativo.tmp", &raizes, depois).is_err());
        assert!(conferir(&p.join("nao-existe").to_string_lossy(), &raizes, depois).unwrap_err().contains("já não existe"));
        fs::remove_dir_all(&p).unwrap();
    }

    #[test]
    fn limpeza_tem_as_permissoes_da_e029() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo limpeza no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E029", vec!["arq.ler".to_string(), "arq.lixeira".to_string()]));
    }
}

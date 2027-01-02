//! Desinstalador, parte 2 (SPEC-40 E030): depois de desinstalar, procura as pastas que o programa deixou, pelo nome
//! dele, e mostra cada uma para a pessoa revisar. Só vão para a Lixeira as que ela marcar, e só das pastas da conta
//! (AppData). As de Arquivos de Programas e ProgramData aparecem, mas pedem administrador e ficam para depois.

use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::limpeza::{e_juncao, medir};
use crate::ponte;

const MODULO: &str = "desinstalador";
const MAX_LIMPAR: usize = 200;
/// Nomes que são de muita coisa ao mesmo tempo: nunca viram resíduo.
const GENERICOS: [&str; 18] = [
    "microsoft", "windows", "google", "apple", "intel", "nvidia", "amd", "adobe", "programs", "packages", "temp", "common files",
    "commonfiles", "nordtool", "mozilla", "oracle", "java", "steam",
];

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Residuo {
    caminho: String,
    bytes: u64,
    arquivos: u64,
    /// Está numa pasta da conta e pode ir para a Lixeira sem administrador.
    da_conta: bool,
}

/// Só letras e números, em minúsculas: "Zeta Editor 2.1 (x64)" e "ZetaEditor" se encontram.
fn normal(s: &str) -> String {
    s.chars().filter(|c| c.is_alphanumeric()).flat_map(char::to_lowercase).collect()
}

/// Os nomes que uma pasta do programa pode ter: o nome sem versão nem arquitetura e o fim da pasta de instalação.
pub fn candidatos(nome: &str, pasta: &str) -> Vec<String> {
    let sem_versao: Vec<&str> = nome
        .split_whitespace()
        .filter(|p| !p.chars().any(|c| c.is_ascii_digit()) && !["(x64)", "(x86)", "x64", "x86", "64-bit", "32-bit", "-"].contains(&p.to_lowercase().as_str()))
        .collect();
    let mut v = vec![normal(&sem_versao.join(" "))];
    if let Some(fim) = pasta.trim().trim_end_matches(['\\', '/']).rsplit(['\\', '/']).next().filter(|f| !f.is_empty() && !f.ends_with(':')) {
        v.push(normal(fim));
    }
    v.retain(|c| c.chars().count() >= 4 && !GENERICOS.iter().any(|g| normal(g) == *c));
    v.dedup();
    v
}

/// (raiz, da conta)
fn raizes() -> Vec<(PathBuf, bool)> {
    let mut v = Vec::new();
    for (var, conta) in [("APPDATA", true), ("LOCALAPPDATA", true), ("ProgramFiles", false), ("ProgramFiles(x86)", false), ("ProgramData", false)] {
        if let Some(p) = std::env::var_os(var).map(PathBuf::from) {
            v.push((p, conta));
        }
    }
    if let Some(local) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        v.push((local.join("Programs"), true));
    }
    v
}

/// Pastas filhas da raiz (ou dentro da pasta do fabricante) cujo nome bate com um candidato.
fn procurar_em(raiz: &Path, fabricante: &str, nomes: &[String]) -> Vec<PathBuf> {
    let mut achados = Vec::new();
    let mut olhar = vec![raiz.to_path_buf()];
    let fab = normal(fabricante);
    if let Ok(entradas) = fs::read_dir(raiz) {
        for e in entradas.flatten() {
            if fab.chars().count() >= 3 && normal(&e.file_name().to_string_lossy()) == fab {
                olhar.push(e.path());
            }
        }
    }
    for pasta in olhar {
        let Ok(entradas) = fs::read_dir(&pasta) else { continue };
        for e in entradas.flatten() {
            let Ok(m) = e.path().symlink_metadata() else { continue };
            if m.is_dir() && !e_juncao(&m) && nomes.contains(&normal(&e.file_name().to_string_lossy())) {
                achados.push(e.path());
            }
        }
    }
    achados
}

pub fn procurar(raizes: &[(PathBuf, bool)], nome: &str, fabricante: &str, pasta: &str) -> Vec<Residuo> {
    let nomes = candidatos(nome, pasta);
    if nomes.is_empty() {
        return Vec::new();
    }
    let mut v: Vec<Residuo> = Vec::new();
    for (raiz, conta) in raizes {
        for p in procurar_em(raiz, fabricante, &nomes) {
            let Ok(m) = p.symlink_metadata() else { continue };
            let mut orcamento = 200_000;
            let (bytes, arquivos, _) = medir(&p, &m, &mut orcamento);
            let caminho = p.to_string_lossy().into_owned();
            if !v.iter().any(|r| r.caminho == caminho) {
                v.push(Residuo { caminho, bytes, arquivos, da_conta: *conta });
            }
        }
    }
    v.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    v
}

/// Só pasta da conta, até a pasta do fabricante, sem atalho nem junção, e com nome que não é genérico.
fn conferir(caminho: &str, raizes: &[(PathBuf, bool)]) -> Result<PathBuf, String> {
    let item = PathBuf::from(caminho);
    let nome = item.file_name().ok_or("caminho sem nome")?.to_string_lossy().into_owned();
    if !item.is_absolute() || normal(&nome).chars().count() < 4 || GENERICOS.iter().any(|g| normal(g) == normal(&nome)) {
        return Err(format!("{nome}: não é uma pasta que o NordTool tira"));
    }
    let m = item.symlink_metadata().map_err(|_| format!("{nome}: já não existe"))?;
    if !m.is_dir() || e_juncao(&m) {
        return Err(format!("{nome}: não é uma pasta comum"));
    }
    let pai = item.parent().and_then(|p| fs::canonicalize(p).ok()).ok_or_else(|| format!("{nome}: a pasta de cima não existe"))?;
    let avo = pai.parent().map(Path::to_path_buf);
    let bate = |r: &PathBuf| fs::canonicalize(r).is_ok_and(|r| r == pai || avo.as_ref() == Some(&r));
    if !raizes.iter().filter(|(_, conta)| *conta).any(|(r, _)| bate(r)) {
        return Err(format!("{nome}: fora das pastas da sua conta; essa pede administrador"));
    }
    Ok(item)
}

/// Procura os restos de um programa já desinstalado (permissão `sistema.ler`).
#[tauri::command]
pub async fn desinstalador_residuos(app: AppHandle, nome: String, fabricante: String, pasta: String) -> Result<Vec<Residuo>, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &dir, MODULO, "sistema.ler")?;
    if nome.chars().count() > 260 || fabricante.chars().count() > 260 || pasta.chars().count() > 1024 {
        return Err("nome grande demais".into());
    }
    tauri::async_runtime::spawn_blocking(move || procurar(&raizes(), &nome, &fabricante, &pasta)).await.map_err(|e| e.to_string())
}

/// Manda para a Lixeira os restos marcados, só das pastas da conta (permissão `arq.lixeira`), e registra.
#[tauri::command]
pub async fn desinstalador_limpar(app: AppHandle, caminhos: Vec<String>) -> Result<Vec<String>, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &dir, MODULO, "arq.lixeira")?;
    if caminhos.is_empty() || caminhos.len() > MAX_LIMPAR {
        return Err(format!("marque de 1 a {MAX_LIMPAR} pastas"));
    }
    let (enviados, falhas) = tauri::async_runtime::spawn_blocking(move || {
        let r = raizes();
        let (mut ok, mut falhas) = (0u32, Vec::new());
        for c in caminhos {
            match conferir(&c, &r).and_then(|p| crate::explorador_acoes::lixeira(&p)) {
                Ok(()) => ok += 1,
                Err(e) => falhas.push(e),
            }
        }
        (ok, falhas)
    })
    .await
    .map_err(|e| e.to_string())?;
    if enviados > 0 {
        ponte::registrar(&dir, MODULO, "arq.lixeira", format!("Mandou {enviados} pastas que sobraram de programas desinstalados para a Lixeira"), None)?;
    }
    Ok(falhas)
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn candidatos_sem_versao_nem_nome_generico() {
        assert_eq!(candidatos("Zeta Editor 2.1 (x64)", r"C:\Program Files\ZetaEd\"), vec!["zetaeditor".to_string(), "zetaed".to_string()]);
        assert_eq!(candidatos("Microsoft 365", ""), Vec::<String>::new());
        assert_eq!(candidatos("ABC", r"C:\X\Microsoft"), Vec::<String>::new());
    }

    #[test]
    fn acha_na_raiz_e_dentro_do_fabricante_e_so_limpa_da_conta() {
        let base = std::env::temp_dir().join(format!("nordtool-residuos-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let (conta, sistema) = (base.join("conta"), base.join("sistema"));
        fs::create_dir_all(conta.join("Zeta Editor")).unwrap();
        fs::write(conta.join("Zeta Editor/x.ini"), [1u8; 5]).unwrap();
        fs::create_dir_all(conta.join("Acme/ZetaEditor")).unwrap();
        fs::create_dir_all(conta.join("Outro")).unwrap();
        fs::create_dir_all(sistema.join("ZetaEditor")).unwrap();
        let raizes = vec![(conta.clone(), true), (sistema.clone(), false)];
        let r = procurar(&raizes, "Zeta Editor 3", "Acme", "");
        assert_eq!(r.len(), 3);
        assert_eq!((r[0].bytes, r[0].da_conta), (5, true));
        assert!(r.iter().any(|x| !x.da_conta));
        assert!(conferir(&conta.join("Zeta Editor").to_string_lossy(), &raizes).is_ok());
        assert!(conferir(&conta.join("Acme/ZetaEditor").to_string_lossy(), &raizes).is_ok());
        assert!(conferir(&sistema.join("ZetaEditor").to_string_lossy(), &raizes).unwrap_err().contains("administrador"));
        assert!(conferir(&conta.join("Zeta Editor/x.ini").to_string_lossy(), &raizes).is_err());
        assert!(conferir(&base.join("conta").to_string_lossy(), &raizes).is_err());
        fs::create_dir_all(conta.join("Microsoft")).unwrap();
        assert!(conferir(&conta.join("Microsoft").to_string_lossy(), &raizes).is_err());
        fs::remove_dir_all(&base).unwrap();
    }
}

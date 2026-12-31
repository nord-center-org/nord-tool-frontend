//! Arquivos compactados (SPEC-40 E020), parte 1: ver o conteúdo e extrair ZIP, 7z, RAR e TAR pelo explorador, com o
//! `tar.exe` que já vem no Windows (libarchive; o Windows 11 atual abre também 7z e RAR). Nada é baixado nem instalado.
//! A extração vai para uma pasta nova ao lado do arquivo, nunca por cima de nada, e pode ser desfeita pelo registro.

use std::{
    fs,
    path::{Path, PathBuf},
    process::{Command, Stdio},
};

use serde::Serialize;
use tauri::AppHandle;

use crate::{
    explorador_acoes::{agir, caminho_simples, destino_livre, nome_de, texto},
    ponte::{Desfazer, Entrada},
};

pub const MODULO: &str = "compactados";
pub const EXTENSOES: [&str; 11] = ["zip", "7z", "rar", "tar", "gz", "tgz", "bz2", "tbz2", "xz", "txz", "cab"];
pub const MAX_NOMES: usize = 2000;

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Conteudo {
    pub nomes: Vec<String>,
    pub cortado: bool,
}

pub fn e_compactado(caminho: &Path) -> bool {
    caminho.extension().and_then(|e| e.to_str()).is_some_and(|e| EXTENSOES.contains(&e.to_lowercase().as_str()))
}

/// O tar do sistema pelo caminho completo, para não rodar um tar.exe que alguém tenha posto em outra pasta do PATH.
fn tar() -> Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const SEM_JANELA: u32 = 0x0800_0000;
        let raiz = std::env::var_os("SystemRoot").map(PathBuf::from).unwrap_or_else(|| PathBuf::from(r"C:\Windows"));
        let mut c = Command::new(raiz.join("System32").join("tar.exe"));
        c.creation_flags(SEM_JANELA);
        c
    }
    #[cfg(not(windows))]
    Command::new("tar")
}

/// Roda o tar sem entrada (um arquivo com senha falha em vez de ficar esperando) e devolve a saída.
fn rodar(args: &[&str]) -> Result<String, String> {
    let saida = tar().args(args).stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::null()).output();
    match saida {
        Ok(s) if s.status.success() => Ok(String::from_utf8_lossy(&s.stdout).into_owned()),
        Ok(_) => Err("o Windows não conseguiu abrir este arquivo: formato que esta versão do Windows não abre, arquivo com senha ou estragado".into()),
        Err(_) => Err("o extrator do Windows (tar.exe) não foi encontrado neste computador".into()),
    }
}

fn conferir_compactado(caminho: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let real = crate::arquivos::conferir_arquivo(caminho, pastas)?;
    if !e_compactado(&real) {
        return Err("isso não é um arquivo compactado que o NordTool abre".into());
    }
    Ok(real)
}

/// Os nomes de dentro do arquivo, até 2.000, sem abrir nada no disco.
pub fn listar(caminho: &str, pastas: &[PathBuf]) -> Result<Conteudo, String> {
    let real = conferir_compactado(caminho, pastas)?;
    let saida = rodar(&["-tf", &caminho_simples(&real)])?;
    let mut nomes: Vec<String> = saida.lines().filter(|l| !l.is_empty()).map(str::to_string).collect();
    let cortado = nomes.len() > MAX_NOMES;
    nomes.truncate(MAX_NOMES);
    Ok(Conteudo { nomes, cortado })
}

/// O nome da pasta da extração: "Projeto.zip" vira "Projeto", "obra.tar.gz" vira "obra".
pub fn nome_da_pasta(arquivo: &Path) -> String {
    let mut nome = arquivo.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    while let Some((base, ext)) = nome.rsplit_once('.') {
        if base.is_empty() || !EXTENSOES.contains(&ext.to_lowercase().as_str()) {
            break;
        }
        nome = base.to_string();
    }
    if nome.is_empty() { "Extraído".into() } else { nome }
}

/// Extrai numa pasta nova ao lado do arquivo. O tar recusa caminhos absolutos e com ".." por padrão, então nada sai
/// da pasta nova. Se falhar no meio, a pasta nova é apagada.
pub fn extrair(caminho: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let real = conferir_compactado(caminho, pastas)?;
    let pai = real.parent().ok_or("arquivo sem pasta")?;
    let alvo = destino_livre(pai, &nome_da_pasta(&real), true);
    fs::create_dir(&alvo).map_err(|_| "o Windows não deixou criar a pasta da extração".to_string())?;
    if let Err(e) = rodar(&["-xf", &caminho_simples(&real), "-C", &caminho_simples(&alvo)]) {
        let _ = fs::remove_dir_all(&alvo);
        return Err(e);
    }
    Ok(alvo)
}

/// Mostra o que tem dentro do arquivo compactado (permissão `arq.ler`).
#[tauri::command]
pub async fn compactados_listar(app: AppHandle, caminho: String) -> Result<Conteudo, String> {
    use tauri::Manager;
    // Também pausa a listagem: a saída do extrator ainda não tem limite de memória.
    crate::explorador_acoes::exigir_escrita_segura()?;
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    crate::ponte::exigir(&crate::ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(move || listar(&caminho, &crate::arquivos::pastas_da_pessoa())).await.map_err(|e| e.to_string())?
}

/// Extrai numa pasta nova ao lado (permissão `arq.escrever`); desfazer manda a pasta extraída para a lixeira.
#[tauri::command]
pub async fn compactados_extrair(app: AppHandle, caminho: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| extrair(&caminho, p), |alvo| {
        (format!("Extraiu para a pasta {}", nome_de(&alvo).unwrap_or_default()), Some(Desfazer::Copia { caminho: texto(&alvo) }))
    })
    .await
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn modulo_compactados_tem_as_permissoes_da_e020() {
        let m = crate::ponte::CATALOGO.modulos.get(MODULO).expect("módulo registrado no ponte.json");
        assert_eq!(m.etapa, "E020");
        assert_eq!(m.permissoes, vec!["arq.ler".to_string(), "arq.escrever".to_string(), "sistema.alterar".to_string()]);
    }

    #[test]
    fn nome_da_pasta_tira_as_extensoes_de_compactado() {
        assert_eq!(nome_da_pasta(Path::new("Projeto.zip")), "Projeto");
        assert_eq!(nome_da_pasta(Path::new("obra.tar.gz")), "obra");
        assert_eq!(nome_da_pasta(Path::new("v1.2.7z")), "v1.2");
        assert_eq!(nome_da_pasta(Path::new(".zip")), ".zip");
        assert!(e_compactado(Path::new("a.RAR")) && !e_compactado(Path::new("a.dwg")));
    }

    #[test]
    #[ignore = "usa o tar do sistema; roda no job do exe"]
    fn lista_e_extrai_numa_pasta_nova() {
        let raiz = std::env::temp_dir().join(format!("nordtool-compactados-{}", std::process::id()));
        let _ = fs::remove_dir_all(&raiz);
        fs::create_dir_all(raiz.join("fonte")).unwrap();
        fs::write(raiz.join("fonte").join("planta.txt"), "x").unwrap();
        let raiz = fs::canonicalize(&raiz).unwrap();
        let arq = raiz.join("obra.tar");
        let ok = tar().args(["-cf", &caminho_simples(&arq), "-C", &caminho_simples(&raiz.join("fonte")), "planta.txt"]).status().unwrap();
        assert!(ok.success());
        let pastas = [raiz.clone()];
        assert_eq!(listar(&arq.to_string_lossy(), &pastas).unwrap().nomes, vec!["planta.txt".to_string()]);
        fs::create_dir(raiz.join("obra")).unwrap();
        let alvo = extrair(&arq.to_string_lossy(), &pastas).unwrap();
        assert_eq!(alvo, raiz.join("obra (2)"), "não usa a pasta que já existe");
        assert!(alvo.join("planta.txt").is_file());
        fs::write(raiz.join("ruim.zip"), "não é zip").unwrap();
        assert!(extrair(&raiz.join("ruim.zip").to_string_lossy(), &pastas).is_err());
        assert!(!raiz.join("ruim").exists(), "apaga a pasta nova quando falha");
        let _ = fs::remove_dir_all(&raiz);
    }
}

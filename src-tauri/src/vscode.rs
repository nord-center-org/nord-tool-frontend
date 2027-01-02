//! Editor de código, parte 2 (SPEC-40 E099): abrir uma pasta de projeto no VS Code instalado. O exe procura o
//! `Code.exe` só nos lugares em que o instalador da Microsoft o põe (na conta ou para todos), nunca no que a tela
//! mandar, e abre a pasta como argumento, sem shell. Passa pela ponte (módulo `vscode`, permissão `processos`), e cada
//! abertura entra no registro.

use std::path::{Path, PathBuf};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "vscode";

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Instalado {
    /// Onde está o VS Code, ou vazio se não achou.
    caminho: String,
}

/// Os lugares do `Code.exe`, na ordem: a instalação da conta e a de todos os usuários (64 e 32 bits).
pub fn candidatos(local: Option<&str>, programas: Option<&str>, programas_x86: Option<&str>) -> Vec<PathBuf> {
    let mut v = Vec::new();
    if let Some(l) = local {
        v.push(Path::new(l).join(r"Programs\Microsoft VS Code\Code.exe"));
    }
    for p in [programas, programas_x86].into_iter().flatten() {
        v.push(Path::new(p).join(r"Microsoft VS Code\Code.exe"));
    }
    v
}

fn achar() -> Option<PathBuf> {
    let var = |n: &str| std::env::var(n).ok();
    let (l, p, x) = (var("LOCALAPPDATA"), var("ProgramFiles"), var("ProgramFiles(x86)"));
    candidatos(l.as_deref(), p.as_deref(), x.as_deref()).into_iter().find(|c| c.is_file())
}

/// Só uma pasta que existe, com caminho completo; nada de arquivo nem caminho relativo.
pub fn conferir_pasta(pasta: &str) -> Result<PathBuf, String> {
    let t = pasta.trim().trim_matches('"');
    if t.is_empty() || !Path::new(t).is_absolute() {
        return Err("escreva o caminho completo da pasta, como C:\\Projetos\\site".into());
    }
    let real = std::fs::canonicalize(t).map_err(|_| "essa pasta não existe".to_string())?;
    if !real.is_dir() {
        return Err("o caminho é de um arquivo; escolha a pasta do projeto".into());
    }
    Ok(real)
}

fn pasta_app(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

/// Diz se o VS Code está instalado (permissão `processos`).
#[tauri::command]
pub fn vscode_instalado(app: AppHandle) -> Result<Instalado, String> {
    ponte::exigir(&ponte::CATALOGO, &pasta_app(&app)?, MODULO, "processos")?;
    Ok(Instalado { caminho: achar().map(|c| c.to_string_lossy().into_owned()).unwrap_or_default() })
}

/// Abre a pasta no VS Code instalado (permissão `processos`) e registra.
#[tauri::command]
pub fn vscode_abrir(app: AppHandle, pasta: String) -> Result<(), String> {
    let p = pasta_app(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "processos")?;
    let real = conferir_pasta(&pasta)?;
    let code = achar().ok_or("não achei o VS Code instalado neste computador")?;
    let mut cmd = std::process::Command::new(code);
    cmd.arg(&real);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    cmd.spawn().map_err(|_| "o Windows não abriu o VS Code".to_string())?;
    ponte::registrar(&p, MODULO, "processos", format!("Abriu a pasta {} no VS Code", real.display()), None).map(|_| ())
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn procura_so_onde_o_instalador_poe() {
        let v = candidatos(Some(r"C:\U\AppData\Local"), Some(r"C:\Program Files"), None);
        let esperado = [Path::new(r"C:\U\AppData\Local").join(r"Programs\Microsoft VS Code\Code.exe"), Path::new(r"C:\Program Files").join(r"Microsoft VS Code\Code.exe")];
        assert_eq!(v, esperado);
        assert!(candidatos(None, None, None).is_empty());
    }

    #[test]
    fn so_aceita_pasta_que_existe() {
        let tmp = std::env::temp_dir();
        assert!(conferir_pasta(&tmp.to_string_lossy()).is_ok());
        assert!(conferir_pasta("relativa").is_err() && conferir_pasta("").is_err());
        let arq = tmp.join("nordtool-vscode-teste.txt");
        std::fs::write(&arq, "x").unwrap();
        assert!(conferir_pasta(&arq.to_string_lossy()).unwrap_err().contains("arquivo"));
        let _ = std::fs::remove_file(arq);
    }

    #[test]
    fn vscode_tem_a_permissao_da_e099() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo vscode no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E099", vec!["processos".to_string()]));
    }
}

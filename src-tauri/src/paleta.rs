//! Paleta de comandos (SPEC-40 E016): Alt+Espaço traz o NordTool para a frente e abre a paleta na tela, e a
//! paleta lista e abre os programas do menu Iniciar (permissões `sistema.ler` e `processos`).
//!
//! O atalho é global e passa pela ponte da E007 (módulo `paleta`, permissão `atalho`): desligado nas
//! Configurações, o Alt+Espaço volta a ser do Windows no próximo início do NordTool. A paleta em si é a mesma do
//! Web e do Apk (Ctrl+K); aqui só o atalho e o aviso para a tela abrir.

use std::{
    collections::BTreeMap,
    fs,
    path::{Path, PathBuf},
};

use serde::Serialize;
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::{bandeja, ponte};

pub const MODULO: &str = "paleta";
const EVENTO: &str = "window.dispatchEvent(new Event('nordtool:paleta'))";

pub fn atalho() -> Shortcut {
    "Alt+Space".parse().expect("atalho interno da paleta")
}

pub fn e_da_paleta(atalho_apertado: &Shortcut) -> bool {
    *atalho_apertado == atalho()
}

/// Registra o Alt+Espaço quando a permissão `atalho` da paleta está ligada; outro programa com o mesmo atalho
/// só deixa a paleta no Ctrl+K da tela.
pub fn registrar(app: &AppHandle) {
    let Ok(pasta) = app.path().app_config_dir() else { return };
    if ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "atalho").is_ok() {
        let _ = app.global_shortcut().register(atalho());
    }
}

pub fn abrir(app: &AppHandle) {
    bandeja::mostrar(app);
    if let Some(j) = app.get_webview_window(bandeja::JANELA) {
        let _ = j.eval(EVENTO);
    }
}

/// Um programa do menu Iniciar: o nome que aparece na paleta e o atalho `.lnk` que o abre.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Programa {
    pub nome: String,
    pub caminho: String,
}

const MAX_PROGRAMAS: usize = 400;
const PROFUNDIDADE: usize = 4;

/// As pastas do menu Iniciar: a do computador (ProgramData) e a da pessoa (AppData).
pub fn pastas_do_menu_iniciar() -> Vec<PathBuf> {
    let sufixo = Path::new("Microsoft").join("Windows").join("Start Menu").join("Programs");
    ["ProgramData", "APPDATA"].iter().filter_map(|v| std::env::var_os(v)).map(|b| PathBuf::from(b).join(&sufixo)).collect()
}

fn coletar(pasta: &Path, nivel: usize, achados: &mut BTreeMap<String, String>) {
    if nivel > PROFUNDIDADE || achados.len() >= MAX_PROGRAMAS {
        return;
    }
    let Ok(itens) = fs::read_dir(pasta) else { return };
    for item in itens.flatten() {
        let caminho = item.path();
        let Ok(tipo) = item.file_type() else { continue };
        if tipo.is_dir() {
            coletar(&caminho, nivel + 1, achados);
        } else if caminho.extension().is_some_and(|e| e.eq_ignore_ascii_case("lnk")) {
            let Some(nome) = caminho.file_stem().and_then(|n| n.to_str()) else { continue };
            // Desinstaladores e leia-me não são o que se procura na paleta.
            let minusculo = nome.to_lowercase();
            if minusculo.contains("uninstall") || minusculo.contains("desinstalar") || minusculo.contains("readme") {
                continue;
            }
            if achados.len() < MAX_PROGRAMAS {
                achados.entry(nome.to_string()).or_insert_with(|| caminho.to_string_lossy().into_owned());
            }
        }
    }
}

/// Os atalhos `.lnk` das pastas, sem repetir nome, em ordem alfabética, até 400.
pub fn listar(pastas: &[PathBuf]) -> Vec<Programa> {
    let mut achados = BTreeMap::new();
    for p in pastas {
        coletar(p, 0, &mut achados);
    }
    achados.into_iter().map(|(nome, caminho)| Programa { nome, caminho }).collect()
}

/// Só abre um `.lnk` que está dentro de uma das pastas do menu Iniciar; nada que a tela invente.
pub fn conferir_atalho(caminho: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let real = fs::canonicalize(caminho).map_err(|_| "o atalho não existe mais".to_string())?;
    if !real.extension().is_some_and(|e| e.eq_ignore_ascii_case("lnk")) {
        return Err("só atalhos do menu Iniciar abrem pela paleta".into());
    }
    let dentro = pastas.iter().filter_map(|p| fs::canonicalize(p).ok()).any(|p| real.starts_with(p));
    if !dentro {
        return Err("o atalho não está no menu Iniciar".into());
    }
    Ok(real)
}

#[cfg(windows)]
fn abrir_atalho(caminho: &Path) -> Result<(), String> {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
    let largo = |s: &OsStr| s.encode_wide().chain(Some(0)).collect::<Vec<u16>>();
    let (verbo, arquivo) = (largo(OsStr::new("open")), largo(caminho.as_os_str()));
    // SAFETY: os ponteiros apontam para vetores terminados em zero que vivem até o fim da chamada.
    let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verbo.as_ptr(), arquivo.as_ptr(), std::ptr::null(), std::ptr::null(), SW_SHOWNORMAL) };
    if (r as isize) <= 32 {
        return Err("o Windows não abriu o programa".into());
    }
    Ok(())
}

#[cfg(not(windows))]
fn abrir_atalho(_caminho: &Path) -> Result<(), String> {
    Err("abrir programas só funciona no Windows".into())
}

/// Lista os programas do menu Iniciar para a paleta (permissão `sistema.ler`).
#[tauri::command]
pub fn paleta_programas(app: AppHandle) -> Result<Vec<Programa>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    Ok(listar(&pastas_do_menu_iniciar()))
}

/// Abre um programa do menu Iniciar escolhido na paleta (permissão `processos`) e registra.
#[tauri::command]
pub fn paleta_abrir(app: AppHandle, caminho: String) -> Result<(), String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "processos")?;
    let atalho = conferir_atalho(&caminho, &pastas_do_menu_iniciar())?;
    abrir_atalho(&atalho)?;
    let nome = atalho.file_stem().and_then(|n| n.to_str()).unwrap_or("um programa");
    ponte::registrar(&pasta, MODULO, "processos", format!("Abriu {nome} pela paleta"), None).map(|_| ())
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn alt_espaco_e_da_paleta_e_o_atalho_da_bandeja_nao() {
        assert!(e_da_paleta(&"Alt+Space".parse().unwrap()));
        assert!(!e_da_paleta(&"Ctrl+Alt+N".parse().unwrap()));
    }

    #[test]
    fn paleta_so_tem_as_permissoes_da_e016() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo paleta no ponte.json");
        assert_eq!(m.etapa, "E016");
        assert_eq!(m.permissoes, vec!["atalho".to_string(), "sistema.ler".to_string(), "processos".to_string()]);
    }

    fn pasta_teste(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-paleta-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(p.join("Ferramentas")).unwrap();
        p
    }

    #[test]
    fn lista_so_atalhos_sem_desinstalador_e_sem_repetir() {
        let p = pasta_teste("listar");
        fs::write(p.join("AutoCAD 2025.lnk"), b"").unwrap();
        fs::write(p.join("Ferramentas").join("Bloco de Notas.lnk"), b"").unwrap();
        fs::write(p.join("Ferramentas").join("AutoCAD 2025.lnk"), b"").unwrap();
        fs::write(p.join("Uninstall AutoCAD.lnk"), b"").unwrap();
        fs::write(p.join("leia.txt"), b"").unwrap();
        let nomes: Vec<String> = listar(&[p.clone()]).into_iter().map(|x| x.nome).collect();
        assert_eq!(nomes, vec!["AutoCAD 2025".to_string(), "Bloco de Notas".to_string()]);
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn so_abre_lnk_de_dentro_do_menu_iniciar() {
        let p = pasta_teste("conferir");
        let fora = pasta_teste("fora");
        fs::write(p.join("Ferramentas").join("Bloco de Notas.lnk"), b"").unwrap();
        fs::write(p.join("programa.exe"), b"").unwrap();
        fs::write(fora.join("Outro.lnk"), b"").unwrap();
        let pastas = [p.clone()];
        assert!(conferir_atalho(&p.join("Ferramentas").join("Bloco de Notas.lnk").to_string_lossy(), &pastas).is_ok());
        assert!(conferir_atalho(&p.join("programa.exe").to_string_lossy(), &pastas).unwrap_err().contains("só atalhos"));
        assert!(conferir_atalho(&fora.join("Outro.lnk").to_string_lossy(), &pastas).unwrap_err().contains("não está"));
        assert!(conferir_atalho(&p.join("Ferramentas").join("..").join("..").join("nada.lnk").to_string_lossy(), &pastas).is_err());
        let _ = fs::remove_dir_all(&p);
        let _ = fs::remove_dir_all(&fora);
    }
}

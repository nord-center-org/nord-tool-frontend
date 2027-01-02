//! Zonas de janela, parte 2 (SPEC-40 E043): as áreas de trabalho. Cada área guarda um monitor e, para cada zona,
//! o programa (.exe) que vai nela. Abrir a área abre os programas que ainda não estão abertos (permissão
//! `processos`), espera a janela de cada um aparecer e põe cada janela na sua zona (permissão `janelas`). A lista
//! fica em `areas-trabalho.json` nas configurações do NordTool.

use std::path::Path;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::ponte;
use crate::zonas::{retangulo, sistema, zona_valida, Zona, MODULO};

const ARQUIVO: &str = "areas-trabalho.json";
pub const MAX_AREAS: usize = 10;
pub const MAX_ZONAS: usize = 6;
/// Quanto esperar a janela de um programa recém-aberto aparecer.
const ESPERA_S: u64 = 15;

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Lugar {
    zona: Zona,
    programa: String,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct AreaTrabalho {
    nome: String,
    monitor: usize,
    lugares: Vec<Lugar>,
}

pub fn e_programa(caminho: &str, existe: impl Fn(&Path) -> bool) -> bool {
    let p = Path::new(caminho);
    caminho.to_ascii_lowercase().ends_with(".exe") && (p.is_absolute() || caminho.get(1..3) == Some(":\\")) && existe(p)
}

pub fn validar(lista: &[AreaTrabalho], existe: impl Fn(&Path) -> bool) -> Result<(), String> {
    if lista.len() > MAX_AREAS {
        return Err(format!("são até {MAX_AREAS} áreas de trabalho"));
    }
    for a in lista {
        if a.nome.trim().is_empty() || a.nome.chars().count() > 60 {
            return Err("cada área precisa de um nome de até 60 letras".into());
        }
        if a.lugares.is_empty() || a.lugares.len() > MAX_ZONAS {
            return Err(format!("cada área tem de 1 a {MAX_ZONAS} programas"));
        }
        for l in &a.lugares {
            if !zona_valida(&l.zona) {
                return Err("zona fora do monitor".into());
            }
            if !e_programa(&l.programa, &existe) {
                return Err(format!("{} não é um programa .exe que exista neste PC", l.programa));
            }
        }
    }
    Ok(())
}

/// Mesmo programa, sem diferença de maiúsculas (o Windows não diferencia).
pub fn mesmo_programa(a: &str, b: &str) -> bool {
    !a.is_empty() && a.eq_ignore_ascii_case(b)
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn ler(p: &Path) -> Vec<AreaTrabalho> {
    std::fs::read_to_string(p.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

/// As áreas de trabalho salvas (permissão `janelas`).
#[tauri::command]
pub fn zonas_areas_listar(app: AppHandle) -> Result<Vec<AreaTrabalho>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas")?;
    Ok(ler(&p))
}

/// Grava a lista inteira de áreas (permissão `janelas`).
#[tauri::command]
pub fn zonas_areas_salvar(app: AppHandle, lista: Vec<AreaTrabalho>) -> Result<Vec<AreaTrabalho>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas")?;
    validar(&lista, Path::exists)?;
    std::fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(&lista).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    ponte::registrar(&p, MODULO, "janelas", format!("Salvou {} áreas de trabalho", lista.len()), None)?;
    Ok(lista)
}

/// Abre a área pelo nome: abre o que falta (permissão `processos`) e arruma as janelas (permissão `janelas`).
/// Devolve o que não deu certo, um aviso por programa.
#[tauri::command]
pub async fn zonas_areas_abrir(app: AppHandle, nome: String) -> Result<Vec<String>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas")?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "processos")?;
    let area = ler(&p).into_iter().find(|a| a.nome == nome).ok_or("essa área de trabalho não está salva")?;
    validar(std::slice::from_ref(&area), Path::exists)?;
    let falhas = tauri::async_runtime::spawn_blocking(move || abrir(&area)).await.map_err(|e| e.to_string())?;
    ponte::registrar(&p, MODULO, "processos", format!("Abriu a área de trabalho {nome}"), None)?;
    Ok(falhas)
}

fn abrir(area: &AreaTrabalho) -> Vec<String> {
    let Some(monitor) = sistema::areas().into_iter().find(|m| m.indice == area.monitor) else {
        return vec!["o monitor dessa área não está ligado agora".into()];
    };
    let mut usadas: Vec<i64> = Vec::new();
    let mut falhas = Vec::new();
    for l in &area.lugares {
        let nome = l.programa.rsplit('\\').next().unwrap_or(&l.programa).to_string();
        let achar = |usadas: &[i64]| sistema::janelas().into_iter().find(|j| mesmo_programa(&j.caminho, &l.programa) && !usadas.contains(&j.id));
        let mut janela = achar(&usadas);
        if janela.is_none() {
            if let Err(e) = abrir_programa(&l.programa) {
                falhas.push(format!("{nome}: {e}"));
                continue;
            }
            for _ in 0..ESPERA_S * 4 {
                std::thread::sleep(std::time::Duration::from_millis(250));
                janela = achar(&usadas);
                if janela.is_some() {
                    break;
                }
            }
        }
        let Some(j) = janela else {
            falhas.push(format!("{nome} abriu, mas a janela não apareceu a tempo"));
            continue;
        };
        let (x, y, lg, al) = retangulo(&monitor, &l.zona);
        match sistema::mover(j.id, j.processo, x, y, lg, al) {
            Ok(()) => usadas.push(j.id),
            Err(e) => falhas.push(format!("{nome}: {e}")),
        }
    }
    falhas
}

#[cfg(windows)]
fn abrir_programa(caminho: &str) -> Result<(), String> {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
    let largo = |s: &str| OsStr::new(s).encode_wide().chain(Some(0)).collect::<Vec<u16>>();
    let (verbo, alvo) = (largo("open"), largo(caminho));
    // SAFETY: vetores terminados em zero que vivem até o fim da chamada; sem parâmetros extras.
    let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verbo.as_ptr(), alvo.as_ptr(), std::ptr::null(), std::ptr::null(), SW_SHOWNORMAL) };
    if (r as isize) <= 32 { Err("o Windows não abriu".into()) } else { Ok(()) }
}

#[cfg(not(windows))]
fn abrir_programa(_: &str) -> Result<(), String> {
    Err("as áreas de trabalho só funcionam no Windows".into())
}

#[cfg(test)]
mod testes {
    use super::*;

    fn area(programa: &str) -> AreaTrabalho {
        AreaTrabalho { nome: "Obra".into(), monitor: 0, lugares: vec![Lugar { zona: serde_json::from_str(r#"{"x":0,"y":0,"l":0.5,"a":1}"#).unwrap(), programa: programa.into() }] }
    }

    #[test]
    fn so_programas_exe_que_existem() {
        let sim = |_: &Path| true;
        assert!(validar(&[area(r"C:\Program Files\App\app.EXE")], sim).is_ok());
        assert!(validar(&[area(r"C:\x\limpar.bat")], sim).is_err());
        assert!(validar(&[area("app.exe")], sim).is_err());
        assert!(validar(&[area(r"C:\x\app.exe")], |_: &Path| false).is_err());
        assert!(validar(&[AreaTrabalho { lugares: Vec::new(), ..area(r"C:\x\app.exe") }], sim).is_err());
        assert!(mesmo_programa(r"C:\X\App.exe", r"c:\x\app.EXE") && !mesmo_programa("", ""));
    }
}

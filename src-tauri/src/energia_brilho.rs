//! Energia, parte 2 (SPEC-40 E057): brilho por monitor. Lê e muda o brilho dos monitores que aceitam DDC/CI (o
//! jeito comum dos monitores externos), um por um, em porcentagem. A tela do notebook quase nunca aceita DDC/CI e
//! aparece como sem controle por aqui. Passa pela ponte (módulo `energia`, `sistema.ler` e `sistema.alterar`).

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "energia";

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Brilho {
    /// A ordem do monitor no Windows e a do monitor físico dentro dele (um clone pode ter dois).
    monitor: usize,
    fisico: usize,
    nome: String,
    /// Em porcentagem; `None` quando o monitor não aceita DDC/CI.
    atual: Option<u32>,
}

/// O valor do monitor (entre o mínimo e o máximo dele) em porcentagem, e o caminho de volta.
pub fn para_porcento(v: u32, min: u32, max: u32) -> u32 {
    if max <= min { return 100 }
    ((v.clamp(min, max) - min) * 100 + (max - min) / 2) / (max - min)
}

pub fn de_porcento(p: u32, min: u32, max: u32) -> u32 {
    if max <= min { return max }
    min + (p.min(100) * (max - min) + 50) / 100
}

/// Os monitores e o brilho de cada um (permissão `sistema.ler`).
#[tauri::command]
pub async fn energia_brilho_ler(app: AppHandle) -> Result<Vec<Brilho>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    tauri::async_runtime::spawn_blocking(sistema::ler).await.map_err(|e| e.to_string())
}

/// Muda o brilho de um monitor, de 0 a 100% (permissão `sistema.alterar`), e registra.
#[tauri::command]
pub async fn energia_brilho_definir(app: AppHandle, monitor: usize, fisico: usize, porcento: u32) -> Result<Vec<Brilho>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    if porcento > 100 {
        return Err("o brilho vai de 0 a 100%".into());
    }
    let (nome, lista) = tauri::async_runtime::spawn_blocking(move || sistema::definir(monitor, fisico, porcento).map(|n| (n, sistema::ler())))
        .await
        .map_err(|e| e.to_string())??;
    ponte::registrar(&pasta, MODULO, "sistema.alterar", format!("Mudou o brilho de {nome} para {porcento}%"), None)?;
    Ok(lista)
}

#[cfg(windows)]
mod sistema {
    use super::{de_porcento, para_porcento, Brilho};
    use windows_sys::Win32::Devices::Display::{
        DestroyPhysicalMonitors, GetMonitorBrightness, GetNumberOfPhysicalMonitorsFromHMONITOR, GetPhysicalMonitorsFromHMONITOR, SetMonitorBrightness,
        PHYSICAL_MONITOR,
    };
    use windows_sys::Win32::Foundation::{LPARAM, RECT};
    use windows_sys::Win32::Graphics::Gdi::{EnumDisplayMonitors, HDC, HMONITOR};

    unsafe extern "system" fn cada(m: HMONITOR, _: HDC, _: *mut RECT, lista: LPARAM) -> i32 {
        // SAFETY: `lista` é o Vec passado por `monitores`, vivo durante o EnumDisplayMonitors.
        unsafe { (*(lista as *mut Vec<HMONITOR>)).push(m) };
        1
    }

    fn monitores() -> Vec<HMONITOR> {
        let mut v: Vec<HMONITOR> = Vec::new();
        // SAFETY: a função de volta só empurra no Vec, que vive até o fim da chamada.
        unsafe { EnumDisplayMonitors(std::ptr::null_mut(), std::ptr::null(), Some(cada), &mut v as *mut Vec<HMONITOR> as LPARAM) };
        v
    }

    /// Os monitores físicos de um monitor do Windows; os identificadores são soltos por `soltar`.
    fn fisicos(m: HMONITOR) -> Vec<PHYSICAL_MONITOR> {
        let mut n = 0u32;
        // SAFETY: só conta e preenche um Vec do tamanho contado.
        unsafe {
            if GetNumberOfPhysicalMonitorsFromHMONITOR(m, &mut n) == 0 || n == 0 || n > 8 {
                return Vec::new();
            }
            let mut v = vec![std::mem::zeroed::<PHYSICAL_MONITOR>(); n as usize];
            if GetPhysicalMonitorsFromHMONITOR(m, n, v.as_mut_ptr()) == 0 {
                return Vec::new();
            }
            v
        }
    }

    fn soltar(v: &[PHYSICAL_MONITOR]) {
        if !v.is_empty() {
            // SAFETY: os identificadores vieram de GetPhysicalMonitorsFromHMONITOR e são soltos uma vez.
            unsafe { DestroyPhysicalMonitors(v.len() as u32, v.as_ptr()) };
        }
    }

    fn faixa(f: &PHYSICAL_MONITOR) -> Option<(u32, u32, u32)> {
        let (mut min, mut atual, mut max) = (0u32, 0u32, 0u32);
        // SAFETY: lê o brilho pelo DDC/CI num identificador válido.
        (unsafe { GetMonitorBrightness(f.hPhysicalMonitor, &mut min, &mut atual, &mut max) } != 0).then_some((min, atual, max))
    }

    fn nome(f: &PHYSICAL_MONITOR, i: usize) -> String {
        // A estrutura do Windows é compactada: copia o texto antes de ler.
        let d = f.szPhysicalMonitorDescription;
        let n = String::from_utf16_lossy(&d).trim_end_matches('\0').trim().to_string();
        if n.is_empty() || n.eq_ignore_ascii_case("Generic PnP Monitor") { format!("Monitor {}", i + 1) } else { format!("{n} (monitor {})", i + 1) }
    }

    pub fn ler() -> Vec<Brilho> {
        let mut r = Vec::new();
        for (i, m) in monitores().into_iter().enumerate() {
            let fs = fisicos(m);
            if fs.is_empty() {
                r.push(Brilho { monitor: i, fisico: 0, nome: format!("Monitor {}", i + 1), atual: None });
            }
            for (k, f) in fs.iter().enumerate() {
                r.push(Brilho { monitor: i, fisico: k, nome: nome(f, i), atual: faixa(f).map(|(min, v, max)| para_porcento(v, min, max)) });
            }
            soltar(&fs);
        }
        r
    }

    pub fn definir(monitor: usize, fisico: usize, porcento: u32) -> Result<String, String> {
        let m = *monitores().get(monitor).ok_or("esse monitor não está mais ligado")?;
        let fs = fisicos(m);
        let r = (|| {
            let f = fs.get(fisico).ok_or("esse monitor não está mais ligado")?;
            let (min, _, max) = faixa(f).ok_or("esse monitor não aceita mudar o brilho pelo Windows (DDC/CI desligado no menu dele?)")?;
            // SAFETY: identificador válido até o `soltar` abaixo.
            if unsafe { SetMonitorBrightness(f.hPhysicalMonitor, de_porcento(porcento, min, max)) } == 0 {
                return Err("o monitor não aceitou o brilho".to_string());
            }
            Ok(nome(f, monitor))
        })();
        soltar(&fs);
        r
    }
}

#[cfg(not(windows))]
mod sistema {
    use super::Brilho;
    pub fn ler() -> Vec<Brilho> { Vec::new() }
    pub fn definir(_: usize, _: usize, _: u32) -> Result<String, String> { Err("o brilho só funciona no Windows".into()) }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn porcentagem_vai_e_volta_na_faixa_do_monitor() {
        assert_eq!(para_porcento(50, 0, 100), 50);
        assert_eq!(para_porcento(20, 20, 80), 0);
        assert_eq!(para_porcento(80, 20, 80), 100);
        assert_eq!(para_porcento(200, 0, 100), 100);
        assert_eq!(de_porcento(50, 20, 80), 50);
        assert_eq!(de_porcento(150, 0, 100), 100);
        assert_eq!(para_porcento(5, 5, 5), 100);
        for p in [0, 33, 67, 100] {
            assert_eq!(para_porcento(de_porcento(p, 0, 255), 0, 255), p);
        }
    }
}

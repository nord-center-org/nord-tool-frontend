//! Painel de monitores, parte 2 (SPEC-40 E106): trocar a resolução e a frequência com segurança. A troca vale só
//! até reiniciar (não vai para o registro do Windows) e volta sozinha em 15 segundos se a pessoa não confirmar; ao
//! confirmar, o NordTool grava o modo no registro. Só modos que o próprio monitor listou entram. Permissão
//! `sistema.alterar`, e cada troca, confirmação e volta entra no registro da ponte.

use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use super::{Modo, Monitor, MODULO};
use crate::ponte;

pub const SEGUNDOS_PARA_CONFIRMAR: u64 = 15;

static GERACAO: AtomicU64 = AtomicU64::new(0);
/// A troca que espera a confirmação: (geração, dispositivo, modo de antes, modo novo).
static PENDENTE: Mutex<Option<(u64, String, Modo, Modo)>> = Mutex::new(None);

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Troca {
    dispositivo: String,
    antes: Modo,
    novo: Modo,
    segundos: u64,
}

/// Confere o pedido contra o que o Windows contou: o monitor tem que estar ligado e o modo tem que estar na lista dele.
pub fn conferir(lista: &[Monitor], dispositivo: &str, modo: &Modo) -> Result<Modo, String> {
    let m = lista.iter().find(|m| m.dispositivo == dispositivo).ok_or("esse monitor não está mais ligado")?;
    if !m.modos.contains(modo) {
        return Err("esse monitor não aceita esse modo".into());
    }
    if m.atual == *modo {
        return Err("o monitor já está nesse modo".into());
    }
    Ok(m.atual.clone())
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn rotulo(m: &Modo) -> String {
    format!("{} × {} a {} Hz", m.largura, m.altura, m.frequencia)
}

/// Volta o monitor ao modo gravado no registro (o de antes da troca), se a troca ainda está pendente.
fn voltar_pendente(p: &std::path::Path, so_geracao: Option<u64>, como: &str) -> Result<bool, String> {
    let mut g = PENDENTE.lock().map_err(|_| "estado travado")?;
    let Some((geracao, dispositivo, antes, _)) = g.clone() else { return Ok(false) };
    if so_geracao.is_some_and(|s| s != geracao) {
        return Ok(false);
    }
    *g = None;
    drop(g);
    sistema::restaurar(&dispositivo)?;
    ponte::registrar(p, MODULO, "sistema.alterar", format!("{como} {dispositivo} para {}", rotulo(&antes)), None)?;
    Ok(true)
}

/// Troca o modo do monitor só até reiniciar e começa a contagem para voltar sozinho (permissão `sistema.alterar`).
#[tauri::command]
pub async fn monitores_trocar(app: AppHandle, dispositivo: String, modo: Modo) -> Result<Troca, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    voltar_pendente(&p, None, "Voltou")?;
    let lista = tauri::async_runtime::spawn_blocking(sistema::ler).await.map_err(|e| e.to_string())?;
    let antes = conferir(&lista, &dispositivo, &modo)?;
    sistema::aplicar(&dispositivo, &modo, false)?;
    let geracao = GERACAO.fetch_add(1, Ordering::SeqCst) + 1;
    *PENDENTE.lock().map_err(|_| "estado travado")? = Some((geracao, dispositivo.clone(), antes.clone(), modo.clone()));
    ponte::registrar(&p, MODULO, "sistema.alterar", format!("Trocou {dispositivo} para {} até confirmar", rotulo(&modo)), None)?;
    let pasta_volta = p.clone();
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_secs(SEGUNDOS_PARA_CONFIRMAR));
        let _ = voltar_pendente(&pasta_volta, Some(geracao), "Voltou sozinho, sem confirmação,");
    });
    Ok(Troca { dispositivo, antes, novo: modo, segundos: SEGUNDOS_PARA_CONFIRMAR })
}

/// Mantém a troca pendente: grava o modo novo no registro do Windows (permissão `sistema.alterar`).
#[tauri::command]
pub fn monitores_confirmar(app: AppHandle) -> Result<(), String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    let Some((_, dispositivo, _, novo)) = PENDENTE.lock().map_err(|_| "estado travado")?.take() else {
        return Err("não há troca esperando confirmação; ela pode ter voltado sozinha".into());
    };
    sistema::aplicar(&dispositivo, &novo, true)?;
    ponte::registrar(&p, MODULO, "sistema.alterar", format!("Confirmou {dispositivo} em {}", rotulo(&novo)), None).map(|_| ())
}

/// Volta agora a troca pendente (permissão `sistema.alterar`).
#[tauri::command]
pub fn monitores_voltar(app: AppHandle) -> Result<bool, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    voltar_pendente(&p, None, "Voltou")
}

#[cfg(windows)]
mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::Graphics::Gdi::{
        ChangeDisplaySettingsExW, CDS_TEST, CDS_UPDATEREGISTRY, DEVMODEW, DISP_CHANGE_SUCCESSFUL, DM_DISPLAYFREQUENCY, DM_PELSHEIGHT, DM_PELSWIDTH,
    };

    use super::Modo;
    pub use crate::monitores::sistema::ler;

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// Testa e aplica o modo; com `gravar`, vai para o registro (vale depois de reiniciar).
    pub fn aplicar(dispositivo: &str, m: &Modo, gravar: bool) -> Result<(), String> {
        let d = largo(dispositivo);
        // SAFETY: DEVMODEW zerado com o tamanho certo; as cadeias vivem até o fim das chamadas.
        unsafe {
            let mut dm: DEVMODEW = core::mem::zeroed();
            dm.dmSize = core::mem::size_of::<DEVMODEW>() as u16;
            dm.dmFields = DM_PELSWIDTH | DM_PELSHEIGHT | DM_DISPLAYFREQUENCY;
            dm.dmPelsWidth = m.largura;
            dm.dmPelsHeight = m.altura;
            dm.dmDisplayFrequency = m.frequencia;
            if ChangeDisplaySettingsExW(d.as_ptr(), &dm, core::ptr::null_mut(), CDS_TEST, core::ptr::null()) != DISP_CHANGE_SUCCESSFUL {
                return Err("o Windows recusou esse modo no teste".into());
            }
            let flags = if gravar { CDS_UPDATEREGISTRY } else { 0 };
            if ChangeDisplaySettingsExW(d.as_ptr(), &dm, core::ptr::null_mut(), flags, core::ptr::null()) != DISP_CHANGE_SUCCESSFUL {
                return Err("o Windows não trocou o modo".into());
            }
        }
        Ok(())
    }

    /// Volta ao modo gravado no registro.
    pub fn restaurar(dispositivo: &str) -> Result<(), String> {
        let d = largo(dispositivo);
        // SAFETY: sem DEVMODEW, o Windows volta ao modo do registro daquele monitor.
        let r = unsafe { ChangeDisplaySettingsExW(d.as_ptr(), core::ptr::null(), core::ptr::null_mut(), 0, core::ptr::null()) };
        if r == DISP_CHANGE_SUCCESSFUL { Ok(()) } else { Err("o Windows não voltou o modo".into()) }
    }
}

#[cfg(not(windows))]
mod sistema {
    use super::{Modo, Monitor};
    pub fn ler() -> Vec<Monitor> { Vec::new() }
    pub fn aplicar(_: &str, _: &Modo, _: bool) -> Result<(), String> { Err("trocar o modo só funciona no Windows".into()) }
    pub fn restaurar(_: &str) -> Result<(), String> { Err("trocar o modo só funciona no Windows".into()) }
}

#[cfg(test)]
mod testes {
    use super::*;

    fn modo(l: u32, a: u32, f: u32) -> Modo {
        Modo { largura: l, altura: a, frequencia: f }
    }

    #[test]
    fn so_aceita_modo_que_o_monitor_listou() {
        let m = Monitor { dispositivo: r"\\.\DISPLAY1".into(), atual: modo(1920, 1080, 60), modos: vec![modo(1920, 1080, 144), modo(1920, 1080, 60), modo(1280, 720, 60)], ..Default::default() };
        let l = [m];
        assert_eq!(conferir(&l, r"\\.\DISPLAY1", &modo(1920, 1080, 144)).unwrap(), modo(1920, 1080, 60));
        assert!(conferir(&l, r"\\.\DISPLAY1", &modo(3840, 2160, 60)).unwrap_err().contains("não aceita"));
        assert!(conferir(&l, r"\\.\DISPLAY1", &modo(1920, 1080, 60)).unwrap_err().contains("já está"));
        assert!(conferir(&l, r"\\.\DISPLAY2", &modo(1280, 720, 60)).unwrap_err().contains("não está mais"));
    }
}

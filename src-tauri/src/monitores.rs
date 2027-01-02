//! Painel de monitores, parte 1 (SPEC-40 E106). O exe pergunta ao Windows quais monitores estão ligados à área de
//! trabalho: o nome, a placa de vídeo, qual é o principal, a posição, a resolução, a frequência, a escala e a lista
//! das resoluções e frequências que cada um aceita. Só lê (`sistema.ler`): nada é trocado. O que vira texto e o que
//! fica em destaque a tela decide (utils/monitores.ts). Parte 2: trocar com segurança, no submódulo `troca`;
//! parte 3: perfis por monitor, em `perfis`.

pub mod perfis;
pub mod troca;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "monitores";
pub const MAX_MODOS: usize = 400;

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq, PartialOrd, Ord, Default)]
pub struct Modo { pub largura: u32, pub altura: u32, pub frequencia: u32 }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Monitor {
    pub dispositivo: String,
    pub nome: String,
    pub placa: String,
    pub principal: bool,
    pub x: i32,
    pub y: i32,
    pub atual: Modo,
    pub bits: u32,
    pub orientacao: u32,
    pub escala: Option<u32>,
    pub modos: Vec<Modo>,
}

/// Texto de um campo do Windows (UTF-16 terminado em zero).
pub fn texto_utf16(b: &[u16]) -> String {
    let fim = b.iter().position(|&c| c == 0).unwrap_or(b.len());
    String::from_utf16_lossy(&b[..fim]).trim().to_string()
}

/// Escala em % a partir do DPI (96 = 100%).
pub fn escala(dpi: u32) -> Option<u32> { (dpi > 0).then(|| (dpi * 100 + 48) / 96) }

/// Os modos só com a mesma cor do atual, sem repetir, do maior para o menor, e no máximo `MAX_MODOS`.
pub fn juntar_modos(brutos: &[(u32, u32, u32, u32)], bits: u32) -> Vec<Modo> {
    let mut v: Vec<Modo> = brutos.iter()
        .filter(|m| (bits == 0 || m.3 == bits) && m.0 > 0 && m.1 > 0)
        .map(|m| Modo { largura: m.0, altura: m.1, frequencia: m.2 })
        .collect();
    v.sort_by(|a, b| b.cmp(a));
    v.dedup();
    v.truncate(MAX_MODOS);
    v
}

#[cfg(windows)]
pub mod sistema {
    use windows_sys::Win32::Foundation::{LPARAM, RECT};
    use windows_sys::Win32::Graphics::Gdi::{
        EnumDisplayDevicesW, EnumDisplayMonitors, EnumDisplaySettingsExW, GetMonitorInfoW, DEVMODEW, DISPLAY_DEVICEW,
        DISPLAY_DEVICE_ATTACHED_TO_DESKTOP, DISPLAY_DEVICE_PRIMARY_DEVICE, ENUM_CURRENT_SETTINGS, HDC, HMONITOR, MONITORINFOEXW,
    };
    use windows_sys::Win32::UI::HiDpi::{GetDpiForMonitor, MDT_EFFECTIVE_DPI};

    use super::{escala, juntar_modos, texto_utf16, Modo, Monitor};

    unsafe extern "system" fn cada(h: HMONITOR, _: HDC, _: *mut RECT, dado: LPARAM) -> windows_sys::core::BOOL {
        let lista = &mut *(dado as *mut Vec<(String, u32)>);
        let mut info: MONITORINFOEXW = core::mem::zeroed();
        info.monitorInfo.cbSize = core::mem::size_of::<MONITORINFOEXW>() as u32;
        if GetMonitorInfoW(h, (&mut info as *mut MONITORINFOEXW).cast()) != 0 {
            let (mut x, mut y) = (0u32, 0u32);
            let dpi = if GetDpiForMonitor(h, MDT_EFFECTIVE_DPI, &mut x, &mut y) >= 0 { x } else { 0 };
            lista.push((texto_utf16(&info.szDevice), dpi));
        }
        1
    }

    fn modo_vazio() -> DEVMODEW {
        let mut m: DEVMODEW = unsafe { core::mem::zeroed() };
        m.dmSize = core::mem::size_of::<DEVMODEW>() as u16;
        m
    }

    pub fn ler() -> Vec<Monitor> {
        let mut dpis: Vec<(String, u32)> = Vec::new();
        let mut saida = Vec::new();
        unsafe {
            EnumDisplayMonitors(core::ptr::null_mut(), core::ptr::null(), Some(cada), &mut dpis as *mut _ as LPARAM);
            for i in 0..16u32 {
                let mut placa: DISPLAY_DEVICEW = core::mem::zeroed();
                placa.cb = core::mem::size_of::<DISPLAY_DEVICEW>() as u32;
                if EnumDisplayDevicesW(core::ptr::null(), i, &mut placa, 0) == 0 { break }
                if placa.StateFlags & DISPLAY_DEVICE_ATTACHED_TO_DESKTOP == 0 { continue }
                let dispositivo = texto_utf16(&placa.DeviceName);
                let mut tela: DISPLAY_DEVICEW = core::mem::zeroed();
                tela.cb = core::mem::size_of::<DISPLAY_DEVICEW>() as u32;
                let nome = if EnumDisplayDevicesW(placa.DeviceName.as_ptr(), 0, &mut tela, 0) != 0 { texto_utf16(&tela.DeviceString) } else { String::new() };
                let mut atual = modo_vazio();
                if EnumDisplaySettingsExW(placa.DeviceName.as_ptr(), ENUM_CURRENT_SETTINGS, &mut atual, 0) == 0 { continue }
                let mut brutos = Vec::new();
                let mut n = 0u32;
                loop {
                    let mut m = modo_vazio();
                    if n > 2000 || EnumDisplaySettingsExW(placa.DeviceName.as_ptr(), n, &mut m, 0) == 0 { break }
                    brutos.push((m.dmPelsWidth, m.dmPelsHeight, m.dmDisplayFrequency, m.dmBitsPerPel));
                    n += 1;
                }
                let pos = atual.Anonymous1.Anonymous2;
                saida.push(Monitor {
                    escala: dpis.iter().find(|d| d.0 == dispositivo).and_then(|d| escala(d.1)),
                    dispositivo, nome, placa: texto_utf16(&placa.DeviceString),
                    principal: placa.StateFlags & DISPLAY_DEVICE_PRIMARY_DEVICE != 0,
                    x: pos.dmPosition.x, y: pos.dmPosition.y,
                    atual: Modo { largura: atual.dmPelsWidth, altura: atual.dmPelsHeight, frequencia: atual.dmDisplayFrequency },
                    bits: atual.dmBitsPerPel, orientacao: pos.dmDisplayOrientation,
                    modos: juntar_modos(&brutos, atual.dmBitsPerPel),
                });
            }
        }
        saida
    }
}

/// Lista os monitores e os modos que cada um aceita (permissão `sistema.ler`). Só consulta o Windows.
#[tauri::command]
pub async fn monitores_ler(app: AppHandle) -> Result<Vec<Monitor>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = tauri::async_runtime::spawn_blocking(sistema::ler).await.map_err(|e| e.to_string());
    #[cfg(not(windows))]
    let lido = Err("o painel de monitores só funciona no Windows".into());
    lido
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn escala_pelo_dpi() {
        assert_eq!(escala(96), Some(100));
        assert_eq!(escala(120), Some(125));
        assert_eq!(escala(144), Some(150));
        assert_eq!(escala(0), None);
    }

    #[test]
    fn modos_sem_repetir_e_da_mesma_cor() {
        let b = [(1920, 1080, 60, 32), (1920, 1080, 60, 32), (1920, 1080, 144, 32), (1280, 720, 60, 32), (1920, 1080, 60, 16), (0, 0, 0, 32)];
        let m = juntar_modos(&b, 32);
        assert_eq!(m, vec![
            Modo { largura: 1920, altura: 1080, frequencia: 144 }, Modo { largura: 1920, altura: 1080, frequencia: 60 },
            Modo { largura: 1280, altura: 720, frequencia: 60 },
        ]);
        assert_eq!(texto_utf16(&"\\\\.\\DISPLAY1\0x".encode_utf16().collect::<Vec<_>>()), "\\\\.\\DISPLAY1");
    }

    #[test]
    fn monitores_le_e_troca_o_modo() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo monitores no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E106", vec!["sistema.ler".to_string(), "sistema.alterar".to_string()]));
    }
}

//! Zonas de janela, parte 1 (SPEC-40 E043): lista as janelas abertas e as áreas úteis dos monitores, e põe cada
//! janela escolhida numa zona (metade, terço, quarto…) do monitor escolhido. A tela monta o desenho; o Exe só
//! recebe frações da área útil e confere, logo antes de mexer, que a janela ainda é do mesmo programa. Abrir um
//! conjunto de apps já arrumado (as áreas de trabalho) vem na parte 2.
//! Parte 2: as áreas de trabalho ficam em `zonas_areas.rs` e usam daqui o retângulo, os monitores e as janelas.

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::ponte;

pub(crate) const MODULO: &str = "zonas";
const MAX_JANELAS: usize = 24;
/// Zona menor que 10% do lado não é uma zona útil.
const MENOR: f64 = 0.1;

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Janela {
    pub(crate) id: i64,
    titulo: String,
    /// O programa (o arquivo .exe) e o número do processo, conferidos de novo antes de mover.
    programa: String,
    pub(crate) processo: u32,
    /// O caminho inteiro do programa, para as áreas de trabalho (parte 2) acharem a janela dele.
    pub(crate) caminho: String,
}

#[derive(Serialize, Clone, Copy, Debug, PartialEq)]
pub struct Area {
    pub(crate) indice: usize,
    principal: bool,
    x: i32,
    y: i32,
    largura: i32,
    altura: i32,
}

/// Uma zona em frações da área útil do monitor (0 a 1).
#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
pub struct Zona {
    x: f64,
    y: f64,
    l: f64,
    a: f64,
}

#[derive(Deserialize, Clone, Debug)]
pub struct Pedido {
    janela: i64,
    processo: u32,
    monitor: usize,
    zona: Zona,
}

pub fn zona_valida(z: &Zona) -> bool {
    let ok = |v: f64| v.is_finite() && (0.0..=1.0).contains(&v);
    ok(z.x) && ok(z.y) && z.l >= MENOR && z.a >= MENOR && z.x + z.l <= 1.0 + 1e-9 && z.y + z.a <= 1.0 + 1e-9
}

/// O retângulo em pixels da zona dentro da área útil (x, y, largura, altura), sem sair dela.
pub fn retangulo(area: &Area, z: &Zona) -> (i32, i32, i32, i32) {
    let x0 = area.x + (z.x * f64::from(area.largura)).round() as i32;
    let y0 = area.y + (z.y * f64::from(area.altura)).round() as i32;
    let x1 = (area.x + ((z.x + z.l) * f64::from(area.largura)).round() as i32).min(area.x + area.largura);
    let y1 = (area.y + ((z.y + z.a) * f64::from(area.altura)).round() as i32).min(area.y + area.altura);
    (x0, y0, (x1 - x0).max(1), (y1 - y0).max(1))
}

fn conferir(pedidos: &[Pedido], areas: &[Area]) -> Result<(), String> {
    if pedidos.is_empty() || pedidos.len() > MAX_JANELAS {
        return Err(format!("escolha de 1 a {MAX_JANELAS} janelas"));
    }
    for p in pedidos {
        if !areas.iter().any(|a| a.indice == p.monitor) {
            return Err("esse monitor não está mais ligado".into());
        }
        if !zona_valida(&p.zona) {
            return Err("zona fora do monitor".into());
        }
        if pedidos.iter().filter(|o| o.janela == p.janela).count() > 1 {
            return Err("a mesma janela em duas zonas".into());
        }
    }
    Ok(())
}

/// As janelas abertas que dá para arrumar (permissão `janelas`).
#[tauri::command]
pub fn zonas_janelas(app: AppHandle) -> Result<Vec<Janela>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "janelas")?;
    Ok(sistema::janelas())
}

/// As áreas úteis dos monitores (sem a barra de tarefas), na ordem do Windows (permissão `janelas`).
#[tauri::command]
pub fn zonas_monitores(app: AppHandle) -> Result<Vec<Area>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "janelas")?;
    Ok(sistema::areas())
}

/// Põe cada janela na sua zona (permissão `janelas`) e registra. Devolve o que não deu para mover.
#[tauri::command]
pub fn zonas_aplicar(app: AppHandle, pedidos: Vec<Pedido>) -> Result<Vec<String>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "janelas")?;
    let areas = sistema::areas();
    conferir(&pedidos, &areas)?;
    let mut falhas = Vec::new();
    let mut movidas = 0;
    for p in &pedidos {
        let area = areas.iter().find(|a| a.indice == p.monitor).copied().ok_or("monitor sumiu")?;
        let (x, y, l, a) = retangulo(&area, &p.zona);
        match sistema::mover(p.janela, p.processo, x, y, l, a) {
            Ok(()) => movidas += 1,
            Err(e) => falhas.push(e),
        }
    }
    if movidas > 0 {
        ponte::registrar(&pasta, MODULO, "janelas", format!("Arrumou {movidas} janelas em zonas"), None)?;
    }
    Ok(falhas)
}

#[cfg(windows)]
pub(crate) mod sistema {
    use super::{Area, Janela};
    use windows_sys::Win32::Foundation::{CloseHandle, HWND, LPARAM, RECT};
    use windows_sys::Win32::Graphics::Gdi::{EnumDisplayMonitors, GetMonitorInfoW, HDC, HMONITOR, MONITORINFO};
    use windows_sys::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        EnumWindows, GetClassNameW, GetWindowLongPtrW, GetWindowTextW, GetWindowThreadProcessId, IsIconic, IsWindow, IsWindowVisible, IsZoomed, MONITORINFOF_PRIMARY,
        SetWindowPos, ShowWindow, GWL_EXSTYLE, SWP_NOACTIVATE, SWP_NOZORDER, SW_RESTORE, WS_EX_TOOLWINDOW,
    };

    const DO_WINDOWS: [&str; 5] = ["Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd", "Windows.UI.Core.CoreWindow"];

    fn h(id: i64) -> HWND { id as isize as HWND }

    fn texto(ler: impl Fn(&mut [u16]) -> i32) -> String {
        let mut b = [0u16; 256];
        let n = ler(&mut b).clamp(0, b.len() as i32) as usize;
        String::from_utf16_lossy(&b[..n])
    }

    fn processo_de(j: HWND) -> u32 {
        let mut p = 0u32;
        // SAFETY: só lê o dono da janela.
        unsafe { GetWindowThreadProcessId(j, &mut p) };
        p
    }

    pub fn caminho(processo: u32) -> String {
        // SAFETY: abre só para consultar o nome; o identificador é fechado logo em seguida.
        unsafe {
            let p = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, processo);
            if p.is_null() {
                return String::new();
            }
            let mut b = [0u16; 520];
            let mut n = b.len() as u32;
            let ok = QueryFullProcessImageNameW(p, PROCESS_NAME_WIN32, b.as_mut_ptr(), &mut n) != 0;
            CloseHandle(p);
            if !ok {
                return String::new();
            }
            String::from_utf16_lossy(&b[..n as usize])
        }
    }

    unsafe extern "system" fn cada_janela(j: HWND, lista: LPARAM) -> i32 {
        // SAFETY: `lista` é o Vec passado por `janelas`, vivo durante o EnumWindows.
        let v = unsafe { &mut *(lista as *mut Vec<i64>) };
        v.push(j as isize as i64);
        1
    }

    pub fn janelas() -> Vec<Janela> {
        let mut ids: Vec<i64> = Vec::new();
        // SAFETY: a função de volta só empurra no Vec, que vive até o fim da chamada.
        unsafe { EnumWindows(Some(cada_janela), &mut ids as *mut Vec<i64> as LPARAM) };
        let proprio = std::process::id();
        let mut v = Vec::new();
        for id in ids {
            let j = h(id);
            // SAFETY: só leituras sobre a janela listada agora.
            let visivel = unsafe { IsWindowVisible(j) != 0 && (GetWindowLongPtrW(j, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW) == 0 };
            let titulo = texto(|b| unsafe { GetWindowTextW(j, b.as_mut_ptr(), b.len() as i32) });
            let classe = texto(|b| unsafe { GetClassNameW(j, b.as_mut_ptr(), b.len() as i32) });
            let processo = processo_de(j);
            if !visivel || titulo.trim().is_empty() || DO_WINDOWS.contains(&classe.as_str()) || processo == proprio {
                continue;
            }
            let caminho = caminho(processo);
            let programa = caminho.rsplit('\\').next().unwrap_or_default().to_string();
            v.push(Janela { id, titulo: crate::topo::titulo_curto(&titulo), programa, processo, caminho });
            if v.len() >= 100 {
                break;
            }
        }
        v
    }

    unsafe extern "system" fn cada_monitor(m: HMONITOR, _: HDC, _: *mut RECT, lista: LPARAM) -> i32 {
        // SAFETY: `lista` é o Vec passado por `areas`; a estrutura tem o tamanho certo em cbSize.
        unsafe {
            let v = &mut *(lista as *mut Vec<Area>);
            let mut info: MONITORINFO = std::mem::zeroed();
            info.cbSize = std::mem::size_of::<MONITORINFO>() as u32;
            if GetMonitorInfoW(m, &mut info) != 0 {
                let r = info.rcWork;
                v.push(Area { indice: v.len(), principal: info.dwFlags & MONITORINFOF_PRIMARY != 0, x: r.left, y: r.top, largura: r.right - r.left, altura: r.bottom - r.top });
            }
        }
        1
    }

    pub fn areas() -> Vec<Area> {
        let mut v: Vec<Area> = Vec::new();
        // SAFETY: a função de volta só empurra no Vec, que vive até o fim da chamada.
        unsafe { EnumDisplayMonitors(std::ptr::null_mut(), std::ptr::null(), Some(cada_monitor), &mut v as *mut Vec<Area> as LPARAM) };
        v
    }

    pub fn mover(id: i64, processo: u32, x: i32, y: i32, l: i32, a: i32) -> Result<(), String> {
        let j = h(id);
        // SAFETY: confere que a janela existe e ainda é do mesmo processo antes de mexer.
        unsafe {
            if IsWindow(j) == 0 || processo_de(j) != processo {
                return Err("uma das janelas foi fechada; leia de novo".into());
            }
            if IsIconic(j) != 0 || IsZoomed(j) != 0 {
                ShowWindow(j, SW_RESTORE);
            }
            if SetWindowPos(j, std::ptr::null_mut(), x, y, l, a, SWP_NOZORDER | SWP_NOACTIVATE) == 0 {
                return Err("o Windows não deixou mover uma janela (programa aberto como administrador?)".into());
            }
        }
        Ok(())
    }
}

#[cfg(not(windows))]
pub(crate) mod sistema {
    use super::{Area, Janela};
    pub fn janelas() -> Vec<Janela> { Vec::new() }
    pub fn areas() -> Vec<Area> { Vec::new() }
    pub fn mover(_: i64, _: u32, _: i32, _: i32, _: i32, _: i32) -> Result<(), String> { Err("as zonas só funcionam no Windows".into()) }
}

#[cfg(test)]
mod testes {
    use super::*;

    const AREA: Area = Area { indice: 1, principal: false, x: 1920, y: 0, largura: 1920, altura: 1040 };

    #[test]
    fn retangulo_dentro_da_area_util() {
        assert_eq!(retangulo(&AREA, &Zona { x: 0.0, y: 0.0, l: 0.5, a: 1.0 }), (1920, 0, 960, 1040));
        assert_eq!(retangulo(&AREA, &Zona { x: 0.5, y: 0.5, l: 0.5, a: 0.5 }), (2880, 520, 960, 520));
        let terco = retangulo(&AREA, &Zona { x: 2.0 / 3.0, y: 0.0, l: 1.0 / 3.0, a: 1.0 });
        assert_eq!(terco.0 + terco.2, 1920 + 1920);
    }

    #[test]
    fn so_zonas_de_verdade_e_uma_janela_por_zona() {
        assert!(zona_valida(&Zona { x: 0.0, y: 0.0, l: 1.0, a: 1.0 }));
        assert!(!zona_valida(&Zona { x: 0.6, y: 0.0, l: 0.5, a: 1.0 }));
        assert!(!zona_valida(&Zona { x: 0.0, y: 0.0, l: 0.05, a: 1.0 }));
        assert!(!zona_valida(&Zona { x: f64::NAN, y: 0.0, l: 0.5, a: 0.5 }));
        let p = |janela, monitor| Pedido { janela, processo: 1, monitor, zona: Zona { x: 0.0, y: 0.0, l: 0.5, a: 1.0 } };
        assert!(conferir(&[p(1, 1), p(2, 1)], &[AREA]).is_ok());
        assert!(conferir(&[p(1, 1), p(1, 1)], &[AREA]).unwrap_err().contains("duas zonas"));
        assert!(conferir(&[p(1, 0)], &[AREA]).unwrap_err().contains("monitor"));
        assert!(conferir(&[], &[AREA]).is_err());
    }

    #[test]
    fn zonas_tem_as_permissoes_da_e043() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo zonas no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E043", vec!["janelas".to_string(), "processos".to_string()]));
    }
}

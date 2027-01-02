//! Captura com rolagem automática, parte 3 (SPEC-40 E040): no Exe, entre uma captura e a próxima, o NordTool manda a
//! roda do mouse descer na janela que está sob o cursor, e a tela junta as partes sem repetir o trecho igual (parte 2).
//! Só a roda, uma vez por pedido da tela, que para sozinha no fim da página. Como a janela do NordTool pode estar por
//! trás da que rola, mexer o mouse também para: cada passo confere que o cursor segue onde estava. Passa pela
//! ponte (módulo `rolagem`, permissão `entrada`), e cada rolagem completa entra no registro.

use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "rolagem";
/// Três "dentes" da roda por passo, como uma rolada curta com o dedo.
pub const DENTES: i32 = 3;
pub const MAX_PASSOS: u32 = 40;
/// Quanto o cursor pode andar entre um passo e outro sem contar como "a pessoa pegou o mouse".
pub const TOLERANCIA: i32 = 12;

static CURSOR: std::sync::Mutex<Option<(i32, i32)>> = std::sync::Mutex::new(None);

/// A pessoa mexeu o mouse desde o passo anterior.
pub fn mexeu(antes: Option<(i32, i32)>, agora: (i32, i32)) -> bool {
    antes.is_some_and(|(x, y)| (x - agora.0).abs() > TOLERANCIA || (y - agora.1).abs() > TOLERANCIA)
}

/// O quanto a roda desce num passo, no valor que o Windows espera (120 por dente; negativo desce).
pub fn delta(dentes: i32) -> i32 {
    -(dentes.clamp(1, 10) * 120)
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

/// Desce a roda do mouse um passo na janela sob o cursor (permissão `entrada`). No primeiro passo guarda onde está o
/// cursor; nos seguintes, se ele andou, para sem rolar.
#[tauri::command]
pub fn rolagem_rolar(app: AppHandle, primeiro: bool) -> Result<(), String> {
    ponte::exigir(&ponte::CATALOGO, &pasta(&app)?, MODULO, "entrada")?;
    let agora = sistema::cursor();
    let mut guardado = CURSOR.lock().map_err(|_| "a rolagem está ocupada".to_string())?;
    if !primeiro && agora.is_some_and(|a| mexeu(*guardado, a)) {
        *guardado = None;
        return Err("parou: o mouse mexeu".into());
    }
    *guardado = agora;
    sistema::rolar(delta(DENTES))
}

/// Registra uma captura com rolagem terminada, com quantos passos deu (permissão `entrada`).
#[tauri::command]
pub fn rolagem_registrar(app: AppHandle, passos: u32) -> Result<(), String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    ponte::registrar(&p, MODULO, "entrada", format!("Capturou com rolagem automática em {} passos", passos.min(MAX_PASSOS)), None).map(|_| ())
}

#[cfg(windows)]
mod sistema {
    use windows_sys::Win32::Foundation::POINT;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{SendInput, INPUT, INPUT_0, INPUT_MOUSE, MOUSEEVENTF_WHEEL, MOUSEINPUT};
    use windows_sys::Win32::UI::WindowsAndMessaging::GetCursorPos;

    pub fn cursor() -> Option<(i32, i32)> {
        let mut p = POINT { x: 0, y: 0 };
        // SAFETY: só lê a posição do cursor.
        (unsafe { GetCursorPos(&mut p) } != 0).then_some((p.x, p.y))
    }

    pub fn rolar(delta: i32) -> Result<(), String> {
        let e = INPUT { r#type: INPUT_MOUSE, Anonymous: INPUT_0 { mi: MOUSEINPUT { dx: 0, dy: 0, mouseData: delta as u32, dwFlags: MOUSEEVENTF_WHEEL, time: 0, dwExtraInfo: 0 } } };
        // SAFETY: um INPUT que vive até o fim da chamada, com o tamanho certo.
        let n = unsafe { SendInput(1, &e, std::mem::size_of::<INPUT>() as i32) };
        if n == 1 { Ok(()) } else { Err("o Windows não deixou rolar agora".into()) }
    }
}

#[cfg(not(windows))]
mod sistema {
    pub fn cursor() -> Option<(i32, i32)> {
        None
    }
    pub fn rolar(_: i32) -> Result<(), String> {
        Err("a rolagem automática existe só no Windows".into())
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn roda_desce_em_dentes_de_120() {
        assert_eq!(delta(3), -360);
        assert_eq!((delta(0), delta(50)), (-120, -1200));
    }

    #[test]
    fn mexer_o_mouse_para() {
        assert!(!mexeu(None, (10, 10)));
        assert!(!mexeu(Some((10, 10)), (10 + TOLERANCIA, 10)));
        assert!(mexeu(Some((10, 10)), (10, 10 + TOLERANCIA + 1)));
    }

    #[test]
    fn rolagem_tem_a_permissao_da_e040() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo rolagem no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E040", vec!["entrada".to_string()]));
    }
}

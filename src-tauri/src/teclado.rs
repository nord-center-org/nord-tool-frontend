//! Remapear o teclado (SPEC-40 E064): troca teclas do teclado inteiro pelo "Scancode Map" do próprio Windows (o
//! mesmo que o SharpKeys usa), com backup e desfazer. Só teclas de uma lista fechada entram: as de modificador e as
//! pouco usadas (Caps Lock, Insert, Scroll Lock, as do Windows e de menu, F1 a F12…). Letras e números não entram,
//! para ninguém trocar uma tecla de senha por engano. Gravar pede administrador (pelo auxiliar da E008) e vale
//! depois de reiniciar o Windows. Antes de cada troca, o mapa que estava fica guardado em `teclado-anterior.json`,
//! e Desfazer volta para ele. Passa pela ponte (módulo `teclado`, `sistema.alterar` e `admin`).

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "teclado";
const ANTERIOR: &str = "teclado-anterior.json";
pub const MAX_PARES: usize = 20;

/// As teclas que podem ser trocadas, pelo código de varredura (as estendidas com 0xE0 na frente).
pub const TECLAS: [(u16, &str); 33] = [
    (0x0001, "Esc"), (0x003A, "Caps Lock"), (0x001D, "Ctrl esquerdo"), (0xE01D, "Ctrl direito"), (0x002A, "Shift esquerdo"),
    (0x0036, "Shift direito"), (0x0038, "Alt esquerdo"), (0xE038, "Alt direito (AltGr)"), (0xE05B, "Windows esquerdo"),
    (0xE05C, "Windows direito"), (0xE05D, "Menu"), (0xE052, "Insert"), (0x0046, "Scroll Lock"), (0x0045, "Num Lock"),
    (0xE037, "Print Screen"), (0xE047, "Home"), (0xE04F, "End"), (0xE049, "Page Up"), (0xE051, "Page Down"),
    (0x003B, "F1"), (0x003C, "F2"), (0x003D, "F3"), (0x003E, "F4"), (0x003F, "F5"), (0x0040, "F6"), (0x0041, "F7"),
    (0x0042, "F8"), (0x0043, "F9"), (0x0044, "F10"), (0x0057, "F11"), (0x0058, "F12"), (0xE053, "Delete"), (0x000E, "Backspace"),
];

pub fn conhecida(c: u16) -> bool {
    TECLAS.iter().any(|(k, _)| *k == c)
}

/// Pares (de, para): `de` da lista, `para` da lista ou 0 (desligar a tecla), sem `de` repetido e sem trocar por ela mesma.
pub fn validar(pares: &[[u16; 2]]) -> Result<(), String> {
    if pares.len() > MAX_PARES {
        return Err(format!("são até {MAX_PARES} trocas"));
    }
    for (i, [de, para]) in pares.iter().enumerate() {
        if !conhecida(*de) || (*para != 0 && !conhecida(*para)) {
            return Err("essa tecla não está na lista das que podem ser trocadas".into());
        }
        if de == para {
            return Err("trocar uma tecla por ela mesma não muda nada".into());
        }
        if pares[..i].iter().any(|[d, _]| d == de) {
            return Err("a mesma tecla aparece em duas trocas".into());
        }
    }
    Ok(())
}

/// O valor binário do Scancode Map: cabeçalho de 8 zeros, a contagem (pares + 1), cada par (para, de) e o fim.
pub fn codificar(pares: &[[u16; 2]]) -> Vec<u8> {
    let mut v = vec![0u8; 8];
    v.extend(((pares.len() + 1) as u32).to_le_bytes());
    for [de, para] in pares {
        v.extend(para.to_le_bytes());
        v.extend(de.to_le_bytes());
    }
    v.extend([0u8; 4]);
    v
}

/// O caminho de volta, para ler o mapa que já está no Windows. Valor estranho vira `None`, e a tela avisa.
pub fn decodificar(b: &[u8]) -> Option<Vec<[u16; 2]>> {
    if b.len() < 16 || b[..8] != [0; 8] {
        return None;
    }
    let n = u32::from_le_bytes([b[8], b[9], b[10], b[11]]) as usize;
    if n == 0 || b.len() != 12 + n * 4 || b[b.len() - 4..] != [0; 4] {
        return None;
    }
    Some((0..n - 1).map(|i| {
        let o = 12 + i * 4;
        [u16::from_le_bytes([b[o + 2], b[o + 3]]), u16::from_le_bytes([b[o], b[o + 1]])]
    }).collect())
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Mapa {
    /// O mapa gravado agora no Windows; `None` quando ele tem um formato que o NordTool não reconhece.
    atual: Option<Vec<[u16; 2]>>,
    /// Se há um mapa anterior guardado para Desfazer.
    desfazer: bool,
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn ler(p: &std::path::Path) -> Mapa {
    Mapa { atual: sistema::ler_mapa().map_or(Some(Vec::new()), |b| decodificar(&b)), desfazer: p.join(ANTERIOR).exists() }
}

/// O mapa de agora e se há como desfazer (permissão `sistema.alterar`; ler não pede administrador).
#[tauri::command]
pub fn teclado_ler(app: AppHandle) -> Result<Mapa, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    Ok(ler(&p))
}

async fn pedir(app: &AppHandle, pares: Vec<[u16; 2]>) -> Result<(), String> {
    let p = pasta(app)?;
    let acao = crate::admin::Acao::MapaTeclado { pares };
    acao.validar()?;
    let pedido = acao.clone();
    tauri::async_runtime::spawn_blocking(move || crate::admin::pedir(&pedido)).await.map_err(|e| e.to_string())??;
    ponte::registrar(&p, MODULO, "admin", acao.resumo(), None).map(|_| ())
}

/// Grava as trocas (permissões `sistema.alterar` e `admin`): guarda antes o mapa que estava, para Desfazer.
#[tauri::command]
pub async fn teclado_aplicar(app: AppHandle, pares: Vec<[u16; 2]>) -> Result<Mapa, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "admin")?;
    validar(&pares)?;
    let antes = ler(&p).atual.ok_or("o teclado já tem um mapa que o NordTool não reconhece; volte ao normal antes")?;
    std::fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ANTERIOR), serde_json::to_string(&antes).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    pedir(&app, pares).await?;
    Ok(ler(&p))
}

/// Volta ao mapa guardado antes da última troca (ou ao normal, com `normal`), permissões `sistema.alterar` e `admin`.
#[tauri::command]
pub async fn teclado_desfazer(app: AppHandle, normal: bool) -> Result<Mapa, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "admin")?;
    let pares: Vec<[u16; 2]> = if normal {
        Vec::new()
    } else {
        let t = std::fs::read_to_string(p.join(ANTERIOR)).map_err(|_| "não há troca para desfazer")?;
        serde_json::from_str(&t).map_err(|_| "o backup do teclado está estragado; use Voltar ao normal")?
    };
    validar(&pares)?;
    pedir(&app, pares).await?;
    let _ = std::fs::remove_file(p.join(ANTERIOR));
    Ok(ler(&p))
}

const CHAVE: &str = "SYSTEM\\CurrentControlSet\\Control\\Keyboard Layout";

#[cfg(windows)]
mod sistema {
    use super::CHAVE;
    use windows_sys::Win32::System::Registry::{RegDeleteKeyValueW, RegGetValueW, RegSetKeyValueW, HKEY_LOCAL_MACHINE, REG_BINARY, RRF_RT_REG_BINARY};

    fn largo(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(Some(0)).collect()
    }

    /// O valor atual (sem administrador), ou `None` se não existe.
    pub fn ler_mapa() -> Option<Vec<u8>> {
        let (k, v) = (largo(CHAVE), largo("Scancode Map"));
        let mut b = vec![0u8; 512];
        let mut n = b.len() as u32;
        // SAFETY: o buffer tem `n` bytes; a função só lê o registro.
        let r = unsafe { RegGetValueW(HKEY_LOCAL_MACHINE, k.as_ptr(), v.as_ptr(), RRF_RT_REG_BINARY, std::ptr::null_mut(), b.as_mut_ptr().cast(), &mut n) };
        (r == 0).then(|| { b.truncate(n as usize); b })
    }

    /// No auxiliar elevado: grava ou apaga o valor.
    pub fn gravar(bytes: Option<&[u8]>) -> Result<(), String> {
        let (k, v) = (largo(CHAVE), largo("Scancode Map"));
        // SAFETY: as strings e os bytes vivem até o fim da chamada.
        let r = unsafe {
            match bytes {
                Some(b) => RegSetKeyValueW(HKEY_LOCAL_MACHINE, k.as_ptr(), v.as_ptr(), REG_BINARY, b.as_ptr().cast(), b.len() as u32),
                None => match RegDeleteKeyValueW(HKEY_LOCAL_MACHINE, k.as_ptr(), v.as_ptr()) { 2 => 0, r => r },
            }
        };
        if r == 0 { Ok(()) } else { Err("o Windows não gravou o mapa do teclado".into()) }
    }
}

#[cfg(not(windows))]
mod sistema {
    pub fn ler_mapa() -> Option<Vec<u8>> { None }
    pub fn gravar(_: Option<&[u8]>) -> Result<(), String> { Err("remapear o teclado só funciona no Windows".into()) }
}

/// Chamado pelo auxiliar de administrador depois de conferir a ação de novo.
pub fn gravar_mapa(pares: &[[u16; 2]]) -> Result<(), String> {
    validar(pares)?;
    if pares.is_empty() { sistema::gravar(None) } else { sistema::gravar(Some(&codificar(pares))) }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn mapa_vai_e_volta_no_formato_do_windows() {
        // Caps Lock vira Ctrl esquerdo e o Insert é desligado.
        let pares = vec![[0x003A, 0x001D], [0xE052, 0]];
        let b = codificar(&pares);
        assert_eq!(b, [0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0x1D, 0, 0x3A, 0, 0, 0, 0x52, 0xE0, 0, 0, 0, 0]);
        assert_eq!(decodificar(&b), Some(pares));
        assert_eq!(decodificar(&codificar(&[])), Some(vec![]));
        assert_eq!(decodificar(&[1, 2, 3]), None);
    }

    #[test]
    fn so_teclas_da_lista() {
        assert!(validar(&[[0x003A, 0x001D]]).is_ok());
        assert!(validar(&[[0x001E, 0x001D]]).is_err(), "a letra A não entra");
        assert!(validar(&[[0x003A, 0x003A]]).is_err());
        assert!(validar(&[[0x003A, 0x001D], [0x003A, 0]]).is_err());
        assert!(validar(&vec![[0x003A, 0]; MAX_PARES + 1]).is_err());
    }

    #[test]
    fn teclado_tem_as_permissoes_da_e064() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo teclado no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E064", vec!["sistema.alterar".to_string(), "admin".to_string()]));
    }
}

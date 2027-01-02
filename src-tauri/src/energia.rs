//! Energia, parte 1 (SPEC-40 E057): lista os planos de energia do Windows, troca o plano ativo e liga o "não
//! dormir" (o PC e, se a pessoa quiser, a tela não apagam) até ela desligar ou até o tempo escolhido acabar.
//! Nada pede administrador. Brilho por monitor vem na parte 2; o limite de bateria depende do fabricante do
//! notebook e não tem um jeito comum no Windows.

use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "energia";
pub const MAX_MINUTOS: u64 = 24 * 60;

/// O "não dormir" roda numa linha própria: o pedido ao Windows vale enquanto ela vive.
static ACORDADO: AtomicBool = AtomicBool::new(false);
static ATE: AtomicU64 = AtomicU64::new(0);
static GERACAO: AtomicU64 = AtomicU64::new(0);

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Plano {
    id: String,
    nome: String,
    ativo: bool,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Energia {
    planos: Vec<Plano>,
    nao_dormir: bool,
    /// Segundos desde 1970 em que o "não dormir" desliga sozinho (0 = até desligar à mão).
    ate: u64,
}

/// GUID do Windows (16 bytes) em texto, como o powercfg mostra.
pub fn guid_texto(b: &[u8; 16]) -> String {
    let d1 = u32::from_le_bytes([b[0], b[1], b[2], b[3]]);
    let d2 = u16::from_le_bytes([b[4], b[5]]);
    let d3 = u16::from_le_bytes([b[6], b[7]]);
    format!("{d1:08x}-{d2:04x}-{d3:04x}-{:02x}{:02x}-{}", b[8], b[9], b[10..].iter().map(|x| format!("{x:02x}")).collect::<String>())
}

pub fn guid_bytes(t: &str) -> Option<[u8; 16]> {
    let p: Vec<&str> = t.split('-').collect();
    if p.len() != 5 || [8, 4, 4, 4, 12] != [p[0].len(), p[1].len(), p[2].len(), p[3].len(), p[4].len()] {
        return None;
    }
    let mut b = [0u8; 16];
    b[..4].copy_from_slice(&u32::from_str_radix(p[0], 16).ok()?.to_le_bytes());
    b[4..6].copy_from_slice(&u16::from_str_radix(p[1], 16).ok()?.to_le_bytes());
    b[6..8].copy_from_slice(&u16::from_str_radix(p[2], 16).ok()?.to_le_bytes());
    let resto = format!("{}{}", p[3], p[4]);
    for i in 0..8 {
        b[8 + i] = u8::from_str_radix(resto.get(i * 2..i * 2 + 2)?, 16).ok()?;
    }
    Some(b)
}

fn agora() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs())
}

fn estado() -> Result<Energia, String> {
    Ok(Energia { planos: sistema::planos()?, nao_dormir: ACORDADO.load(Ordering::SeqCst), ate: ATE.load(Ordering::SeqCst) })
}

/// Os planos e o "não dormir" (permissão `sistema.ler`).
#[tauri::command]
pub fn energia_ler(app: AppHandle) -> Result<Energia, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    estado()
}

/// Troca o plano ativo, só para um da lista do Windows (permissão `sistema.alterar`), e registra.
#[tauri::command]
pub fn energia_plano(app: AppHandle, id: String) -> Result<Energia, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    let planos = sistema::planos()?;
    let plano = planos.iter().find(|p| p.id == id).ok_or("esse plano não está na lista do Windows")?;
    let antes = planos.iter().find(|p| p.ativo).map_or_else(|| "nenhum".to_string(), |p| p.nome.clone());
    sistema::ativar(&guid_bytes(&id).ok_or("plano inválido")?)?;
    ponte::registrar(&pasta, MODULO, "sistema.alterar", format!("Trocou o plano de energia de {antes} para {}", plano.nome), None)?;
    estado()
}

/// Liga ou desliga o "não dormir" (permissão `sistema.alterar`). `minutos` 0 = até desligar; `tela` = tela acesa.
#[tauri::command]
pub fn energia_nao_dormir(app: AppHandle, ligar: bool, minutos: u64, tela: bool) -> Result<Energia, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    if minutos > MAX_MINUTOS {
        return Err("o tempo vai até 24 horas".into());
    }
    // Uma geração nova faz a linha anterior (se houver) soltar o pedido e sair.
    let minha = GERACAO.fetch_add(1, Ordering::SeqCst) + 1;
    ACORDADO.store(ligar, Ordering::SeqCst);
    ATE.store(if ligar && minutos > 0 { agora() + minutos * 60 } else { 0 }, Ordering::SeqCst);
    if ligar {
        std::thread::spawn(move || {
            sistema::manter_acordado(true, tela);
            while GERACAO.load(Ordering::SeqCst) == minha {
                let ate = ATE.load(Ordering::SeqCst);
                if ate != 0 && agora() >= ate {
                    ACORDADO.store(false, Ordering::SeqCst);
                    ATE.store(0, Ordering::SeqCst);
                    break;
                }
                std::thread::sleep(std::time::Duration::from_secs(1));
            }
            sistema::manter_acordado(false, false);
        });
    }
    let resumo = if !ligar { "Desligou o não dormir".to_string() } else if minutos > 0 { format!("Ligou o não dormir por {minutos} minutos") } else { "Ligou o não dormir até desligar".to_string() };
    ponte::registrar(&pasta, MODULO, "sistema.alterar", resumo, None)?;
    estado()
}

#[cfg(windows)]
mod sistema {
    use super::{guid_texto, Plano};
    use windows_sys::core::GUID;
    use windows_sys::Win32::Foundation::LocalFree;
    use windows_sys::Win32::System::Power::{
        PowerEnumerate, PowerGetActiveScheme, PowerReadFriendlyName, PowerSetActiveScheme, SetThreadExecutionState, ACCESS_SCHEME, ES_CONTINUOUS,
        ES_DISPLAY_REQUIRED, ES_SYSTEM_REQUIRED,
    };

    fn para_bytes(g: &GUID) -> [u8; 16] {
        let mut b = [0u8; 16];
        b[..4].copy_from_slice(&g.data1.to_le_bytes());
        b[4..6].copy_from_slice(&g.data2.to_le_bytes());
        b[6..8].copy_from_slice(&g.data3.to_le_bytes());
        b[8..].copy_from_slice(&g.data4);
        b
    }

    fn de_bytes(b: &[u8; 16]) -> GUID {
        GUID {
            data1: u32::from_le_bytes([b[0], b[1], b[2], b[3]]),
            data2: u16::from_le_bytes([b[4], b[5]]),
            data3: u16::from_le_bytes([b[6], b[7]]),
            data4: [b[8], b[9], b[10], b[11], b[12], b[13], b[14], b[15]],
        }
    }

    fn nome(g: &GUID) -> String {
        let mut buf = [0u16; 256];
        let mut tam = (buf.len() * 2) as u32;
        // SAFETY: o buffer tem `tam` bytes; as chaves e subgrupos nulos pedem o nome do próprio plano.
        let r = unsafe { PowerReadFriendlyName(std::ptr::null_mut(), g, std::ptr::null(), std::ptr::null(), buf.as_mut_ptr().cast(), &mut tam) };
        if r != 0 {
            return "Plano sem nome".into();
        }
        let n = (tam as usize / 2).min(buf.len());
        String::from_utf16_lossy(&buf[..n]).trim_end_matches('\0').trim().to_string()
    }

    fn ativo() -> Option<[u8; 16]> {
        let mut p: *mut GUID = std::ptr::null_mut();
        // SAFETY: o Windows aloca o GUID; ele é lido e liberado com LocalFree.
        unsafe {
            if PowerGetActiveScheme(std::ptr::null_mut(), &mut p) != 0 || p.is_null() {
                return None;
            }
            let b = para_bytes(&*p);
            LocalFree(p.cast());
            Some(b)
        }
    }

    pub fn planos() -> Result<Vec<Plano>, String> {
        let atual = ativo();
        let mut v = Vec::new();
        for i in 0..32u32 {
            let mut g: GUID = unsafe { std::mem::zeroed() };
            let mut tam = std::mem::size_of::<GUID>() as u32;
            // SAFETY: `g` tem `tam` bytes; a lista termina com ERROR_NO_MORE_ITEMS.
            let r = unsafe { PowerEnumerate(std::ptr::null_mut(), std::ptr::null(), std::ptr::null(), ACCESS_SCHEME, i, (&mut g as *mut GUID).cast(), &mut tam) };
            if r != 0 {
                break;
            }
            let b = para_bytes(&g);
            v.push(Plano { id: guid_texto(&b), nome: nome(&g), ativo: atual == Some(b) });
        }
        if v.is_empty() { Err("o Windows não mostrou os planos de energia".into()) } else { Ok(v) }
    }

    pub fn ativar(b: &[u8; 16]) -> Result<(), String> {
        let g = de_bytes(b);
        // SAFETY: GUID válido que vive até o fim da chamada.
        if unsafe { PowerSetActiveScheme(std::ptr::null_mut(), &g) } == 0 { Ok(()) } else { Err("o Windows não trocou o plano".into()) }
    }

    /// Vale para a linha que chama: ligado, o Windows não dorme (e não apaga a tela, com `tela`).
    pub fn manter_acordado(ligar: bool, tela: bool) {
        let f = if !ligar { ES_CONTINUOUS } else if tela { ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED } else { ES_CONTINUOUS | ES_SYSTEM_REQUIRED };
        // SAFETY: só muda o pedido desta linha ao Windows.
        unsafe { SetThreadExecutionState(f) };
    }
}

#[cfg(not(windows))]
mod sistema {
    use super::Plano;
    pub fn planos() -> Result<Vec<Plano>, String> { Err("a energia só funciona no Windows".into()) }
    pub fn ativar(_: &[u8; 16]) -> Result<(), String> { Err("a energia só funciona no Windows".into()) }
    pub fn manter_acordado(_: bool, _: bool) {}
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn guid_vai_e_volta_como_o_powercfg_mostra() {
        // Equilibrado, no formato do powercfg /list.
        let t = "381b4222-f694-41f0-9685-ff5bb260df2e";
        let b = guid_bytes(t).unwrap();
        assert_eq!(&b[..4], &[0x22, 0x42, 0x1b, 0x38]);
        assert_eq!(guid_texto(&b), t);
        assert!(guid_bytes("381b4222-f694-41f0-9685").is_none());
        assert!(guid_bytes("zzzzzzzz-f694-41f0-9685-ff5bb260df2e").is_none());
        assert!(guid_bytes("381b4222-f694-41f0-9685-ff5bb260df2").is_none());
    }

    #[test]
    fn energia_tem_as_permissoes_da_e057() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo energia no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E057", vec!["sistema.ler".to_string(), "sistema.alterar".to_string()]));
    }
}

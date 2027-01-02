//! Auxiliar de administrador (SPEC-40 E008).
//!
//! O exe roda sem privilégio. Uma ação que precisa de administrador abre o próprio exe de novo com
//! `--auxiliar-admin <ação>`, pelo verbo `runas`: o Windows mostra a confirmação (UAC), e só depois do "Sim" o
//! auxiliar roda, sem janela, só aquela ação e sai. A ação vem de uma lista fechada (`Acao`) e é conferida de novo
//! no lado elevado, porque o pedido atravessa a linha de comando.

use serde::{Deserialize, Serialize};

pub const ARG_AUXILIAR: &str = "--auxiliar-admin";
/// O módulo da ponte (E007): cada ação ainda precisa da permissão `admin` ligada.
pub const MODULO: &str = "auxiliar";

/// A lista fechada. Cada etapa que precisa de administrador acrescenta a sua ação aqui, por PR.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "acao", rename_all = "kebab-case")]
pub enum Acao {
    /// Ponto de restauração do Windows antes de uma mudança grande (E033, E064, E107).
    PontoRestauracao { descricao: String },
    /// Remapear o teclado (E064): grava o "Scancode Map" do Windows com os pares de teclas (de, para), ou apaga o
    /// valor quando a lista vem vazia. Só teclas da lista fechada de `crate::teclado`; vale depois de reiniciar.
    MapaTeclado { pares: Vec<[u16; 2]> },
    /// Inicialização (E031, parte 2): liga ou desliga um item de todos os usuários no StartupApproved da máquina, como
    /// o Gerenciador de Tarefas. O item tem que existir agora; o comando e o atalho não mudam.
    InicioTodos { id: String, ligar: bool },
    /// Ajustes do Windows, modo Avançado (E033, parte 2): grava ou apaga políticas da lista fechada de
    /// `crate::ajustes::maquina`, com o ponto de restauração antes quando `ponto`.
    AjustesMaquina { itens: Vec<(String, Option<u32>)>, ponto: bool },
}

impl Acao {
    pub fn validar(&self) -> Result<(), String> {
        match self {
            Acao::PontoRestauracao { descricao } => {
                let ok = !descricao.trim().is_empty()
                    && descricao.chars().count() <= 60
                    && descricao.chars().all(|c| c.is_alphanumeric() || " -_.,()".contains(c));
                if ok { Ok(()) } else { Err("a descrição do ponto de restauração tem que ter até 60 letras, números e pontuação simples".into()) }
            }
            Acao::MapaTeclado { pares } => crate::teclado::validar(pares),
            Acao::InicioTodos { id, .. } => if crate::inicializacao::id_maquina_ok(id) { Ok(()) } else { Err("item de inicialização inválido".into()) },
            Acao::AjustesMaquina { itens, .. } => crate::ajustes::maquina::validar(itens),
        }
    }

    pub fn resumo(&self) -> String {
        match self {
            Acao::PontoRestauracao { descricao } => format!("Criou o ponto de restauração \"{descricao}\""),
            Acao::MapaTeclado { pares } if pares.is_empty() => "Voltou o teclado ao normal (vale depois de reiniciar)".into(),
            Acao::MapaTeclado { pares } => format!("Remapeou {} teclas do teclado (vale depois de reiniciar)", pares.len()),
            Acao::InicioTodos { id, ligar } => {
                let nome = id.split_once('|').map_or(id.as_str(), |(_, n)| n);
                format!("{} {nome} na inicialização de todos os usuários", if *ligar { "Religou" } else { "Desligou" })
            }
            Acao::AjustesMaquina { itens, .. } => {
                let ids: Vec<&str> = itens.iter().map(|(i, _)| i.as_str()).collect();
                format!("Mudou ajustes do modo Avançado, com ponto de restauração antes: {}", ids.join(", "))
            }
        }
    }
}

#[cfg_attr(not(windows), allow(dead_code))]
/// A ação vai na linha de comando como JSON em hexadecimal: sem aspas nem espaços para o Windows partir.
pub fn codificar(a: &Acao) -> Result<String, String> {
    let json = serde_json::to_vec(a).map_err(|e| e.to_string())?;
    Ok(json.iter().map(|b| format!("{b:02x}")).collect())
}

pub fn decodificar(hex: &str) -> Result<Acao, String> {
    if hex.len() % 2 != 0 || hex.len() > 4096 || !hex.chars().all(|c| c.is_ascii_hexdigit()) {
        return Err("pedido do auxiliar mal formado".into());
    }
    let bytes: Vec<u8> = (0..hex.len()).step_by(2).map(|i| u8::from_str_radix(&hex[i..i + 2], 16).unwrap_or(0)).collect();
    let a: Acao = serde_json::from_slice(&bytes).map_err(|_| "ação fora da lista do auxiliar".to_string())?;
    a.validar()?;
    Ok(a)
}

/// Códigos de saída do auxiliar.
pub const SAIDA_OK: i32 = 0;
pub const SAIDA_RECUSADA: i32 = 2;
pub const SAIDA_FALHOU: i32 = 3;

/// Lado elevado: chamado do `main` quando o exe abre com `--auxiliar-admin`. Nunca abre janela.
pub fn rodar_auxiliar(arg: Option<&str>) -> i32 {
    let Ok(acao) = arg.ok_or_else(String::new).and_then(decodificar) else { return SAIDA_RECUSADA };
    match executar(&acao) {
        Ok(()) => SAIDA_OK,
        Err(_) => SAIDA_FALHOU,
    }
}

#[cfg(windows)]
fn executar(acao: &Acao) -> Result<(), String> {
    match acao {
        Acao::PontoRestauracao { descricao } => ponto_restauracao(descricao),
        Acao::MapaTeclado { pares } => crate::teclado::gravar_mapa(pares),
        Acao::InicioTodos { id, ligar } => crate::inicializacao::gravar_todos(id, *ligar),
        Acao::AjustesMaquina { itens, ponto } => {
            crate::ajustes::maquina::validar(itens)?;
            if *ponto {
                ponto_restauracao("Antes dos ajustes do NordTool (E033)")?;
            }
            crate::ajustes::maquina::gravar(itens)
        }
    }
}

/// Cria o ponto de restauração; a descrição já foi conferida (só letras, números e pontuação simples).
#[cfg(windows)]
fn ponto_restauracao(descricao: &str) -> Result<(), String> {
    use std::os::windows::process::CommandExt;
    const SEM_JANELA: u32 = 0x0800_0000;
    let comando = format!("Checkpoint-Computer -Description '{descricao}' -RestorePointType MODIFY_SETTINGS -ErrorAction Stop");
    let s = std::process::Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", &comando])
        .creation_flags(SEM_JANELA)
        .status()
        .map_err(|e| e.to_string())?;
    if s.success() { Ok(()) } else { Err("o Windows não criou o ponto de restauração".into()) }
}

#[cfg(not(windows))]
fn executar(_acao: &Acao) -> Result<(), String> {
    Err("o auxiliar de administrador só existe no Windows".into())
}

/// Lado sem privilégio: pede ao Windows para abrir o auxiliar elevado e espera ele terminar.
#[cfg(windows)]
pub fn pedir(acao: &Acao) -> Result<(), String> {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::{
        Foundation::{CloseHandle, GetLastError, ERROR_CANCELLED},
        System::Threading::{GetExitCodeProcess, WaitForSingleObject, INFINITE},
        UI::{
            Shell::{ShellExecuteExW, SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW},
            WindowsAndMessaging::SW_HIDE,
        },
    };
    acao.validar()?;
    let largo = |s: &OsStr| s.encode_wide().chain(Some(0)).collect::<Vec<u16>>();
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let (verbo, arquivo) = (largo(OsStr::new("runas")), largo(exe.as_os_str()));
    let params = largo(OsStr::new(&format!("{ARG_AUXILIAR} {}", codificar(acao)?)));
    let mut info: SHELLEXECUTEINFOW = unsafe { std::mem::zeroed() };
    info.cbSize = std::mem::size_of::<SHELLEXECUTEINFOW>() as u32;
    info.fMask = SEE_MASK_NOCLOSEPROCESS;
    info.lpVerb = verbo.as_ptr();
    info.lpFile = arquivo.as_ptr();
    info.lpParameters = params.as_ptr();
    info.nShow = SW_HIDE as i32;
    // SAFETY: `info` e as strings que ele aponta vivem até o fim da função; o handle é fechado abaixo.
    unsafe {
        if ShellExecuteExW(&mut info) == 0 {
            return Err(if GetLastError() == ERROR_CANCELLED { "você não confirmou no Windows".into() } else { "o Windows não abriu o auxiliar".into() });
        }
        WaitForSingleObject(info.hProcess, INFINITE);
        let mut codigo: u32 = 1;
        GetExitCodeProcess(info.hProcess, &mut codigo);
        CloseHandle(info.hProcess);
        match codigo as i32 {
            SAIDA_OK => Ok(()),
            SAIDA_RECUSADA => Err("o auxiliar recusou o pedido".into()),
            _ => Err("a ação de administrador falhou".into()),
        }
    }
}

#[cfg(not(windows))]
pub fn pedir(acao: &Acao) -> Result<(), String> {
    acao.validar()?;
    Err("o auxiliar de administrador só existe no Windows".into())
}

/// Pela ponte (E007): confere a permissão `admin`, pede ao Windows e registra. Roda fora da thread da tela, que
/// continua respondendo enquanto a confirmação do Windows está aberta.
#[tauri::command]
pub async fn admin_executar(app: tauri::AppHandle, acao: Acao) -> Result<(), String> {
    use tauri::Manager;
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    crate::ponte::exigir(&crate::ponte::CATALOGO, &pasta, MODULO, "admin")?;
    acao.validar()?;
    let pedido = acao.clone();
    tauri::async_runtime::spawn_blocking(move || pedir(&pedido)).await.map_err(|e| e.to_string())??;
    crate::ponte::registrar(&pasta, MODULO, "admin", acao.resumo(), None).map(|_| ())
}

#[cfg(test)]
mod testes {
    use super::*;

    fn ponto(d: &str) -> Acao {
        Acao::PontoRestauracao { descricao: d.into() }
    }

    #[test]
    fn pedido_vai_e_volta_pela_linha_de_comando() {
        let a = ponto("Antes do ajuste (E033)");
        let hex = codificar(&a).unwrap();
        assert!(hex.chars().all(|c| c.is_ascii_hexdigit()));
        assert_eq!(decodificar(&hex).unwrap(), a);
    }

    #[test]
    fn recusa_acao_fora_da_lista_e_argumento_perigoso() {
        let fora = r#"{"acao":"apagar-tudo"}"#.bytes().map(|b| format!("{b:02x}")).collect::<String>();
        assert!(decodificar(&fora).unwrap_err().contains("fora da lista"));
        assert!(decodificar("zz").is_err());
        assert!(ponto("x'; Remove-Item C:\\ -Recurse; '").validar().is_err());
        assert!(ponto("").validar().is_err());
        assert!(ponto(&"a".repeat(61)).validar().is_err());
        assert_eq!(rodar_auxiliar(Some("zz")), SAIDA_RECUSADA);
        assert_eq!(rodar_auxiliar(None), SAIDA_RECUSADA);
    }
}

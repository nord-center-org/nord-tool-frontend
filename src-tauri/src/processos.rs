//! Gerenciador de processos, parte 1 (SPEC-40 E035). O exe pergunta ao Windows quais processos estão abertos:
//! o nome do executável, o caminho, quem abriu, a memória em uso, o tempo de processador gasto até agora e se roda
//! na sessão dos serviços do Windows. Só lê (`sistema.ler`): nada é encerrado nem mudado. O uso do processador em
//! porcentagem, o agrupamento e a frase simples de cada programa a tela monta (utils/processos.ts).

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "processos";
pub const MAXIMO: usize = 4096;

/// Um processo como o Windows conta. `tempo_cpu_ms` é o total de processador gasto desde que abriu.
#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Processo {
    pub pid: u32,
    pub pai: u32,
    pub nome: String,
    pub caminho: String,
    pub memoria: u64,
    pub tempo_cpu_ms: u64,
    pub sessao: Option<u32>,
}

/// Texto de um campo do Windows (UTF-16 terminado em zero).
pub fn texto_utf16(b: &[u16]) -> String {
    let fim = b.iter().position(|&c| c == 0).unwrap_or(b.len());
    String::from_utf16_lossy(&b[..fim]).trim().to_string()
}

/// FILETIME conta de 100 em 100 nanossegundos.
pub fn milissegundos(baixo: u32, alto: u32) -> u64 {
    ((u64::from(alto) << 32) | u64::from(baixo)) / 10_000
}

/// A lista com os dados que o Windows deu, em ordem de pid.
#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Leitura {
    pub processos: Vec<Processo>,
    pub processadores: u32,
    pub cortada: bool,
}

#[cfg(windows)]
pub mod sistema {
    use windows_sys::Win32::Foundation::{CloseHandle, FILETIME, INVALID_HANDLE_VALUE};
    use windows_sys::Win32::System::Diagnostics::ToolHelp::{CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS};
    use windows_sys::Win32::System::ProcessStatus::{K32GetProcessMemoryInfo, PROCESS_MEMORY_COUNTERS};
    use windows_sys::Win32::System::RemoteDesktop::ProcessIdToSessionId;
    use windows_sys::Win32::System::SystemInformation::{GetSystemInfo, SYSTEM_INFO};
    use windows_sys::Win32::System::Threading::{GetProcessTimes, OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION};

    use super::{milissegundos, texto_utf16, Leitura, Processo, MAXIMO};

    /// Caminho, memória e tempo de processador. Processos protegidos não abrem, e aí esses campos ficam vazios.
    unsafe fn detalhes(p: &mut Processo) {
        let h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, p.pid);
        if h.is_null() { return }
        let mut b = [0u16; 1024];
        let mut n = b.len() as u32;
        if QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, b.as_mut_ptr(), &mut n) != 0 { p.caminho = texto_utf16(&b[..n as usize]) }
        let mut m: PROCESS_MEMORY_COUNTERS = core::mem::zeroed();
        m.cb = core::mem::size_of::<PROCESS_MEMORY_COUNTERS>() as u32;
        if K32GetProcessMemoryInfo(h, &mut m, m.cb) != 0 { p.memoria = m.WorkingSetSize as u64 }
        let (mut c, mut s, mut k, mut u): (FILETIME, FILETIME, FILETIME, FILETIME) = core::mem::zeroed();
        if GetProcessTimes(h, &mut c, &mut s, &mut k, &mut u) != 0 {
            p.tempo_cpu_ms = milissegundos(k.dwLowDateTime, k.dwHighDateTime) + milissegundos(u.dwLowDateTime, u.dwHighDateTime);
        }
        CloseHandle(h);
    }

    pub fn ler() -> Leitura {
        let mut saida = Leitura::default();
        unsafe {
            let mut info: SYSTEM_INFO = core::mem::zeroed();
            GetSystemInfo(&mut info);
            saida.processadores = info.dwNumberOfProcessors.max(1);
            let foto = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
            if foto == INVALID_HANDLE_VALUE { return saida }
            let mut e: PROCESSENTRY32W = core::mem::zeroed();
            e.dwSize = core::mem::size_of::<PROCESSENTRY32W>() as u32;
            let mut tem = Process32FirstW(foto, &mut e) != 0;
            while tem {
                if saida.processos.len() >= MAXIMO { saida.cortada = true; break }
                let mut p = Processo { pid: e.th32ProcessID, pai: e.th32ParentProcessID, nome: texto_utf16(&e.szExeFile), ..Default::default() };
                let mut sessao = 0u32;
                p.sessao = (ProcessIdToSessionId(p.pid, &mut sessao) != 0).then_some(sessao);
                if p.pid != 0 { detalhes(&mut p) }
                saida.processos.push(p);
                tem = Process32NextW(foto, &mut e) != 0;
            }
            CloseHandle(foto);
        }
        saida.processos.sort_by_key(|p| p.pid);
        saida
    }
}

/// Lista os processos abertos (permissão `sistema.ler`). Só consulta o Windows; nada é encerrado.
#[tauri::command]
pub async fn processos_ler(app: AppHandle) -> Result<Leitura, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = tauri::async_runtime::spawn_blocking(sistema::ler).await.map_err(|e| e.to_string());
    #[cfg(not(windows))]
    let lido = Err("o gerenciador de processos só funciona no Windows".into());
    lido
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn texto_e_tempo() {
        let b: Vec<u16> = "chrome.exe\0lixo".encode_utf16().collect();
        assert_eq!(texto_utf16(&b), "chrome.exe");
        assert_eq!(texto_utf16(&[]), "");
        assert_eq!(milissegundos(10_000, 0), 1);
        assert_eq!(milissegundos(0, 1), (1u64 << 32) / 10_000);
    }

    #[test]
    fn processos_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo processos no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E035", vec!["sistema.ler".to_string()]));
    }
}

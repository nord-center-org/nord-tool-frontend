//! A parte do Windows da captura do clipboard: uma janela só de mensagens, sem nada na tela, que o Windows avisa a
//! cada cópia (AddClipboardFormatListener). Ela lê só o texto, confere as marcas de "não guardar" e quem copiou.

use std::sync::atomic::{AtomicU32, Ordering};

use windows_sys::Win32::Foundation::{CloseHandle, HWND, LPARAM, LRESULT, WPARAM};
use windows_sys::Win32::System::DataExchange::{
    AddClipboardFormatListener, CloseClipboard, GetClipboardData, GetClipboardOwner, IsClipboardFormatAvailable, OpenClipboard,
    RegisterClipboardFormatW, RemoveClipboardFormatListener,
};
use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
use windows_sys::Win32::System::Memory::{GlobalLock, GlobalSize, GlobalUnlock};
use windows_sys::Win32::System::Threading::{
    GetCurrentProcessId, GetCurrentThreadId, OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    CreateWindowExW, DefWindowProcW, DestroyWindow, GetForegroundWindow, GetMessageW, GetWindowThreadProcessId, PostThreadMessageW, RegisterClassW,
    HWND_MESSAGE, MSG, WM_CLIPBOARDUPDATE, WM_QUIT, WNDCLASSW,
};

use super::{chegou, Marcas, MAX_TEXTO};

const CF_UNICODETEXT: u32 = 13;
static LINHA: AtomicU32 = AtomicU32::new(0);

fn largo(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(Some(0)).collect()
}

fn formato(nome: &str) -> u32 {
    let n = largo(nome);
    // SAFETY: o nome termina em zero e vive até o fim da chamada.
    unsafe { RegisterClipboardFormatW(n.as_ptr()) }
}

fn programa_de(janela: HWND) -> (String, u32) {
    let mut pid = 0u32;
    // SAFETY: só leituras; o identificador do processo é fechado logo depois.
    unsafe {
        GetWindowThreadProcessId(janela, &mut pid);
        let h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if h.is_null() {
            return (String::new(), pid);
        }
        let mut b = [0u16; 520];
        let mut n = b.len() as u32;
        let ok = QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, b.as_mut_ptr(), &mut n) != 0;
        CloseHandle(h);
        let nome = if ok { String::from_utf16_lossy(&b[..n as usize]).rsplit('\\').next().unwrap_or_default().to_string() } else { String::new() };
        (nome, pid)
    }
}

/// Lê o texto e as marcas com a área de transferência aberta, e fecha logo.
fn ler(janela: HWND) -> Option<(String, Marcas)> {
    // SAFETY: a área de transferência fica aberta só dentro deste bloco; o texto é copiado antes do GlobalUnlock e do CloseClipboard.
    unsafe {
        let mut aberta = false;
        for _ in 0..5 {
            if OpenClipboard(janela) != 0 {
                aberta = true;
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(30));
        }
        if !aberta {
            return None;
        }
        let tem = |nome: &str| IsClipboardFormatAvailable(formato(nome)) != 0;
        let mut marcas = Marcas { excluir: tem("ExcludeClipboardContentFromMonitorProcessing") || tem("Clipboard Viewer Ignore"), ..Marcas::default() };
        let historico = formato("CanIncludeInClipboardHistory");
        if IsClipboardFormatAvailable(historico) != 0 {
            let h = GetClipboardData(historico);
            let p = if h.is_null() { std::ptr::null_mut() } else { GlobalLock(h) };
            // Sem conseguir ler o valor, fica de fora por garantia.
            marcas.fora_do_historico = p.is_null() || GlobalSize(h) < 4 || *(p as *const u32) == 0;
            if !p.is_null() {
                GlobalUnlock(h);
            }
        }
        let mut texto = None;
        if !marcas.excluir && !marcas.fora_do_historico && IsClipboardFormatAvailable(CF_UNICODETEXT) != 0 {
            let h = GetClipboardData(CF_UNICODETEXT);
            let p = if h.is_null() { std::ptr::null_mut() } else { GlobalLock(h) as *const u16 };
            if !p.is_null() {
                let max = (GlobalSize(h) / 2).min(MAX_TEXTO * 2);
                let fatia = std::slice::from_raw_parts(p, max);
                let fim = fatia.iter().position(|&c| c == 0).unwrap_or(max);
                texto = Some(String::from_utf16_lossy(&fatia[..fim]));
                GlobalUnlock(h);
            }
        }
        CloseClipboard();
        Some((texto.unwrap_or_default(), marcas))
    }
}

fn copiou(janela: HWND) {
    // SAFETY: só leituras de quem é a área de transferência e da janela da frente.
    let dono = unsafe { GetClipboardOwner() };
    let (programa, pid) = programa_de(if dono.is_null() { unsafe { GetForegroundWindow() } } else { dono });
    let Some((texto, mut marcas)) = ler(janela) else { return };
    marcas.do_nordtool = pid != 0 && pid == unsafe { GetCurrentProcessId() };
    chegou(&texto, &programa, marcas);
}

unsafe extern "system" fn recebe(janela: HWND, msg: u32, w: WPARAM, l: LPARAM) -> LRESULT {
    if msg == WM_CLIPBOARDUPDATE {
        copiou(janela);
        return 0;
    }
    // SAFETY: o resto segue o comportamento padrão da janela.
    unsafe { DefWindowProcW(janela, msg, w, l) }
}

/// Liga a escuta numa linha com fila de mensagens, se ainda não está ligada.
pub fn ligar() {
    if rodando() {
        return;
    }
    std::thread::spawn(|| {
        let classe = largo("NordToolClipVigia");
        // SAFETY: a classe e a janela só de mensagens são desta linha; a escuta é tirada e a janela destruída no fim.
        unsafe {
            let instancia = GetModuleHandleW(std::ptr::null());
            let mut wc: WNDCLASSW = std::mem::zeroed();
            wc.lpfnWndProc = Some(recebe);
            wc.hInstance = instancia;
            wc.lpszClassName = classe.as_ptr();
            RegisterClassW(&wc);
            let janela = CreateWindowExW(0, classe.as_ptr(), std::ptr::null(), 0, 0, 0, 0, 0, HWND_MESSAGE, std::ptr::null_mut(), instancia, std::ptr::null());
            if janela.is_null() || AddClipboardFormatListener(janela) == 0 {
                if !janela.is_null() {
                    DestroyWindow(janela);
                }
                return;
            }
            LINHA.store(GetCurrentThreadId(), Ordering::SeqCst);
            let mut msg: MSG = std::mem::zeroed();
            while GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) > 0 {
                windows_sys::Win32::UI::WindowsAndMessaging::DispatchMessageW(&msg);
            }
            RemoveClipboardFormatListener(janela);
            DestroyWindow(janela);
            LINHA.store(0, Ordering::SeqCst);
        }
    });
}

pub fn desligar() {
    let l = LINHA.load(Ordering::SeqCst);
    if l != 0 {
        // SAFETY: só pede para a linha da escuta sair da fila.
        unsafe { PostThreadMessageW(l, WM_QUIT, 0, 0) };
    }
}

pub fn rodando() -> bool {
    LINHA.load(Ordering::SeqCst) != 0
}

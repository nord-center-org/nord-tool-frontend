//! A parte do Windows do colar limpo: ler e trocar o texto da área de transferência e mandar o Ctrl+V.

use windows_sys::Win32::System::DataExchange::{CloseClipboard, EmptyClipboard, GetClipboardData, IsClipboardFormatAvailable, OpenClipboard, SetClipboardData};
use windows_sys::Win32::Foundation::GlobalFree;
use windows_sys::Win32::System::Memory::{GlobalAlloc, GlobalLock, GlobalSize, GlobalUnlock, GMEM_MOVEABLE};
use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
    GetAsyncKeyState, SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, VK_CONTROL, VK_LWIN, VK_MENU, VK_RWIN, VK_SHIFT,
};

use super::MAX_TEXTO;

const CF_UNICODETEXT: u32 = 13;
const VK_V: u16 = 0x56;

fn abrir() -> bool {
    for _ in 0..10 {
        // SAFETY: abre a área de transferência sem dono; quem abre fecha com CloseClipboard.
        if unsafe { OpenClipboard(std::ptr::null_mut()) } != 0 {
            return true;
        }
        std::thread::sleep(std::time::Duration::from_millis(30));
    }
    false
}

pub fn ler_texto() -> Option<String> {
    if !abrir() {
        return None;
    }
    // SAFETY: o texto é copiado antes do GlobalUnlock e do CloseClipboard; o tamanho vem do GlobalSize.
    unsafe {
        let mut texto = None;
        if IsClipboardFormatAvailable(CF_UNICODETEXT) != 0 {
            let h = GetClipboardData(CF_UNICODETEXT);
            let p = if h.is_null() { std::ptr::null() } else { GlobalLock(h) as *const u16 };
            if !p.is_null() {
                let max = (GlobalSize(h) / 2).min(MAX_TEXTO * 2);
                let fatia = std::slice::from_raw_parts(p, max);
                let fim = fatia.iter().position(|&c| c == 0).unwrap_or(max);
                texto = Some(String::from_utf16_lossy(&fatia[..fim]));
                GlobalUnlock(h);
            }
        }
        CloseClipboard();
        texto
    }
}

pub fn gravar_texto(t: &str) -> bool {
    let largo: Vec<u16> = t.encode_utf16().chain(Some(0)).collect();
    // SAFETY: a memória tem o tamanho do texto com o zero final; depois do SetClipboardData ela passa a ser do Windows,
    // e só é liberada aqui se o Windows não a aceitou.
    unsafe {
        let h = GlobalAlloc(GMEM_MOVEABLE, largo.len() * 2);
        if h.is_null() {
            return false;
        }
        let p = GlobalLock(h) as *mut u16;
        if p.is_null() {
            GlobalFree(h);
            return false;
        }
        std::ptr::copy_nonoverlapping(largo.as_ptr(), p, largo.len());
        GlobalUnlock(h);
        if !abrir() {
            GlobalFree(h);
            return false;
        }
        let ok = EmptyClipboard() != 0 && !SetClipboardData(CF_UNICODETEXT, h).is_null();
        CloseClipboard();
        if !ok {
            GlobalFree(h);
        }
        ok
    }
}

fn tecla(vk: u16, solta: bool) -> INPUT {
    INPUT { r#type: INPUT_KEYBOARD, Anonymous: INPUT_0 { ki: KEYBDINPUT { wVk: vk, wScan: 0, dwFlags: if solta { KEYEVENTF_KEYUP } else { 0 }, time: 0, dwExtraInfo: 0 } } }
}

fn apertada(vk: u16) -> bool {
    // SAFETY: só lê o estado da tecla.
    (unsafe { GetAsyncKeyState(vk as i32) } as u16) & 0x8000 != 0
}

/// Espera a pessoa soltar Ctrl, Alt, Shift, Win e V (até 2 s) e só então manda Ctrl+V; se não soltar, o texto limpo
/// fica copiado e nada é colado.
pub fn soltar_e_colar() {
    for _ in 0..100 {
        if ![VK_CONTROL, VK_MENU, VK_SHIFT, VK_LWIN, VK_RWIN, VK_V].iter().any(|&k| apertada(k)) {
            let v = [tecla(VK_CONTROL, false), tecla(VK_V, false), tecla(VK_V, true), tecla(VK_CONTROL, true)];
            // SAFETY: a lista vive até o fim da chamada e o tamanho é o de um INPUT.
            unsafe { SendInput(v.len() as u32, v.as_ptr(), std::mem::size_of::<INPUT>() as i32) };
            return;
        }
        std::thread::sleep(std::time::Duration::from_millis(20));
    }
}

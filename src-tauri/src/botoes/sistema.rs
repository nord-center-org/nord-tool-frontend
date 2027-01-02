//! A parte do Windows dos botões do mouse: o gancho que troca os botões laterais e o do meio, e a linha que manda
//! o atalho (fora do gancho, que precisa responder rápido).

use std::sync::atomic::{AtomicU32, AtomicU8, Ordering};
use std::sync::mpsc::{channel, Sender};
use std::sync::Mutex;

use windows_sys::Win32::Foundation::{CloseHandle, LPARAM, LRESULT, WPARAM};
use windows_sys::Win32::System::Threading::{GetCurrentThreadId, OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION};
use windows_sys::Win32::UI::Input::KeyboardAndMouse::{SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, VK_CONTROL, VK_LWIN, VK_MENU, VK_SHIFT};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    CallNextHookEx, GetForegroundWindow, GetMessageW, GetWindowThreadProcessId, PostThreadMessageW, SetWindowsHookExW, UnhookWindowsHookEx, LLMHF_INJECTED,
    MSG, MSLLHOOKSTRUCT, WH_MOUSE_LL, WM_MBUTTONDOWN, WM_MBUTTONUP, WM_QUIT, WM_XBUTTONDOWN, WM_XBUTTONUP,
};

use super::{regra, Acao, Botao, Regra};

static LINHA: AtomicU32 = AtomicU32::new(0);
/// Botões cujo "apertar" o gancho engoliu, para engolir também o "soltar" (bit 0 = lateral 1, 1 = lateral 2, 2 = meio).
static ENGOLIDOS: AtomicU8 = AtomicU8::new(0);
static REGRAS: Mutex<Vec<Regra>> = Mutex::new(Vec::new());
static FILA: Mutex<Option<Sender<Acao>>> = Mutex::new(None);

fn programa_da_frente() -> String {
    let mut pid = 0u32;
    // SAFETY: só leituras; o identificador do processo é fechado logo depois.
    unsafe {
        GetWindowThreadProcessId(GetForegroundWindow(), &mut pid);
        let h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if h.is_null() {
            return String::new();
        }
        let mut b = [0u16; 520];
        let mut n = b.len() as u32;
        let ok = QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, b.as_mut_ptr(), &mut n) != 0;
        CloseHandle(h);
        if !ok { return String::new() }
        String::from_utf16_lossy(&b[..n as usize]).rsplit('\\').next().unwrap_or_default().to_string()
    }
}

fn bit(b: Botao) -> u8 {
    match b { Botao::Lateral1 => 1, Botao::Lateral2 => 2, Botao::Meio => 4 }
}

unsafe extern "system" fn gancho(codigo: i32, w: WPARAM, l: LPARAM) -> LRESULT {
    if codigo >= 0 {
        // SAFETY: nos ganchos de mouse, `l` aponta para um MSLLHOOKSTRUCT válido durante a chamada.
        let m = unsafe { &*(l as *const MSLLHOOKSTRUCT) };
        let x = |d: u32| if (d >> 16) as u16 == 1 { Botao::Lateral1 } else { Botao::Lateral2 };
        let evento = match w as u32 {
            WM_XBUTTONDOWN => Some((x(m.mouseData), true)),
            WM_XBUTTONUP => Some((x(m.mouseData), false)),
            WM_MBUTTONDOWN => Some((Botao::Meio, true)),
            WM_MBUTTONUP => Some((Botao::Meio, false)),
            _ => None,
        };
        if let (Some((botao, apertou)), true) = (evento, m.flags & LLMHF_INJECTED == 0) {
            if !apertou {
                if ENGOLIDOS.fetch_and(!bit(botao), Ordering::SeqCst) & bit(botao) != 0 {
                    return 1;
                }
            } else {
                let acao = REGRAS.lock().ok().and_then(|r| regra(&r, &programa_da_frente(), botao).map(|r| r.acao.clone()));
                if let Some(acao) = acao {
                    ENGOLIDOS.fetch_or(bit(botao), Ordering::SeqCst);
                    if let Some(f) = FILA.lock().ok().and_then(|f| f.clone()) {
                        let _ = f.send(acao);
                    }
                    return 1;
                }
            }
        }
    }
    // SAFETY: passa o evento adiante sem mudar nada.
    unsafe { CallNextHookEx(std::ptr::null_mut(), codigo, w, l) }
}

fn tecla(vk: u16, solta: bool) -> INPUT {
    INPUT { r#type: INPUT_KEYBOARD, Anonymous: INPUT_0 { ki: KEYBDINPUT { wVk: vk, wScan: 0, dwFlags: if solta { KEYEVENTF_KEYUP } else { 0 }, time: 0, dwExtraInfo: 0 } } }
}

fn mandar(acao: &Acao) {
    let Acao::Atalho { vk, ctrl, alt, shift, win } = acao else { return };
    let mods: Vec<u16> = [(*ctrl, VK_CONTROL), (*alt, VK_MENU), (*shift, VK_SHIFT), (*win, VK_LWIN)].iter().filter(|(l, _)| *l).map(|(_, k)| *k).collect();
    let mut v: Vec<INPUT> = mods.iter().map(|&k| tecla(k, false)).collect();
    v.extend([tecla(*vk, false), tecla(*vk, true)]);
    v.extend(mods.iter().rev().map(|&k| tecla(k, true)));
    // SAFETY: a lista vive até o fim da chamada e o tamanho é o de um INPUT.
    unsafe { SendInput(v.len() as u32, v.as_ptr(), std::mem::size_of::<INPUT>() as i32) };
}

/// Troca as regras; liga o gancho (numa linha com fila de mensagens) se ainda não está ligado.
pub fn ligar(regras: Vec<Regra>, pasta: std::path::PathBuf) {
    if let Ok(mut r) = REGRAS.lock() {
        *r = regras;
    }
    if rodando() {
        return;
    }
    let (tx, rx) = channel::<Acao>();
    if let Ok(mut f) = FILA.lock() {
        *f = Some(tx);
    }
    // A linha que manda os atalhos confere a permissão `entrada` a cada vez, fora do gancho.
    std::thread::spawn(move || {
        for acao in rx {
            if super::permitido(&pasta) {
                mandar(&acao);
            }
        }
    });
    std::thread::spawn(|| {
        // SAFETY: o gancho vale para esta linha, que fica na fila até o WM_QUIT, e é solto no fim.
        unsafe {
            LINHA.store(GetCurrentThreadId(), Ordering::SeqCst);
            let g = SetWindowsHookExW(WH_MOUSE_LL, Some(gancho), std::ptr::null_mut(), 0);
            let mut msg: MSG = std::mem::zeroed();
            if !g.is_null() {
                while GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) > 0 {}
                UnhookWindowsHookEx(g);
            }
            LINHA.store(0, Ordering::SeqCst);
            ENGOLIDOS.store(0, Ordering::SeqCst);
        }
    });
}

pub fn desligar() {
    if let Ok(mut f) = FILA.lock() {
        *f = None;
    }
    let l = LINHA.load(Ordering::SeqCst);
    if l != 0 {
        // SAFETY: só pede para a linha do gancho sair da fila.
        unsafe { PostThreadMessageW(l, WM_QUIT, 0, 0) };
    }
}

pub fn rodando() -> bool {
    LINHA.load(Ordering::SeqCst) != 0
}

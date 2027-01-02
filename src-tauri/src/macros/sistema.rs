//! A parte do Windows das macros: os ganchos de teclado e mouse (só enquanto grava) e a repetição com SendInput.

use std::sync::atomic::{AtomicU32, AtomicU64, Ordering};
use std::time::{Duration, Instant};

use windows_sys::Win32::Foundation::{LPARAM, LRESULT, POINT, WPARAM};
use windows_sys::Win32::System::Threading::GetCurrentThreadId;
use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
    GetAsyncKeyState, SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, INPUT_MOUSE, KEYBDINPUT, KEYEVENTF_KEYUP, KEYEVENTF_UNICODE, MOUSEEVENTF_LEFTDOWN,
    MOUSEEVENTF_LEFTUP, MOUSEEVENTF_MIDDLEDOWN, MOUSEEVENTF_MIDDLEUP, MOUSEEVENTF_RIGHTDOWN, MOUSEEVENTF_RIGHTUP, MOUSEINPUT, VK_CONTROL, VK_LWIN,
    VK_MENU, VK_RWIN, VK_SHIFT,
};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    CallNextHookEx, GetCursorPos, GetMessageW, GetWindowThreadProcessId, PostThreadMessageW, SetCursorPos, SetWindowsHookExW, UnhookWindowsHookEx,
    WindowFromPoint, KBDLLHOOKSTRUCT, LLKHF_INJECTED, LLMHF_INJECTED, MSG, MSLLHOOKSTRUCT, WH_KEYBOARD_LL, WH_MOUSE_LL, WM_KEYDOWN, WM_LBUTTONDOWN,
    WM_MBUTTONDOWN, WM_QUIT, WM_RBUTTONDOWN, WM_SYSKEYDOWN,
};

use super::{anotar, e_parar, grava_tecla, Botao, Passo, GRAVANDO};

static LINHA: AtomicU32 = AtomicU32::new(0);
static ULTIMO_MS: AtomicU64 = AtomicU64::new(0);
static INICIO: std::sync::OnceLock<Instant> = std::sync::OnceLock::new();

fn agora_ms() -> u64 {
    INICIO.get_or_init(Instant::now).elapsed().as_millis() as u64
}

fn desde_ultimo() -> u64 {
    let t = agora_ms();
    t.saturating_sub(ULTIMO_MS.swap(t, Ordering::SeqCst))
}

fn apertada(vk: u16) -> bool {
    // SAFETY: só lê o estado da tecla.
    unsafe { GetAsyncKeyState(i32::from(vk)) < 0 }
}

unsafe extern "system" fn teclado(codigo: i32, w: WPARAM, l: LPARAM) -> LRESULT {
    if codigo >= 0 && (w as u32 == WM_KEYDOWN || w as u32 == WM_SYSKEYDOWN) {
        // SAFETY: nos ganchos de teclado, `l` aponta para um KBDLLHOOKSTRUCT válido durante a chamada.
        let k = unsafe { &*(l as *const KBDLLHOOKSTRUCT) };
        let vk = k.vkCode as u16;
        let (ctrl, alt, shift, win) = (apertada(VK_CONTROL), apertada(VK_MENU), apertada(VK_SHIFT), apertada(VK_LWIN) || apertada(VK_RWIN));
        if k.flags & LLKHF_INJECTED == 0 {
            if e_parar(vk, ctrl, alt) {
                parar_gravacao();
            } else if grava_tecla(vk, ctrl, alt, win) {
                anotar(Passo::Tecla { vk, ctrl, alt, shift, win, espera_ms: 0 }, desde_ultimo());
            }
        }
    }
    // SAFETY: passa o evento adiante sem mudar nada.
    unsafe { CallNextHookEx(std::ptr::null_mut(), codigo, w, l) }
}

unsafe extern "system" fn mouse(codigo: i32, w: WPARAM, l: LPARAM) -> LRESULT {
    let botao = match w as u32 {
        WM_LBUTTONDOWN => Some(Botao::Esquerdo),
        WM_RBUTTONDOWN => Some(Botao::Direito),
        WM_MBUTTONDOWN => Some(Botao::Meio),
        _ => None,
    };
    if let (true, Some(botao)) = (codigo >= 0, botao) {
        // SAFETY: nos ganchos de mouse, `l` aponta para um MSLLHOOKSTRUCT válido durante a chamada.
        let m = unsafe { &*(l as *const MSLLHOOKSTRUCT) };
        if m.flags & LLMHF_INJECTED == 0 && !do_nordtool(m.pt) {
            anotar(Passo::Clique { x: m.pt.x, y: m.pt.y, botao, espera_ms: 0 }, desde_ultimo());
        }
    }
    // SAFETY: passa o evento adiante sem mudar nada.
    unsafe { CallNextHookEx(std::ptr::null_mut(), codigo, w, l) }
}

/// Cliques nas janelas do próprio NordTool (como o botão Parar) não entram na macro.
fn do_nordtool(p: POINT) -> bool {
    let mut dono = 0u32;
    // SAFETY: só lê qual processo é dono da janela no ponto.
    unsafe { GetWindowThreadProcessId(WindowFromPoint(p), &mut dono) };
    dono == std::process::id()
}

/// Liga os ganchos numa linha própria, com a fila de mensagens que eles pedem, até parar ou até `limite_s`.
pub fn gravar(limite_s: u64) {
    ULTIMO_MS.store(agora_ms(), Ordering::SeqCst);
    std::thread::spawn(move || {
        // SAFETY: os ganchos valem para esta linha, que fica na fila até o WM_QUIT, e são soltos no fim.
        unsafe {
            LINHA.store(GetCurrentThreadId(), Ordering::SeqCst);
            let t = SetWindowsHookExW(WH_KEYBOARD_LL, Some(teclado), std::ptr::null_mut(), 0);
            let m = SetWindowsHookExW(WH_MOUSE_LL, Some(mouse), std::ptr::null_mut(), 0);
            let linha = GetCurrentThreadId();
            std::thread::spawn(move || {
                std::thread::sleep(Duration::from_secs(limite_s));
                PostThreadMessageW(linha, WM_QUIT, 0, 0);
            });
            let mut msg: MSG = std::mem::zeroed();
            while GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) > 0 {}
            if !t.is_null() { UnhookWindowsHookEx(t); }
            if !m.is_null() { UnhookWindowsHookEx(m); }
            LINHA.store(0, Ordering::SeqCst);
            GRAVANDO.store(false, Ordering::SeqCst);
        }
    });
}

pub fn parar_gravacao() {
    let l = LINHA.load(Ordering::SeqCst);
    if l != 0 {
        // SAFETY: só pede para a linha dos ganchos sair da fila.
        unsafe { PostThreadMessageW(l, WM_QUIT, 0, 0) };
    }
}

fn tecla(vk: u16, solta: bool) -> INPUT {
    INPUT { r#type: INPUT_KEYBOARD, Anonymous: INPUT_0 { ki: KEYBDINPUT { wVk: vk, wScan: 0, dwFlags: if solta { KEYEVENTF_KEYUP } else { 0 }, time: 0, dwExtraInfo: 0 } } }
}

fn letra(u: u16, solta: bool) -> INPUT {
    let f = KEYEVENTF_UNICODE | if solta { KEYEVENTF_KEYUP } else { 0 };
    INPUT { r#type: INPUT_KEYBOARD, Anonymous: INPUT_0 { ki: KEYBDINPUT { wVk: 0, wScan: u, dwFlags: f, time: 0, dwExtraInfo: 0 } } }
}

fn clique(f: u32) -> INPUT {
    INPUT { r#type: INPUT_MOUSE, Anonymous: INPUT_0 { mi: MOUSEINPUT { dx: 0, dy: 0, mouseData: 0, dwFlags: f, time: 0, dwExtraInfo: 0 } } }
}

fn mandar(v: &[INPUT]) {
    // SAFETY: a lista vive até o fim da chamada e o tamanho é o de um INPUT.
    unsafe { SendInput(v.len() as u32, v.as_ptr(), std::mem::size_of::<INPUT>() as i32) };
}

fn cursor() -> Option<(i32, i32)> {
    let mut p = POINT { x: 0, y: 0 };
    // SAFETY: só lê a posição do mouse.
    (unsafe { GetCursorPos(&mut p) } != 0).then_some((p.x, p.y))
}

/// Espera em pedaços de 50 ms para parar logo quando pedem.
fn esperar(ms: u64, seguir: &impl Fn() -> bool) -> bool {
    let fim = Instant::now() + Duration::from_millis(ms);
    while Instant::now() < fim {
        if !seguir() { return false }
        std::thread::sleep(Duration::from_millis(50).min(fim.saturating_duration_since(Instant::now())));
    }
    seguir()
}

pub fn repetir(passos: &[Passo], vezes: u32, velocidade: f64, seguir: impl Fn() -> bool) {
    let mut deixado: Option<(i32, i32)> = None;
    for _ in 0..vezes {
        for p in passos {
            if !esperar((p.espera() as f64 / velocidade) as u64, &seguir) {
                return;
            }
            let agora = cursor();
            let mexeu = deixado.zip(agora).is_some_and(|(d, a)| (d.0 - a.0).abs() > 8 || (d.1 - a.1).abs() > 8);
            if agora.is_some_and(|(x, y)| x <= 1 && y <= 1) || mexeu {
                return;
            }
            match p {
                Passo::Clique { x, y, botao, .. } => {
                    // SAFETY: só move o ponteiro do mouse.
                    unsafe { SetCursorPos(*x, *y) };
                    deixado = Some((*x, *y));
                    let (d, u) = match botao {
                        Botao::Esquerdo => (MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_LEFTUP),
                        Botao::Direito => (MOUSEEVENTF_RIGHTDOWN, MOUSEEVENTF_RIGHTUP),
                        Botao::Meio => (MOUSEEVENTF_MIDDLEDOWN, MOUSEEVENTF_MIDDLEUP),
                    };
                    mandar(&[clique(d), clique(u)]);
                }
                Passo::Tecla { vk, ctrl, alt, shift, win, .. } => {
                    let mods: Vec<u16> = [(*ctrl, VK_CONTROL), (*alt, VK_MENU), (*shift, VK_SHIFT), (*win, VK_LWIN)].iter().filter(|(l, _)| *l).map(|(_, k)| *k).collect();
                    let mut v: Vec<INPUT> = mods.iter().map(|&k| tecla(k, false)).collect();
                    v.extend([tecla(*vk, false), tecla(*vk, true)]);
                    v.extend(mods.iter().rev().map(|&k| tecla(k, true)));
                    mandar(&v);
                }
                Passo::Texto { texto, .. } => {
                    let v: Vec<INPUT> = texto.replace("\r\n", "\n").replace('\n', "\r").encode_utf16().flat_map(|u| [letra(u, false), letra(u, true)]).collect();
                    mandar(&v);
                }
            }
        }
    }
}
